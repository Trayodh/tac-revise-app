/**
 * update_dec16_ca.js
 * Comprehensive Current Affairs update through December 16, 2026:
 * 1. Deduplicates & cleans Dec 12–16 auto-cron entries in current_affairs_db.js["December 2026"] (excluding outdated ISRO Chair ref & duplicates) and prepends 5 curated items (dec-2026-013 to dec-2026-017).
 * 2. Expands military_exercises_db.js["December 2026"] with AK-203 Sher & IIT Kanpur NMDTH, DRDO–IAF Joint SOP & HAL LUH >19,600 ft trials, JMSDF Chief Adm. Saito Akira visit, and 55th Vijay Diwas (Dec 16).
 * 3. Updates ca_data.js (CA_META, CA_VISITS_DATA, CA_FTA_DATA, CA_AWARDS_DATA, CA_DATES_DATA, CA_SPORTS_DATA) through December 16, 2026.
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
const existingCurated = rawDec.filter(x => /^dec-2026-0(0[1-9]|1[0-2])$/.test(x.id || ''));
const existingAuto = rawDec.filter(x => !/^dec-2026-\d+$/.test(x.id || ''));

// Exclude stale/inaccurate auto entries & items superseded by Dec 12–16 curated entries
const DEC_EXCLUDE_RX = [
  /dhiraj seth.*slated to assume command/i,
  /india and south korea hold their 6th foreign policy/i,
  /ISRO Chairman S\.\s*Somanath/i, // Stale — Dr. V. Narayanan has chaired ISRO since Jan 2025
  /National Military Drone Technology Centre at IIT Kanpur/i, // Covered in curated dec-2026-013 with accurate Dec 13 date
  /high-stakes diplomatic visit to Ottawa/i, // Covered in curated dec-2026-014 with G20 Miami + Ottawa CEPA
  /Lieutenant General Subhasis Das/i, // Covered in curated dec-2026-013
  /Raphe mPhibr raises Rs 200 crore/i // Covered in curated dec-2026-013
];

function getDecFingerprint(item) {
  const t = ((item.text || '') + ' ' + (item.quickSummary || '')).toLowerCase();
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

const DEC_13_TO_16_ITEMS = [
  {
    "id": "dec-2026-013",
    "topic": "Defence Indigenisation, Drone Tech & Vijay Diwas",
    "publicationDate": "2026-12-16",
    "originalSource": "PIB / MoD / DRDO / HAL",
    "relatedOfficialDocuments": "55th Vijay Diwas (Dec 16), AK-203 'Sher' Handover (Dec 12), IIT Kanpur NMDTH (Dec 13), DRDO–IAF Joint SOP (Dec 14) & HAL LUH Leh Trials",
    "text": "India commemorated the **55th Vijay Diwas** (**Dec 16, 2026**), following a landmark defence-tech week: RM Rajnath Singh received the first **100% indigenous AK-203 'Sher'** assault rifles in **Korwa, Amethi** (Dec 12), inaugurated the **₹500 Cr National Military Drone Technology Hub (NMDTH)** at **IIT Kanpur** (Dec 13), **DRDO–IAF signed a Joint SOP** (Dec 14), **HAL LUH** completed **19,600+ ft Leh trials**, **Lt Gen Subhasis Das** took charge as **DGFP**, **Raphe mPhibr** became India's 1st defencetech unicorn (**$2.25B**), and **JMSDF Chief Adm. Saito Akira** visited India (Dec 13–17).",
    "details": {
      "winner": "IRRPL Amethi, IIT Kanpur NMDTH, DRDO–IAF, HAL LUH & Raphe mPhibr",
      "award": "100% Indigenous AK-203 'Sher', IIT Kanpur NMDTH & 55th Vijay Diwas",
      "nationality": "India / Japan (JMSDF Visit)",
      "summary": "100% indigenous AK-203 'Sher' batch handed over via ~100 MSMEs; ₹500 Cr IIT Kanpur Drone Hub integrates Forces, DRDO & startups; 55th Vijay Diwas marks 1971 Indo-Pak War victory & liberation of Bangladesh."
    },
    "upscHighlights": [
      "55th Vijay Diwas (Dec 16, 2026): Marks the **55th anniversary** of India's decisive 1971 victory over Pakistan (unconditional surrender of Lt Gen A.A.K. Niazi's Eastern Command in Dhaka & creation of Bangladesh).",
      "100% Indigenous AK-203 'Sher' (Dec 12) & IIT Kanpur NMDTH (Dec 13): **Indo-Russian Rifles Pvt. Ltd. (IRRPL, Korwa, Amethi)** delivered the first 100% indigenous AK-203 rifles (*'Sher'*); RM Rajnath Singh & UP CM Yogi Adityanath launched the **₹500 crore National Military Drone Technology Hub** at IIT Kanpur.",
      "HAL LUH, DRDO–IAF SOP, DGFP & Unicorn: **HAL Light Utility Helicopter (LUH)** validated operations **above 19,600 feet** in Leh; **DRDO & IAF** signed a Joint SOP (Dec 14) via DIA-CoEs; **Lt Gen Subhasis Das** took charge as Indian Army **DGFP** (Dec 12); Noida's **Raphe mPhibr** raised ₹200 Cr Series C at **$2.25B valuation** (India's 1st defencetech unicorn, 144th overall); **JMSDF Chief Adm. Saito Akira** visited India (Dec 13–17)."
    ],
    "institutionalContext": "Distinguish Vijay Diwas (Dec 16 — 1971 War Victory) from Kargil Vijay Diwas (July 26 — 1999 Operation Vijay).",
    "strategicImportance": "Guaranteed CDS/NDA/AFCAT Defence Indigenisation, Appointments & Armed Forces History question.",
    "quickSummary": "India marked the <mark class=\"exam-target\">55th Vijay Diwas (Dec 16)</mark> alongside the 100% indigenous <mark class=\"exam-target\">AK-203 'Sher'</mark> handover at Korwa (Dec 12), <mark class=\"exam-target\">₹500 Cr IIT Kanpur Drone Hub</mark> (Dec 13), DRDO–IAF Joint SOP (Dec 14), HAL LUH >19,600 ft Leh trials & Raphe mPhibr becoming India's 1st defencetech unicorn.",
    "detailedAnalysis": "Note **IRRPL Korwa (Amethi, UP)**: an India–Russia joint venture producing **7.62×39mm AK-203 'Sher'** assault rifles to replace older INSAS rifles; achieved **100% indigenous content** within 3 years through nearly 100 Indian MSMEs.",
    "backgroundContext": "On Dec 13–14, DRDO also recovered an atmospheric/weather-test payload & parachute safely in Shivpuri, Madhya Pradesh.",
    "stakeholders": ["Ministry of Defence & IRRPL Amethi", "IIT Kanpur, DRDO & IAF", "HAL, Indian Army (DGFP), JMSDF & Raphe mPhibr"],
    "relatedTopics": ["55th Vijay Diwas (Dec 16, 1971)", "AK-203 'Sher' (Korwa, Amethi) & IIT Kanpur NMDTH", "HAL LUH (19,600 ft Leh) & Raphe mPhibr Unicorn"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "What indigenous name was given to the first batch of 100% indigenous AK-203 assault rifles handed over to RM Rajnath Singh at Korwa, Amethi (Dec 12, 2026), right before the launch of the ₹500 crore National Military Drone Technology Hub at which institute (Dec 13)?",
      "options": [
        "Prachand; IIT Madras",
        "Sher; IIT Kanpur",
        "Zorawar; IIT Bombay",
        "Ugram; IIT Delhi"
      ],
      "correct": 1,
      "explanation": "RM Rajnath Singh received the first batch of 100% indigenous AK-203 'Sher' assault rifles at IRRPL Korwa (Amethi) on Dec 12, 2026, and inaugurated the ₹500 crore National Military Drone Technology Hub (NMDTH) at IIT Kanpur on Dec 13, 2026."
    }
  },
  {
    "id": "dec-2026-014",
    "topic": "International Summits & Trade Diplomacy",
    "publicationDate": "2026-12-15",
    "originalSource": "MEA / PIB / White House",
    "relatedOfficialDocuments": "21st G20 Leaders' Summit Miami (Dec 14–15 — Doral Declaration), ACITI Summit & PM Modi Visit to Ottawa, Canada (Dec 11–12)",
    "text": "At the **21st G20 Leaders' Summit in Miami, USA** (**Dec 14–15, 2026** — *'Doral Declaration'*), PM **Narendra Modi** proposed **G20 DEEP, G20 FAIR & G20 FAST** (*'Growth that Delivers for People'*) and hosted the **1st ACITI Leaders' Summit**, immediately following his **Ottawa visit (Dec 11–12)** unveiling an **India–Canada CEPA framework ($50B target)** and **21 bilateral agreements** with PM **Mark Carney**.",
    "details": {
      "winner": "India, USA (G20 2026 Host), Canada & Australia (ACITI)",
      "award": "21st G20 Miami Summit (Doral Declaration) & India–Canada CEPA Framework",
      "nationality": "International / Multilateral",
      "summary": "US hosted 21st G20 at Trump National Doral, Miami; PM Modi held bilaterals with Trump & Xi Jinping and unveiled ACITI + G20 DEEP/FAIR/FAST; Ottawa visit concluded India-Canada CEPA negotiations targeting $50B trade."
    },
    "upscHighlights": [
      "21st G20 Leaders' Summit (Miami, Dec 14–15, 2026): Hosted by US President **Donald Trump** at Trump National Doral on theme *'Growth and Deregulation'* (yielding the **Doral Declaration**, notable for excluding traditional climate-change language and lacking full unanimous member sign-off).",
      "India's Three G20 Initiatives: **G20 DEEP** (Deregulation Exchange for Enterprise and Prosperity), **G20 FAIR** (Fair and Accountable International Ratings), and **G20 FAST** (Fast, Affordable and Secure Transfers Initiative for remittances), anchored by *'Growth that Delivers for People'*.",
      "ACITI & India–Canada CEPA (Dec 11–12, Ottawa): In **Ottawa**, PM Modi and Canadian PM **Mark Carney** unveiled an **India–Canada CEPA framework targeting $50 billion bilateral trade** with **21 pacts**; in Miami, PM Modi hosted the **1st ACITI (Australia–Canada–India Technology and Innovation Partnership)** Summit."
    ],
    "institutionalContext": "Completes PM Modi's landmark mid-December 2026 diplomatic leg across Prague (Czech Republic, Dec 10), Ottawa (Canada, Dec 11–12), and Miami (USA G20, Dec 14–15).",
    "strategicImportance": "Guaranteed UPSC Prelims, CDS, and CAPF International Relations, Summits & FTAs question.",
    "quickSummary": "PM Modi attended the <mark class=\"exam-target\">21st G20 Summit in Miami</mark> (Dec 14–15, <mark class=\"exam-target\">Doral Declaration</mark>) proposing G20 DEEP, FAIR & FAST and hosting the 1st <mark class=\"exam-target\">ACITI Summit</mark>, right after sealing a <mark class=\"exam-target\">$50B India–Canada CEPA framework</mark> (21 pacts) in Ottawa (Dec 11–12).",
    "detailedAnalysis": "Memorise the 3 acronyms proposed by PM Modi at G20 Miami: **DEEP** (Deregulation Exchange), **FAIR** (Credit Ratings transparency), **FAST** (Cross-border remittances) — plus trilateral **ACITI** = **A**ustralia–**C**anada–**I**ndia Technology & Innovation Partnership.",
    "backgroundContext": "President Donald Trump also remarked in Miami that the US and India are 'very close' to a broader bilateral trade framework.",
    "stakeholders": ["Ministry of External Affairs", "G20 Miami Presidency (USA)", "Governments of Canada & Australia"],
    "relatedTopics": ["21st G20 Summit Miami (Doral Declaration)", "G20 DEEP, FAIR & FAST Initiatives", "India–Canada CEPA ($50B) & ACITI Trilateral"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "At the 21st G20 Leaders' Summit in Miami, USA (December 14–15, 2026, concluding with the 'Doral Declaration'), which three practical frameworks did PM Narendra Modi propose alongside hosting the 1st ACITI Leaders' Summit?",
      "options": [
        "G20 LiFE, G20 CDRI, and G20 ISA",
        "G20 DEEP, G20 FAIR, and G20 FAST",
        "G20 BBNJ, G20 MAHASAGAR, and G20 UPI",
        "G20 SWIFT, G20 GREEN, and G20 QUAD"
      ],
      "correct": 1,
      "explanation": "At the 21st G20 Summit in Miami (Dec 14–15, 2026), PM Modi proposed G20 DEEP (deregulation), G20 FAIR (credit ratings), and G20 FAST (remittances), while also hosting the 1st Australia-Canada-India (ACITI) Summit."
    }
  },
  {
    "id": "dec-2026-015",
    "topic": "National Awards & Governance Observances",
    "publicationDate": "2026-12-15",
    "originalSource": "PIB / Ministry of Power / Jal Shakti / DoT",
    "relatedOfficialDocuments": "National Energy Conservation Awards (NECA) 2026 (Dec 14), 7th National Water Awards 2025 (Dec 14) & Sanchar Lekha Diwas 2026 (Dec 15)",
    "text": "On **National Energy Conservation Day (Dec 14, 2026)**, VP **C.P. Radhakrishnan** presented **NECA 2026** (**Odisha** topped State Group 1); the Ministry of Jal Shakti announced **69 winners** for the **7th National Water Awards (2025)** (**Uttar Pradesh, Tamil Nadu & Andhra Pradesh** winning Best State categories); and DoT marked **Sanchar Lekha Diwas (Dec 15)** (*'Introspect, Integrate, Inspire'*).",
    "details": {
      "winner": "Odisha (NECA 2026); UP, Tamil Nadu & Andhra Pradesh (7th National Water Awards)",
      "award": "NECA 2026, 7th National Water Awards & Sanchar Lekha Diwas (52nd IP&TAFS)",
      "nationality": "India",
      "summary": "Odisha won 1st Prize in NECA 2026 State Energy Performance (Group 1); 7th NWA conferred Dec 28 by President Murmu; IP&TAFS celebrated 52nd Foundation Year highlighting SAMPANN digital pension portal."
    },
    "upscHighlights": [
      "National Energy Conservation Day & Awards (NECA) 2026 (Dec 14): Observed by **BEE (Bureau of Energy Efficiency, Ministry of Power)**; VP **C.P. Radhakrishnan** conferred NECA 2026 with **Odisha** winning 1st Prize in State Energy Performance (Group 1).",
      "7th National Water Awards (2025 — Announced Dec 14): Ministry of Jal Shakti announced **69 winners** (Presidential presentation Dec 28) — **1st Place Best States:** **Uttar Pradesh** (Water Resource Management), **Tamil Nadu** (Jal Jeevan Mission), and **Andhra Pradesh** (Jal Sanchay Jan Bhagidari).",
      "Sanchar Lekha Diwas 2026 (Dec 15, Vigyan Bhawan): Marks the **52nd Foundation Year** of **IP&TAFS** (Indian Posts & Telecommunications Accounts and Finance Service) under theme ***'Introspect, Integrate, Inspire'***, spotlighting telecom pension platform **SAMPANN**."
    ],
    "institutionalContext": "Bureau of Energy Efficiency (BEE) is a statutory body created under the Energy Conservation Act, 2001.",
    "strategicImportance": "High-yield National Awards, State Rankings & Statutory Bodies question for CDS, CAPF, and UPSC.",
    "quickSummary": "On Dec 14, <mark class=\"exam-target\">Odisha</mark> won State 1st Prize at <mark class=\"exam-target\">NECA 2026</mark> and the 69 winners of the <mark class=\"exam-target\">7th National Water Awards</mark> were named (1st: <mark class=\"exam-target\">UP, Tamil Nadu & Andhra Pradesh</mark>); Dec 15 marked <mark class=\"exam-target\">Sanchar Lekha Diwas 2026</mark>.",
    "detailedAnalysis": "Note the 3 Best State sub-categories of the 7th National Water Awards (2025): Water Resource Management (**1st UP**, 2nd Haryana, 3rd Gujarat); Jal Jeevan Mission (**1st Tamil Nadu**, 2nd Lakshadweep, 3rd Haryana); Jal Sanchay Jan Bhagidari (**1st Andhra Pradesh**, 2nd Chhattisgarh, 3rd MP).",
    "backgroundContext": "President Droupadi Murmu is scheduled to formally present the 7th National Water Awards on December 28, 2026 at Vigyan Bhawan.",
    "stakeholders": ["Bureau of Energy Efficiency (Ministry of Power)", "Ministry of Jal Shakti", "Department of Telecommunications (IP&TAFS)"],
    "relatedTopics": ["National Energy Conservation Awards (BEE / Act 2001)", "7th National Water Awards 2025", "Sanchar Lekha Diwas (52nd IP&TAFS / SAMPANN)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "In the 7th National Water Awards (2025) announced on December 14, 2026 by the Ministry of Jal Shakti (69 winners), which three states secured First Place across the three Best State sub-categories (Water Resource Management, Jal Jeevan Mission, and Jal Sanchay Jan Bhagidari respectively)?",
      "options": [
        "Maharashtra, Kerala, and Rajasthan",
        "Uttar Pradesh, Tamil Nadu, and Andhra Pradesh",
        "Madhya Pradesh, Odisha, and Gujarat",
        "Haryana, Karnataka, and Chhattisgarh"
      ],
      "correct": 1,
      "explanation": "In the 7th National Water Awards (2025), Uttar Pradesh topped Water Resource Management, Tamil Nadu topped Jal Jeevan Mission, and Andhra Pradesh topped Jal Sanchay Jan Bhagidari."
    }
  },
  {
    "id": "dec-2026-016",
    "topic": "Polity, Space Startups & Governance",
    "publicationDate": "2026-12-15",
    "originalSource": "PIB / ASSOCHAM / Parliament",
    "relatedOfficialDocuments": "Presidential Assent to 107th Constitutional Amendment & Delimitation Acts, Winter Session (Dec 21–30) & ~450 Private Space Startups",
    "text": "Following state ratification, Presidential assent transformed the **107th Constitutional Amendment Act** & **Delimitation Act** into law ahead of Parliament's **Winter Session (Dec 21–30, 2026)**, **Delhi Cabinet** launched an **e-Cabinet** and revised circle rates, and ISRO astronaut Gp Capt **Shubhanshu Shukla** highlighted India's **~450 private space startups** at ASSOCHAM.",
    "details": {
      "winner": "Parliament of India, Delhi Cabinet & Indian Private Space Sector (~450 Startups)",
      "award": "107th Constitutional Amendment Assent & ASSOCHAM 106th Foundation Day",
      "nationality": "India",
      "summary": "Winter Session scheduled Dec 21–30 (7 working days); Gp Capt Shubhanshu Shukla highlighted Upstream, Midstream & Downstream opportunities across ~450 private space startups."
    },
    "upscHighlights": [
      "Constitutional Amendment Assent & Winter Session: The **107th Constitutional Amendment Act** (132nd Amendment Bill), Delimitation Act & UT Laws (Amendment) Act received Presidential assent enabling 50% seat expansion & women's reservation; **Winter Session** set for **Dec 21–30, 2026**.",
      "ASSOCHAM 106th Foundation Day (Dec 11–12): Gaganyatri Gp Capt **Shubhanshu Shukla** noted India's private space sector has expanded to **~450 startups** spanning **Upstream** (launchers), **Midstream** (satellites), and **Downstream** (earth-observation/commercial data), steered under IN-SPACe & **ISRO Chairman Dr. V. Narayanan**.",
      "Delhi Governance Reform (Dec 15): Delhi Cabinet approved an **e-Cabinet** workflow and an interim **circle rate revision** (+20% across A–G categories, +10% in H) for the first time in over a decade."
    ],
    "institutionalContext": "Under Article 85(1) of the Constitution, the gap between two sessions of Parliament cannot exceed 6 months.",
    "strategicImportance": "Key Polity (Parliamentary Sessions & Constitutional Amendments) + Space Economy update.",
    "quickSummary": "Presidential assent enacted the <mark class=\"exam-target\">107th Constitutional Amendment & Delimitation Acts</mark> ahead of the <mark class=\"exam-target\">Dec 21–30 Winter Session</mark>; Gp Capt <mark class=\"exam-target\">Shubhanshu Shukla</mark> spotlighted <mark class=\"exam-target\">~450 private space startups</mark>; and Delhi approved an e-Cabinet (Dec 15).",
    "detailedAnalysis": "Note the statutory space triad in India: **ISRO** (R&D/missions, Chairman Dr. V. Narayanan), **NSIL** (commercial arm under DoS), and **IN-SPACe** (single-window autonomous regulator & promoter for the ~450 private startups).",
    "backgroundContext": "The Supreme Court also listed petitions challenging the 2023 Chief Election Commissioner and Other Election Commissioners Appointment Act for hearing on January 19, 2027.",
    "stakeholders": ["Parliament of India & President", "IN-SPACe / ISRO & ASSOCHAM", "Delhi Government"],
    "relatedTopics": ["Article 85 & Winter Session 2026", "India's Private Space Sector (~450 Startups, IN-SPACe)", "2023 CEC Appointment Act (SC Hearing)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Which Indian astronaut (Gaganyatri) recently addressed ASSOCHAM's 106th Foundation Day highlighting the expansion of India's private space ecosystem to approximately 450 startups across Upstream, Midstream, and Downstream segments?",
      "options": [
        "Wg Cdr Rakesh Sharma",
        "Group Captain Shubhanshu Shukla",
        "Group Captain Prasanth Nair",
        "Group Captain Ajit Krishnan"
      ],
      "correct": 1,
      "explanation": "ISRO astronaut Group Captain Shubhanshu Shukla highlighted India's ~450 private space startups across Upstream, Midstream, and Downstream segments at ASSOCHAM's 106th Foundation Day (Dec 11–12, 2026)."
    }
  },
  {
    "id": "dec-2026-017",
    "topic": "Sports — KIYG 2026 & Odisha Masters",
    "publicationDate": "2026-12-16",
    "originalSource": "PIB / BWF / AICF / BCCI",
    "relatedOfficialDocuments": "8th Khelo India Youth Games 2026 (Telangana, Dec 11–22) & Odisha Masters 2026 (Cuttack, Dec 8–13)",
    "text": "The **8th Khelo India Youth Games (KIYG) 2026** kicked off across **six Telangana cities** (**Dec 11–22**, inaugurated at LB Stadium Hyderabad with ~5,914 athletes across 29 sports), while the **Odisha Masters 2026** (BWF Super 100, **Dec 8–13**, Cuttack) saw Malaysia win **4 of 5 titles** and India's **Pranay Shettigar** finish Men's Singles runner-up.",
    "details": {
      "winner": "Telangana (8th KIYG Host — Maharashtra & Haryana Early Leaders); Eogene Ewe & Yataweemin Ketklieng (Odisha Masters)",
      "award": "8th Khelo India Youth Games 2026 & Odisha Masters 2026 (BWF Super 100)",
      "nationality": "India / Malaysia / Thailand",
      "summary": "KIYG 2026 spans 27 competitive + 2 demo sports (Sailing & Karra Samu); Eogene Ewe def. Pranay Shettigar in Odisha Masters MS final; Sri Lanka won 1st ODI vs India in Visakhapatnam (Dec 13)."
    },
    "upscHighlights": [
      "8th Khelo India Youth Games (Dec 11–22, 2026 — Telangana): Inaugurated Dec 11 at **Lal Bahadur Shastri Stadium, Hyderabad** by Sports Minister Dr. Mansukh Mandaviya & CM A. Revanth Reddy across 6 cities (~5,914 athletes, 27 competitive + 2 demo sports including **Karra Samu**; Maharashtra & Haryana leading early tally).",
      "Odisha Masters 2026 (BWF Super 100, Cuttack, Dec 8–13): Held at JN Indoor Stadium; **Eogene Ewe** (Malaysia) defeated India's **Pranay Shettigar** in Men's Singles; **Yataweemin Ketklieng** (Thailand) won Women's Singles; Malaysia claimed 4 titles (MS, MD, WD, XD).",
      "Domestic Cricket & Chess: Sri Lanka defeated India in the 1st ODI at Visakhapatnam (Dec 13; 2nd ODI Dec 16 in Bengaluru); the **52nd National Women's Chess Championship** concluded in Telangana (Dec 10)."
    ],
    "institutionalContext": "Khelo India Youth Games rotates annually across states (Bihar 2025 -> Telangana 2026) under MYAS to scout grassroots Olympic/Asian Games talent.",
    "strategicImportance": "High-yield Sports Host Cities, Martial Arts (Karra Samu) & BWF Tour question for AFCAT, CDS, and NDA.",
    "quickSummary": "Telangana is hosting the <mark class=\"exam-target\">8th Khelo India Youth Games 2026</mark> (Dec 11–22, featuring demo sport <mark class=\"exam-target\">Karra Samu</mark>), while <mark class=\"exam-target\">Odisha Masters 2026</mark> (Cuttack, Dec 13) saw India's <mark class=\"exam-target\">Pranay Shettigar</mark> finish MS runner-up to Eogene Ewe.",
    "detailedAnalysis": "Exam GK link on **Karra Samu**: traditional stick-fighting / martial art of Telangana & Andhra Pradesh showcased as a demonstration sport at the 8th KIYG 2026 alongside Sailing.",
    "backgroundContext": "Followed by the 88th Senior National Badminton Championships opening in Bhubaneswar on December 17, 2026.",
    "stakeholders": ["Ministry of Youth Affairs & Sports", "Sports Authority of Telangana", "Badminton Association of India (BAI) & BWF"],
    "relatedTopics": ["8th Khelo India Youth Games (Telangana 2026)", "Odisha Masters 2026 (Cuttack)", "Traditional Martial Arts (Karra Samu)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Medium" },
    "mcq": {
      "question": "Which state is hosting the 8th Khelo India Youth Games (KIYG) 2026 (December 11–22, featuring ~5,914 athletes across 29 sports including demonstration sport 'Karra Samu'), while the Odisha Masters 2026 (BWF Super 100) concluded in Cuttack on Dec 13?",
      "options": ["Maharashtra", "Telangana", "Haryana", "Odisha"],
      "correct": 1,
      "explanation": "Telangana is hosting the 8th Khelo India Youth Games (Dec 11–22, 2026) across Hyderabad, Khammam, Karimnagar, Hanumakonda, Mahabubnagar, and Nizamabad."
    }
  }
];

caDb['December 2026'] = [
  ...DEC_13_TO_16_ITEMS,
  ...existingCurated,
  ...cleanedDecAuto
];

fs.writeFileSync('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n`, 'utf8');
console.log(`1. Updated current_affairs_db.js — December 2026 now has ${caDb['December 2026'].length} clean items (${DEC_13_TO_16_ITEMS.length + existingCurated.length} curated + ${cleanedDecAuto.length} deduplicated auto).`);

// ============================================================================
// 2. UPDATE military_exercises_db.js ("December 2026")
// ============================================================================
const meLive = require('./military_exercises_db.js');
const existingDecMe = (meLive['December 2026'] || []).filter(e => ![
  "AK-203 'Sher' (100% Indigenous) & IIT Kanpur Military Drone Hub",
  "DRDO–IAF Joint SOP & HAL LUH (>19,600 ft) Leh Trials",
  "JMSDF Chief Admiral Saito Akira Official Visit to India",
  "55th Vijay Diwas Commemoration (1971 Indo-Pak War Victory)"
].includes(e.exercise_name));

const NEW_DEC_ME = [
  {
    "tier": 1,
    "year": 2026,
    "date": "December 12–13, 2026",
    "exercise_name": "AK-203 'Sher' (100% Indigenous) & IIT Kanpur Military Drone Hub",
    "edition": "Aatmanirbhar Defence Production Milestones",
    "type": "Procurement",
    "participant_nations": ["India", "Russia (IRRPL JV)"],
    "exercise_domain": ["Army", "Air", "Tri-Service", "Drone Tech"],
    "location": "Korwa (Amethi, UP) & IIT Kanpur (Uttar Pradesh)",
    "strategic_significance": "On Dec 12, RM Rajnath Singh received the first 100% indigenous batch of 7.62×39mm AK-203 'Sher' assault rifles at IRRPL Korwa (~100 MSMEs); on Dec 13, RM & UP CM launched the ₹500 crore National Military Drone Technology Hub (NMDTH) at IIT Kanpur.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT question on infantry modernization ('Sher' AK-203) and military UAS testing.",
    "units_and_hardware": {
      "India": ["IRRPL Korwa (100% Indigenous AK-203 'Sher')", "National Military Drone Technology Hub (IIT Kanpur — ₹500 Cr)", "Raphe mPhibr ($2.25B Unicorn)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "December 14, 2026",
    "exercise_name": "DRDO–IAF Joint SOP & HAL LUH (>19,600 ft) Leh Trials",
    "edition": "Mid-December 2026 R&D & High-Altitude Flight Validation",
    "type": "Trials & R&D",
    "participant_nations": ["India"],
    "exercise_domain": ["Air", "Army", "Aerospace"],
    "location": "Leh (Ladakh) & New Delhi",
    "strategic_significance": "DRDO and the Indian Air Force signed a Joint SOP on Dec 14 via DIA-CoEs to accelerate futuristic aerospace R&D, while HAL's Light Utility Helicopter (LUH) validated high-altitude payload and autorotation trials above 19,600 ft in Leh.",
    "exam_importance": "High-yield AFCAT/CDS question on indigenous rotary-wing mountain warfare capability (LUH >19,600 ft).",
    "units_and_hardware": {
      "India": ["HAL Light Utility Helicopter (LUH)", "DRDO DIA-CoEs & IAF Directorate of Aerospace Design"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "December 13–17, 2026",
    "exercise_name": "JMSDF Chief Admiral Saito Akira Official Visit to India",
    "edition": "Bilateral Maritime Security Engagement",
    "type": "Naval Diplomacy",
    "participant_nations": ["India", "Japan"],
    "exercise_domain": ["Navy", "Maritime Security"],
    "location": "New Delhi / India",
    "strategic_significance": "Chief of Staff of the Japan Maritime Self-Defense Force (JMSDF), Admiral Saito Akira, visited India (Dec 13–17, 2026) to expand bilateral Indo-Pacific maritime interoperability and naval defence cooperation.",
    "exam_importance": "Key Bilateral Naval Diplomacy & Quad/JIMEX engagement note for CDS/AFCAT.",
    "units_and_hardware": {
      "India": ["Indian Navy (CNS Admiral Krishna Swaminathan)"],
      "Japan": ["Japan Maritime Self-Defense Force (Adm. Saito Akira)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "December 16, 2026",
    "exercise_name": "55th Vijay Diwas Commemoration (1971 Indo-Pak War Victory)",
    "edition": "55th Anniversary (1971–2026)",
    "type": "Tri-Service Commemoration",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Navy", "Air", "Tri-Service"],
    "location": "National War Memorial, New Delhi & All Commands",
    "strategic_significance": "Marks 55 years since December 16, 1971, when Indian Armed Forces & Mukti Bahini secured the unconditional surrender of Pakistan's Eastern Command in Dhaka, liberating Bangladesh.",
    "exam_importance": "Essential CDS/NDA Armed Forces History distinction: Dec 16 Vijay Diwas (1971) vs Jul 26 Kargil Vijay Diwas (1999) vs Dec 4 Navy Day (Operation Trident).",
    "units_and_hardware": {
      "India": ["Indian Army, Indian Navy & Indian Air Force Tri-Service Homage"]
    }
  }
];

meLive['December 2026'] = [...NEW_DEC_ME, ...existingDecMe];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('2. Updated military_exercises_db.js — December 2026 now has', meLive['December 2026'].length, 'entries.');

// ============================================================================
// 3. UPDATE ca_data.js (through December 16, 2026)
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInNewContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

caDataCtx.window.CA_META.lastRefreshed = "December 16, 2026";

const NEW_MID_DEC_VISITS = [
  {
    "visit": "PM Narendra Modi at 21st G20 Leaders' Summit (Miami, USA) & 1st ACITI Summit",
    "period": "December 13–15, 2026",
    "purpose": "Attended the 21st G20 Summit at Trump National Doral, Miami hosted by US President Donald Trump ('Doral Declaration'); held bilaterals with US President Trump & Chinese President Xi Jinping.",
    "deals": "Proposed 3 Global South frameworks — G20 DEEP (deregulation), G20 FAIR (credit ratings), G20 FAST (remittances) — under 'Growth that Delivers for People', and hosted the 1st Australia-Canada-India Technology & Innovation (ACITI) Summit."
  },
  {
    "visit": "PM Narendra Modi's Official Visit to Ottawa, Canada (PM Mark Carney)",
    "period": "December 11–12, 2026",
    "purpose": "Held summit talks with Canadian PM Mark Carney immediately following Canada's foreign policy reset naming India a 'trusted partner'.",
    "deals": "Concluded political declaration for an India–Canada Comprehensive Economic Partnership Agreement (CEPA) targeting $50 billion bilateral trade and signed 21 pacts across clean energy, critical minerals, education, skills & mobility."
  },
  {
    "visit": "JMSDF Chief Admiral Saito Akira Official Visit to India",
    "period": "December 13–17, 2026",
    "purpose": "Chief of Staff of the Japan Maritime Self-Defense Force held high-level bilateral maritime security and Indo-Pacific naval interoperability talks in India.",
    "deals": "Strengthened India–Japan naval cooperation, maritime domain awareness (MDA), and bilateral exercises alongside RM Rajnath Singh's launch of NMDTH (IIT Kanpur) & AK-203 'Sher' handover (Amethi)."
  }
];

caDataCtx.window.CA_VISITS_DATA = [
  ...NEW_MID_DEC_VISITS,
  ...caDataCtx.window.CA_VISITS_DATA.filter(v => !NEW_MID_DEC_VISITS.some(nv => nv.visit === v.visit))
];

const NEW_MID_DEC_FTA = [
  {
    "partner": "Canada (India–Canada CEPA Framework)",
    "status": "Framework Concluded (Ottawa, Dec 11–12, 2026)",
    "timeline": "Signed Dec 11–12, 2026 during PM Modi–PM Mark Carney Summit",
    "keyHighlights": "Targets $50 billion bilateral trade alongside 21 pacts covering clean energy, critical minerals, education, skills, and labour mobility following Canada naming India a 'trusted partner'."
  }
];

caDataCtx.window.CA_FTA_DATA = [
  ...NEW_MID_DEC_FTA,
  ...(caDataCtx.window.CA_FTA_DATA || []).filter(f => !NEW_MID_DEC_FTA.some(nf => nf.partner === f.partner))
];

const NEW_MID_DEC_AWARDS = [
  {
    "awardName": "7th National Water Awards (2025) — Best State Winners",
    "categoryOfWork": "Water Resource Management, Jal Jeevan Mission & Jal Sanchay",
    "workName": "Announced Dec 14, 2026 (69 total winners): 1st in Water Resource Management (Uttar Pradesh), Jal Jeevan Mission (Tamil Nadu), Jal Sanchay Jan Bhagidari (Andhra Pradesh)",
    "recipient": "Uttar Pradesh, Tamil Nadu & Andhra Pradesh",
    "recipientCountry": "India",
    "givingCountry": "Ministry of Jal Shakti (President's Ceremony Dec 28, 2026)"
  },
  {
    "awardName": "National Energy Conservation Awards (NECA) 2026",
    "categoryOfWork": "State Energy Performance & Efficiency (Group 1)",
    "workName": "Secured First Prize in State Energy Performance (Group 1) conferred by VP C.P. Radhakrishnan on National Energy Conservation Day",
    "recipient": "Odisha",
    "recipientCountry": "India",
    "givingCountry": "Bureau of Energy Efficiency (BEE), Ministry of Power (Dec 14, 2026)"
  }
];

caDataCtx.window.CA_AWARDS_DATA = [
  ...NEW_MID_DEC_AWARDS,
  ...caDataCtx.window.CA_AWARDS_DATA.filter(a => !NEW_MID_DEC_AWARDS.some(na => na.awardName === a.awardName))
];

const NEW_MID_DEC_DATES = [
  { "date": "Dec 14", "name": "National Energy Conservation Day", "theme": "Bureau of Energy Efficiency (NECA 2026)", "significance": "Observed by Ministry of Power / BEE (statutory body under Energy Conservation Act 2001); Odisha won 1st Prize in State Energy Performance (Group 1)." },
  { "date": "Dec 15", "name": "Sanchar Lekha Diwas (52nd IP&TAFS Foundation Day)", "theme": "Introspect, Integrate, Inspire", "significance": "Marked 52nd Foundation Year of IP&TAFS at Vigyan Bhawan highlighting SAMPANN digital telecom pension governance." },
  { "date": "Dec 16", "name": "55th Vijay Diwas (1971 Indo-Pak War Victory)", "theme": "55 Years of Tri-Service Valour & Victory", "significance": "Honours India's decisive military victory in the 1971 War leading to Pakistan's surrender in Dhaka and the birth of Bangladesh." }
];

caDataCtx.window.CA_DATES_DATA = [
  ...caDataCtx.window.CA_DATES_DATA.filter(d => !NEW_MID_DEC_DATES.some(nd => nd.date === d.date)),
  ...NEW_MID_DEC_DATES
];

const NEW_MID_DEC_SPORTS = [
  {
    "event": "8th Khelo India Youth Games (KIYG) 2026",
    "winner": "Hosted across 6 Telangana cities (5,914 athletes, 29 sports incl. demo Karra Samu); Maharashtra & Haryana leading early medal tally",
    "country": "India",
    "placeHeld": "Hyderabad & 5 Telangana Cities (Telangana)",
    "period": "December 11–22, 2026"
  },
  {
    "event": "Odisha Masters 2026 (BWF World Tour Super 100)",
    "winner": "Men's Singles: Eogene Ewe (Malaysia, def. India's Pranay Shettigar); Women's Singles: Yataweemin Ketklieng (Thailand); Malaysia won 4 of 5 titles",
    "country": "Malaysia / Thailand (India Runner-up in MS)",
    "placeHeld": "Jawaharlal Nehru Indoor Stadium, Cuttack, Odisha",
    "period": "December 8–13, 2026"
  }
];

caDataCtx.window.CA_SPORTS_DATA = [
  ...NEW_MID_DEC_SPORTS,
  ...caDataCtx.window.CA_SPORTS_DATA.filter(s => !NEW_MID_DEC_SPORTS.some(ns => ns.event === s.event))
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
console.log('3. Updated ca_data.js through December 16, 2026.');
