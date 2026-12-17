/**
 * update_dec17_ca.js
 * Comprehensive Current Affairs update through December 17, 2026 with deep-dive G20 Miami Summit coverage:
 * 1. Upgrades dec-2026-014 (21st G20 Miami Summit — Doral Declaration, UK 2027 Presidency, G20 DEEP/FAIR/FAST, Clean Cooking, Critical Minerals, AI Compute, ACITI, Ottawa CEPA) and adds dec-2026-018 (Interim India–US Bilateral Trade Agreement) & dec-2026-019 (DFPM-2026 & India vs SL 2nd ODI) while deduplicating latest Dec auto entries.
 * 2. Adds DFPM-2026 to military_exercises_db.js["December 2026"].
 * 3. Updates ca_data.js (CA_META, CA_VISITS_DATA, CA_FTA_DATA, CA_SPORTS_DATA) through December 17, 2026.
 */
const fs = require('fs');
const vm = require('vm');
const stringSimilarity = require('string-similarity');

// ============================================================================
// 1. UPDATE current_affairs_db.js ("December 2026")
// ============================================================================
const caCtx = { window: {} };
vm.createContext(caCtx);
vm.runInNewContext(fs.readFileSync('current_affairs_db.js', 'utf8'), caCtx);
const caDb = caCtx.window.CURRENT_AFFAIRS_DB;

const rawDec = caDb['December 2026'] || [];
// Retain existing curated dec-2026-001..017 (except dec-2026-014 which we enrich deeply below, and remove 018/019 if re-running)
const preservedCurated = rawDec.filter(x => /^dec-2026-0(0[1-9]|1[0-3]|1[5-7])$/.test(x.id || ''));
const existingAuto = rawDec.filter(x => !/^dec-2026-\d+$/.test(x.id || ''));

const DEC_EXCLUDE_RX = [
  /dhiraj seth.*slated to assume command/i,
  /india and south korea hold their 6th foreign policy/i,
  /ISRO Chairman S\.\s*Somanath/i,
  /National Military Drone Technology Centre at IIT Kanpur/i,
  /high-stakes diplomatic visit to Ottawa/i,
  /Lieutenant General Subhasis Das/i,
  /Raphe mPhibr raises Rs 200 crore/i
];

function getDecFingerprint(item) {
  const t = ((item.text || '') + ' ' + (item.quickSummary || '')).toLowerCase();
  if (/oxford economics.*gdp growth forecast/i.test(t)) return 'oxford-economics-gdp-2027';
  if (/2032 brisbane olympic.*hockey.*t20/i.test(t)) return 'brisbane-2032-hockey-cricket';
  if (/delimitation bill|electoral map redrawing/.test(t)) return 'delimitation-132-bill';
  if (/repo rate|monetary policy committee|fy27 gdp forecast upward/.test(t)) return 'rbi-mpc-dec2026';
  if (/gagan narang|hockey india|rp singh/.test(t)) return 'ioa-hockey-elections';
  if (/navy day|operation trident legacy/.test(t)) return 'navy-day-2026';
  if (/armed forces flag day/.test(t)) return 'flag-day-2026';
  if (/jagannath nayak/.test(t)) return 'drdo-jagannath-nayak';
  if (/khushboo gupta/.test(t)) return 'wg-cdr-khushboo-gupta';
  if (/raja subramani/.test(t)) return 'cds-raja-subramani';
  if (/ashok kumar lahiri/.test(t)) return 'niti-ashok-lahiri';
  if (/dweep shakti/.test(t)) return 'ex-dweep-shakti-2026';
  if (/1\.10 lakh crore|defence acquisition council/.test(t)) return 'dac-1-10-lakh-cr';
  if (/navic.*nvs-03/.test(t)) return 'navic-nvs03';
  if (/iadt-02|gaganyaan/.test(t)) return 'isro-iadt-02';
  if (/vikram-1|skyroot/.test(t)) return 'skyroot-vikram1';
  if (/mission antariksh|nasa.*moon base/.test(t)) return 'isro-nasa-antariksh';
  if (/2023 chief election commissioner|january 19, 2027/.test(t)) return 'sc-cec-act-2023';
  if (/moist heat variability.*summer monsoon/.test(t)) return 'nature-ghg-monsoon';
  return t.replace(/[^a-z0-9]/g, '').slice(0, 60);
}

const seenDecFps = new Set();
const cleanedDecAuto = [];
let autoSeq = 1;
for (const item of existingAuto) {
  const txt = item.text || '';
  if (DEC_EXCLUDE_RX.some(rx => rx.test(txt))) continue;
  const fp = getDecFingerprint(item);
  if (seenDecFps.has(fp)) continue;
  const norm = txt.replace(/\*\*/g, '').toLowerCase().trim();
  if (cleanedDecAuto.some(prev => stringSimilarity.compareTwoStrings((prev.text || '').replace(/\*\*/g, '').toLowerCase(), norm) >= 0.55)) continue;
  seenDecFps.add(fp);
  cleanedDecAuto.push({
    ...item,
    id: `dec-2026-auto-${String(autoSeq++).padStart(2, '0')}`
  });
}

const NEW_AND_ENRICHED_ITEMS = [
  {
    "id": "dec-2026-014",
    "topic": "21st G20 Miami Summit (Doral Declaration) & ACITI",
    "publicationDate": "2026-12-16",
    "originalSource": "PIB / MEA / White House",
    "relatedOfficialDocuments": "21st G20 Leaders' Summit (Miami, Dec 14–16 — Doral Declaration), UK 2027 Presidency Handover, G20 DEEP/FAIR/FAST, ACITI & Ottawa CEPA",
    "text": "The **21st G20 Leaders' Summit** concluded at **Trump National Doral in Miami, USA** (**Dec 14–16, 2026**) with the **Doral Declaration** (adopted without Brazil's endorsement) and the handover of the **2027 G20 Presidency to the United Kingdom**. Redefining GDP as ***'Growth that Delivers for People'***, PM **Narendra Modi** unveiled **G20 DEEP, G20 FAIR & G20 FAST** alongside a **Clean Cooking Partnership**, **Critical Mineral Recycling Centres**, an **AI Compute Access Partnership**, a **G20 Start-up Innovation Fund**, hosted the **1st ACITI Summit**, and sealed a **$50B India–Canada CEPA framework** in Ottawa (Dec 11–12).",
    "details": {
      "winner": "USA (2026 G20 Host), United Kingdom (2027 G20 President), India (Global South Proposals) & ACITI Partners",
      "award": "21st G20 Miami Summit — Doral Declaration & 2027 UK Presidency Handover",
      "nationality": "Multilateral (G20 — 19 Countries + EU + African Union)",
      "summary": "US-hosted summit focused on deregulation, energy abundance, and supply chains; omitted climate mandates/Ukraine; PM Modi championed human-centric growth, AI compute equity, critical minerals, and remittance/credit-rating reform."
    },
    "upscHighlights": [
      "Venue, Host & 2027 Presidency Handover: **21st G20 Leaders' Summit** held **Dec 14–16, 2026** at Trump National Doral, **Miami (Florida, USA)** under President **Donald Trump** on the theme *'Growth and Deregulation'* (*Unleashing Prosperity, Delivering Real Results*). The **2027 G20 Presidency** was formally handed over to the **United Kingdom** (2026 Troika: South Africa [2025] — USA [2026] — UK [2027]).",
      "Doral Declaration Outcomes & Divergence: Centered on regulatory modernization, sovereign energy-mix choices (*'energy abundance'*), AI sovereignty, and trade security; notably omitted traditional climate-change mandates and references to the Ukraine war, and was released **without Brazil's endorsement**.",
      "PM Modi's Three Flagship Initiatives (*'Growth that Delivers for People'*): Under *'Minimum Government, Maximum Governance'* and *'Reform, Perform, Transform'*, PM Modi proposed: (1) **G20 DEEP** (*Deregulation Exchange for Enterprise and Prosperity*), (2) **G20 FAIR** (*Fair and Accountable International Ratings* for transparent sovereign credit ratings), and (3) **G20 FAST** (*Fast, Affordable and Secure Transfers Initiative* for lower-cost remittances).",
      "Energy, Critical Minerals, AI & Trilateral Diplomacy: PM Modi also proposed a **Clean Cooking Partnership**, a **Grid Equipment Supply Chain framework**, **joint critical mineral recycling centres** in the Global South, an **AI Compute Access Partnership**, and a **G20 Start-up Innovation Fund**; hosted the **1st ACITI Leaders' Summit** (*Australia–Canada–India Technology & Innovation Partnership* for semiconductors & AI); met **Trump** & **Xi Jinping**; and earlier concluded an **India–Canada CEPA framework ($50B target, 21 pacts)** with PM **Mark Carney** in **Ottawa (Dec 11–12)**."
    ],
    "institutionalContext": "Remember G20 institutional basics: founded in 1999 (Finance Ministers) and elevated to Leaders' level in 2008; India hosted the 18th Summit (New Delhi, 2023) where the African Union became a permanent member, followed by Brazil (19th, Rio 2024), South Africa (20th, Johannesburg 2025), USA (21st, Miami 2026), and UK (22nd, 2027). G20 has NO permanent secretariat (steered by the revolving Troika).",
    "strategicImportance": "Most important Current Affairs cluster for UPSC Prelims, CDS, NDA, CAPF & AFCAT in the Dec 2026 cycle.",
    "quickSummary": "The <mark class=\"exam-target\">21st G20 Summit (Miami, Dec 14–16)</mark> adopted the <mark class=\"exam-target\">Doral Declaration</mark> (without Brazil's sign-off) and handed the <mark class=\"exam-target\">2027 Presidency to the UK</mark>. PM Modi redefined GDP as <mark class=\"exam-target\">'Growth that Delivers for People'</mark>, launching <mark class=\"exam-target\">G20 DEEP, FAIR & FAST</mark>, critical mineral/AI Compute/Clean Cooking proposals, and the <mark class=\"exam-target\">1st ACITI Summit</mark>.",
    "detailedAnalysis": "Compare PM Modi's G20 Miami acronyms carefully for MCQs: **DEEP** = Deregulation Exchange for Enterprise and Prosperity; **FAIR** = Fair and Accountable International Ratings (credit ratings); **FAST** = Fast, Affordable and Secure Transfers Initiative (remittances); **ACITI** = Australia–Canada–India Technology & Innovation Partnership.",
    "backgroundContext": "President Trump and President Xi Jinping also held their 4th bilateral meeting of 2026 in Miami on tariffs, chips, and energy cooperation.",
    "stakeholders": ["G20 Member States (USA 2026, UK 2027)", "Ministry of External Affairs (India)", "ACITI Partners (Australia, Canada, India)"],
    "relatedTopics": ["Doral Declaration & 2027 UK Presidency (Troika)", "G20 DEEP, G20 FAIR & G20 FAST", "ACITI Trilateral & India–Canada CEPA ($50B)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Consider the following statements about the 21st G20 Leaders' Summit held in Miami, USA (December 14–16, 2026):\n1. It concluded with the 'Doral Declaration' (released without Brazil's endorsement) and handed over the 2027 G20 Presidency to the United Kingdom.\n2. PM Narendra Modi proposed redefining GDP as 'Growth that Delivers for People' along with G20 DEEP (deregulation), G20 FAIR (credit ratings), and G20 FAST (remittances).\n3. On the sidelines, India hosted the inaugural ACITI Leaders' Summit alongside Australia and Canada.\nWhich of the statements given above are correct?",
      "options": [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 3,
      "explanation": "All three statements are correct regarding the 21st G20 Miami Summit (Doral Declaration, UK 2027 handover, PM Modi's G20 DEEP/FAIR/FAST proposals, and the 1st ACITI Trilateral Summit)."
    }
  },
  {
    "id": "dec-2026-018",
    "topic": "India–US Interim Trade Agreement (G20 Miami Sidelines)",
    "publicationDate": "2026-12-16",
    "originalSource": "PIB / Ministry of Commerce & USTR",
    "relatedOfficialDocuments": "Joint Statement on Interim India–US Bilateral Trade Agreement (Dec 14–15, 2026, Miami — $500B Target by 2030)",
    "text": "On the sidelines of the G20 Summit in **Miami** (**Dec 14–15, 2026**), Commerce Minister **Piyush Goyal** and US Trade Representative (USTR) **Jamieson Greer** signed a joint statement marking the substantial conclusion of an **Interim India–US Bilateral Trade Agreement** — the first phase toward a **$500 billion trade target by 2030** — setting a **17% reciprocal tariff** while exempting **1,850+ product categories** (~**$16 billion** of Indian exports) from additional duties.",
    "details": {
      "winner": "India & United States (Piyush Goyal & USTR Jamieson Greer)",
      "award": "Interim India–US Bilateral Trade Agreement (First Phase of $500B BTA)",
      "nationality": "India / United States",
      "summary": "Concluded after ~22 months of negotiations: protects sensitive dairy, poultry, GM crops, cereals & millets while opening duty relief for ~$16B Indian exports (textiles, gems/jewellery, leather, footwear, spices, basmati, marine goods)."
    },
    "upscHighlights": [
      "Signatories & Goal: Joint Statement signed by Union Commerce & Industry Minister **Piyush Goyal** and USTR **Jamieson Greer** in Miami after ~22 months of negotiations; serves as Phase-1 of a comprehensive **Bilateral Trade Agreement (BTA)** aiming for **$500 billion bilateral trade by 2030** (Mission 500, up from ~$240–250B).",
      "Tariff & Export Gains: Eligible Indian goods face a **17% reciprocal US tariff** rate, while **over 1,850 product categories** worth roughly **$16 billion** (textiles, gems & jewellery, leather, footwear, toys, machinery) receive exemptions from additional duties, alongside expanded access for **basmati rice, marine products, spices, tea, and coffee**.",
      "Red Lines Safeguarded: India excluded sensitive domestic farm and dairy products — including **dairy, meat, poultry, GM foods, core cereals, millets, fuel ethanol, and tobacco** — from tariff concessions; text next undergoes *legal scrubbing* and Cabinet clearance."
    ],
    "institutionalContext": "Adds the US Interim Trade Pact to India's landmark 2026 trade diplomacy wave alongside India–UK CETA, India–Oman CEPA, India–EU FTA conclusion, India–New Zealand FTA, and India–Canada CEPA ($50B framework).",
    "strategicImportance": "Guaranteed Economy, Trade & International Relations question for CDS, CAPF, and UPSC Prelims 2027.",
    "quickSummary": "At G20 Miami, India & the US concluded an <mark class=\"exam-target\">Interim Bilateral Trade Agreement</mark> toward a <mark class=\"exam-target\">$500B by 2030</mark> goal: sets a <mark class=\"exam-target\">17% reciprocal tariff</mark>, exempts <mark class=\"exam-target\">1,850+ categories (~$16B exports)</mark>, and shields sensitive dairy, cereals, millets & GM crops.",
    "detailedAnalysis": "Remember the distinction between tariff gains (textiles, gems/jewellery, leather, footwear, basmati, spices, marine exports) and India's red-line exclusions (**dairy, poultry, GM crops, core cereals, millets, ethanol, tobacco**).",
    "backgroundContext": "Follows the Modi–Trump Summit bilateral held on the sidelines of the 21st G20 Summit at Doral, Miami.",
    "stakeholders": ["Ministry of Commerce & Industry (Piyush Goyal)", "Office of the USTR (Jamieson Greer)", "Indian Exporters (Textiles, Gems, Agri)"],
    "relatedTopics": ["Interim India–US BTA ($500B by 2030)", "17% Reciprocal Tariff & 1,850+ Exempt Categories", "India's 2026 FTA Matrix (UK, Oman, EU, NZ, Canada, US)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "With reference to the Interim India–US Bilateral Trade Agreement Joint Statement signed on the sidelines of the 21st G20 Summit in Miami (Dec 2026), consider the following statements:\n1. It serves as Phase-1 toward a $500 billion bilateral trade target by 2030, setting a 17% reciprocal tariff rate while exempting over 1,850 product categories (~$16 billion in exports) from additional duties.\n2. India shielded sensitive sectors including dairy, poultry, GM foods, core cereals, and millets from tariff concessions.\nWhich of the statements given above is/are correct?",
      "options": ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"],
      "correct": 2,
      "explanation": "Both statements are correct. Commerce Minister Piyush Goyal and USTR Jamieson Greer concluded Phase-1 toward $500B trade by 2030 with a 17% reciprocal rate, exemptions across 1,850+ categories, and strict domestic carve-outs for dairy, millets, core cereals, and GM foods."
    }
  },
  {
    "id": "dec-2026-019",
    "topic": "Defence Financial Reforms (DFPM-2026) & Cricket",
    "publicationDate": "2026-12-17",
    "originalSource": "PIB / Ministry of Defence / BCCI",
    "relatedOfficialDocuments": "Delegation of Financial Powers to CFAs in MoD (DFPM-2026, Released Dec 17) & India vs Sri Lanka 2nd ODI (Bengaluru, Dec 16)",
    "text": "On **December 17, 2026**, Raksha Mantri **Rajnath Singh** released **DFPM-2026** (effective **Dec 21, 2026**, replacing the 2015/2018 framework), raising **Secretary (DMA)** financial powers up to **₹1,000 crore**, adding **DGQA & DGNCC**, and streamlining **>₹1.25 lakh crore** in revenue procurements with an **ECHS** schedule; meanwhile in cricket, **India beat Sri Lanka by 96 runs** in the **2nd ODI at Bengaluru (Dec 16)** led by **Rohit Sharma's 179**.",
    "details": {
      "winner": "Ministry of Defence (DFPM-2026) & Team India (Rohit Sharma 179)",
      "award": "DFPM-2026 (₹1,000 Cr DMA Delegation) & 2nd ODI Victory vs Sri Lanka",
      "nationality": "India",
      "summary": "DFPM-2026 accelerates ammunition, fuel, naval/aviation stores procurement and veteran healthcare (ECHS) while raising inherent MoD department powers to ₹10 lakh; India levelled the ODI series 1-1 in Bengaluru (397/8)."
    },
    "upscHighlights": [
      "DFPM-2026 Defence Procurement Reform (Dec 17, effective Dec 21, 2026): Released by RM Rajnath Singh replacing 2015 rules; boosts **Secretary, Department of Military Affairs (DMA)** powers up to **₹1,000 crore** for ammunition, fuel, naval stores & aviation stores.",
      "Expanded DFPM-2026 Scope: Brings **DGQA** (Directorate General of Quality Assurance) and **DGNCC** (Directorate General of National Cadet Corps) under its ambit, introduces a dedicated **Ex-Servicemen Contributory Health Scheme (ECHS)** schedule, lifts urgent inherent department powers to **₹10 lakh**, and facilitates **>₹1.25 lakh crore** in revenue-route procurement alongside DFPDS.",
      "Economy & Sports (Dec 16–17): PLFS data signalled easing unemployment (~4.7%) while SEBI proposed uniform classification for dormant/inactive demat accounts; on Dec 16 at **M. Chinnaswamy Stadium, Bengaluru**, **India (397/8) defeated Sri Lanka by 96 runs** (leveling the 3-ODI series 1–1) behind Captain **Rohit Sharma's 179 off 122 balls**."
    ],
    "institutionalContext": "Note the MoD's twin financial delegation rulebooks: **DFPDS** (Delegation of Financial Powers to Defence Services) for uniformed Service HQs and **DFPM-2026** for Competent Financial Authorities within the Ministry of Defence (including DMA, DGQA, DGNCC, and ECHS).",
    "strategicImportance": "High-yield Defence Administration / Economy question for CDS, NDA, and AFCAT.",
    "quickSummary": "RM Rajnath Singh released <mark class=\"exam-target\">DFPM-2026 (Dec 17, effective Dec 21)</mark>, boosting <mark class=\"exam-target\">DMA Secretary powers up to ₹1,000 Cr</mark>, adding DGQA/DGNCC & an ECHS schedule; on Dec 16 in Bengaluru, <mark class=\"exam-target\">Rohit Sharma's 179</mark> powered India to a 96-run win over Sri Lanka.",
    "detailedAnalysis": "Compare Capital vs Revenue Defence Procurement in exams: Capital acquisitions go via **DAC & DAP** (e.g., Dec 2's ₹1.10L Cr AoN, Draft DAP 2026); Revenue-route recurring stores (ammunition, fuel, spares, ECHS) operate under **DFPDS & DFPM-2026** (>₹1.25L Cr).",
    "backgroundContext": "Follows the 55th Vijay Diwas celebrations on December 16, 2026.",
    "stakeholders": ["Ministry of Defence & Department of Military Affairs (DMA)", "DGQA, DGNCC & ECHS", "BCCI / Indian Cricket Team"],
    "relatedTopics": ["DFPM-2026 vs DFPDS (Revenue Procurement)", "DMA (Secretary Financial Power ₹1,000 Cr) & ECHS", "India vs Sri Lanka ODI Series 2026 (Bengaluru 2nd ODI)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Medium" },
    "mcq": {
      "question": "Under the revised Delegation of Financial Powers (DFPM-2026) released by Raksha Mantri Rajnath Singh on December 17, 2026 (effective Dec 21), financial powers for the Secretary, Department of Military Affairs (DMA) were enhanced up to what limit, and which two directorates were newly brought under its ambit?",
      "options": [
        "₹500 crore; BRO and Indian Coast Guard",
        "₹1,000 crore; DGQA and DGNCC (alongside a dedicated ECHS schedule)",
        "₹2,500 crore; DRDO and DDP",
        "₹750 crore; MES and CSD"
      ],
      "correct": 1,
      "explanation": "DFPM-2026 enhances Secretary (DMA) financial powers up to ₹1,000 crore for ammunition, fuel, and naval/aviation stores, brings DGQA and DGNCC under its framework, and adds a dedicated ECHS schedule."
    }
  }
];

// Place newest items (Dec 16–17 + G20) cleanly at the top, followed by remaining Dec 1–15 curated items & clean auto entries
const orderTopIds = ['dec-2026-019', 'dec-2026-014', 'dec-2026-018'];
const othersCurated = preservedCurated.sort((a, b) => {
  // Keep 013, 015, 016, 017 above 001..012
  const rank = id => {
    const n = parseInt(id.split('-')[2], 10);
    return n >= 13 ? 100 - n : 200 + n;
  };
  return rank(a.id) - rank(b.id);
});

const topOrdered = orderTopIds.map(id => NEW_AND_ENRICHED_ITEMS.find(x => x.id === id));

caDb['December 2026'] = [
  ...topOrdered,
  ...othersCurated,
  ...cleanedDecAuto
];

fs.writeFileSync('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n`, 'utf8');
console.log(`1. Updated current_affairs_db.js — December 2026 now has ${caDb['December 2026'].length} clean items (${topOrdered.length + othersCurated.length} curated + ${cleanedDecAuto.length} deduplicated auto).`);

// ============================================================================
// 2. UPDATE military_exercises_db.js ("December 2026")
// ============================================================================
const meLive = require('./military_exercises_db.js');
const existingDecMe = (meLive['December 2026'] || []).filter(e =>
  e.exercise_name !== "DFPM-2026 (Delegation of Financial Powers for CFAs in MoD)"
);

meLive['December 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "December 17, 2026 (Effective Dec 21, 2026)",
    "exercise_name": "DFPM-2026 (Delegation of Financial Powers for CFAs in MoD)",
    "edition": "Replaces 2015 / 2018 Framework",
    "type": "Defence Governance & Procurement",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Navy", "Air", "Tri-Service", "Procurement"],
    "location": "Ministry of Defence, New Delhi",
    "strategic_significance": "Released Dec 17 by RM Rajnath Singh (effective Dec 21): enhances Secretary (DMA) powers up to ₹1,000 crore for ammunition, fuel, naval & aviation stores; brings DGQA & DGNCC under its framework; introduces a dedicated ECHS schedule; raises inherent urgent powers to ₹10 lakh; streamlines >₹1.25 lakh crore revenue-route procurements.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT Defence Administration question complementing DFPDS & Draft DAP 2026.",
    "units_and_hardware": {
      "India": ["Department of Military Affairs (DMA — ₹1,000 Cr CFA)", "DGQA, DGNCC & ECHS", ">₹1.25 Lakh Crore Revenue Procurement Stream"]
    }
  },
  ...existingDecMe
];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('2. Updated military_exercises_db.js — December 2026 now has', meLive['December 2026'].length, 'entries.');

// ============================================================================
// 3. UPDATE ca_data.js (through December 17, 2026)
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInNewContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

caDataCtx.window.CA_META.lastRefreshed = "December 17, 2026";

const G20_VISIT_ENTRY = {
  "visit": "PM Narendra Modi at 21st G20 Leaders' Summit (Miami, USA) & 1st ACITI Summit",
  "period": "December 14–16, 2026",
  "purpose": "Attended the 21st G20 Leaders' Summit at Trump National Doral, Miami hosted by US President Donald Trump ('Growth and Deregulation' — yielding the 'Doral Declaration', sans Brazil's endorsement) before handing the 2027 G20 Presidency to the United Kingdom; held bilaterals with US President Trump & met Xi Jinping.",
  "deals": "Redefined GDP as 'Growth that Delivers for People'; unveiled G20 DEEP (deregulation), G20 FAIR (credit ratings) & G20 FAST (remittances) + Clean Cooking, Grid Supply Chain, Critical Mineral Recycling Centres, AI Compute Access Partnership & G20 Start-up Innovation Fund; hosted 1st ACITI Summit (Australia–Canada–India) & sealed Interim India–US Trade Pact ($500B target)."
};

caDataCtx.window.CA_VISITS_DATA = [
  G20_VISIT_ENTRY,
  ...caDataCtx.window.CA_VISITS_DATA.filter(v => v.visit !== G20_VISIT_ENTRY.visit)
];

const US_INTERIM_FTA = {
  "partner": "United States (Interim India–US Bilateral Trade Agreement)",
  "status": "Joint Statement Signed — Legal Scrubbing & Cabinet Clearance (G20 Miami Sidelines)",
  "timeline": "December 14–15, 2026 (Signed by Piyush Goyal & USTR Jamieson Greer)",
  "keyHighlights": "First phase toward a $500B bilateral trade target by 2030: sets a 17% reciprocal US tariff on eligible Indian goods while exempting 1,850+ product categories (~$16B exports: textiles, gems, leather, footwear); shields sensitive dairy, poultry, GM foods, core cereals & millets while boosting basmati, marine, spice & coffee access."
};

caDataCtx.window.CA_FTA_DATA = [
  US_INTERIM_FTA,
  ...(caDataCtx.window.CA_FTA_DATA || []).filter(f => f.partner !== US_INTERIM_FTA.partner)
];

const NEW_SPORTS_ODI = {
  "event": "India vs Sri Lanka ODI Series 2026 (2nd ODI — Bengaluru)",
  "winner": "India (397/8) beat Sri Lanka (301 all out) by 96 runs to level series 1–1; Captain Rohit Sharma scored 179 (122 balls)",
  "country": "India / Sri Lanka",
  "placeHeld": "M. Chinnaswamy Stadium, Bengaluru (1st ODI: Visakhapatnam, Dec 13)",
  "period": "December 13–16, 2026"
};

caDataCtx.window.CA_SPORTS_DATA = [
  NEW_SPORTS_ODI,
  ...caDataCtx.window.CA_SPORTS_DATA.filter(s => s.event !== NEW_SPORTS_ODI.event)
];

const caDataOut = `// =============================================================================
// CURRENT AFFAIRS DATA — SINGLE SOURCE OF TRUTH
// =============================================================================
window.CA_META = ${JSON.stringify(caDataCtx.window.CA_META, null, 2)};

window.CA_VISITS_DATA = ${JSON.stringify(caDataCtx.window.CA_VISITS_DATA, null, 2)};

window.CA_AWARDS_DATA = ${JSON.stringify(caDataCtx.window.CA_AWARDS_DATA, null, 2)};

window.CA_FTA_DATA = ${JSON.stringify(caDataCtx.window.CA_FTA_DATA, null, 2)};

window.CA_DATES_DATA = ${JSON.stringify(caDataCtx.window.CA_DATES_DATA, null, 2)};

window.CA_SPORTS_DATA = ${JSON.stringify(caDataCtx.window.CA_SPORTS_DATA, null, 2)};
`;
fs.writeFileSync('ca_data.js', caDataOut, 'utf8');
console.log('3. Updated ca_data.js through December 17, 2026.');
