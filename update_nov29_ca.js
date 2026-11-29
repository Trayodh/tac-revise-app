/**
 * update_nov29_ca.js
 * Comprehensive Current Affairs update through November 29, 2026:
 * 1. Deduplicates & cleans noisy auto-cron entries in current_affairs_db.js (removes 2016 demonetization artifact & repeated duplicates).
 * 2. Adds 15 high-yield, exam-calibrated items (nov-2026-031 through nov-2026-045) covering November 13–29, 2026.
 * 3. Updates ca_data.js (CA_META, CA_VISITS_DATA, CA_AWARDS_DATA, CA_FTA_DATA, CA_DATES_DATA, CA_SPORTS_DATA).
 * 4. Updates military_exercises_db.js (Sea Vigil-26, Mitra Shakti 2026, Harimau Shakti 2026, Rahat Mitra 2026, NGC & Barak Procurement).
 */
const fs = require('fs');
const vm = require('vm');

// ============================================================================
// 1. LOAD & CLEAN current_affairs_db.js
// ============================================================================
const caCtx = { window: {} };
vm.createContext(caCtx);
vm.runInNewContext(fs.readFileSync('current_affairs_db.js', 'utf8'), caCtx);
const caDb = caCtx.window.CURRENT_AFFAIRS_DB;

const existingNov = caDb['November 2026'] || [];

// Separate curated nov-2026-001..030 from auto-cron items
const curatedNov1To30 = existingNov.filter(item => {
  const m = (item.id || '').match(/^nov-2026-(\d+)$/);
  if (!m) return false;
  const num = parseInt(m[1], 10);
  return num >= 1 && num <= 30;
});

// Clean & deduplicate auto-generated items (keep at most 1 best version of each genuine Nov 2026 story)
const rawAuto = existingNov.filter(item => !/^nov-2026-\d+$/.test(item.id || ''));

const EXCLUDE_PATTERNS = [
  /scrap rs\s*500\s*and\s*rs\s*1,000/i, // 2016 demonetization anniversary artifact
  /president of a services selection board/i, // misparsed ADC news
  /pioneering 'president' role/i,
  /assume presidency of a defence body/i,
  /assume a significant leadership role; total women officers/i
];

// Canonical topic keys for deduplication across the 4 cron runs
function getCanonicalFingerprint(item) {
  const t = ((item.text || '') + ' ' + (item.quickSummary || '')).toLowerCase();
  if (/inderpal singh walia/.test(t)) return 'vcas-walia';
  if (/ranbir singh lamba/.test(t)) return 'artrac-lamba';
  if (/sarvam ai/.test(t)) return 'mod-sarvam-ai';
  if (/gslv-f18|nvs-03/.test(t)) return 'isro-gslv-f18-nvs03';
  if (/rahat mitra/.test(t)) return 'ex-rahat-mitra';
  if (/tri-service electronic warfare/.test(t)) return 'tri-service-ew';
  if (/cop-?31|big cat conservation|climate multilateralism|un climate chief/.test(t)) return 'cop31-antalya';
  if (/ccpi|climate change performance index/.test(t)) return 'ccpi-2027';
  if (/sanjay malhotra/.test(t)) return 'rbi-sanjay-malhotra';
  if (/q2 gdp|7\.8%|retail inflation/.test(t)) return 'q2-gdp-inflation';
  if (/manila|asean-india|east asia summit/.test(t)) return 'pm-manila-asean';
  if (/new zealand.*fta|fta.*new zealand/.test(t)) return 'india-nz-fta';
  if (/11,000|women officers in indian armed forces/.test(t)) return 'women-officers-11000';
  if (/3,300 agniveers|naviks|ins chilka/.test(t)) return 'ins-chilka-agniveers';
  if (/nccdfi/.test(t)) return 'nccdfi-2026';
  if (/merite|aicte/.test(t)) return 'aicte-merite';
  if (/space sector|space sovereignty|four functional launch pads/.test(t)) return 'isro-space-reforms';
  if (/cash transaction reporting|30 million/.test(t)) return 'finmin-cash-threshold';
  if (/belarus/.test(t)) return 'csir-belarus';
  if (/sc\/st micro and small/.test(t)) return 'msme-sc-st-roundtable';
  if (/winter session|delimitation|women's reservation/.test(t)) return 'parliament-winter-session';
  if (/sunil lanba|theatre commands/.test(t)) return 'theatre-commands-lanba';
  if (/agnipath/.test(t)) return 'agnipath-review';
  if (/aatmanirbharta/.test(t)) return 'armed-forces-aatmanirbharta';
  return t.replace(/[^a-z0-9]/g, '').slice(0, 60);
}

const seenFingerprints = new Set();
const cleanedAuto = [];
let autoIdx = 1;
for (const item of rawAuto) {
  const txt = item.text || '';
  if (EXCLUDE_PATTERNS.some(rx => rx.test(txt))) continue;
  const fp = getCanonicalFingerprint(item);
  if (seenFingerprints.has(fp)) continue;
  seenFingerprints.add(fp);
  cleanedAuto.push({
    ...item,
    id: `nov-2026-auto-${String(autoIdx++).padStart(2, '0')}`
  });
}

// ============================================================================
// 2. CURATED HIGH-YIELD ITEMS FOR NOVEMBER 13–29, 2026 (nov-2026-031 to 045)
// ============================================================================
const NOV_13_TO_29_ITEMS = [
  {
    "id": "nov-2026-031",
    "topic": "Coastal Defence & Naval Operations",
    "publicationDate": "2026-11-19",
    "originalSource": "PIB / Indian Navy",
    "relatedOfficialDocuments": "5th Edition of Pan-India Coastal Defence Exercise 'Sea Vigil-26'",
    "text": "The **Indian Navy** coordinated the **5th edition** of the pan-India coastal defence exercise **'Sea Vigil-26'** from **November 11 to 19, 2026**, spanning India's entire **11,098 km coastline** and **Exclusive Economic Zone (EEZ)** across all coastal states and Union Territories.",
    "details": {
      "winner": "Indian Navy, Indian Coast Guard & Coastal Security Agencies",
      "award": "Exercise Sea Vigil-26 (5th Edition)",
      "nationality": "India (All Coastal States, UTs & Island Territories)",
      "summary": "Biennial two-phase coastal security mega-drill (CDSRE readiness audit + tactical Sea Phase) testing post-26/11 maritime defence architecture as a precursor to TROPEX."
    },
    "upscHighlights": [
      "Two-Phase Architecture: Conducted in two distinct stages — the **Coastal Defence and Security Readiness Evaluation (CDSRE)** phase (Nov 11–17) involving physical vulnerability audits of ports, oil rigs, and lighthouses, followed by an intensive **Sea Phase** (Nov 18–19).",
      "Multi-Agency Synergy: Brought together the Indian Navy, Indian Coast Guard, Coastal Police, Customs, CISF, Port Authorities, Ministry of Ports, Shipping & Waterways, and fishing communities (*Sagar Prahari Bal*).",
      "Strategic Origin & Progression: Conceptualized in **2019** after the 2008 Mumbai (26/11) attacks to validate the coastal security apparatus across India's maritime zones; serves as the **build-up to the Theatre Level Operational Readiness Exercise (TROPEX)**."
    ],
    "institutionalContext": "Operates alongside the Information Management and Analysis Centre (IMAC, Gurugram) and National Command Control Communication and Intelligence (NC3I) network.",
    "strategicImportance": "Core Maritime Security & Coastal Defence question for CDS, NDA, AFCAT, and CAPF.",
    "quickSummary": "The Indian Navy led the 5th edition of pan-India coastal defence drill <mark class=\"exam-target\">Sea Vigil-26</mark> (Nov 11–19, 2026) across India's entire coastline and EEZ in two phases (<mark class=\"exam-target\">CDSRE + Sea Phase</mark>), serving as a precursor to <mark class=\"exam-target\">TROPEX</mark>.",
    "detailedAnalysis": "Distinguish India's major naval readiness exercises: (1) **Sea Vigil** — biennial pan-India coastal defence & security drill (initiated 2019); (2) **TROPEX** — Indian Navy's largest biennial theatre-level operational readiness war game; and (3) **MILAN** — multilateral friendly foreign navy exercise hosted at Visakhapatnam.",
    "backgroundContext": "Includes island territories of Andaman & Nicobar (under India's only Tri-Service operational command, ANC) and Lakshadweep.",
    "stakeholders": [
      "Indian Navy & Indian Coast Guard",
      "Ministry of Ports, Shipping & Waterways",
      "State Marine Police, Customs & CISF"
    ],
    "relatedTopics": [
      "Exercise Sea Vigil-26 vs TROPEX",
      "Post-26/11 Coastal Security Architecture (NC3I / IMAC)",
      "Sagar Prahari Bal"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "High",
      "UPSC": "Medium"
    },
    "mcq": {
      "question": "Consider the following statements regarding Exercise 'Sea Vigil-26', conducted in November 2026:\n1. It is the 5th edition of the pan-India coastal defence exercise coordinated by the Indian Navy across India's entire coastline and Exclusive Economic Zone (EEZ).\n2. It was executed in two phases: the Coastal Defence and Security Readiness Evaluation (CDSRE) phase followed by a tactical Sea Phase.\n3. It serves as a key operational build-up to the Indian Navy's Theatre Level Operational Readiness Exercise (TROPEX).\nWhich of the statements given above are correct?",
      "options": [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 3,
      "explanation": "All three statements are correct. Sea Vigil-26 (5th edition, Nov 11–19, 2026) spanned India's entire coastline and EEZ in two phases (CDSRE + Sea Phase) as a multi-agency coastal security validation ahead of TROPEX."
    }
  },
  {
    "id": "nov-2026-032",
    "topic": "Bilateral Military Exercises",
    "publicationDate": "2026-11-26",
    "originalSource": "PIB / Ministry of Defence",
    "relatedOfficialDocuments": "12th Edition of India–Sri Lanka Joint Military Exercise 'MITRA SHAKTI 2026'",
    "text": "The **12th edition** of the India–Sri Lanka joint military exercise **'MITRA SHAKTI 2026'** was conducted from **November 13 to 26, 2026**, at the **Army Training School in Maduru Oya, Sri Lanka**, featuring a **170-member Indian Armed Forces contingent** led by the **Rajputana Rifles** alongside **Indian Air Force** personnel.",
    "details": {
      "winner": "Indian Army (Rajputana Rifles) & IAF + Sri Lanka Army & Air Force",
      "award": "Exercise MITRA SHAKTI 2026 (12th Edition — Maduru Oya)",
      "nationality": "India & Sri Lanka",
      "summary": "Annual bilateral counter-terrorism and sub-conventional warfare exercise under UN Chapter VII mandate featuring urban patrolling, convoy protection, and combined arms drills."
    },
    "upscHighlights": [
      "Venue & Contingent: Held at **Army Training School, Maduru Oya (Sri Lanka)** (Nov 13–26); Indian side represented primarily by a battalion of the **Rajputana Rifles** along with IAF personnel.",
      "Tactical Scope: Joint sub-conventional and counter-terrorism operations in semi-urban terrain under **Chapter VII of the UN Mandate**, covering urban patrolling, roadblock drills, convoy protection, and area ambush tactics.",
      "India–Sri Lanka Exercise Pair (Exam Staple): **MITRA SHAKTI** = Bilateral Army (+ Air) Exercise; **SLINEX** = Bilateral Naval Exercise."
    ],
    "institutionalContext": "Reinforces India's 'Neighbourhood First' and SAGAR / MAHASAGAR maritime-security outreach with Sri Lanka.",
    "strategicImportance": "High-frequency CDS/NDA/AFCAT bilateral exercise question.",
    "quickSummary": "The 12th edition of India–Sri Lanka joint exercise <mark class=\"exam-target\">MITRA SHAKTI 2026</mark> took place at <mark class=\"exam-target\">Maduru Oya, Sri Lanka</mark> (Nov 13–26), led by the <mark class=\"exam-target\">Rajputana Rifles</mark> and IAF.",
    "detailedAnalysis": "Do not confuse similar-sounding 'Shakti' exercises in UPSC exams: (1) **Mitra Shakti** = India–Sri Lanka (Army); (2) **Garud Shakti** = India–Indonesia (Special Forces); (3) **Harimau Shakti** = India–Malaysia (Army); (4) **Shakti** = India–France (Army); (5) **Samudra Shakti** = India–Indonesia (Navy); (6) **Udara Shakti** = India–Malaysia (Air Force).",
    "backgroundContext": "The 11th edition was held in Belagavi (Karnataka), alternating between India and Sri Lanka.",
    "stakeholders": [
      "Indian Army (Rajputana Rifles) & Indian Air Force",
      "Sri Lanka Army & Sri Lanka Air Force"
    ],
    "relatedTopics": [
      "Exercise Mitra Shakti vs SLINEX",
      "Shakti-Named Military Exercises Matrix",
      "Neighbourhood First Policy"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "Medium",
      "UPSC": "Medium"
    },
    "mcq": {
      "question": "Which of the following pairs of Bilateral Military Exercises and Partner Countries is/are correctly matched?\n1. Exercise MITRA SHAKTI 2026 (Maduru Oya) — India and Sri Lanka\n2. Exercise HARIMAU SHAKTI 2026 (Ipoh) — India and Malaysia\n3. Exercise GARUD SHAKTI 2026 (Jakarta) — India and Thailand\nSelect the correct answer using the code given below:",
      "options": [
        "1 only",
        "1 and 2 only",
        "2 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 1,
      "explanation": "Pairs 1 and 2 are correctly matched: Mitra Shakti (India–Sri Lanka, Nov 13–26 at Maduru Oya) and Harimau Shakti (India–Malaysia, Nov 19–30 at Ipoh). Pair 3 is incorrect because Garud Shakti is conducted between India and Indonesia (India–Thailand is Exercise Maitree)."
    }
  },
  {
    "id": "nov-2026-033",
    "topic": "Bilateral Military Exercises",
    "publicationDate": "2026-11-19",
    "originalSource": "PIB / Ministry of Defence",
    "relatedOfficialDocuments": "6th Edition of India–Malaysia Joint Military Exercise 'HARIMAU SHAKTI 2026'",
    "text": "The **6th edition** of the India–Malaysia joint military exercise **'HARIMAU SHAKTI 2026'** commenced on **November 19, 2026** (running through November 30) in **Ipoh, Malaysia**, with **120 personnel each** from the **Indian Army** and the **Royal Malaysian Army** focusing on **UAS, Counter-UAS, and Manned-Unmanned Teaming (MUM-T)**.",
    "details": {
      "winner": "Indian Army & Royal Malaysian Army",
      "award": "Exercise HARIMAU SHAKTI 2026 (6th Edition — Ipoh, Malaysia)",
      "nationality": "India & Malaysia",
      "summary": "Jungle and semi-urban counter-terrorism bilateral drill integrating modern Unmanned Aerial Systems (UAS), Counter-UAS, Manned-Unmanned Teaming (MUM-T), and Counter-IED tactics."
    },
    "upscHighlights": [
      "Venue & Strength: Held at **Ipoh, Perak, Malaysia** (Nov 19–30, 2026) with **120 troops** from each army.",
      "Modern Battlefield Tech Focus: Unlike traditional jungle drills, the 2026 edition emphasized **Unmanned Aerial Systems (UAS)**, **Counter-UAS (C-UAS)**, **Manned-Unmanned Teaming (MUM-T)**, and **Counter-IED (C-IED)** operations under UN Chapter VII.",
      "India–Malaysia Defence Matrix: **Harimau Shakti** (Army — 'Harimau' means Tiger in Malay), **Udara Shakti** (Air Force — Su-30MKI & RMAF Su-30MKM), and **Samudra Laksamana** (Navy)."
    ],
    "institutionalContext": "Deepens India's Act East Policy defence engagement with ASEAN member Malaysia.",
    "strategicImportance": "Guaranteed match-the-following / pair-based question for CDS, NDA, and AFCAT.",
    "quickSummary": "The 6th India–Malaysia Army exercise <mark class=\"exam-target\">HARIMAU SHAKTI 2026</mark> is underway at <mark class=\"exam-target\">Ipoh, Malaysia</mark> (Nov 19–30), integrating <mark class=\"exam-target\">UAS, Counter-UAS, and Manned-Unmanned Teaming (MUM-T)</mark>.",
    "detailedAnalysis": "Note how recent 2026 bilateral exercises (Vajra Prahar, Poorvi Prahar, Harimau Shakti) uniformly prioritize drone warfare, swarm/FPV drones, and C-UAS air-defence integration at the tactical infantry level.",
    "backgroundContext": "The 5th edition was conducted at Umroi Cantonment, Meghalaya.",
    "stakeholders": [
      "Indian Army",
      "Royal Malaysian Army"
    ],
    "relatedTopics": [
      "Exercise Harimau Shakti vs Udara Shakti vs Samudra Laksamana",
      "Manned-Unmanned Teaming (MUM-T) & Counter-UAS",
      "Act East Policy"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "Medium",
      "UPSC": "Medium"
    },
    "mcq": {
      "question": "Exercise 'Harimau Shakti 2026' (6th edition, November 2026), featuring joint drills on Manned-Unmanned Teaming (MUM-T) and Counter-UAS operations, was held at Ipoh between India and which country?",
      "options": [
        "Indonesia",
        "Malaysia",
        "Singapore",
        "Vietnam"
      ],
      "correct": 1,
      "explanation": "Harimau Shakti is the bilateral Army exercise between India and Malaysia ('Harimau' means Tiger in Malay). Its 6th edition was held in Ipoh, Malaysia from November 19 to 30, 2026."
    }
  },
  {
    "id": "nov-2026-034",
    "topic": "Defence Acquisitions & Naval Modernisation",
    "publicationDate": "2026-11-18",
    "originalSource": "PIB / Ministry of Defence",
    "relatedOfficialDocuments": "MoD Contracts for 8 Next-Generation Corvettes (₹53,866.50 Cr), Barak Upgrade (₹1,976.40 Cr) & Draft DAP 2026",
    "text": "In November 2026, the **Ministry of Defence (MoD)** advanced major naval modernization initiatives: signing **₹53,866.50 crore** contracts with **GRSE Kolkata (5)** and **GSL Goa (3)** for **8 Next-Generation Corvettes (NGCs)**, inking a **₹1,976.40 crore** contract with **Israel Aerospace Industries (IAI)** on **November 18** to upgrade **Barak Point Defence Missile Systems**, and unveiling the **Draft Defence Acquisition Procedure (DAP) 2026**.",
    "details": {
      "winner": "Indian Navy / GRSE Kolkata, GSL Goa & IAI Israel",
      "award": "8 Next-Generation Corvettes (NGC), Barak Upgrade & Draft DAP 2026",
      "nationality": "India / Israel",
      "summary": "Massive indigenous naval shipbuilding push alongside Barak point-defence modernization and Draft DAP 2026 raising Buy (Indian-IDDM) indigenous content to 60%."
    },
    "upscHighlights": [
      "8 Next-Generation Corvettes (₹53,866.50 Cr): **Garden Reach Shipbuilders & Engineers (GRSE), Kolkata** will build **5 NGCs** and **Goa Shipyard Limited (GSL)** will build **3 NGCs** for anti-surface, ASW, and maritime strike roles.",
      "Barak Point Defence Upgrade (Nov 18, 2026 — ₹1,976.40 Cr): Signed with **Israel Aerospace Industries (IAI)** for hardware/software modernization and obsolescence management of Barak point-defence SAM systems on Indian Navy warships.",
      "Draft DAP 2026 Key Reform: Proposes raising indigenous content under **Buy (Indian-IDDM)** to **60%**, widening private-sector missile manufacturing, and earmarking **25% of the defence R&D budget** for private industry, MSMEs, and academia."
    ],
    "institutionalContext": "Supports the Indian Navy's target of becoming a fully Aatmanirbhar 175+ ship blue-water force by 2035–2047.",
    "strategicImportance": "High-probability Defence Acquisitions & Indigenisation question for CDS, NDA, and AFCAT.",
    "quickSummary": "MoD signed contracts worth <mark class=\"exam-target\">₹53,866.50 crore</mark> with <mark class=\"exam-target\">GRSE (5) & GSL (3)</mark> for 8 Next-Generation Corvettes, <mark class=\"exam-target\">₹1,976.40 crore</mark> with IAI (Nov 18) for Barak upgrades, and advanced <mark class=\"exam-target\">Draft DAP 2026</mark> (60% IDDM content).",
    "detailedAnalysis": "Note the shipbuilding split across Indian Defence PSUs: **MDL Mumbai** (Project 15B destroyers, Project 17A frigates, Scorpene submarines), **GRSE Kolkata** (5 NGCs, Survey Vessels Large like INS Sandhayak & Nirdeshak, ASW-SWC), **GSL Goa** (3 NGCs, Triput/Project 1135.6 frigates, Coast Guard OPVs/FPVs), and **CSL Kochi** (INS Vikrant, ASW-SWC INS Mangrol).",
    "backgroundContext": "Follows Raksha Mantri Rajnath Singh's Jaisalmer review (Nov 3) targeting ₹3 lakh crore in annual defence production and ₹50,000 crore in defence exports by 2029.",
    "stakeholders": [
      "Ministry of Defence & Indian Navy",
      "GRSE Kolkata & Goa Shipyard Limited (GSL)",
      "Israel Aerospace Industries (IAI)"
    ],
    "relatedTopics": [
      "Next-Generation Corvettes (NGC)",
      "Draft Defence Acquisition Procedure (DAP) 2026",
      "Barak Point Defence Missile System"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "High",
      "UPSC": "Medium"
    },
    "mcq": {
      "question": "With reference to India's November 2026 naval procurement and policy milestones, consider the following statements:\n1. Contracts for eight indigenous Next-Generation Corvettes (NGCs) were split between Garden Reach Shipbuilders & Engineers (GRSE — 5 ships) and Goa Shipyard Limited (GSL — 3 ships).\n2. On November 18, 2026, the Ministry of Defence signed a contract with Israel Aerospace Industries (IAI) to upgrade the Barak Point Defence Missile System deployed on Indian Navy warships.\n3. Draft DAP 2026 proposes raising the indigenous content threshold under the Buy (Indian-IDDM) category to 60%.\nWhich of the statements given above are correct?",
      "options": [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 3,
      "explanation": "All three statements are correct. GRSE (5) and GSL (3) are building the 8 NGCs under a ₹53,866.50 Cr contract; MoD signed the ₹1,976.40 Cr Barak upgrade deal with IAI on Nov 18, 2026; and Draft DAP 2026 proposes raising Buy (Indian-IDDM) indigenous content to 60%."
    }
  },
  {
    "id": "nov-2026-035",
    "topic": "Armed Forces Milestones & Defence R&D",
    "publicationDate": "2026-11-29",
    "originalSource": "PIB / Ministry of Defence",
    "relatedOfficialDocuments": "INA Ezhimala POP (Nov 28), 151st NDA POP & 15th DIAT Convocation (Nov 29), 66th NDC Valedictory (Nov 26) & Pralay Trial",
    "text": "On **November 28–29, 2026**, **President Droupadi Murmu** reviewed the Autumn Term Passing Out Parade (POP) at the **Indian Naval Academy (INA), Ezhimala (Kerala)** (427 trainees including 69 women), while **Raksha Mantri Rajnath Singh** reviewed the **151st Course POP** at **NDA Khadakwasla** and addressed the **15th Convocation of DIAT Pune** (Nov 29).",
    "details": {
      "winner": "INA Ezhimala, NDA Khadakwasla, DIAT Pune & NDC New Delhi",
      "award": "Autumn Term 2026 Passing Out Parades & Defence R&D Milestones",
      "nationality": "India (with 18 International Trainees from 9 Friendly Nations)",
      "summary": "Key end-November Armed Forces leadership addresses highlighting maritime security, hybrid/cyber warfare (66th NDC), AI/quantum defence R&D at DIAT, and DRDO Pralay / INS Sahyadri at Malabar."
    },
    "upscHighlights": [
      "INA Ezhimala POP (Nov 28, 2026): Reviewed by Supreme Commander **President Droupadi Murmu**; **427 trainees** passed out, including **69 women** and **18 international trainees from 9 friendly foreign countries**.",
      "NDA Khadakwasla 151st Course & DIAT Pune 15th Convocation (Nov 29, 2026): Raksha Mantri Rajnath Singh called for transforming **DIAT (Defence Institute of Advanced Technology, Pune)** into a modern-day *'Takshashila'* in **AI, Quantum Computing, Autonomous Systems & Cybersecurity**.",
      "Other Key Nov 2026 Defence Milestones: **66th NDC Valedictory** (Nov 26, New Delhi — hybrid warfare & cyber security); **DRDO 'Pralay' quasi-ballistic missile** user-evaluation flight test (Nov 5, Dr APJ Abdul Kalam Island, Odisha); **INS Sahyadri** at **Exercise Malabar 2026** (Yokosuka, Japan); **NCC OTA Kamptee** ANO passing out parade (Nov 28) & **INS Chilka** passing out 3,300+ Agniveers & Naviks (Nov 13)."
    ],
    "institutionalContext": "INA Ezhimala (Kannur, Kerala) is Asia's largest naval academy; DIAT (Girinagar, Pune) is a Deemed University under DRDO / Department of Defence R&D.",
    "strategicImportance": "Essential Armed Forces institutions, academies, and missile knowledge for NDA, CDS, AFCAT, and SSB interviews.",
    "quickSummary": "President Murmu reviewed <mark class=\"exam-target\">INA Ezhimala's</mark> Autumn POP (427 trainees, 69 women) on Nov 28; RM Rajnath Singh reviewed <mark class=\"exam-target\">NDA Khadakwasla's 151st Course POP</mark> and <mark class=\"exam-target\">DIAT Pune's 15th Convocation</mark> on Nov 29.",
    "detailedAnalysis": "Match the premier Armed Forces training academies to their locations (frequent AFCAT/NDA/CDS static-GK question): **NDA** — Khadakwasla (Pune); **IMA** — Dehradun; **INA** — Ezhimala (Kannur, Kerala); **AFA** — Dundigal (Hyderabad); **OTA** — Chennai & Gaya; **NCC OTA** — Kamptee (Nagpur) & Gwalior (Women); **NDC** — New Delhi.",
    "backgroundContext": "Follows the November 2026 report that women officers in the Indian Armed Forces have crossed 11,000 across Army, Navy, and Air Force.",
    "stakeholders": [
      "President of India & Ministry of Defence",
      "Indian Naval Academy (Ezhimala) & NDA (Khadakwasla)",
      "DIAT Pune & DRDO"
    ],
    "relatedTopics": [
      "Armed Forces Training Academies & Locations",
      "Pralay Quasi-Ballistic Missile & Malabar 2026",
      "Women in the Indian Armed Forces (11,000+ Officers)"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "Medium",
      "UPSC": "Medium"
    },
    "mcq": {
      "question": "Which premier defence R&D institution in Pune was addressed by Raksha Mantri Rajnath Singh at its 15th Convocation on November 29, 2026, calling to transform it into a modern-day 'Takshashila' for AI, quantum, and autonomous defence tech?",
      "options": [
        "College of Military Engineering (CME), Dapodi",
        "Armed Forces Medical College (AFMC), Pune",
        "Defence Institute of Advanced Technology (DIAT), Girinagar",
        "Armament Research and Development Establishment (ARDE), Pashan"
      ],
      "correct": 2,
      "explanation": "On November 29, 2026, Raksha Mantri Rajnath Singh addressed the 15th Convocation of the Defence Institute of Advanced Technology (DIAT) in Pune and laid the foundation stone for a new Academic Block."
    }
  },
  {
    "id": "nov-2026-036",
    "topic": "Environment, Climate Diplomacy & Summits",
    "publicationDate": "2026-11-22",
    "originalSource": "UNFCCC / PIB (MoEFCC)",
    "relatedOfficialDocuments": "UNFCCC COP31 Summit in Antalya, Türkiye (Nov 9–22, 2026) & Climate Change Performance Index (CCPI) 2027",
    "text": "The **31st UN Climate Change Conference (UNFCCC COP31)** held in **Antalya, Türkiye** from **November 9 to 22, 2026**, concluded **without an overarching consensus cover decision** due to sharp divisions over fossil-fuel phase-out language and climate finance, while advancing parallel **Just Transition** and global electrification tracks; India also placed **28th** in **CCPI 2027**.",
    "details": {
      "winner": "UNFCCC COP31 (Antalya, Türkiye) & CCPI 2027",
      "award": "COP31 Climate Summit Outcome & India's Climate Diplomacy",
      "nationality": "International / India",
      "summary": "COP31 ended without a Presidency cover pact amid fossil-fuel disputes, while India championed Big Cat Conservation as climate mitigation and a country-specific Just Transition Mechanism."
    },
    "upscHighlights": [
      "COP31 Venue & Outcome (Nov 9–22, 2026): Hosted in **Antalya, Türkiye** (Mediterranean coast); ended without a formal cover consensus due to disagreements over explicit fossil fuel (coal, oil, gas) phase-out wording and finance obligations.",
      "India's Stance at COP31: Advocated **Big Cat Conservation** (building on the International Big Cat Alliance — IBCA) as a nature-based climate mitigation tool and demanded a **country-specific Just Transition Mechanism** tailored to developing economies.",
      "CCPI 2027 (Released on COP31 Sidelines): **India slipped 5 places to 28th rank** (retaining an overall 'Medium' performance rating), while the top 3 ranks remained vacant as no nation met 'Very High' criteria."
    ],
    "institutionalContext": "Follows UNFCCC COP29 (Baku, 2024) and COP30 (Belém, Brazil, 2025). India's IBCA covers 7 big cats: Tiger, Lion, Leopard, Snow Leopard, Puma, Jaguar, and Cheetah.",
    "strategicImportance": "Top-tier Environment & International Summits question for UPSC, CDS, NDA, and CAPF.",
    "quickSummary": "<mark class=\"exam-target\">UNFCCC COP31</mark> in <mark class=\"exam-target\">Antalya, Türkiye</mark> (Nov 9–22, 2026) ended without a cover consensus over fossil-fuel phase-out disputes; India pitched <mark class=\"exam-target\">Big Cat Conservation</mark> & country-specific Just Transition, and ranked <mark class=\"exam-target\">28th</mark> in <mark class=\"exam-target\">CCPI 2027</mark>.",
    "detailedAnalysis": "Memorize the recent UNFCCC COP sequence and key India initiatives: **COP28** (Dubai, 2023), **COP29** (Baku, 2024), **COP30** (Belém, Brazil, 2025), and **COP31** (Antalya, Türkiye, Nov 2026). Note why CCPI leaves ranks 1–3 empty: Germanwatch, NewClimate Institute & CAN reserve the top three slots for countries on a full Paris-1.5°C pathway.",
    "backgroundContext": "Parallel Action Agenda initiatives at Antalya focused on adaptation finance, resilience, and clean electrification targets.",
    "stakeholders": [
      "UNFCCC & COP31 Presidency (Türkiye)",
      "Ministry of Environment, Forest and Climate Change (MoEFCC)",
      "International Big Cat Alliance (IBCA)"
    ],
    "relatedTopics": [
      "UNFCCC COP31 (Antalya, Türkiye)",
      "Climate Change Performance Index (CCPI) 2027",
      "International Big Cat Alliance (7 Big Cats)"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "Medium",
      "CAPF": "High",
      "UPSC": "High"
    },
    "mcq": {
      "question": "Consider the following statements regarding UNFCCC COP31 and the Climate Change Performance Index (CCPI) 2027 in November 2026:\n1. UNFCCC COP31 was hosted in Antalya, Türkiye, and concluded without an overarching consensus cover decision amid divisions over fossil-fuel phase-out language and climate finance.\n2. At COP31, India advocated big cat conservation as a nature-based climate mitigation tool and sought a country-specific Just Transition Mechanism.\n3. In CCPI 2027 released on the sidelines of COP31, India ranked 28th globally.\nWhich of the statements given above are correct?",
      "options": [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 3,
      "explanation": "All three statements are correct. COP31 in Antalya (Nov 9–22, 2026) ended without a cover consensus; India championed Big Cat Conservation and country-specific Just Transition; and India ranked 28th in CCPI 2027."
    }
  },
  {
    "id": "nov-2026-037",
    "topic": "International Relations & Bilateral Diplomacy",
    "publicationDate": "2026-11-23",
    "originalSource": "MEA / PMO India",
    "relatedOfficialDocuments": "PM Modi State Visit to Manila, Philippines (Nov 16–17) & Nepal PM Balendra Shah Visit to India (Nov 22–23)",
    "text": "Prime Minister **Narendra Modi** undertook a state visit to **Manila, Philippines** (**November 16–17, 2026**) for the **ASEAN–India and East Asia Summits**, followed by hosting **Nepal's Prime Minister Balendra Shah** on a state visit to India (**November 22–23, 2026**).",
    "details": {
      "winner": "India–Philippines / ASEAN & India–Nepal",
      "award": "PM Modi Manila Visit (Nov 16–17) & Nepal PM Balendra Shah India Visit (Nov 22–23)",
      "nationality": "India, Philippines & Nepal",
      "summary": "Reinforced ASEAN centrality under India's Act East Policy (Manila) and deepened energy, connectivity, and neighbourhood ties with Nepal's new Prime Minister Balendra Shah."
    },
    "upscHighlights": [
      "PM Modi in Manila, Philippines (Nov 16–17, 2026): Reaffirmed **ASEAN Centrality** in the Indo-Pacific under India's **Act East Policy** and **MAHASAGAR/IPOI** frameworks during the ASEAN–India and East Asia Summits (note: Philippines is also the first export buyer of India's **BrahMos** supersonic cruise missile).",
      "Nepal PM Balendra Shah's State Visit to India (Nov 22–23, 2026): High-level bilateral talks under India's **'Neighbourhood First'** policy covering cross-border hydropower, digital public infrastructure (UPI), transit, and border trade.",
      "Indo-Nepal Static Context: India shares a **1,751 km** open border with 5 Indian states (**Uttarakhand, Uttar Pradesh, Bihar, West Bengal, Sikkim**) guarded by the **Sashastra Seema Bal (SSB)**."
    ],
    "institutionalContext": "Demonstrates twin diplomatic priorities in November 2026: Indo-Pacific Act East engagement (Manila) and Neighbourhood First connectivity (Kathmandu).",
    "strategicImportance": "High-yield Bilateral Visits & International Relations question for CDS, NDA, and AFCAT.",
    "quickSummary": "PM Modi visited <mark class=\"exam-target\">Manila, Philippines</mark> (Nov 16–17, 2026) for the ASEAN-India & East Asia Summits, and hosted Nepal PM <mark class=\"exam-target\">Balendra Shah</mark> in New Delhi (Nov 22–23, 2026).",
    "detailedAnalysis": "Remember the 5 Indian states bordering Nepal (1,751 km): **SUBBU** — Sikkim, Uttar Pradesh, Bihar, Bengal (West), Uttarakhand; and remember that **Sashastra Seema Bal (SSB)** guards both the Indo-Nepal and Indo-Bhutan borders.",
    "backgroundContext": "The Philippines chairs ASEAN 2026, hosting the ASEAN-India and East Asia Summits in Manila.",
    "stakeholders": [
      "Prime Minister Narendra Modi & MEA",
      "ASEAN & East Asia Summit Member States (Philippines)",
      "Government of Nepal (PM Balendra Shah)"
    ],
    "relatedTopics": [
      "Act East Policy & ASEAN Centrality",
      "Neighbourhood First Policy (India–Nepal)",
      "India–Philippines BrahMos Partnership"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "High",
      "UPSC": "High"
    },
    "mcq": {
      "question": "In November 2026, Prime Minister Narendra Modi visited Manila for the ASEAN–India and East Asia Summits, and later hosted which neighbouring country's Prime Minister, Balendra Shah, on a state visit to India?",
      "options": [
        "Bhutan",
        "Nepal",
        "Sri Lanka",
        "Maldives"
      ],
      "correct": 1,
      "explanation": "Prime Minister Narendra Modi visited Manila, Philippines (Nov 16–17, 2026) and subsequently hosted Nepal's Prime Minister Balendra Shah on a state visit to India on November 22–23, 2026."
    }
  },
  {
    "id": "nov-2026-038",
    "topic": "Economy, Trade & Monetary Policy",
    "publicationDate": "2026-11-27",
    "originalSource": "RBI / PIB / Ministry of Commerce",
    "relatedOfficialDocuments": "India–New Zealand FTA Implementation (Nov 16) & RBI Governor Sanjay Malhotra Address at SME Finance Summit (Nov 27)",
    "text": "The **India–New Zealand Free Trade Agreement (FTA)** (in force since Oct 20, 2026) rolled out expanded post-study work rights for Indian graduates on **November 16, 2026** following NZ Parliamentary clearance, while **26th RBI Governor Sanjay Malhotra** (Nov 27) urged MSMEs to harness **$685 billion in AI potential** and utilize India's expanding FTA network.",
    "details": {
      "winner": "India–New Zealand FTA & Reserve Bank of India",
      "award": "India-NZ FTA Operationalisation & RBI MSME AI Blueprint",
      "nationality": "India / New Zealand",
      "summary": "India-NZ FTA unlocked new visa/tariff benefits in Nov 2026; RBI Governor Sanjay Malhotra flagged FTA underutilisation & AI adoption; India's Q2 FY27 GDP estimated at 7.8% and Forex at ~$705.34B."
    },
    "upscHighlights": [
      "India–New Zealand FTA Milestones: Entered into force on **October 20, 2026**; New Zealand Parliament cleared implementation measures on **Nov 13** and activated expanded post-study work visas on **Nov 16, 2026**.",
      "RBI Governor Sanjay Malhotra (26th RBI Governor): Addressing the **SME Finance & Investment Summit in Mumbai (Nov 27, 2026)**, projected up to **$685 billion** economic value from AI adoption in MSMEs and noted Indian firms underutilise existing FTAs.",
      "Macroeconomic Indicators (Nov 2026): **Q2 FY27 GDP growth** estimated at **7.8%** (RBI full-year forecast raised to **7.1%**); **Forex reserves** stood around **$705.34 billion** in late November."
    ],
    "institutionalContext": "Sanjay Malhotra serves as the 26th Governor of the Reserve Bank of India (RBI), succeeding Shaktikanta Das.",
    "strategicImportance": "High-yield Economy, Trade & Appointments topic for CDS, CAPF, and UPSC.",
    "quickSummary": "The <mark class=\"exam-target\">India–New Zealand FTA</mark> activated expanded graduate work rights on Nov 16; 26th RBI Governor <mark class=\"exam-target\">Sanjay Malhotra</mark> (Nov 27) projected <mark class=\"exam-target\">$685B AI value</mark> for MSMEs and urged better FTA utilization.",
    "detailedAnalysis": "Track India's active FTA landscape for 2026–27 exams: **India–EFTA TEPA** ($100B FDI commitment), **India–UAE CEPA**, **India–Australia ECTA**, **India–Mauritius CECPA**, and the newly operational **India–New Zealand FTA** (Oct–Nov 2026).",
    "backgroundContext": "Under the RBI Act, 1934, the Monetary Policy Committee (MPC) targets CPI inflation at 4% ± 2% (2%–6% tolerance band).",
    "stakeholders": [
      "Reserve Bank of India (Governor Sanjay Malhotra)",
      "Ministry of Commerce & Industry",
      "Government of New Zealand"
    ],
    "relatedTopics": [
      "India–New Zealand Free Trade Agreement (FTA)",
      "26th RBI Governor Sanjay Malhotra",
      "Q2 FY27 GDP Growth & Forex Reserves"
    ],
    "examRelevanceMatrix": {
      "NDA": "Medium",
      "CDS": "High",
      "AFCAT": "Medium",
      "CAPF": "High",
      "UPSC": "High"
    },
    "mcq": {
      "question": "Which country's Free Trade Agreement (FTA) with India entered into force in October 2026 and rolled out expanded post-study work rights for Indian graduates in November 2026, following parliamentary clearance?",
      "options": [
        "United Kingdom",
        "New Zealand",
        "Canada",
        "Oman"
      ],
      "correct": 1,
      "explanation": "The India–New Zealand Free Trade Agreement (FTA) entered into force on October 20, 2026, received New Zealand Parliamentary clearance in November 2026, and rolled out expanded post-study work rights for Indian graduates on November 16, 2026."
    }
  },
  {
    "id": "nov-2026-039",
    "topic": "Indian Polity & Constitutional Heritage",
    "publicationDate": "2026-11-26",
    "originalSource": "PIB / Supreme Court of India / Ministry of Parliamentary Affairs",
    "relatedOfficialDocuments": "77th Constitution Day (Samvidhan Diwas — Nov 26, 2026) & Address by 53rd CJI Justice Surya Kant",
    "text": "On **November 26, 2026**, India observed its **77th Constitution Day (*Samvidhan Diwas*)** marking the adoption of the Constitution in 1949 under the theme ***\"The Constitution @77: Dr. B.R. Ambedkar's Constitutional Vision and the Future of Indian Democracy\"***, featuring addresses by PM Modi and **53rd Chief Justice of India Justice Surya Kant**.",
    "details": {
      "winner": "Constitution of India (77th Year) & CJI Justice Surya Kant",
      "award": "Samvidhan Diwas 2026 (Theme: The Constitution @77)",
      "nationality": "India",
      "summary": "Mass digital reading of the Preamble in 23 languages (22 Eighth Schedule languages + English) via MyGov, Constitution Day Quiz 2026, and CJI Surya Kant's emphasis on court digitization & accessibility."
    },
    "upscHighlights": [
      "Historical Anchor (26 Nov 1949 vs 26 Jan 1950): The Constituent Assembly adopted the Constitution on **26 November 1949** (enacted provisions on citizenship, elections, provisional Parliament immediately via **Article 394**), while the full Constitution commenced on **26 January 1950** (*Purna Swaraj* Day, 1930). **Samvidhan Diwas** was officially notified in **2015** (125th birth anniversary of Dr. B.R. Ambedkar).",
      "2026 Observance Highlights: Dr. Ambedkar Foundation hosted events on *\"The Constitution @77: Dr. B.R. Ambedkar's Constitutional Vision and the Future of Indian Democracy\"*; Ministry of Parliamentary Affairs led mass Preamble readings in **23 languages** (22 Eighth Schedule + English).",
      "53rd Chief Justice of India: **Justice Surya Kant** highlighted Supreme Court technological upgrades and broadened access to justice during the Nov 26 celebrations."
    ],
    "institutionalContext": "The Preamble has been amended only once—by the 42nd Constitutional Amendment Act, 1976, adding 'Socialist', 'Secular', and 'Integrity'.",
    "strategicImportance": "Guaranteed Indian Polity & Important Days question for NDA, CDS, AFCAT, and CAPF.",
    "quickSummary": "India marked its <mark class=\"exam-target\">77th Constitution Day (Samvidhan Diwas)</mark> on <mark class=\"exam-target\">Nov 26, 2026</mark> with Preamble readings in 23 languages; <mark class=\"exam-target\">53rd CJI Justice Surya Kant</mark> highlighted judicial accessibility and tech upgrades.",
    "detailedAnalysis": "Polity exam checklist on Constitution Adoption: Drafted in **2 years, 11 months, 18 days**; **Constitutional Advisor**: Sir B.N. Rau; **Chairman of Drafting Committee**: Dr. B.R. Ambedkar; **President of Constituent Assembly**: Dr. Rajendra Prasad; **Calligrapher**: Prem Behari Narain Raizada; **Beautification**: Nandalal Bose & Beohar Rammanohar Sinha (Santiniketan).",
    "backgroundContext": "Previously observed as National Law Day until 2015 when the Government of India designated November 26 as Samvidhan Diwas.",
    "stakeholders": [
      "Supreme Court of India (53rd CJI Justice Surya Kant)",
      "Ministry of Parliamentary Affairs & Ministry of Social Justice",
      "Dr. Ambedkar Foundation"
    ],
    "relatedTopics": [
      "77th Constitution Day (Nov 26, 1949 vs Jan 26, 1950)",
      "53rd Chief Justice of India Justice Surya Kant",
      "Making of the Indian Constitution & 22 Eighth Schedule Languages"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "High",
      "UPSC": "High"
    },
    "mcq": {
      "question": "Consider the following statements regarding Constitution Day (Samvidhan Diwas) observed on November 26, 2026:\n1. November 26, 2026 marked the 77th anniversary of the adoption of the Constitution of India by the Constituent Assembly in 1949.\n2. The Government of India officially notified November 26 as Constitution Day in 2015 during the 125th birth anniversary year of Dr. B.R. Ambedkar.\n3. Justice Surya Kant served as the 53rd Chief Justice of India during the 2026 Constitution Day celebrations.\nWhich of the statements given above are correct?",
      "options": [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 3,
      "explanation": "All three statements are correct. The Constitution was adopted on Nov 26, 1949 (77th anniversary in 2026); Samvidhan Diwas was notified in 2015; and Justice Surya Kant is the 53rd Chief Justice of India."
    }
  },
  {
    "id": "nov-2026-040",
    "topic": "Agriculture, Economy & National Awards",
    "publicationDate": "2026-11-26",
    "originalSource": "PIB / Ministry of Fisheries, Animal Husbandry & Dairying",
    "relatedOfficialDocuments": "National Milk Day 2026 & National Gopal Ratna Awards 2026 (Patna, Bihar)",
    "text": "On **November 26, 2026**, the Department of Animal Husbandry and Dairying (DAHD) celebrated **National Milk Day** (birth anniversary of **Dr. Verghese Kurien**, Father of the White Revolution) in **Patna, Bihar**, conferring the **National Gopal Ratna Awards 2026** while highlighting India's world-leading **247.87 million tonnes** milk production.",
    "details": {
      "winner": "DAHD / Dairy Farmers, Cooperatives & AITs",
      "award": "National Gopal Ratna Awards 2026 (National Milk Day, Nov 26)",
      "nationality": "India (Hosted in Patna, Bihar)",
      "summary": "Conferred in 3 categories (Indigenous Cattle/Buffalo Dairy Farmer, Dairy Cooperative/FPO, Artificial Insemination Technician) with special NER/Himalayan recognition."
    },
    "upscHighlights": [
      "Host & Occasion: Main national event hosted in **Patna, Bihar** on **26 November 2026** commemorating **Dr. Verghese Kurien** (architect of **Operation Flood, 1970** and **Amul**).",
      "National Gopal Ratna Awards 2026 Categories: (1) Best Dairy Farmer rearing **indigenous cattle/buffalo breeds**; (2) Best Dairy Cooperative Society (DCS) / Milk Producer Company / FPO; (3) Best Artificial Insemination Technician (AIT) — including special category awards for **North Eastern Region (NER) & Himalayan States**.",
      "India's Dairy Dominance: India remains the **world's #1 milk producer** (reaching **247.87 million tonnes** in 2024–25) under **Rashtriya Gokul Mission** & **White Revolution 2.0**."
    ],
    "institutionalContext": "Rashtriya Gokul Mission promotes indigenous bovine breeds (Gir, Sahiwal, Red Sindhi, Tharparkar, Murrah) and breed improvement.",
    "strategicImportance": "High-yield Agriculture, Schemes & Important Days question for CDS, CAPF, and UPSC.",
    "quickSummary": "On <mark class=\"exam-target\">National Milk Day (Nov 26, 2026)</mark> marking <mark class=\"exam-target\">Dr. Verghese Kurien's</mark> birth anniversary, DAHD conferred the <mark class=\"exam-target\">National Gopal Ratna Awards 2026</mark> in <mark class=\"exam-target\">Patna, Bihar</mark>, spotlighting India's #1 global milk output (247.87 MT).",
    "detailedAnalysis": "Note the dual significance of **November 26** in India: both **Constitution Day (Samvidhan Diwas)** and **National Milk Day** (Dr. Verghese Kurien's birthday; whereas **World Milk Day** is observed by FAO on **June 1**).",
    "backgroundContext": "Operation Flood (1970–1996), spearheaded by the National Dairy Development Board (NDDB, Anand, Gujarat) under Dr. Kurien, transformed India from a milk-deficit nation to the global leader.",
    "stakeholders": [
      "Department of Animal Husbandry & Dairying (DAHD)",
      "National Dairy Development Board (NDDB)",
      "Dairy Cooperatives & Indigenous Cattle Farmers"
    ],
    "relatedTopics": [
      "National Gopal Ratna Awards 2026 & Rashtriya Gokul Mission",
      "Operation Flood & Dr. Verghese Kurien",
      "National Milk Day (Nov 26) vs World Milk Day (Jun 1)"
    ],
    "examRelevanceMatrix": {
      "NDA": "Medium",
      "CDS": "High",
      "AFCAT": "Medium",
      "CAPF": "High",
      "UPSC": "High"
    },
    "mcq": {
      "question": "The National Gopal Ratna Awards 2026, conferred on November 26, 2026 in Patna, Bihar on National Milk Day, are associated with which sector?",
      "options": [
        "Inland Fisheries and Blue Revolution",
        "Indigenous Cattle/Buffalo Rearing and Dairy Cooperatives",
        "Organic Millet Farming under Shree Anna",
        "Horticulture and Apiculture (Sweet Revolution)"
      ],
      "correct": 1,
      "explanation": "Conferred by the Department of Animal Husbandry and Dairying (DAHD) on National Milk Day (Dr. Verghese Kurien's birth anniversary), the National Gopal Ratna Awards honour top dairy farmers rearing indigenous bovine breeds, dairy cooperatives/FPOs, and Artificial Insemination Technicians."
    }
  },
  {
    "id": "nov-2026-041",
    "topic": "Tribal Welfare, Governance & Important Days",
    "publicationDate": "2026-11-19",
    "originalSource": "PIB / Ministry of Tribal Affairs / PCI / Ministry of Jal Shakti",
    "relatedOfficialDocuments": "Janjatiya Gaurav Divas (Nov 15), National Press Day (Nov 16) & World Toilet Day (Nov 19, 2026)",
    "text": "Mid-November 2026 marked three major national and UN observances: **Janjatiya Gaurav Divas** (**Nov 15** — 151st birth anniversary of **Bhagwan Birsa Munda** & 26th Jharkhand Foundation Day), **National Press Day** (**Nov 16** — PCI theme *'Journalism: Populist or Responsible'*), and **World Toilet Day** (**Nov 19** — *'Safe toilets. Equal futures.'* / India's **SSGB** campaign).",
    "details": {
      "winner": "Ministry of Tribal Affairs, Press Council of India & Ministry of Jal Shakti",
      "award": "Janjatiya Gaurav Pakhwada, Norms of Journalistic Conduct 2026 & SSGB Campaign",
      "nationality": "India / United Nations",
      "summary": "Covers Birsa Munda's 151st birth anniversary & PM-JANMAN/DAJGUA, PCI's 2026 digital/deepfake journalism norms, and DDWS's Swachh Shauchalay – Garimamay Bhavishya campaign."
    },
    "upscHighlights": [
      "Janjatiya Gaurav Divas (Nov 15): Celebrates **151st birth anniversary of Dharti Aaba Bhagwan Birsa Munda** (leader of the 1899–1900 **Ulgulan / Munda Rebellion** in Chotanagpur) and **26th Jharkhand Foundation Day** (28th State, formed 15 Nov 2000). **Janjatiya Gaurav Pakhwada** (Nov 1–15) advanced **PM-JANMAN** (for 75 Particularly Vulnerable Tribal Groups — PVTGs) and **DAJGUA** (*Dharti Aaba Janjatiya Gram Utkarsh Abhiyan*).",
      "National Press Day (Nov 16): Marks the day the **Press Council of India (PCI)** began functioning in 1966; 2026 theme: ***'Journalism: Populist or Responsible'***; PCI released updated **2026 Norms of Journalistic Conduct** addressing AI/deepfakes.",
      "World Toilet Day (Nov 19): UN theme ***'Safe toilets. Equal futures.'***; India's Ministry of Jal Shakti launched **'Swachh Shauchalay – Garimamay Bhavishya' (SSGB)** (Nov 19–Dec 10, 2026) under Swachh Bharat Mission (Grameen)."
    ],
    "institutionalContext": "Integrates Modern History (Birsa Munda & Ulgulan), Statutory Bodies (Press Council of India, PCI Act 1978), and Flagship Schemes (PM-JANMAN, DAJGUA, SBM-G).",
    "strategicImportance": "High-yield History + Polity + Schemes crossover for NDA, CDS, and UPSC.",
    "quickSummary": "**Nov 15** marked <mark class=\"exam-target\">Janjatiya Gaurav Divas</mark> (151st Birsa Munda Jayanti & Jharkhand Foundation Day; PM-JANMAN/DAJGUA), **Nov 16** marked <mark class=\"exam-target\">National Press Day</mark> (*'Journalism: Populist or Responsible'*), and **Nov 19** marked <mark class=\"exam-target\">World Toilet Day</mark> (*'Swachh Shauchalay – Garimamay Bhavishya'*).",
    "detailedAnalysis": "Always link **Bhagwan Birsa Munda** to **Ulgulan ('Great Tumult', 1899–1900)** against the *Dikus* (outsiders) and *Khuntkatti* land-system erosion, leading to the **Chotanagpur Tenancy Act, 1908**.",
    "backgroundContext": "Also note **Nov 14**: Children's Day (*Bal Diwas*) & World Diabetes Day; **Nov 21**: World Television Day & World Fisheries Day.",
    "stakeholders": [
      "Ministry of Tribal Affairs (PM-JANMAN & DAJGUA)",
      "Press Council of India (PCI)",
      "Department of Drinking Water & Sanitation (Ministry of Jal Shakti)"
    ],
    "relatedTopics": [
      "Birsa Munda & Ulgulan (Chotanagpur Tenancy Act 1908)",
      "PM-JANMAN (75 PVTGs) & DAJGUA",
      "Press Council of India & World Toilet Day (SSGB)"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "High",
      "UPSC": "High"
    },
    "mcq": {
      "question": "Consider the following statements regarding mid-November 2026 national observances:\n1. Janjatiya Gaurav Divas (November 15) marks the birth anniversary of Bhagwan Birsa Munda (leader of the 1899–1900 Ulgulan movement) as well as Jharkhand Foundation Day.\n2. The 2026 theme for National Press Day (November 16), organized by the Press Council of India, was 'Journalism: Populist or Responsible'.\n3. On World Toilet Day (November 19, 2026), the Ministry of Jal Shakti launched the 'Swachh Shauchalay – Garimamay Bhavishya' (SSGB) campaign under Swachh Bharat Mission (Grameen).\nWhich of the statements given above are correct?",
      "options": [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 3,
      "explanation": "All three statements are correct. Nov 15 honours Birsa Munda and Jharkhand's formation (2000); Nov 16 marked National Press Day under PCI's theme 'Journalism: Populist or Responsible'; and Nov 19 launched India's SSGB campaign."
    }
  },
  {
    "id": "nov-2026-042",
    "topic": "Awards, Cinema & Global Honours",
    "publicationDate": "2026-11-28",
    "originalSource": "PIB / IFFI Goa / Indira Gandhi Memorial Trust",
    "relatedOfficialDocuments": "57th IFFI Goa (Nov 20–28), 75th Miss Universe 2026 & Indira Gandhi Prize for Peace, Disarmament and Development",
    "text": "The **57th International Film Festival of India (IFFI)** concluded in **Goa** (**Nov 20–28, 2026**) awarding the **Golden Peacock** to Portuguese-French film ***Aquí*** (dir. **Tiago Guedes**), while **Jennifer Barreto (Puerto Rico)** won the **75th Miss Universe 2026** crown and **Graça Machel** was selected for the **Indira Gandhi Prize for Peace, Disarmament and Development**.",
    "details": {
      "winner": "Tiago Guedes ('Aquí'), Jennifer Barreto & Graça Machel",
      "award": "57th IFFI Golden Peacock, 75th Miss Universe 2026 & Indira Gandhi Peace Prize",
      "nationality": "Portugal-France / Puerto Rico / Mozambique",
      "summary": "IFFI 57th edition ('Stories Without Borders'; Spain Country of Honour; Russia Partner Country); Miss Universe first married mother winner; Graça Machel honoured for peace & women's rights."
    },
    "upscHighlights": [
      "57th IFFI Goa (Nov 20–28, 2026): Theme ***'Stories Without Borders'***; Festival Director: **Ashutosh Gowariker**; Country of Honour: **Spain**; Partner Country: **Russia**; BRICS cinema segment opened with *Ramayana*. **Golden Peacock (Best Film)**: Portuguese-French drama ***Aquí***, directed by **Tiago Guedes**.",
      "75th Miss Universe 2026 (San Juan, Puerto Rico): Won by **Jennifer Barreto** of **Puerto Rico**, making history as the first married woman and mother to win the title.",
      "Indira Gandhi Prize for Peace, Disarmament and Development: Selected Mozambican humanitarian and women's rights leader **Graça Machel**."
    ],
    "institutionalContext": "IFFI Goa is jointly conducted by the National Film Development Corporation (NFDC, Ministry of Information & Broadcasting) and the Entertainment Society of Goa.",
    "strategicImportance": "Classic AFCAT, CDS, and NDA Awards & Honours question.",
    "quickSummary": "At the <mark class=\"exam-target\">57th IFFI Goa</mark> (Nov 20–28, 2026), Portuguese-French film <mark class=\"exam-target\">Aquí</mark> (dir. Tiago Guedes) won the Golden Peacock; <mark class=\"exam-target\">Jennifer Barreto</mark> won Miss Universe 2026, and <mark class=\"exam-target\">Graça Machel</mark> was selected for the Indira Gandhi Peace Prize.",
    "detailedAnalysis": "Keep track of IFFI 2026 key tags for AFCAT one-liners: Edition = **57th**; Venue = **Goa**; Theme = **Stories Without Borders**; Country of Honour = **Spain**; Partner Country = **Russia**; Golden Peacock = ***Aquí*** (Tiago Guedes).",
    "backgroundContext": "Also in November 2026 cinema/conservation honours: Assamese film *Adishakti* won Best Film at the Las Vegas Indie Awards, and Dr. Colleen Begg received the Prince William Conservation Award 2026.",
    "stakeholders": [
      "Ministry of Information & Broadcasting / NFDC (IFFI Goa)",
      "Indira Gandhi Memorial Trust",
      "Miss Universe Organization"
    ],
    "relatedTopics": [
      "57th IFFI Goa (Golden Peacock — Aquí)",
      "Indira Gandhi Peace Prize (Graça Machel)",
      "75th Miss Universe 2026 (Jennifer Barreto)"
    ],
    "examRelevanceMatrix": {
      "NDA": "Medium",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "Medium",
      "UPSC": "Medium"
    },
    "mcq": {
      "question": "Which film won the Golden Peacock Award for Best Film at the 57th International Film Festival of India (IFFI) held in Goa in November 2026?",
      "options": [
        "Ramayana",
        "Aquí (directed by Tiago Guedes)",
        "Adishakti",
        "Orbital"
      ],
      "correct": 1,
      "explanation": "The Portuguese-French drama film 'Aquí', directed by Tiago Guedes and produced by Paulo Branco, won the Golden Peacock for Best Film at the 57th IFFI in Goa (Nov 20–28, 2026)."
    }
  },
  {
    "id": "nov-2026-043",
    "topic": "Sports & Youth Movement",
    "publicationDate": "2026-11-29",
    "originalSource": "FIDE / BWF / PIB (Ministry of Youth Affairs & Sports)",
    "relatedOfficialDocuments": "World Chess Championship 2026 (Geneva), Syed Modi India International 2026 (Lucknow) & 100th Fit India Sundays on Cycle (Nov 29)",
    "text": "Late November 2026 spotlighted major sporting action: defending World Champion **D. Gukesh** (India) and challenger **Javokhir Sindarov** (Uzbekistan) stood level after 4 games in the **FIDE World Chess Championship 2026** in **Geneva**; the **Syed Modi India International 2026** concluded in **Lucknow** (Nov 29); and the **100th Fit India Sundays on Cycle** was celebrated nationwide (Nov 29).",
    "details": {
      "winner": "D. Gukesh (WCC 2026), Arnaud Merklé & Supanida Katethong (Syed Modi 2026)",
      "award": "FIDE World Chess Championship 2026, Syed Modi Super 300 & 100th Fit India Cycle",
      "nationality": "India / International",
      "summary": "Syed Modi Lucknow runners-up Tanvi Sharma (WS) & Treesa Jolly/Gayatri Gopichand (WD); Telangana confirmed host for Khelo India Youth Games 2026."
    },
    "upscHighlights": [
      "FIDE World Chess Championship 2026 (Geneva, Switzerland): Historic clash between two 20-year-olds — defending Indian World Champion **D. Gukesh** and Uzbekistan challenger **Javokhir Sindarov** — locked level after the first four classical games (heading into Game 5 on Nov 29).",
      "Syed Modi India International 2026 (BWF Super 300, Nov 24–29, Lucknow): Men's Singles winner **Arnaud Merklé** (France); Women's Singles winner **Supanida Katethong** (Thailand, def. India's **Tanvi Sharma**); Women's Doubles winners Indonesia's **Meida/Nastine** (def. India's **Treesa Jolly & Gayatri Gopichand**).",
      "100th Edition of Fit India Sundays on Cycle (Nov 29, 2026) & KIYG 2026: Celebrated nationwide under ***'Nasha Mukt Yuva for Viksit Bharat'***; **Telangana** finalized as host for **Khelo India Youth Games (KIYG) 2026** adding softball and sailing."
    ],
    "institutionalContext": "Babu Banarasi Das Indoor Stadium (Lucknow) hosts the annual Syed Modi International, named after 1982 Commonwealth Games badminton gold medallist Syed Modi.",
    "strategicImportance": "High-yield Sports current affairs for AFCAT, CDS, and NDA.",
    "quickSummary": "Defending champion <mark class=\"exam-target\">D. Gukesh</mark> faces <mark class=\"exam-target\">Javokhir Sindarov</mark> in the 2026 World Chess Championship (Geneva); Lucknow hosted the <mark class=\"exam-target\">Syed Modi Super 300</mark> (Nov 24–29); and India marked the <mark class=\"exam-target\">100th Fit India Sundays on Cycle</mark> (Nov 29).",
    "detailedAnalysis": "Note the complete Indian chess wave in 2026: D. Gukesh defending the World Championship title in Geneva against Javokhir Sindarov, while GM Arjun Erigaisi crossed 2800 FIDE ELO and India won Double Gold at the 45th Chess Olympiad.",
    "backgroundContext": "The Guwahati Masters Super 100 immediately follows the Syed Modi International in the BWF India swing.",
    "stakeholders": [
      "FIDE & All India Chess Federation (AICF)",
      "Badminton World Federation (BWF) & BAI",
      "Ministry of Youth Affairs & Sports / SAI"
    ],
    "relatedTopics": [
      "FIDE World Chess Championship 2026 (Gukesh vs Sindarov)",
      "Syed Modi India International 2026 (Lucknow)",
      "Fit India 100th Sundays on Cycle & KIYG 2026 (Telangana)"
    ],
    "examRelevanceMatrix": {
      "NDA": "Medium",
      "CDS": "Medium",
      "AFCAT": "High",
      "CAPF": "Medium",
      "UPSC": "Low"
    },
    "mcq": {
      "question": "Against which challenger is India's defending World Champion D. Gukesh contesting the 2026 FIDE World Chess Championship in Geneva, Switzerland?",
      "options": [
        "Ding Liren (China)",
        "Ian Nepomniachtchi (FIDE)",
        "Javokhir Sindarov (Uzbekistan)",
        "Alireza Firouzja (France)"
      ],
      "correct": 2,
      "explanation": "In the 2026 FIDE World Chess Championship in Geneva, defending champion D. Gukesh (India) is facing 20-year-old challenger Javokhir Sindarov of Uzbekistan."
    }
  },
  {
    "id": "nov-2026-044",
    "topic": "Science, Health & Disaster Management",
    "publicationDate": "2026-11-29",
    "originalSource": "IMD / PIB / Ministry of Health",
    "relatedOfficialDocuments": "Cyclone 'Akvan' Landfall (Gopalpur, Odisha), 1 Crore HPV Vaccine Milestone, Indigenous H5N1 Vaccine & Bhupen Hazarika Centenary",
    "text": "In late November 2026, **Cyclone 'Akvan'** made landfall near **Gopalpur on the Odisha coast** triggering rapid NDMA/state evacuations, India crossed **1 crore (10 million) HPV vaccination doses** alongside developing its **first indigenous H5N1 bird flu vaccine**, and PM Modi joined the closing ceremony of **Dr. Bhupen Hazarika's birth centenary** (**Nov 29, New Delhi**).",
    "details": {
      "winner": "NDMA / IMD, MoHFW & Ministry of Culture",
      "award": "Cyclone Akvan Response, 1 Cr HPV Doses & Bhupen Hazarika Centenary",
      "nationality": "India",
      "summary": "Covers Odisha coastal disaster management during Cyclone Akvan, indigenous H5N1 vaccine & HPV immunization milestone, and Bharat Ratna Dr. Bhupen Hazarika's centenary tribute."
    },
    "upscHighlights": [
      "Cyclone 'Akvan' (Odisha Coast): Made landfall near **Gopalpur (Ganjam district, Odisha)**, prompting proactive 'Zero Casualty' evacuation protocols by IMD, NDRF, and ODRAF.",
      "Public Health & Biotech Milestones: India crossed **1 crore doses** under its updated **HPV vaccination campaign** (against cervical cancer, supported by indigenous *Cervavac*), and advanced India's **first indigenous H5N1 avian influenza (bird flu) vaccine** for poultry biosecurity.",
      "Dr. Bhupen Hazarika Birth Centenary Closing (Nov 29, 2026, New Delhi): PM Modi attended the finale honouring the legendary Assamese poet-composer ('Sudhakantha' / Bard of the Brahmaputra), awarded the **Bharat Ratna (2019)** and **Dadasaheb Phalke Award (1992)**."
    ],
    "institutionalContext": "Links Geography/Disaster Management (Tropical Cyclones in Bay of Bengal & WMO/ESCAP naming), Biotechnology (Vaccines), and Art & Culture (Bharat Ratna Dr. Bhupen Hazarika).",
    "strategicImportance": "High-yield Geography, Science & Culture crossover for NDA, CDS, and CAPF.",
    "quickSummary": "<mark class=\"exam-target\">Cyclone Akvan</mark> made landfall near <mark class=\"exam-target\">Gopalpur, Odisha</mark>; India crossed <mark class=\"exam-target\">1 crore HPV vaccine doses</mark> & developed an indigenous H5N1 vaccine; and PM Modi attended the closing of Bharat Ratna <mark class=\"exam-target\">Dr. Bhupen Hazarika's</mark> birth centenary (Nov 29).",
    "detailedAnalysis": "Geography note: The Bay of Bengal experiences a bimodal cyclone peak—pre-monsoon (April–May) and post-monsoon (October–November)—due to high sea surface temperatures (>26.5°C), low vertical wind shear, and retreating monsoon troughs.",
    "backgroundContext": "Dr. Bhupen Hazarika (1926–2011) was born in Sadiya, Assam, and received the Bharat Ratna posthumously in 2019 alongside Nanaji Deshmukh and Pranab Mukherjee.",
    "stakeholders": [
      "IMD, NDMA & NDRF",
      "Ministry of Health & Family Welfare (MoHFW)",
      "Ministry of Culture"
    ],
    "relatedTopics": [
      "Cyclone Akvan & Bay of Bengal Post-Monsoon Cyclones",
      "HPV Vaccination & Indigenous H5N1 Vaccine",
      "Bharat Ratna Dr. Bhupen Hazarika ('Bard of Brahmaputra')"
    ],
    "examRelevanceMatrix": {
      "NDA": "High",
      "CDS": "High",
      "AFCAT": "Medium",
      "CAPF": "High",
      "UPSC": "High"
    },
    "mcq": {
      "question": "Cyclone 'Akvan', which prompted large-scale coastal evacuation protocols in November 2026, made landfall near which Indian coastal town?",
      "options": [
        "Dwarka, Gujarat",
        "Gopalpur, Odisha",
        "Nagapattinam, Tamil Nadu",
        "Machilipatnam, Andhra Pradesh"
      ],
      "correct": 1,
      "explanation": "Cyclone 'Akvan' made landfall near Gopalpur on the Odisha coast in late November 2026, prompting rapid IMD/NDRF/state evacuation measures."
    }
  },
  {
    "id": "nov-2026-045",
    "topic": "Appointments, Culture & Literature",
    "publicationDate": "2026-11-25",
    "originalSource": "ADB / Cultural & Literary Bodies",
    "relatedOfficialDocuments": "ADB Chief Economist Karthik Muralidharan, 100th Marathi Sahitya Sammelan & Shillong Cherry Blossom Festival 2026",
    "text": "Key late-November 2026 appointments and cultural honours include **Karthik Muralidharan** appointed **Chief Economist of the Asian Development Bank (ADB)**, **Dr. Sharan Kumar Limbale** elected President of the **100th Marathi Sahitya Sammelan**, **Dr. Colleen Begg** winning the **Prince William Conservation Award 2026**, Assamese film ***Adishakti*** winning Best Film at Las Vegas Indie Awards, and the **Shillong Cherry Blossom Festival 2026**.",
    "details": {
      "winner": "Karthik Muralidharan, Dr. Sharan Kumar Limbale & Dr. Colleen Begg",
      "award": "ADB Chief Economist, 100th Marathi Sahitya Sammelan & Conservation Award",
      "nationality": "India / International",
      "summary": "Covers ADB leadership appointment, landmark 100th Marathi literary conference presidency, wildlife conservation recognition, and Meghalaya's flagship autumn festival."
    },
    "upscHighlights": [
      "ADB Chief Economist: Renowned Indian-origin development economist **Karthik Muralidharan** appointed Chief Economist of the **Asian Development Bank (ADB, HQ: Mandaluyong, Manila, Philippines)**.",
      "100th Marathi Sahitya Sammelan: Acclaimed Dalit writer and Saraswati Samman laureate **Dr. Sharan Kumar Limbale** (*Akkarmashi*, *Sanatan*) elected President of the milestone **100th Akhil Bharatiya Marathi Sahitya Sammelan**.",
      "Culture & Environment: **Dr. Colleen Begg** won the **Prince William Conservation Award 2026**; Assamese film ***Adishakti*** won Best Film at Las Vegas Indie Awards; and **Shillong Cherry Blossom Festival 2026** showcased Meghalaya's autumn biodiversity (*Prunus cerasoides*)."
    ],
    "institutionalContext": "The Asian Development Bank (ADB), established in 1966 and headquartered in Manila, has 69 members; India is a founding member and major borrower.",
    "strategicImportance": "High-yield Appointments, Literature & Northeast Culture one-liners for AFCAT, CDS, and NDA.",
    "quickSummary": "<mark class=\"exam-target\">Karthik Muralidharan</mark> was appointed Chief Economist of <mark class=\"exam-target\">ADB</mark>; <mark class=\"exam-target\">Dr. Sharan Kumar Limbale</mark> was elected President of the 100th Marathi Sahitya Sammelan; and <mark class=\"exam-target\">Shillong</mark> hosted its 2026 Cherry Blossom Festival.",
    "detailedAnalysis": "Note **Dr. Sharan Kumar Limbale** previously won the prestigious **30th Saraswati Samman (2020)** by the K.K. Birla Foundation for his Marathi novel *'Sanatan'*.",
    "backgroundContext": "Meghalaya's Shillong Cherry Blossom Festival celebrates the winter-onset blooming of Himalayan wild cherry blossoms (*Prunus cerasoides*) across the Khasi Hills.",
    "stakeholders": [
      "Asian Development Bank (ADB)",
      "Akhil Bharatiya Marathi Sahitya Mahamandal",
      "Government of Meghalaya"
    ],
    "relatedTopics": [
      "Asian Development Bank (HQ Manila) & Karthik Muralidharan",
      "Dr. Sharan Kumar Limbale (100th Marathi Sahitya Sammelan)",
      "Shillong Cherry Blossom Festival 2026"
    ],
    "examRelevanceMatrix": {
      "NDA": "Medium",
      "CDS": "High",
      "AFCAT": "High",
      "CAPF": "Medium",
      "UPSC": "Medium"
    },
    "mcq": {
      "question": "Who was appointed as the Chief Economist of the Asian Development Bank (ADB) in November 2026?",
      "options": [
        "Indermit Gill",
        "Karthik Muralidharan",
        "Gita Gopinath",
        "Kaushik Basu"
      ],
      "correct": 1,
      "explanation": "Indian-origin development economist Karthik Muralidharan was appointed Chief Economist of the Asian Development Bank (ADB, HQ: Manila) in November 2026."
    }
  }
];

// Order newest curated (Nov 13-29) first, then Nov 1-12 curated, then clean unique auto items
caDb['November 2026'] = [
  ...NOV_13_TO_29_ITEMS.slice().reverse(),
  ...curatedNov1To30.slice().reverse(),
  ...cleanedAuto
];

fs.writeFileSync('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n`, 'utf8');
console.log(`1. Updated current_affairs_db.js — November 2026 now has ${caDb['November 2026'].length} clean, deduplicated items (curated Nov 1-29: 45 + unique auto: ${cleanedAuto.length}).`);

// ============================================================================
// 2. UPDATE ca_data.js
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

caDataCtx.window.CA_META.lastRefreshed = "November 29, 2026";

const NEW_VISITS = [
  {
    visit: "PM Narendra Modi's State Visit to Manila, Philippines (ASEAN–India & East Asia Summits)",
    period: "November 16–17, 2026",
    purpose: "Participated in the ASEAN–India Summit and East Asia Summit in Manila, Philippines, reaffirming ASEAN centrality in India's Act East Policy and Indo-Pacific Oceans Initiative (IPOI).",
    deals: "Advanced maritime domain awareness, digital public infrastructure (UPI) integration, AITIGA FTA review, and defence-industrial partnership with ASEAN (Philippines is also the first export buyer of India's BrahMos missile)."
  },
  {
    visit: "Nepal Prime Minister Balendra Shah's State Visit to India",
    period: "November 22–23, 2026",
    purpose: "High-level bilateral summit in New Delhi under India's 'Neighbourhood First' policy to expand energy, transit, and cross-border connectivity.",
    deals: "Focused on cross-border hydropower transmission, digital financial connectivity, integrated check posts along the 1,751 km open border, and joint flood/river management."
  },
  {
    visit: "UNFCCC COP31 Climate Summit in Antalya, Türkiye & CCPI 2027 Release",
    period: "November 9–22, 2026",
    purpose: "UN climate negotiations in Antalya, Türkiye, which ended without an overarching cover consensus due to fossil-fuel phase-out and climate finance disputes.",
    deals: "India championed Big Cat Conservation (IBCA) as a nature-based climate mitigation tool and demanded a country-specific Just Transition Mechanism; CCPI 2027 ranked India 28th globally."
  },
  {
    visit: "Exercise Sea Vigil-26 (Pan-India), 12th Exercise MITRA SHAKTI (Sri Lanka) & 6th HARIMAU SHAKTI (Malaysia)",
    period: "November 11–30, 2026",
    purpose: "Large-scale coastal defence validation across India's coastline/EEZ (Nov 11–19) alongside bilateral Army/Air counter-terror drills in Maduru Oya (Nov 13–26) and Ipoh (Nov 19–30).",
    deals: "Sea Vigil-26 tested multi-agency post-26/11 coastal readiness ahead of TROPEX; Mitra Shakti deployed Rajputana Rifles & IAF; Harimau Shakti integrated UAS, Counter-UAS, and Manned-Unmanned Teaming (MUM-T)."
  },
  {
    visit: "MoD ₹53,866.50 Cr Next-Generation Corvettes & ₹1,976.40 Cr Barak Upgrade; INA Ezhimala & 151st NDA POPs",
    period: "November 18–29, 2026",
    purpose: "Major naval acquisition push (8 NGCs with GRSE & GSL; IAI Barak upgrade on Nov 18; Draft DAP 2026) and Presidential/RM reviews at INA Ezhimala (Nov 28), NDA Khadakwasla & DIAT Pune (Nov 29).",
    deals: "GRSE (5 NGCs) and GSL (3 NGCs) anchor indigenous shipbuilding; Draft DAP 2026 raises Buy (Indian-IDDM) indigenous content to 60%; President Murmu reviewed 427 INA trainees (69 women, 18 foreign)."
  }
];

caDataCtx.window.CA_VISITS_DATA = [
  ...NEW_VISITS,
  ...caDataCtx.window.CA_VISITS_DATA.filter(v => !NEW_VISITS.some(nv => nv.visit === v.visit))
];

const NEW_AWARDS = [
  {
    awardName: "Golden Peacock Award — 57th IFFI Goa 2026",
    categoryOfWork: "International Cinema (Best Film)",
    workName: "Portuguese-French drama film 'Aquí', directed by Tiago Guedes and produced by Paulo Branco (57th IFFI theme: 'Stories Without Borders'; Spain Country of Honour; Russia Partner Country)",
    recipient: "Tiago Guedes ('Aquí')",
    recipientCountry: "Portugal / France",
    givingCountry: "India (Ministry of I&B / NFDC, Goa — Nov 20–28, 2026)"
  },
  {
    awardName: "Indira Gandhi Prize for Peace, Disarmament and Development",
    categoryOfWork: "Peace, Humanitarianism & Women's Rights",
    workName: "Lifelong humanitarian service, conflict resolution, and advocacy for women's and children's rights globally",
    recipient: "Graça Machel",
    recipientCountry: "Mozambique",
    givingCountry: "India (Indira Gandhi Memorial Trust)"
  },
  {
    awardName: "75th Miss Universe 2026",
    categoryOfWork: "International Pageant",
    workName: "Crowned at the 75th Miss Universe finale in San Juan; made history as the first married woman and mother to win the crown",
    recipient: "Jennifer Barreto",
    recipientCountry: "Puerto Rico",
    givingCountry: "Miss Universe Organization (San Juan, Puerto Rico)"
  },
  {
    awardName: "National Gopal Ratna Awards 2026",
    categoryOfWork: "Animal Husbandry, Dairying & Indigenous Breeds",
    workName: "Conferred on National Milk Day (Nov 26) in Patna for excellence in indigenous cattle/buffalo farming, dairy cooperatives/FPOs, and Artificial Insemination",
    recipient: "Top Dairy Farmers, Cooperatives & AITs (incl. NER/Himalayan category)",
    recipientCountry: "India",
    givingCountry: "India (Dept. of Animal Husbandry & Dairying, Patna)"
  },
  {
    awardName: "Prince William Conservation Award 2026 & Las Vegas Indie Best Film",
    categoryOfWork: "Wildlife Conservation / Independent Cinema",
    workName: "Wildlife & nature preservation excellence (Dr. Colleen Begg) and Assamese feature 'Adishakti' winning Best Film at Las Vegas Indie Awards",
    recipient: "Dr. Colleen Begg / Team 'Adishakti' (Assam)",
    recipientCountry: "International / India",
    givingCountry: "Global / USA"
  }
];

caDataCtx.window.CA_AWARDS_DATA = [
  ...NEW_AWARDS,
  ...caDataCtx.window.CA_AWARDS_DATA.filter(a => !NEW_AWARDS.some(na => na.awardName === a.awardName))
];

const NEW_FTAS = [
  {
    deal: "India–New Zealand Free Trade Agreement (FTA)",
    status: "In Force (Oct 20, 2026) & NZ Parliament Cleared (Nov 2026)",
    scope: "Eliminates/reduces tariffs across bilateral goods trade, establishes streamlined customs rules of origin, and rolled out expanded post-study work rights for Indian graduates on November 16, 2026.",
    significance: "Major Indo-Pacific trade and skilled-mobility breakthrough strengthening economic and legal/arbitration ties ('Trade with Trust')."
  }
];

caDataCtx.window.CA_FTA_DATA = [
  ...NEW_FTAS,
  ...caDataCtx.window.CA_FTA_DATA.filter(f => !NEW_FTAS.some(nf => nf.deal === f.deal))
];

const NEW_DATES = [
  { date: "Nov 14", name: "Children's Day (Bal Diwas) & World Diabetes Day", theme: "Diabetes and Well-Being", significance: "Marks the birth anniversary of India's 1st Prime Minister Pandit Jawaharlal Nehru (author of 'Discovery of India') and Sir Frederick Banting (co-discoverer of insulin)." },
  { date: "Nov 15", name: "Janjatiya Gaurav Divas & Jharkhand Foundation Day (28th State)", theme: "151st Birth Anniversary of Dharti Aaba Bhagwan Birsa Munda", significance: "Honours tribal freedom fighter Birsa Munda (leader of the 1899–1900 Ulgulan / Munda Rebellion leading to the Chotanagpur Tenancy Act, 1908) and the formation of Jharkhand on 15 Nov 2000; Janjatiya Gaurav Pakhwada (Nov 1–15) advanced PM-JANMAN and DAJGUA." },
  { date: "Nov 16", name: "National Press Day & International Day for Tolerance", theme: "Journalism: Populist or Responsible (PCI 2026)", significance: "Commemorates the Press Council of India (PCI) commencing work on 16 Nov 1966; PCI released the updated 2026 Norms of Journalistic Conduct addressing AI and deepfakes." },
  { date: "Nov 19", name: "World Toilet Day & Rani Lakshmibai Birth Anniversary", theme: "Safe toilets. Equal futures. (UN) | Swachh Shauchalay – Garimamay Bhavishya (India SSGB)", significance: "Ministry of Jal Shakti launched the nationwide SSGB campaign (Nov 19–Dec 10, 2026) under Swachh Bharat Mission (Grameen) to audit and upgrade community/school sanitation." },
  { date: "Nov 21", name: "World Television Day & World Fisheries Day", theme: "Sustainable Fisheries & Public Media", significance: "Proclaimed by UNGA (1996) and highlights India's Blue Revolution / Pradhan Mantri Matsya Sampada Yojana (PMMSY)." },
  { date: "Nov 26", name: "77th Constitution Day (Samvidhan Diwas) & National Milk Day", theme: "The Constitution @77: Dr. B.R. Ambedkar's Constitutional Vision and the Future of Indian Democracy", significance: "Marks adoption of India's Constitution on 26 Nov 1949 (Article 394; notified as Samvidhan Diwas in 2015) with Preamble readings in 23 languages; also marks birth anniversary of Dr. Verghese Kurien ('Father of White Revolution' / Operation Flood) with National Gopal Ratna Awards in Patna." },
  { date: "Nov 29", name: "100th Fit India Sundays on Cycle & Bhupen Hazarika Centenary Closing", theme: "Nasha Mukt Yuva for Viksit Bharat", significance: "Nationwide 100th Fit India Sundays on Cycle milestone alongside closing ceremony of Bharat Ratna Dr. Bhupen Hazarika's birth centenary celebrations in New Delhi." }
];

caDataCtx.window.CA_DATES_DATA = [
  ...caDataCtx.window.CA_DATES_DATA.filter(d => !NEW_DATES.some(nd => nd.date === d.date)),
  ...NEW_DATES
];

const NEW_SPORTS = [
  {
    event: "FIDE World Chess Championship 2026 (Gukesh vs. Sindarov)",
    winner: "Defending World Champion D. Gukesh (India) vs Challenger Javokhir Sindarov (Uzbekistan) — Locked Level After First 4 Classical Games (Heading to Game 5 on Nov 29)",
    country: "India vs Uzbekistan",
    placeHeld: "Geneva, Switzerland",
    period: "November–December 2026"
  },
  {
    event: "Syed Modi India International 2026 (BWF World Tour Super 300)",
    winner: "MS: Arnaud Merklé (France); WS: Supanida Katethong (Thailand, def. India's Tanvi Sharma); WD: Meida/Nastine (Indonesia, def. Treesa Jolly & Gayatri Gopichand)",
    country: "International (Hosted by India)",
    placeHeld: "Lucknow, Uttar Pradesh, India",
    period: "November 24–29, 2026"
  },
  {
    event: "100th Edition of Fit India Sundays on Cycle & Khelo India Youth Games 2026",
    winner: "100th Fit India Cycle Milestone ('Nasha Mukt Yuva for Viksit Bharat'); Telangana Confirmed Host for KIYG 2026 (adding Softball & Sailing)",
    country: "India",
    placeHeld: "Nationwide / Telangana",
    period: "November 29, 2026"
  }
];

caDataCtx.window.CA_SPORTS_DATA = [
  ...NEW_SPORTS,
  ...caDataCtx.window.CA_SPORTS_DATA.filter(s => !NEW_SPORTS.some(ns => ns.event === s.event))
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
console.log('2. Updated ca_data.js through November 29, 2026.');

// ============================================================================
// 3. UPDATE military_exercises_db.js
// ============================================================================
const meLive = require('./military_exercises_db.js');
const NEW_NOV_EXERCISES = [
  {
    "tier": 1,
    "year": 2026,
    "date": "November 11–19, 2026",
    "exercise_name": "Sea Vigil-26",
    "edition": "5th Edition",
    "type": "Pan-India Coastal Defence Exercise",
    "participant_nations": [
      "India"
    ],
    "exercise_domain": [
      "Navy",
      "Coast Guard",
      "Maritime Security"
    ],
    "location": "Entire Indian Coastline, Island Territories & Exclusive Economic Zone (EEZ)",
    "strategic_significance": "Biennial multi-agency coastal security validation coordinated by the Indian Navy in two phases: Coastal Defence and Security Readiness Evaluation (CDSRE, Nov 11–17) and Sea Phase (Nov 18–19), serving as a precursor to TROPEX.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT/CAPF question: 5th edition of Sea Vigil (initiated 2019 post-26/11) preceding TROPEX.",
    "units_and_hardware": {
      "India": [
        "Indian Navy & Indian Coast Guard",
        "State Marine Police, Customs, CISF, Port Authorities",
        "IMAC / NC3I Coastal Surveillance Network"
      ]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 13–26, 2026",
    "exercise_name": "Mitra Shakti 2026",
    "edition": "12th Edition",
    "type": "Bilateral Joint Military Exercise",
    "participant_nations": [
      "India",
      "Sri Lanka"
    ],
    "exercise_domain": [
      "Army",
      "Air"
    ],
    "location": "Army Training School, Maduru Oya, Sri Lanka",
    "strategic_significance": "170-member Indian Armed Forces contingent (led by a Rajputana Rifles battalion alongside IAF personnel) rehearsed semi-urban counter-terrorism, urban patrolling, and convoy protection under Chapter VII of the UN Mandate.",
    "exam_importance": "High-yield CDS/NDA bilateral exercise: Mitra Shakti (India–Sri Lanka Army) vs SLINEX (India–Sri Lanka Navy).",
    "units_and_hardware": {
      "India": [
        "Indian Army (Rajputana Rifles Battalion)",
        "Indian Air Force Contingent"
      ],
      "Sri Lanka": [
        "Sri Lanka Army & Sri Lanka Air Force"
      ]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 19–30, 2026",
    "exercise_name": "Harimau Shakti 2026",
    "edition": "6th Edition",
    "type": "Bilateral Army Exercise",
    "participant_nations": [
      "India",
      "Malaysia"
    ],
    "exercise_domain": [
      "Army",
      "UAS & Counter-UAS"
    ],
    "location": "Ipoh, Perak, Malaysia",
    "strategic_significance": "120 personnel each from the Indian Army and Royal Malaysian Army practising jungle and semi-urban sub-conventional operations under UN Chapter VII, with special focus on Unmanned Aerial Systems (UAS), Counter-UAS (C-UAS), Manned-Unmanned Teaming (MUM-T), and Counter-IED.",
    "exam_importance": "Guaranteed match-the-following question: Harimau Shakti = India–Malaysia Army; Udara Shakti = India–Malaysia Air Force.",
    "units_and_hardware": {
      "India": [
        "Indian Army Contingent (120 personnel)",
        "UAS, C-UAS & MUM-T Tactical Units"
      ],
      "Malaysia": [
        "Royal Malaysian Army (120 personnel)"
      ]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 2026",
    "exercise_name": "Exercise Rahat Mitra 2026",
    "edition": "Inaugural (1st Edition)",
    "type": "Bilateral Tri-Services HADR Exercise",
    "participant_nations": [
      "India",
      "Myanmar"
    ],
    "exercise_domain": [
      "Army",
      "Navy",
      "Air",
      "HADR"
    ],
    "location": "Chennai, Tamil Nadu, India",
    "strategic_significance": "Inaugural India–Myanmar bilateral Tri-Services Humanitarian Assistance and Disaster Relief (HADR) exercise across land, sea, and air domains to strengthen disaster-response interoperability in the Bay of Bengal.",
    "exam_importance": "New exercise alert for CDS/NDA/AFCAT: 1st India-Myanmar Tri-Services HADR exercise 'Rahat Mitra' in Chennai.",
    "units_and_hardware": {
      "India": [
        "Indian Army, Indian Navy & Indian Air Force HADR Units"
      ],
      "Myanmar": [
        "Myanmar Armed Forces HADR Delegation"
      ]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 2026",
    "exercise_name": "8 Next-Generation Corvettes (NGC) & Barak Missile Upgrade",
    "edition": "MoD Naval Procurement Contracts",
    "type": "Procurement",
    "participant_nations": [
      "India",
      "Israel"
    ],
    "exercise_domain": [
      "Navy",
      "Missile"
    ],
    "location": "GRSE Kolkata, GSL Goa & Indian Navy Fleet",
    "strategic_significance": "MoD signed ₹53,866.50 crore contracts with GRSE (5 NGCs) and GSL (3 NGCs) for 8 indigenous Next-Generation Corvettes, plus a ₹1,976.40 crore contract with Israel Aerospace Industries (IAI, Nov 18) for Barak Point Defence Missile System upgrades.",
    "exam_importance": "High-yield Defence Acquisitions question: 8 NGCs (5 GRSE + 3 GSL) and Barak upgrade with IAI.",
    "units_and_hardware": {
      "India": [
        "Garden Reach Shipbuilders & Engineers (GRSE, Kolkata — 5 NGCs)",
        "Goa Shipyard Limited (GSL — 3 NGCs)",
        "Indian Navy"
      ],
      "Israel": [
        "Israel Aerospace Industries (IAI — Barak Upgrade)"
      ]
    }
  }
];

meLive['November 2026'] = [
  ...(meLive['November 2026'] || []).filter(e => !NEW_NOV_EXERCISES.some(ne => ne.exercise_name === e.exercise_name)),
  ...NEW_NOV_EXERCISES
];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('3. Updated military_exercises_db.js — November 2026 now has', meLive['November 2026'].length, 'entries.');
