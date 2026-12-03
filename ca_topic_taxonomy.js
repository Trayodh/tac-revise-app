/**
 * Canonical Primary Fields taxonomy and classifier for Current Affairs.
 * Organizes granular/compound topic labels under 12 UPSC / Defence exam primary fields.
 */

const CA_PRIMARY_FIELDS = [
  { name: 'Defence & Security',      color: '#dc2626' },
  { name: 'International Relations', color: '#7c3aed' },
  { name: 'Polity & Governance',     color: '#4f46e5' },
  { name: 'Economy & Finance',       color: '#0891b2' },
  { name: 'Science & Technology',    color: '#d97706' },
  { name: 'Environment & Ecology',   color: '#059669' },
  { name: 'Social Issues & Schemes', color: '#db2777' },
  { name: 'History, Art & Culture',  color: '#92400e' },
  { name: 'Geography & Disasters',   color: '#0369a1' },
  { name: 'Awards & Appointments',   color: '#6d28d9' },
  { name: 'Sports',                  color: '#0d9488' },
  { name: 'Important Days & Themes', color: '#ec4899' }
];

const PRIMARY_FIELD_MAP = Object.fromEntries(CA_PRIMARY_FIELDS.map(f => [f.name, f]));

// Aliases that are just shorter/variant names of the exact primary field (no subtopic badge needed)
const TRIVIAL_ALIASES = new Set([
  'defence & security', 'defence', 'national security', 'defence & national security',
  'international relations', 'foreign policy', 'diplomacy',
  'polity & governance', 'polity', 'indian polity', 'governance', 'governance & polity',
  'economy & finance', 'economy', 'economic policy',
  'science & technology', 'science & tech', 'science/tech',
  'environment & ecology', 'environment', 'environment & climate change', 'environment & climate',
  'social issues & schemes', 'social issues', 'government schemes', 'government scheme',
  'history, art & culture', 'history & culture', 'art & culture',
  'geography & disasters', 'geography & disaster management',
  'awards & appointments', 'awards/honours', 'award', 'appointments',
  'sports',
  'important days & themes'
]);

function stripPriorityPrefix(rawTopic) {
  return String(rawTopic || 'General')
    .replace(/^[🔴🟠🟢\s]*(MUST KNOW|IMPORTANT|GOOD TO KNOW)\s*\|\s*/i, '')
    .trim();
}

function classifyCaPrimaryField(rawTopic, text) {
  const cleaned = stripPriorityPrefix(rawTopic);
  const t = cleaned.toLowerCase();
  const s = String(text || '').toLowerCase();

  if (PRIMARY_FIELD_MAP[cleaned]) return cleaned;

  // Important Days & Themes (explicit observances)
  if (
    t.startsWith('important days') ||
    t.startsWith('international day') ||
    t.startsWith('national education day') ||
    t.includes('important days')
  ) {
    return 'Important Days & Themes';
  }

  // Science, Health & Disaster Management -> Cyclone Akvan etc.
  if (t.includes('disaster') && (s.includes('cyclone') || s.includes('imd') || s.includes('flood') || s.includes('earthquake') || s.includes('landfall'))) {
    return 'Geography & Disasters';
  }

  // Defence & Security
  if (
    t.startsWith('defence') || t.startsWith('military') || t.startsWith('armed forces') ||
    t.startsWith('naval') || t.startsWith('coastal defence') ||
    t.startsWith('bilateral military') || t.startsWith('bilateral maritime') ||
    t.startsWith('bilateral diving') || t.startsWith('trilateral naval') ||
    t.startsWith('tri-service') || t.startsWith('air force') ||
    t.startsWith('missile') || t.startsWith('weapons') || t.startsWith('weapon ') ||
    t.startsWith('border ') || t.startsWith('aerospace & defence') ||
    t.startsWith('indian coast guard') || t.startsWith('joint exercises') ||
    t.startsWith('survey vessel') || t.startsWith('international maritime festival') ||
    t.startsWith('nuclear triad') || t.startsWith('national security') ||
    t.startsWith('internal security') || t.startsWith('submarine') ||
    t.includes('military exercise') || t.includes('ins ') || t.includes('asw ') ||
    t.includes('f414') || t.includes('su-30') || t.includes('scramjet') ||
    t.includes('mine counter-measure') || t.includes('offshore patrol') ||
    t.includes('air cushion vehicle') || t.includes('joint commanders') ||
    t.includes('squadron leader') || t.includes('operation him setu') ||
    t.includes('all-women international mount everest') ||
    t.includes('airshow') || t.includes('defence exhibition') ||
    t.includes('strategic seminar') ||
    (t.includes('humanitarian aid') && s.includes('navy'))
  ) {
    return 'Defence & Security';
  }

  // International Relations
  if (
    t.startsWith('international relations') || t.startsWith('diplomacy') ||
    t.startsWith('foreign policy') || t.startsWith('world politics') ||
    t.startsWith('world administration') || t.startsWith('bilateral visits') ||
    t.startsWith('bilateral defence diplomacy') || t.startsWith('geopolitics') ||
    t.startsWith('international summits') || t.startsWith('international peace') ||
    t.startsWith('international security') || t.startsWith('international gk') ||
    t.startsWith('india‑china lac') || t.startsWith('india-china lac')
  ) {
    return 'International Relations';
  }

  // Polity & Governance
  if (
    t.startsWith('indian polity') || t.startsWith('polity') ||
    t.startsWith('law & governance') || t.startsWith('governance') ||
    t.startsWith('constitutional') || t.startsWith('important sc verdict') ||
    t.startsWith('national legislation') || t.startsWith('national policy') ||
    t.startsWith('national affairs') || t.startsWith('indian administration') ||
    t.startsWith('civic governance') || t.startsWith('budget session')
  ) {
    return 'Polity & Governance';
  }

  // Economy & Finance
  if (
    t.startsWith('economy') || t.startsWith('economic') ||
    t.startsWith('digital economy') || t.startsWith('agriculture, economy') ||
    t.startsWith('infrastructure & transport')
  ) {
    return 'Economy & Finance';
  }

  // Science & Technology
  if (
    t.startsWith('science') || t.startsWith('space') ||
    t.startsWith('cybersecurity') || t.startsWith('scientific cooperation')
  ) {
    return 'Science & Technology';
  }

  // Environment & Ecology
  if (t.startsWith('environment') || t.startsWith('agriculture & environment')) {
    return 'Environment & Ecology';
  }

  // Sports
  if (
    t.startsWith('sports') || t === 'international sports' || t === 'domestic sports'
  ) {
    return 'Sports';
  }

  // Awards & Appointments
  if (
    t.startsWith('awards') || t.startsWith('literature awards') ||
    t === 'award' || t.startsWith('appointments') ||
    t.includes('un peacekeeping') || t.includes('dag hammarskjöld')
  ) {
    return 'Awards & Appointments';
  }

  // History, Art & Culture
  if (
    t.startsWith('history') || t.startsWith('art') ||
    t.startsWith('personalities') || t.startsWith('national commemoration') ||
    t.startsWith('national infrastructure & commemoration') ||
    t.startsWith('national infrastructure & culture')
  ) {
    return 'History, Art & Culture';
  }

  // Geography & Disasters
  if (t.startsWith('geography') || t.startsWith('humanitarian aid')) {
    return 'Geography & Disasters';
  }

  // Social Issues & Schemes
  if (
    t.startsWith('social') || t.startsWith('government scheme') ||
    t.startsWith('important scheme') || t.startsWith('education') ||
    t.startsWith('health') || t.startsWith('tribal welfare')
  ) {
    return 'Social Issues & Schemes';
  }

  // Keyword fallbacks for any future unseen AI-generated strings
  if (/defen[cs]e|military|army|navy|naval|air force|missile|drdo|border|security|exercise/i.test(t)) return 'Defence & Security';
  if (/international|diploma|foreign|bilateral|summit|geopolitic|quad|brics|asean|un\b/i.test(t)) return 'International Relations';
  if (/polity|govern|constitution|judiciar|supreme court|parliament|law|legislation/i.test(t)) return 'Polity & Governance';
  if (/econom|financ|rbi|gdp|budget|trade|fta|inflation|bank|tax|gst|market/i.test(t)) return 'Economy & Finance';
  if (/science|tech|space|isro|ai\b|quantum|cyber|digital|nuclear/i.test(t)) return 'Science & Technology';
  if (/environ|ecolog|climat|wildlif|biodivers|solar|renewable|cop\d/i.test(t)) return 'Environment & Ecology';
  if (/scheme|social|welfare|education|health|tribal|women|poverty|skill/i.test(t)) return 'Social Issues & Schemes';
  if (/histor|cultur|heritage|monument|art\b|festival|museum/i.test(t)) return 'History, Art & Culture';
  if (/geograph|disaster|cyclone|flood|earthquake|river|monsoon|climate/i.test(t)) return 'Geography & Disasters';
  if (/award|honour|prize|medal|padma|nobel|appoint/i.test(t)) return 'Awards & Appointments';
  if (/sport|olympic|cricket|hockey|chess|athletic|commonwealth|fifa/i.test(t)) return 'Sports';
  if (/important day|day\b.*theme/i.test(t)) return 'Important Days & Themes';

  return 'Polity & Governance';
}

function normalizeCaItem(item) {
  if (!item || typeof item !== 'object') return item;
  const rawTopic = item.topic || 'Polity & Governance';
  const cleaned = stripPriorityPrefix(rawTopic);
  const primary = classifyCaPrimaryField(rawTopic, item.text || item.summary || '');
  const fieldMeta = PRIMARY_FIELD_MAP[primary];

  const out = { ...item, topic: primary };
  if (fieldMeta) {
    out.topicColor = fieldMeta.color;
  }

  const cleanedLower = cleaned.toLowerCase();
  if (cleaned && cleanedLower !== primary.toLowerCase() && !TRIVIAL_ALIASES.has(cleanedLower)) {
    // Keep the specific subtopic label if not already set or if rawTopic was more specific
    if (!out.subtopic) {
      out.subtopic = cleaned;
    }
  }
  return out;
}

module.exports = {
  CA_PRIMARY_FIELDS,
  PRIMARY_FIELD_MAP,
  classifyCaPrimaryField,
  normalizeCaItem
};
