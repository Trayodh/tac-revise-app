/**
 * dronacharya_grounding.js
 * Ground-truth context retrieval & live web grounding for Ask Dronacharya AI
 * (Cheat Sheets, Solve Doubt, Dronacharya Chat, MCQ Generation).
 *
 * Prevents hallucinated treaties/events and off-topic context pollution by:
 * 1. Extracting the true user topic/query across all Ask Dronacharya prompt formats.
 * 2. Retrieving topic-matched verified entries from local curated databases
 *    (current_affairs_db.js, ca_data.js, military_exercises_db.js).
 * 3. Conditionally injecting context_2026_updates.txt ONLY for Indian defence hardware/military topics.
 * 4. Fetching live Google News RSS + Wikipedia context in parallel (with caching & tight timeouts)
 *    so BOTH Gemini and fallback providers (Groq/OpenRouter/Cerebras) receive verified live facts.
 * 5. Signaling when Gemini native Google Search grounding (`tools: [{ google_search: {} }]`) should be enabled.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const axios = require('axios');

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may',
  'might', 'must', 'about', 'into', 'through', 'during', 'before', 'after', 'above',
  'below', 'between', 'under', 'over', 'again', 'further', 'then', 'once', 'here',
  'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very', 'just', 'made', 'make', 'list', 'give', 'explain', 'tell',
  'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'their', 'its',
  'cheat', 'sheet', 'complete', 'exhaustive', 'detailed', 'summary', 'notes', 'topic',
  'question', 'questions', 'doubt', 'please', 'me', 'us', 'our', 'your', 'recent',
  'latest', 'current', 'new', 'major', 'key', 'important'
]);

const PURE_STATIC_SCIENCE_OR_GRAMMAR_RX = /\b(math|maths|mathematics|algebra|trigonometry|calculus|geometry|mensuration|arithmetic|statistics|probability|matrix|matrices|determinant|determinants|quadratic|logarithm|permutation|combination|vector|vectors|physics|optics|thermodynamics|kinematics|electromagnetism|gravitation|electricity|magnetism|chemistry|organic chemistry|inorganic chemistry|periodic table|acids and bases|chemical bonding|cell biology|human physiology|botany|zoology|grammar|vocabulary|idioms|synonyms|antonyms|parts of speech|tenses|active passive|direct indirect|formula|formulae|equations)\b/i;

const DEFENCE_HARDWARE_RX = /\b(iaf|indian air force|indian navy|indian army|armed forces|fighter jet|fighter aircraft|aircraft|mig-?21|mig-?27|mig-?29|rafale|tejas|lca|su-?30|mirage|jaguar|c-?295|avro|hs-?748|prachand|lch|luh|apache|chinook|mq-?9b|skyguardian|seaguardian|predator|drone|uav|f404|f414|stryker|whap|icv|tank|arjun|zorawar|submarine|ssbn|arihant|arighaat|aridhaman|vaghsheer|kalvari|scorpene|project\s*17a|nilgiri|himgiri|udaygiri|taragiri|dunagiri|mahendragiri|vindhyagiri|project\s*15b|ins\s+surat|ins\s+arnala|asw-?swc|destroyer|frigate|corvette|missile|akash|kusha|erads|brahmos|agni|pralay|pinaka|s-?400|air defen[cs]e|radar|artillery|howitzer|dfpm|dfpds|dap\s*2026|inducted|induction|retired|retirement|fleet|squadron|inventory|armament|weapon|weapons|military command|corps|regiment|brigade|icet|trust initiative|defence acquisition|defense acquisition|defence industrial|defense industrial)\b/i;

const LIVE_GROUNDING_TRIGGER_RX = /\b(2024|2025|2026|2027|g20|g7|brics|sco|quad|asean|bimstec|saarc|un|nato|imec|aciti|summit|declaration|trade|deal|deals|fta|cepa|ceta|bta|tariff|bilateral|multilateral|agreement|agreements|alliance|alliances|treaty|pact|mou|accord|visit|diplomacy|foreign policy|exercise|malabar|yudh abhyas|operation|sindoor|budget|rbi|repo|gdp|election|bill|act|supreme court|appointment|appointed|chief|minister|president|prime minister|award|padma|nobel|bharat ratna|olympic|cricket|world cup|odi|ipl|isro|gaganyaan|navic|drdo|missile|navy|air force|army|defence|defense|scheme|yojana|index|ranking|report|current affairs|latest|recent|today|miami|doral|ottawa|london|china|usa|us|uk|russia|japan|france|canada|australia|pakistan|ukraine|israel|iran|red sea|indo-pacific|semiconductor|kabil|lithium|biofuel|dfpm)\b/i;

// In-memory caches
let localIndexCache = { mtimesKey: '', records: [] };
const liveWebCache = new Map(); // cacheKey -> { expiresAt, text }
const LIVE_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getTodayFormatted() {
  const now = new Date();
  const iso = now.toISOString().split('T')[0];
  const readable = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Kolkata'
  });
  return { iso, readable };
}

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*/g, ' ')
    .replace(/[^a-z0-9\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(str) {
  const norm = normalizeText(str);
  if (!norm) return [];
  const raw = norm.split(' ');
  const tokens = [];
  for (const t of raw) {
    if (!t || t.length < 2) continue;
    if (STOPWORDS.has(t)) continue;
    tokens.push(t);
  }
  return tokens;
}

function getBigrams(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    out.push(tokens[i] + ' ' + tokens[i + 1]);
  }
  return out;
}

/**
 * Extract the actual user topic/question from any Ask Dronacharya prompt wrapper.
 */
function extractQueryFromPrompt(textPrompt) {
  if (!textPrompt || typeof textPrompt !== 'string') return { kind: 'unknown', query: '' };

  // 1. Graphic Cheat Sheet prompt
  const cheatMatch = textPrompt.match(/Cheat Sheet["']\s+for the topic:\s*["']([^"']+)["']/i);
  if (cheatMatch && cheatMatch[1]) {
    return { kind: 'cheatsheet', query: cheatMatch[1].trim() };
  }

  // 2. Dronacharya Chat prompt
  const doubtMatch = textPrompt.match(/Doubt to solve:\s*([^\n]+)/i);
  if (doubtMatch && doubtMatch[1]) {
    return { kind: 'chat', query: doubtMatch[1].trim() };
  }

  // 3. Solve Doubt / Explanation prompt
  const teachMatch = textPrompt.match(/teach the user the topic\s+["']([^"']+)["']/i);
  if (teachMatch && teachMatch[1]) {
    return { kind: 'doubt', query: teachMatch[1].trim() };
  }

  // 4. MCQ Generation prompt
  const mcqMatch = textPrompt.match(/questions for the topic\s+["']([^"']+)["']/i);
  if (mcqMatch && mcqMatch[1]) {
    return { kind: 'mcq', query: mcqMatch[1].trim() };
  }

  // 5. Tell Me More prompt
  const tellMatch = textPrompt.match(/Selected Text:\s*\n\s*["']([^"']{3,250})["']/i);
  if (tellMatch && tellMatch[1]) {
    return { kind: 'tellmemore', query: tellMatch[1].trim() };
  }

  // 6. Deep Dive / Intelligence Briefing prompt
  const briefMatch = textPrompt.match(/Topic:\s*["']?([^\n"']{3,200})["']?/i);
  if (briefMatch && briefMatch[1]) {
    return { kind: 'briefing', query: briefMatch[1].trim() };
  }

  return { kind: 'generic', query: textPrompt.slice(0, 220).replace(/\s+/g, ' ').trim() };
}

function isPureStaticScienceTopic(query) {
  return PURE_STATIC_SCIENCE_OR_GRAMMAR_RX.test(query) && !DEFENCE_HARDWARE_RX.test(query) && !/\b(2025|2026|2027)\b/.test(query);
}

function isDefenceHardwareQuery(query) {
  return DEFENCE_HARDWARE_RX.test(query);
}

function shouldUseLiveGrounding(query, kind) {
  if (!query || query.length < 3) return false;
  if (isPureStaticScienceTopic(query)) return false;
  if (LIVE_GROUNDING_TRIGGER_RX.test(query)) return true;
  if (kind === 'cheatsheet' || kind === 'chat' || kind === 'doubt' || kind === 'briefing') {
    // Enable live grounding for general knowledge / IR / defence / current affairs topics
    return true;
  }
  return false;
}

/**
 * Load & cache local verified databases (current_affairs_db.js, ca_data.js, military_exercises_db.js).
 */
function loadLocalKnowledgeIndex(baseDir) {
  const files = [
    path.join(baseDir, 'current_affairs_db.js'),
    path.join(baseDir, 'ca_data.js'),
    path.join(baseDir, 'military_exercises_db.js')
  ];

  const mtimes = files.map(f => {
    try { return fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0; } catch (_) { return 0; }
  });
  const mtimesKey = mtimes.join('|');

  if (localIndexCache.mtimesKey === mtimesKey && localIndexCache.records.length > 0) {
    return localIndexCache.records;
  }

  const records = [];

  // 1. current_affairs_db.js
  try {
    if (fs.existsSync(files[0])) {
      const ctx = { window: {} };
      vm.createContext(ctx);
      vm.runInNewContext(fs.readFileSync(files[0], 'utf8'), ctx);
      const db = ctx.window.CURRENT_AFFAIRS_DB || {};
      for (const [monthKey, items] of Object.entries(db)) {
        if (!Array.isArray(items)) continue;
        const isRecent = /2026|2025/.test(monthKey);
        for (const item of items) {
          if (!item || !item.text) continue;
          const highlights = Array.isArray(item.upscHighlights) ? item.upscHighlights.join(' | ') : '';
          const summaryParts = [
            `[${monthKey}${item.publicationDate ? ' · ' + item.publicationDate : ''}] ${item.topic || 'Current Affairs'}`,
            item.text.replace(/\*\*/g, ''),
            highlights ? `Highlights: ${highlights.replace(/\*\*/g, '')}` : '',
            item.institutionalContext ? `Institutional Context: ${item.institutionalContext.replace(/\*\*/g, '')}` : '',
            item.detailedAnalysis ? `Analysis: ${item.detailedAnalysis.replace(/\*\*/g, '')}` : '',
            item.backgroundContext ? `Background: ${item.backgroundContext.replace(/\*\*/g, '')}` : '',
            item.originalSource ? `Source: ${item.originalSource}` : ''
          ].filter(Boolean);

          const rendered = summaryParts.join('\n');
          const searchBlob = normalizeText(`${monthKey} ${item.topic || ''} ${item.relatedOfficialDocuments || ''} ${item.text || ''} ${highlights} ${(item.relatedTopics || []).join(' ')}`);
          records.push({
            source: 'CURATED_CA_DB',
            recencyBoost: /December 2026|November 2026|October 2026/.test(monthKey) ? 1.45 : (isRecent ? 1.15 : 0.85),
            title: item.topic || monthKey,
            searchBlob,
            tokens: new Set(tokenize(searchBlob)),
            rendered: rendered.slice(0, 3800)
          });
        }
      }
    }
  } catch (err) {
    console.warn('[GROUNDING] Failed to index current_affairs_db.js:', err.message);
  }

  // 2. ca_data.js (Visits, FTAs, Awards, Sports)
  try {
    if (fs.existsSync(files[1])) {
      const ctx = { window: {} };
      vm.createContext(ctx);
      vm.runInNewContext(fs.readFileSync(files[1], 'utf8'), ctx);
      const visits = ctx.window.CA_VISITS_DATA || [];
      for (const v of visits) {
        const rendered = `[OFFICIAL VISIT · ${v.period || ''}] ${v.visit}\nPurpose: ${v.purpose || ''}\nDeals/Outcomes: ${v.deals || ''}`;
        const searchBlob = normalizeText(rendered);
        records.push({
          source: 'CURATED_VISITS',
          recencyBoost: /2026/.test(v.period || '') ? 1.5 : 1.0,
          title: v.visit || 'Official Visit',
          searchBlob,
          tokens: new Set(tokenize(searchBlob)),
          rendered: rendered.slice(0, 2500)
        });
      }
      const ftas = ctx.window.CA_FTA_DATA || [];
      for (const f of ftas) {
        const rendered = `[TRADE AGREEMENT · ${f.timeline || ''}] ${f.partner}\nStatus: ${f.status || ''}\nKey Highlights: ${f.keyHighlights || ''}`;
        const searchBlob = normalizeText(rendered);
        records.push({
          source: 'CURATED_FTA',
          recencyBoost: /2026/.test(f.timeline || '') ? 1.5 : 1.0,
          title: f.partner || 'Trade Agreement',
          searchBlob,
          tokens: new Set(tokenize(searchBlob)),
          rendered: rendered.slice(0, 2500)
        });
      }
    }
  } catch (err) {
    console.warn('[GROUNDING] Failed to index ca_data.js:', err.message);
  }

  // 3. military_exercises_db.js
  try {
    if (fs.existsSync(files[2])) {
      delete require.cache[require.resolve(files[2])];
      const meDb = require(files[2]);
      for (const [monthKey, items] of Object.entries(meDb || {})) {
        if (!Array.isArray(items)) continue;
        for (const e of items) {
          const rendered = `[DEFENCE/EXERCISE · ${e.date || monthKey}] ${e.exercise_name} (${e.edition || ''})\nType: ${e.type || ''} | Nations: ${(e.participant_nations || []).join(', ')} | Location: ${e.location || ''}\nSignificance: ${e.strategic_significance || ''}`;
          const searchBlob = normalizeText(rendered);
          records.push({
            source: 'CURATED_DEFENCE_EX',
            recencyBoost: /2026/.test(String(e.year || monthKey)) ? 1.3 : 0.9,
            title: e.exercise_name || 'Exercise',
            searchBlob,
            tokens: new Set(tokenize(searchBlob)),
            rendered: rendered.slice(0, 1000)
          });
        }
      }
    }
  } catch (err) {
    console.warn('[GROUNDING] Failed to index military_exercises_db.js:', err.message);
  }

  localIndexCache = { mtimesKey, records };
  return records;
}

/**
 * Retrieve top topic-matched local verified entries.
 */
function searchLocalKnowledge(query, baseDir, maxItems = 5) {
  const records = loadLocalKnowledgeIndex(baseDir);
  if (!records.length) return [];

  const qTokens = tokenize(query);
  if (!qTokens.length) return [];

  const uniqueQTokens = Array.from(new Set(qTokens));
  const qBigrams = getBigrams(qTokens);

  // Give higher weight to distinctive/specific tokens (years, acronyms, proper entities)
  const genericBroadTokens = new Set(['india', 'indian', 'trade', 'deals', 'deal', 'bilateral', 'multilateral', 'agreement', 'agreements', 'alliance', 'alliances', 'defence', 'defense', 'military', 'summit', 'international', 'global', 'world', 'national']);

  const scored = [];
  for (const rec of records) {
    let score = 0;
    let matchedDistinctive = 0;
    let matchedTotal = 0;

    for (const tok of uniqueQTokens) {
      if (rec.tokens.has(tok) || rec.searchBlob.includes(tok)) {
        matchedTotal++;
        if (genericBroadTokens.has(tok)) {
          score += 1.0;
        } else {
          matchedDistinctive++;
          score += 3.5;
        }
      }
    }

    for (const bg of qBigrams) {
      if (rec.searchBlob.includes(bg)) {
        score += 4.0;
      }
    }

    // Require meaningful overlap so unrelated entries are never injected
    const hasDistinctiveQueryTokens = uniqueQTokens.some(t => !genericBroadTokens.has(t));
    if (hasDistinctiveQueryTokens && matchedDistinctive === 0) continue;
    if (matchedTotal < Math.min(2, uniqueQTokens.length)) continue;

    const finalScore = score * rec.recencyBoost;
    if (finalScore >= 4.5) {
      scored.push({ rec, score: finalScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Deduplicate very similar titles
  const picked = [];
  const seenTitles = new Set();
  for (const item of scored) {
    const key = normalizeText(item.rec.title).slice(0, 45);
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    picked.push(item.rec);
    if (picked.length >= maxItems) break;
  }

  return picked;
}

/**
 * Fetch live Google News RSS headlines + snippets for concise topic queries.
 */
async function fetchGoogleNewsSnippets(query) {
  const cleanTokens = tokenize(query);
  if (!cleanTokens.length) return [];

  // Build 1-2 focused search queries (avoid verbose filler words)
  const primaryQuery = cleanTokens.slice(0, 9).join(' ');
  const queries = [primaryQuery];

  // If the query mentions a summit/event/year, also run a tighter official-source query
  if (/\b(2025|2026|2027|g20|summit|trade|agreement|bilateral|alliance)\b/i.test(query)) {
    const compact = cleanTokens
      .filter(t => !['trades', 'deals', 'agreements', 'alliances'].includes(t))
      .slice(0, 6)
      .join(' ');
    if (compact && compact !== primaryQuery) {
      queries.push(`${compact} PIB OR MEA OR official`);
    }
  }

  const urls = queries.map(q =>
    `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-IN&gl=IN&ceid=IN:en`
  );

  const results = await Promise.allSettled(urls.map(async (url) => {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*'
      },
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let m;
    while ((m = itemRegex.exec(xml)) !== null && items.length < 6) {
      const block = m[1];
      const titleM = block.match(/<title>([\s\S]*?)<\/title>/);
      const pubM = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      const srcM = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);
      const title = titleM
        ? titleM[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim()
        : '';
      const pubDate = pubM ? pubM[1].trim() : '';
      const source = srcM ? srcM[1].replace(/<[^>]*>/g, '').trim() : '';
      if (title && title.length > 12) {
        items.push({ title, pubDate, source });
      }
    }
    return items;
  }));

  const unique = [];
  const seen = new Set();
  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    for (const item of r.value) {
      const key = item.title.toLowerCase().slice(0, 55);
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(item);
      if (unique.length >= 14) return unique;
    }
  }
  return unique;
}

/**
 * Fetch relevant Wikipedia summary only when the top page genuinely matches query keywords.
 */
async function fetchWikipediaContext(query) {
  try {
    const qTokens = tokenize(query);
    if (!qTokens.length) return '';
    const compactQuery = qTokens.slice(0, 7).join(' ');

    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=3&srsearch=${encodeURIComponent(compactQuery)}&utf8=&format=json`;
    const searchRes = await axios.get(searchUrl, {
      headers: { 'User-Agent': 'DefenceExamsApp/2.0 (grounding@defence-exams-revision.local)' },
      timeout: 3500
    });

    const hits = searchRes?.data?.query?.search || [];
    if (!hits.length) return '';

    // Pick the best hit that actually overlaps with query tokens
    let bestHit = null;
    for (const hit of hits) {
      const blob = normalizeText(`${hit.title} ${hit.snippet || ''}`);
      const overlap = qTokens.filter(t => blob.includes(t)).length;
      if (overlap >= Math.min(2, qTokens.length)) {
        bestHit = hit;
        break;
      }
    }
    if (!bestHit) return '';

    const pageUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=true&explaintext=true&titles=${encodeURIComponent(bestHit.title)}&format=json`;
    const pageRes = await axios.get(pageUrl, {
      headers: { 'User-Agent': 'DefenceExamsApp/2.0 (grounding@defence-exams-revision.local)' },
      timeout: 3500
    });
    const pages = pageRes?.data?.query?.pages || {};
    const pageId = Object.keys(pages)[0];
    const extract = pages[pageId]?.extract || '';
    if (!extract || extract.trim().length < 40) return '';

    return `Wikipedia ("${bestHit.title}"):\n${extract.trim().slice(0, 1800)}`;
  } catch (_) {
    return '';
  }
}

/**
 * Main entry point: builds verified grounding context and returns whether
 * native Gemini Google Search tool should be enabled.
 */
async function buildVerifiedGroundingContext(textPrompt, options = {}) {
  const {
    baseDir = __dirname,
    isContinuation = false,
    isJsonMode = false,
    isPdfPayload = false
  } = options;

  const result = {
    injectionText: '',
    enableGoogleSearch: false,
    detectedKind: 'none',
    detectedQuery: '',
    localMatchesCount: 0,
    liveNewsCount: 0,
    usedDefenceBaseline: false
  };

  if (!textPrompt || isContinuation || isPdfPayload) return result;
  if (textPrompt.includes('=== VERIFIED GROUND-TRUTH CONTEXT')) return result;

  const { kind, query } = extractQueryFromPrompt(textPrompt);
  result.detectedKind = kind;
  result.detectedQuery = query;

  if (!query || query.length < 3) return result;
  if (isPureStaticScienceTopic(query)) return result;

  const { iso, readable } = getTodayFormatted();
  const includeDefenceBaseline = isDefenceHardwareQuery(query);
  const runLiveGrounding = shouldUseLiveGrounding(query, kind);

  // Enable native Gemini Google Search grounding whenever not locked to JSON mode
  if (runLiveGrounding && !isJsonMode) {
    result.enableGoogleSearch = true;
  }

  // 1. Local curated database search (fast, synchronous, 100% verified app data)
  const localMatches = searchLocalKnowledge(query, baseDir, 8);
  result.localMatchesCount = localMatches.length;

  // 2. Conditional Defence Baseline (ONLY for actual Indian Armed Forces hardware/defence queries!)
  let defenceBaselineText = '';
  if (includeDefenceBaseline) {
    try {
      const baselinePath = path.join(baseDir, 'context_2026_updates.txt');
      if (fs.existsSync(baselinePath)) {
        defenceBaselineText = fs.readFileSync(baselinePath, 'utf8').trim();
        result.usedDefenceBaseline = true;
      }
    } catch (err) {
      console.warn('[GROUNDING] Failed to read context_2026_updates.txt:', err.message);
    }
  }

  // 3. Live Google News RSS + Wikipedia (cached for 10 min)
  let liveNewsItems = [];
  let wikiText = '';
  if (runLiveGrounding) {
    const cacheKey = normalizeText(query).slice(0, 120);
    const cached = liveWebCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      liveNewsItems = cached.liveNewsItems;
      wikiText = cached.wikiText;
    } else {
      const [newsRes, wikiRes] = await Promise.allSettled([
        fetchGoogleNewsSnippets(query),
        fetchWikipediaContext(query)
      ]);
      liveNewsItems = newsRes.status === 'fulfilled' ? newsRes.value : [];
      wikiText = wikiRes.status === 'fulfilled' ? wikiRes.value : '';
      liveWebCache.set(cacheKey, {
        expiresAt: Date.now() + LIVE_CACHE_TTL_MS,
        liveNewsItems,
        wikiText
      });
    }
    result.liveNewsCount = liveNewsItems.length;
  }

  // Assemble clean, structured Ground-Truth block
  const sections = [];
  sections.push(
`=== VERIFIED GROUND-TRUTH CONTEXT (CURRENT DATE: ${readable} / ${iso}) ===
MANDATORY FACTUAL ACCURACY & SCOPE RULES:
1. Today's date is ${readable} (${iso}). Prioritize the verified records below and live Google Search results over older pre-training memory.
2. STRICT TOPIC RELEVANCE: Answer/generate ONLY content directly relevant to the user's requested topic ("${query}"). NEVER append unrelated sections (for example, do NOT insert an "Indian Defense Baseline" or military inventory section into a trade summit, diplomacy, polity, or economy topic).
3. ZERO FABRICATION: NEVER invent names of declarations, accords, treaties, joint funding frameworks, foreign ministers' meetings, or dates. If an initiative (e.g., IMEC or Global Biofuels Alliance) was launched at an earlier summit (like 2023 New Delhi G20) and was NOT newly signed/expanded at the requested summit, do NOT falsely list it as a new deliverable of the requested summit.
4. EXACT TERMINOLOGY & LEGAL STATUS: Clearly distinguish between a "Joint Statement / Interim Agreement pending legal scrubbing", an "Executive Strategic Initiative" (e.g., TRUST / former iCET), a "Plurilateral Partnership" (e.g., Quad, ACITI), and a ratified "Treaty".
5. 100% COMPLETE COVERAGE OF VERIFIED FACTS: Present EVERY SINGLE verified item, declaration, presidency handover, bilateral/multilateral agreement, alliance, sideline meeting, proposal/initiative, signatory, date, and figure relevant to "${query}" from the context below and live search results. Leave NOTHING out and never summarize away verified items.
6. OMIT ONLY UNVERIFIED SPECULATION: Never guess or fabricate non-existent deals, but NEVER omit any genuinely verified item. Distinguish accurately between a "bilateral trade target" vs. a "financial commitment", and between "proposed/unveiled by India" vs. "formally ratified treaty".`
  );

  if (localMatches.length > 0) {
    const localBlock = localMatches
      .map((m, idx) => `${idx + 1}. ${m.rendered}`)
      .join('\n\n');
    sections.push(`\n[VERIFIED CURATED KNOWLEDGE BASE MATCHES]\n${localBlock}`);
  }

  if (liveNewsItems.length > 0) {
    const newsBlock = liveNewsItems
      .map((item, idx) => `- ${item.title}${item.source ? ` (${item.source})` : ''}${item.pubDate ? ` [${item.pubDate}]` : ''}`)
      .join('\n');
    sections.push(`\n[LIVE NEWS HEADLINES (GOOGLE NEWS INDIA)]\n${newsBlock}`);
  }

  if (wikiText) {
    sections.push(`\n[WIKIPEDIA REFERENCE]\n${wikiText}`);
  }

  if (defenceBaselineText) {
    sections.push(`\n[VERIFIED INDIAN DEFENCE HARDWARE BASELINE]\n${defenceBaselineText}`);
  }

  sections.push(`\n=== END VERIFIED GROUND-TRUTH CONTEXT ===\n`);

  result.injectionText = '\n\n' + sections.join('\n');
  return result;
}

module.exports = {
  buildVerifiedGroundingContext,
  extractQueryFromPrompt,
  isDefenceHardwareQuery,
  isPureStaticScienceTopic,
  searchLocalKnowledge
};
