/**
 * update_dec12_ca.js
 * Comprehensive Current Affairs update through December 12, 2026:
 * 1. Deduplicates & cleans auto-cron entries in current_affairs_db.js["December 2026"] and adds 12 curated items (dec-2026-001 to dec-2026-012).
 * 2. Updates military_exercises_db.js["December 2026"] (Surya Kiran XX, Ex Dweep Shakti, Operation Urja Suraksha, DAC ₹1.10L Cr & HAL ₹650 Cr ICG Dornier EO/IR).
 * 3. Updates ca_data.js (CA_META, CA_VISITS_DATA, CA_AWARDS_DATA, CA_DATES_DATA, CA_SPORTS_DATA) through December 12, 2026.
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
const existingDecAuto = rawDec.filter(x => !/^dec-2026-\d+$/.test(x.id || ''));

// Filter out inaccurate/superseded/duplicate auto entries (e.g. Dhiraj Seth pre-June COAS news, duplicate RBI/Delimitation/Hockey/South Korea)
const DEC_EXCLUDE_RX = [
  /dhiraj seth.*slated to assume command/i,
  /india and south korea hold their 6th foreign policy/i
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
  return t.replace(/[^a-z0-9]/g, '').slice(0, 60);
}

const seenDecFps = new Set();
const cleanedDecAuto = [];
let autoSeq = 1;
for (const item of existingDecAuto) {
  const txt = item.text || '';
  if (DEC_EXCLUDE_RX.some(rx => rx.test(txt))) continue;
  const fp = getDecFingerprint(item);
  if (seenDecFps.has(fp)) continue;
  // Also skip if text overlaps > 0.55 with already accepted auto item
  const norm = txt.replace(/\*\*/g, '').toLowerCase().trim();
  if (cleanedDecAuto.some(prev => stringSimilarity.compareTwoStrings((prev.text || '').replace(/\*\*/g, '').toLowerCase(), norm) >= 0.55)) continue;
  seenDecFps.add(fp);
  cleanedDecAuto.push({
    ...item,
    id: `dec-2026-auto-${String(autoSeq++).padStart(2, '0')}`
  });
}

const DEC_1_TO_12_ITEMS = [
  {
    "id": "dec-2026-001",
    "topic": "Indian Navy Day & Maritime Security",
    "publicationDate": "2026-12-04",
    "originalSource": "PIB / Indian Navy",
    "relatedOfficialDocuments": "55th Indian Navy Day (Dec 4, 2026 — Kochi) & Operation Urja Suraksha",
    "text": "The **Indian Navy** celebrated its **55th Navy Day** on **December 4, 2026**, at **Ernakulam Wharf, Kochi (Southern Naval Command)** under the theme ***'Surakshit Sagar, Samriddh Bharat'*** (Safe Seas, Prosperous India), with **CNS Admiral Krishna Swaminathan** reviewing operational displays and highlighting **Operation Urja Suraksha** in the Western Arabian Sea.",
    "details": {
      "winner": "Indian Navy (CNS Admiral Krishna Swaminathan)",
      "award": "55th Indian Navy Day — Operation Trident (1971) & Operation Urja Suraksha",
      "nationality": "India (Hosted at Southern Naval Command, Kochi)",
      "summary": "Commemorates the 1971 Operation Trident missile-boat raid on Karachi harbour; ~20 Indian Navy warships deployed under Operation Urja Suraksha to escort energy cargo through the Western Arabian Sea and Strait of Hormuz."
    },
    "upscHighlights": [
      "Historical Anchor (Dec 4, 1971): Commemorates **Operation Trident**, when Indian Navy Vidyut-class missile boats (*INS Nipat, INS Nirghat, INS Veer*) armed with Styx missiles crippled Karachi harbour and sank Pakistani naval vessels without suffering a single Indian casualty (followed by *Operation Python* on Dec 8–9).",
      "2026 Theme & Venue: Theme ***'Surakshit Sagar, Samriddh Bharat'***; main operational demonstration hosted by **Southern Naval Command at Ernakulam Wharf, Kochi** (Chief Guest: **CNS Admiral Krishna Swaminathan**).",
      "Operation Urja Suraksha: Indian Navy deployed ~20 warships across the **Western Arabian Sea and Strait of Hormuz** to escort energy tankers and safeguard India's sea lanes of communication (SLOCs)."
    ],
    "institutionalContext": "Earlier on Dec 1, 2026, Raksha Mantri Rajnath Singh and UP CM Yogi Adityanath also inaugurated the 'Nausena Shaurya Vatika' in Lucknow celebrating naval heritage.",
    "strategicImportance": "Guaranteed CDS/NDA/AFCAT question on Indian Navy Day theme, Operation Trident, and Operation Urja Suraksha.",
    "quickSummary": "India marked its <mark class=\"exam-target\">55th Navy Day (Dec 4, 2026)</mark> at <mark class=\"exam-target\">Kochi</mark> on the theme <em>'Surakshit Sagar, Samriddh Bharat'</em> (honouring 1971's <mark class=\"exam-target\">Operation Trident</mark>), spotlighting <mark class=\"exam-target\">Operation Urja Suraksha</mark> energy-escort deployments.",
    "detailedAnalysis": "Remember the Indian Navy's 3 Commands: **Western Naval Command** (HQ: Mumbai — sword arm), **Eastern Naval Command** (HQ: Visakhapatnam), and **Southern Naval Command** (HQ: Kochi — Training Command), plus India's ongoing maritime escorts *Operation Sankalp* and *Operation Urja Suraksha*.",
    "backgroundContext": "Also note the three Armed Forces Days in the exam calendar: Army Day (Jan 15), Air Force Day (Oct 8), and Navy Day (Dec 4).",
    "stakeholders": ["Indian Navy (CNS Admiral Krishna Swaminathan)", "Southern Naval Command (Kochi)", "Ministry of Defence"],
    "relatedTopics": ["Operation Trident (1971) & Operation Python", "Operation Urja Suraksha & Operation Sankalp", "Indian Navy 3 Commands"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "What was the official theme of the 55th Indian Navy Day (December 4, 2026), hosted at Kochi, alongside the Indian Navy's deployment of warships under 'Operation Urja Suraksha' to escort energy cargo?",
      "options": [
        "Combat Ready, Credible, Cohesive and Future Proof",
        "Surakshit Sagar, Samriddh Bharat (Safe Seas, Prosperous India)",
        "Operational Efficiency, Readiness and Mission Accomplishment",
        "Sam No Varunah: Guardians of the Indo-Pacific"
      ],
      "correct": 1,
      "explanation": "The 55th Indian Navy Day (Dec 4, 2026, Kochi) was observed on the theme 'Surakshit Sagar, Samriddh Bharat' (Safe Seas, Prosperous India), while Operation Urja Suraksha deployed ~20 warships in the Western Arabian Sea and Strait of Hormuz to escort energy cargo."
    }
  },
  {
    "id": "dec-2026-002",
    "topic": "Defence Procurement & Armed Forces",
    "publicationDate": "2026-12-09",
    "originalSource": "PIB / Ministry of Defence",
    "relatedOfficialDocuments": "DAC ₹1.10 Lakh Crore Clearance (Dec 2), Armed Forces Flag Day (Dec 7), HAL ₹650 Cr ICG Dornier Contract (Dec 9) & Inno-Yoddha 2026-27 (Dec 11)",
    "text": "In early December 2026, the **Defence Acquisition Council (DAC)** cleared capital proposals worth **₹1.10 lakh crore** (~**98% indigenous**), the MoD signed a **₹650 crore contract with HAL** (Dec 9) for **EO/IR upgrades on 32 Coast Guard Dornier aircraft**, India observed **Armed Forces Flag Day** (Dec 7), and **COAS General Dhiraj Seth** reviewed **Inno-Yoddha 2026-27** (Dec 11).",
    "details": {
      "winner": "MoD / DAC / HAL / Indian Coast Guard & Indian Army",
      "award": "₹1.10L Cr DAC AoN, ₹650 Cr HAL ICG Dornier EO/IR Upgrade & Inno-Yoddha",
      "nationality": "India",
      "summary": "98% of DAC's ₹1.10 lakh crore AoN earmarked for domestic industry; HAL to upgrade 32 ICG Dorniers with indigenous EO/IR sensors; Raksha Expo Hyderabad & Aero India 2027 Ambassadors' Round Table (93 nations)."
    },
    "upscHighlights": [
      "DAC ₹1.10 Lakh Crore AoN (Dec 2): Chaired by Raksha Mantri Rajnath Singh; roughly **98% designated for domestic Indian industry** under *Aatmanirbhar Bharat*.",
      "MoD–HAL ₹650 Crore Contract (Dec 9): Under *Buy (Indian)* category to equip **32 Indian Coast Guard (ICG) Dornier** maritime patrol aircraft with upgraded **Electro Optical Infra-Red (EO/IR)** systems (replacing older CoMPASS-III systems).",
      "Armed Forces Flag Day (Dec 7, observed since 1949) & Defence R&D: RM Rajnath Singh addressed **Raksha Expo Hyderabad (Dec 7)** and **Aero India 2027 Ambassadors' Round Table** (93 countries), noting India's defence production reached **₹1.78 lakh crore** and exports **₹38,424 crore** across 80+ countries.",
      "Inno-Yoddha 2026-27 (Dec 11, Manekshaw Centre, New Delhi): Reviewed by **31st COAS General Dhiraj Seth** (assumed office June 30, 2026) transferring soldier-built innovations to industry."
    ],
    "institutionalContext": "Armed Forces Flag Day Fund (AFFDF) is administered by the Kendriya Sainik Board (Department of Ex-Servicemen Welfare, MoD).",
    "strategicImportance": "Top-tier Defence Economy, Procurement & Indigenisation question for CDS, NDA, and AFCAT.",
    "quickSummary": "DAC cleared <mark class=\"exam-target\">₹1.10 lakh crore</mark> in acquisitions (98% indigenous); MoD signed a <mark class=\"exam-target\">₹650 crore</mark> deal with <mark class=\"exam-target\">HAL</mark> (Dec 9) for EO/IR upgrades on 32 ICG Dorniers; and COAS Gen. Dhiraj Seth reviewed <mark class=\"exam-target\">Inno-Yoddha 2026-27</mark> (Dec 11).",
    "detailedAnalysis": "Note the Defence Acquisition Council (DAC) hierarchy: chaired by the **Raksha Mantri**, with CDS, three Service Chiefs, Defence Secretary, DRDO Chairman, and Secretary (Defence Production) as members. Grants **Acceptance of Necessity (AoN)**.",
    "backgroundContext": "Complemented by Anadrone Systems breaking ground on a ₹275 crore high-speed target drone manufacturing plant in Nellore, Andhra Pradesh (Dec 10).",
    "stakeholders": ["Ministry of Defence & DAC", "Hindustan Aeronautics Limited (HAL) & ICG", "COAS General Dhiraj Seth & Kendriya Sainik Board"],
    "relatedTopics": ["Defence Acquisition Council (DAC) & AoN", "Armed Forces Flag Day (Dec 7)", "ICG Dornier EO/IR Upgrade & Inno-Yoddha"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "On December 9, 2026, the Ministry of Defence signed a ₹650 crore contract with Hindustan Aeronautics Limited (HAL) under the Buy (Indian) category to install upgraded Electro Optical Infra-Red (EO/IR) systems on 32 Dornier aircraft of which force?",
      "options": [
        "Indian Air Force",
        "Indian Navy",
        "Indian Coast Guard (ICG)",
        "Border Security Force (Air Wing)"
      ],
      "correct": 2,
      "explanation": "On December 9, 2026, MoD signed a ₹650 crore contract with HAL to upgrade 32 Indian Coast Guard (ICG) Dornier maritime surveillance aircraft with EO/IR systems replacing older CoMPASS-III systems."
    }
  },
  {
    "id": "dec-2026-003",
    "topic": "Military Appointments & Women Leadership",
    "publicationDate": "2026-12-08",
    "originalSource": "PIB / MoD / SP's Aviation",
    "relatedOfficialDocuments": "DRDO Chairman Dr. Jagannath Nayak (Dec 2), Wg Cdr Khushboo Gupta Historic Command (Dec 8) & Delhi HC Armed Forces Ruling",
    "text": "Key early-December 2026 defence leadership milestones saw **Dr. Jagannath Nayak** assume charge as **Chairman of DRDO** (Dec 2), **Wing Commander Khushboo Gupta** become the **first woman IAF officer to command an operational flying unit** (frontline helicopter unit, Dec 8), and **Lt Gen Suresh Bhambhu** take over as **29th GOC of Konark Corps (X Corps)** (Dec 1).",
    "details": {
      "winner": "Dr. Jagannath Nayak (DRDO) & Wg Cdr Khushboo Gupta (IAF)",
      "award": "Key Defence Appointments & Historic Women Command Milestone",
      "nationality": "India",
      "summary": "Former DG (Missiles & Strategic Systems) Dr. Jagannath Nayak heads DRDO; Wg Cdr Khushboo Gupta commands frontline helicopter unit; CDS Gen. N.S. Raja Subramani emphasizes cyber/tech sovereignty."
    },
    "upscHighlights": [
      "New DRDO Chairman (Dec 2, 2026): Distinguished scientist and former DG (Missiles & Strategic Systems) **Dr. Jagannath Nayak** assumed charge as Secretary, Department of Defence R&D and **Chairman, DRDO**.",
      "Historic IAF First (Dec 8, 2026): **Wing Commander Khushboo Gupta** became the **first woman officer in IAF history to command a frontline operational flying unit** (helicopter unit).",
      "Other Apex Commands: **General N.S. Raja Subramani** (3rd CDS) allocated first designated official CDS residence in New Delhi; **Lt Gen Suresh Bhambhu** took over as 29th GOC, Konark Corps (X Corps, HQ Jodhpur); **Delhi HC (Dec 4)** ruled women cannot be denied vacant armed forces seats meant for male candidates."
    ],
    "institutionalContext": "Complements earlier historic women-command milestones such as Col Ponung Doming (BRO) and Capt Shiva Chouhan (Siachen).",
    "strategicImportance": "Guaranteed AFCAT, CDS, and NDA Appointments & Women in Armed Forces question.",
    "quickSummary": "<mark class=\"exam-target\">Dr. Jagannath Nayak</mark> took charge as <mark class=\"exam-target\">DRDO Chairman</mark> (Dec 2), while <mark class=\"exam-target\">Wing Commander Khushboo Gupta</mark> made history as the <mark class=\"exam-target\">1st woman IAF officer</mark> to command an operational flying unit (Dec 8).",
    "detailedAnalysis": "Update your apex defence leadership checklist (Dec 2026): **CDS** — General N.S. Raja Subramani (3rd CDS); **COAS** — General Dhiraj Seth (31st COAS); **CNS** — Admiral Krishna Swaminathan; **DRDO Chairman** — Dr. Jagannath Nayak.",
    "backgroundContext": "DRDO has also opened 24 key test facilities to private industry and allocated 25% of R&D funding to startups, MSMEs, and academia.",
    "stakeholders": ["DRDO (Chairman Dr. Jagannath Nayak)", "Indian Air Force (Wg Cdr Khushboo Gupta)", "HQ IDS & Indian Army (Konark Corps)"],
    "relatedTopics": ["DRDO Leadership & Missile Programmes", "Women in the Indian Armed Forces", "Apex Military Commands of India"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "Who assumed charge as the new Chairman of the Defence Research and Development Organisation (DRDO) on December 2, 2026, and who became the first woman IAF officer to command an operational flying unit in December 2026?",
      "options": [
        "Dr. Samir V. Kamat; Sqn Ldr Avani Chaturvedi",
        "Dr. Jagannath Nayak; Wing Commander Khushboo Gupta",
        "Dr. G. Satheesh Reddy; Wg Cdr Shaliza Dhami",
        "Dr. Tessy Thomas; Flt Lt Bhawana Kanth"
      ],
      "correct": 1,
      "explanation": "Dr. Jagannath Nayak (former DG, Missiles & Strategic Systems) assumed charge as Chairman, DRDO on December 2, 2026, while Wing Commander Khushboo Gupta became the first woman IAF officer to command an operational flying unit (frontline helicopter unit)."
    }
  },
  {
    "id": "dec-2026-004",
    "topic": "Bilateral Military Exercises & Joint Operations",
    "publicationDate": "2026-12-08",
    "originalSource": "PIB / Ministry of Defence",
    "relatedOfficialDocuments": "20th Exercise Surya Kiran (Nov 25–Dec 8, Saljhandi, Nepal), Ex Dweep Shakti 2026 (ANC) & 5th India–Tanzania JDCC",
    "text": "The **20th edition** of the India–Nepal joint military exercise **'Surya Kiran'** concluded on **December 8, 2026**, at the **Nepal Army Battle School in Saljhandi, Nepal** (Nov 25–Dec 8), alongside the **Andaman & Nicobar Command's (ANC)** multi-domain **'Ex Dweep Shakti 2026'** (Dec 2) and the **5th India–Tanzania JDCC** in Jaipur (Dec 3).",
    "details": {
      "winner": "Indian Army & Nepali Army (Surya Kiran XX) + ANC (Dweep Shakti)",
      "award": "Exercise Surya Kiran (20th Ed.) & Ex Dweep Shakti 2026",
      "nationality": "India & Nepal / Tri-Service ANC",
      "summary": "Surya Kiran XX enhanced jungle warfare, counter-terror, and disaster-response interoperability; Ex Dweep Shakti showcased India's only operational Tri-Service Theatre Command (ANC)."
    },
    "upscHighlights": [
      "20th Exercise Surya Kiran (Nov 25–Dec 8, 2026): Conducted at **Saljhandi, Nepal** between the Indian Army and Nepali Army focusing on counter-insurgency, jungle warfare, and HADR.",
      "Ex Dweep Shakti 2026 (Dec 2, 2026): Multi-domain joint warfighting exercise executed by the **Andaman & Nicobar Command (ANC, HQ Port Blair / Sri Vijaya Puram)** — India's only operational Tri-Service Theatre Command (established 2001).",
      "5th India–Tanzania JDCC (Dec 3, Jaipur) & Royal Bhutan Army COO Visit (Dec 4, New Delhi): Strengthened African and Himalayan defence-industrial and border-security ties."
    ],
    "institutionalContext": "Surya Kiran alternates annually between India (e.g., Pithoragarh, Uttarakhand) and Nepal (Saljhandi).",
    "strategicImportance": "Classic CDS/NDA bilateral exercise and Tri-Service Theatre Command question.",
    "quickSummary": "The 20th India–Nepal Army exercise <mark class=\"exam-target\">Surya Kiran</mark> concluded at <mark class=\"exam-target\">Saljhandi, Nepal</mark> (Dec 8), alongside ANC's <mark class=\"exam-target\">Ex Dweep Shakti 2026</mark> and the 5th India–Tanzania JDCC in Jaipur.",
    "detailedAnalysis": "Note the strategic geography of **ANC (Sri Vijaya Puram / Port Blair)**: overlooks the **Malacca Strait** and **Ten Degree Channel** (separating Little Andaman and Car Nicobar), making it the linchpin of India's eastern maritime deterrence.",
    "backgroundContext": "Follows Nepal PM Balendra Shah's Nov 22–23 state visit to New Delhi announcing a ₹15,000 crore package.",
    "stakeholders": ["Indian Army & Nepali Army", "Andaman & Nicobar Command (ANC)", "India–Tanzania Joint Defence Cooperation Committee"],
    "relatedTopics": ["Exercise Surya Kiran XX (Saljhandi, Nepal)", "Andaman & Nicobar Command (Ex Dweep Shakti)", "India–Africa Defence Cooperation (Tanzania JDCC)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Medium" },
    "mcq": {
      "question": "Where was the 20th edition of the India–Nepal joint military exercise 'Surya Kiran' conducted from November 25 to December 8, 2026, and which command executed 'Ex Dweep Shakti 2026'?",
      "options": [
        "Pithoragarh, Uttarakhand; Western Command",
        "Saljhandi, Nepal; Andaman and Nicobar Command (ANC)",
        "Kathmandu, Nepal; Eastern Naval Command",
        "Chaubattia, Uttarakhand; Strategic Forces Command"
      ],
      "correct": 1,
      "explanation": "The 20th edition of Exercise Surya Kiran (Nov 25–Dec 8, 2026) was held at the Nepal Army Battle School in Saljhandi, Nepal, while Ex Dweep Shakti 2026 was executed by the Tri-Service Andaman and Nicobar Command (ANC)."
    }
  },
  {
    "id": "dec-2026-005",
    "topic": "Polity & Constitutional Amendments",
    "publicationDate": "2026-12-10",
    "originalSource": "PIB / Parliament of India",
    "relatedOfficialDocuments": "Constitution (132nd Amendment) Bill, 2026 — State Ratification Milestone (14/28 States)",
    "text": "On **December 10, 2026**, the landmark **Constitution (132nd Amendment) Bill, 2026** (Delimitation & Legislative Expansion Bill, passed by Parliament on Dec 3) crossed the mandatory **half-state ratification threshold** (**14 of 28 states** under **Article 368(2)**), advancing for Presidential assent.",
    "details": {
      "winner": "Parliament of India & Ratifying State Legislatures",
      "award": "Constitution (132nd Amendment) Bill, 2026 (Delimitation Reform)",
      "nationality": "India",
      "summary": "Proposes expanding Lok Sabha to 850 seats, increasing State Assembly strengths by ~50%, operationalizing 33% women's reservation, and freezing relative state seat shares until 2051."
    },
    "upscHighlights": [
      "Constitutional Procedure (Article 368(2)): Since the Bill alters the representation of states in Parliament (federal provision), it required passage by a **Special Majority** in both Houses PLUS **ratification by at least half of the State Legislatures (14 of 28 states)** by simple majority before Presidential assent (Article 111).",
      "Key Architectural Changes: Proposes expanding Lok Sabha strength to **850 seats**, raising State Legislative Assembly strengths by ~**50%**, operationalizing **33% reservation for women** (*Nari Shakti Vandan*), and freezing inter-state seat share proportions until **2051**.",
      "Static Polity Link: Earlier freezes on Lok Sabha seat allocation were enacted by the **42nd Amendment (1976)** (till 2001) and the **84th Amendment (2001)** (till 2026); **Article 82** mandates a Delimitation Act after every Census."
    ],
    "institutionalContext": "States including West Bengal, Odisha, Gujarat, and Maharashtra completed ratification by December 10, 2026.",
    "strategicImportance": "Guaranteed UPSC/CDS/NDA/CAPF Polity question on Article 368(2) state ratification and Delimitation history.",
    "quickSummary": "The <mark class=\"exam-target\">Constitution (132nd Amendment) Bill, 2026</mark> cleared the 14-state ratification mark on <mark class=\"exam-target\">Dec 10</mark> under Article 368(2), setting up <mark class=\"exam-target\">850 Lok Sabha seats</mark>, 33% women's reservation, and a state-share freeze until 2051.",
    "detailedAnalysis": "Exam trap alert on Article 368: Under the 24th Amendment Act (1971), the President is **constitutionally bound** to give assent to a Constitutional Amendment Bill presented after due passage (no veto or return).",
    "backgroundContext": "Previously, the 106th Constitutional Amendment Act (2023) introduced 33% reservation for women subject to delimitation after the first post-enactment census.",
    "stakeholders": ["Parliament of India", "State Legislative Assemblies", "Election Commission of India & Delimitation Commission"],
    "relatedTopics": ["Article 368(2) Federal Ratification", "Article 82 & 84th Amendment (2001)", "106th Constitutional Amendment (Nari Shakti Vandan)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Consider the following statements regarding the Constitution (132nd Amendment) Bill, 2026 (Delimitation Bill), which crossed the 14-state ratification mark on December 10, 2026:\n1. Under Article 368(2) of the Constitution, amendments affecting the representation of states in Parliament require ratification by not less than one-half of the State Legislatures.\n2. The Bill proposes expanding the Lok Sabha strength to 850 seats, operationalizing 33% women's reservation, and freezing relative inter-state seat shares until 2051.\n3. Under Article 368 as amended by the 24th Amendment Act (1971), the President must give assent to a duly passed Constitutional Amendment Bill.\nWhich of the statements given above are correct?",
      "options": [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      "correct": 3,
      "explanation": "All three statements are correct. The Constitution (132nd Amendment) Bill, 2026 required half-state ratification under Article 368(2), proposes 850 Lok Sabha seats with 33% women's reservation and a freeze until 2051, and Presidential assent is mandatory under Article 368."
    }
  },
  {
    "id": "dec-2026-006",
    "topic": "Economy, RBI & NITI Aayog",
    "publicationDate": "2026-12-11",
    "originalSource": "RBI / NITI Aayog / MoSPI",
    "relatedOfficialDocuments": "64th RBI MPC Repo Rate Decision (Dec 4), Q2 GDP 7.9% & NITI Aayog Quantum Risk Framework (Dec 11)",
    "text": "At its **64th Monetary Policy Committee (MPC)** meeting (**Dec 2–4, 2026**), the **RBI** led by Governor **Sanjay Malhotra** raised the **policy repo rate by 50 bps to 6.00%** (*'calibrated tightening'* stance) after Q2 FY27 GDP surged to **7.9%**, while **NITI Aayog Vice Chair Dr. Ashok Kumar Lahiri** launched the **Quantum Risk Assessment Framework** on **December 11**.",
    "details": {
      "winner": "RBI Monetary Policy Committee & NITI Aayog",
      "award": "Repo Rate 6.00% (+50 bps), FY27 GDP 7.5% & Quantum Risk Framework",
      "nationality": "India",
      "summary": "64th MPC raised repo rate from 5.50% to 6.00% and upgraded FY27 GDP forecast to 7.5% amid >6% October inflation; NITI Aayog released 10th Trade Watch Quarterly (Dec 10) and Quantum Risk Framework (Dec 11)."
    },
    "upscHighlights": [
      "64th RBI MPC (Dec 2–4, 2026): Chaired by 26th RBI Governor **Sanjay Malhotra**; raised **repo rate by 50 bps (5.50% → 6.00%)** under a **'calibrated tightening'** stance to curb inflation while projecting **7.5% FY27 GDP growth** (after MoSPI reported **7.9% Q2 GDP**).",
      "NITI Aayog Leadership & Rollouts: Vice Chairperson **Dr. Ashok Kumar Lahiri** released the 10th edition of **Trade Watch Quarterly (Dec 10)** and launched NITI Aayog's **Quantum Risk Assessment Framework (Dec 11)** to secure critical digital infrastructure against quantum-era decryption threats.",
      "MPC Statutory Structure (RBI Act, 1934 Sec 45ZB): **6 members** — 3 from RBI (Governor as ex-officio Chairperson with casting vote, Deputy Governor, 1 officer) + 3 Central Government nominees; inflation target **4% ± 2%**."
    ],
    "institutionalContext": "Follows the appointment of IAS officer Anurag Jain as CEO of NITI Aayog in late November 2026.",
    "strategicImportance": "High-yield Economy & Monetary Policy question for CDS, CAPF, and UPSC.",
    "quickSummary": "The 64th <mark class=\"exam-target\">RBI MPC</mark> (Dec 4) hiked the <mark class=\"exam-target\">repo rate by 50 bps to 6.00%</mark> ('calibrated tightening') and lifted FY27 GDP growth to 7.5%, while NITI Aayog Vice Chair <mark class=\"exam-target\">Dr. Ashok Kumar Lahiri</mark> launched the Quantum Risk Assessment Framework (Dec 11).",
    "detailedAnalysis": "Note how Monetary Policy works in exams: raising the **Repo Rate** (rate at which RBI lends short-term funds to commercial banks against government securities under LAF) tightens liquidity and tames demand-pull inflation.",
    "backgroundContext": "The RBI Act, 1934 was amended via the Finance Act, 2016 to institutionalize the flexible inflation-targeting MPC framework.",
    "stakeholders": ["Reserve Bank of India (Governor Sanjay Malhotra)", "NITI Aayog (Vice Chair Dr. Ashok Kumar Lahiri)", "MoSPI"],
    "relatedTopics": ["64th RBI MPC (Repo Rate 6.00%)", "NITI Aayog Quantum Risk Framework & Trade Watch", "Monetary Policy Committee (6 Members, Sec 45ZB)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "At the 64th Monetary Policy Committee (MPC) meeting in December 2026 chaired by RBI Governor Sanjay Malhotra, the RBI raised the policy repo rate by 50 basis points to what level?",
      "options": ["5.50%", "6.00%", "6.25%", "6.50%"],
      "correct": 1,
      "explanation": "In December 2026, the 64th RBI MPC voted to raise the policy repo rate by 50 basis points from 5.50% to 6.00% under a 'calibrated tightening' stance."
    }
  },
  {
    "id": "dec-2026-007",
    "topic": "International Relations & Diplomacy",
    "publicationDate": "2026-12-10",
    "originalSource": "MEA / PIB",
    "relatedOfficialDocuments": "PM Modi Visit to Prague, Czech Republic (Dec 10), Canada 'Trusted Partner' Framework & Kimberley Process 2027 Handover",
    "text": "On **December 10, 2026**, Prime Minister **Narendra Modi** visited **Prague**, elevating **India–Czech Republic** ties to a **Strategic Partnership** with **7 bilateral pacts**, while **Canada** designated India a **'trusted partner'** in its new foreign policy framework and India handed over the **2027 Kimberley Process Chair** to **Ghana** in New Delhi.",
    "details": {
      "winner": "India–Czech Republic, India–Canada & Kimberley Process",
      "award": "Strategic Partnership with Czech Republic (Dec 10) & KP 2027 Handover",
      "nationality": "India / Czech Republic / Canada / Ghana",
      "summary": "PM Modi signed 7 pacts in Prague; Canada's first foreign policy framework in 20+ years termed India a trusted partner; India handed Kimberley Process 2027 Chair to Ghana at Bharat Mandapam."
    },
    "upscHighlights": [
      "PM Modi in Prague (Dec 10, 2026): Elevated **India–Czech Republic** relations to a **Strategic Partnership** signing **7 bilateral pacts** (engineering, heavy defence manufacturing, clean energy, tech).",
      "Canada Foreign Policy Reset (Dec 10, 2026): Canada's first major foreign policy framework in over two decades designated India as a **'trusted partner'** ahead of high-level visits.",
      "Kimberley Process (KP) Plenary (Bharat Mandapam, New Delhi): India concluded its KP 2026 Chairmanship and handed over the **2027 Kimberley Process Chair to Ghana** (KPCS prevents trade in **'conflict / blood diamonds'** since 2003)."
    ],
    "institutionalContext": "Czechia (capital Prague, river Vltava) is a key Central European EU/NATO partner and historical supplier of Tatra heavy-mobility defence trucks to India.",
    "strategicImportance": "High-yield Bilateral Visits & Global Governance question for CDS, AFCAT, and UPSC.",
    "quickSummary": "PM Modi visited <mark class=\"exam-target\">Prague (Dec 10)</mark> elevating India–Czech Republic ties to a <mark class=\"exam-target\">Strategic Partnership</mark> (7 pacts); Canada named India a <mark class=\"exam-target\">'trusted partner'</mark>; and India handed the <mark class=\"exam-target\">Kimberley Process 2027 Chair</mark> to Ghana.",
    "detailedAnalysis": "Remember the **Kimberley Process Certification Scheme (KPCS)**: established in **2003** via UNGA Resolution 55/56 to eliminate trade in **conflict diamonds** (rough diamonds used by rebel movements to finance wars against legitimate governments); India is a founding member and major global diamond-polishing hub (Surat).",
    "backgroundContext": "Also in Dec 2026 security cooperation: MHA's **Indian Cyber Crime Coordination Centre (I4C)** conducted multi-state raids across 8 states arresting 49 suspects in APK-fraud syndicates.",
    "stakeholders": ["Ministry of External Affairs", "Government of Czech Republic", "Kimberley Process Certification Scheme (Ghana 2027)"],
    "relatedTopics": ["India–Czech Republic Strategic Partnership", "Kimberley Process (Conflict Diamonds & Ghana 2027)", "I4C (Indian Cyber Crime Coordination Centre)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Which country did Prime Minister Narendra Modi visit on December 10, 2026, elevating bilateral relations to a Strategic Partnership with 7 pacts, and to which country did India hand over the 2027 Chair of the Kimberley Process?",
      "options": [
        "Poland; South Africa",
        "Czech Republic (Prague); Ghana",
        "Austria; Botswana",
        "Hungary; Namibia"
      ],
      "correct": 1,
      "explanation": "On December 10, 2026, PM Modi visited Prague, elevating India–Czech Republic relations to a Strategic Partnership (7 pacts), while India handed over the 2027 Kimberley Process Chair to Ghana at Bharat Mandapam, New Delhi."
    }
  },
  {
    "id": "dec-2026-008",
    "topic": "Environment & International Treaties",
    "publicationDate": "2026-12-08",
    "originalSource": "PIB / MoEFCC / ZSI",
    "relatedOfficialDocuments": "Union Cabinet Approves Ratification of UN High Seas Treaty (BBNJ) & ZSI New Coral Discovery in Lakshadweep",
    "text": "The **Union Cabinet** approved India's formal ratification of the **UN High Seas Treaty (BBNJ Agreement — Biodiversity Beyond National Jurisdiction)**, while scientists from the **Zoological Survey of India (ZSI)** discovered a **new coral species** in the **Lakshadweep archipelago** (Dec 8, 2026).",
    "details": {
      "winner": "MoEFCC & Zoological Survey of India (ZSI)",
      "award": "BBNJ High Seas Treaty Ratification & Lakshadweep Coral Discovery",
      "nationality": "India / United Nations",
      "summary": "BBNJ Agreement operates under UNCLOS to establish Marine Protected Areas (MPAs) and benefit-sharing for marine genetic resources in Areas Beyond National Jurisdiction (ABNJ)."
    },
    "upscHighlights": [
      "UN High Seas Treaty (BBNJ Agreement): Adopted under **UNCLOS (1982)** covering **Areas Beyond National Jurisdiction (ABNJ)** (>200 nautical miles EEZ, ~64% of global oceans). Covers 4 pillars: (1) Marine Genetic Resources & fair benefit-sharing, (2) Area-Based Management Tools / MPAs, (3) Environmental Impact Assessments (EIAs), (4) Capacity building & marine tech transfer.",
      "ZSI Lakshadweep Coral Discovery (Dec 8): **Zoological Survey of India (HQ: Kolkata, est. 1916)** identified a new coral species in **Lakshadweep** (India's smallest UT, 36 coral atoll islands in the Arabian Sea separated from Minicoy by the **9 Degree Channel**).",
      "Static Environment Anchor: **Coral Bleaching** occurs when warming ocean temperatures (>1–2°C anomaly) or acidification cause corals to expel symbiotic **zooxanthellae** algae."
    ],
    "institutionalContext": "MoEFCC serves as the nodal ministry for BBNJ alongside the Ministry of Earth Sciences (Deep Ocean Mission / Samudrayaan).",
    "strategicImportance": "Guaranteed UPSC Prelims, CDS, and CAPF Environment & Geography question.",
    "quickSummary": "The Union Cabinet approved India's formal ratification of the <mark class=\"exam-target\">UN High Seas Treaty (BBNJ Agreement)</mark> under UNCLOS, while <mark class=\"exam-target\">ZSI</mark> scientists discovered a new coral species in <mark class=\"exam-target\">Lakshadweep</mark> (Dec 8).",
    "detailedAnalysis": "Remember the 3 maritime channels in the Lakshadweep–Maldives–Andaman exam matrix: **8 Degree Channel** (Minicoy & Maldives), **9 Degree Channel** (Minicoy & main Lakshadweep / Kavarattti), and **10 Degree Channel** (Little Andaman & Car Nicobar).",
    "backgroundContext": "The BBNJ treaty directly aligns with the Kunming–Montreal Global Biodiversity Framework's '30x30' target (protecting 30% of land and oceans by 2030).",
    "stakeholders": ["Union Cabinet & MoEFCC", "Ministry of Earth Sciences", "Zoological Survey of India (ZSI)"],
    "relatedTopics": ["UN High Seas Treaty (BBNJ / UNCLOS)", "Lakshadweep Atolls & 8°/9°/10° Channels", "Coral Bleaching & Zooxanthellae"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Which of the following are the core pillars of the UN High Seas Treaty (BBNJ Agreement), whose ratification was approved by the Union Cabinet in December 2026?\n1. Conservation and sustainable use of marine biodiversity in Areas Beyond National Jurisdiction (beyond 200 NM EEZs)\n2. Fair sharing of benefits from Marine Genetic Resources (MGRs) and establishment of Marine Protected Areas (MPAs)\n3. Conducting Environmental Impact Assessments (EIAs) for planned high-seas activities\nSelect the correct answer using the code given below:",
      "options": ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
      "correct": 3,
      "explanation": "All three are core pillars of the BBNJ (Biodiversity Beyond National Jurisdiction) Agreement under UNCLOS, alongside capacity building and marine technology transfer."
    }
  },
  {
    "id": "dec-2026-009",
    "topic": "Science, Space & Indigenous Drones",
    "publicationDate": "2026-12-10",
    "originalSource": "ISRO / PIB / Industry",
    "relatedOfficialDocuments": "Gaganyaan IADT-02 Air Drop Test, NavIC Full Operational Status (NVS-03), NASA Moon Base Invite & Anadrone ₹275 Cr Nellore Plant",
    "text": "ISRO successfully completed the **Integrated Air Drop Test (IADT-02)** for **Gaganyaan**, declared **NavIC** fully operational following **NVS-03**, received a **NASA invitation** to join its **Moon Base program**, and announced **Mission Antariksh** (underwater simulator), while **Anadrone Systems** broke ground on a **₹275 crore target drone plant in Nellore, AP** (Dec 10).",
    "details": {
      "winner": "ISRO, Skyroot Aerospace & Anadrone Systems",
      "award": "Gaganyaan IADT-02, NavIC Full Operational Status & Nellore Target Drone Plant",
      "nationality": "India",
      "summary": "Validates Gaganyaan parachute deceleration via IADT-02; strengthens NavIC 7-satellite constellation; Skyroot targets monthly Vikram-1 orbital launches by late 2027; Anadrone builds ₹275 Cr target drone facility in Nellore."
    },
    "upscHighlights": [
      "Gaganyaan IADT-02 & Mission Antariksh: ISRO validated Crew Module parachute deceleration via **Integrated Air Drop Test (IADT-02)** and announced an underwater space-station simulator (**Mission Antariksh**); NASA invited ISRO to its international **Moon Base** programme.",
      "NavIC Operational Milestone (Dec 4): Following integration of **NVS-03** (launched via GSLV-F18), India's indigenous **Navigation with Indian Constellation (NavIC — 7 satellites: 3 GEO + 4 GSO)** achieved full operational status.",
      "Private Space & Defence UAVs: **Skyroot Aerospace** (which launched India's 1st private orbital rocket *Vikram-1 / Mission Aagaman* in July 2026) unveiled plans to scale to monthly launches by late 2027; **Anadrone Systems** broke ground on a **₹275 crore** high-speed target drone facility in **Nellore, Andhra Pradesh** (Dec 10)."
    ],
    "institutionalContext": "NavIC covers India and a 1,500 km surrounding region with L1, L5, and S-band signals (2nd-generation NVS series adds civilian L1 band and indigenous Rubidium atomic clocks).",
    "strategicImportance": "High-yield Space & Defence Tech question for CDS, NDA, AFCAT, and UPSC.",
    "quickSummary": "ISRO completed <mark class=\"exam-target\">Gaganyaan IADT-02</mark> and brought <mark class=\"exam-target\">NavIC</mark> to full operational status with NVS-03; NASA invited ISRO to its Moon Base programme; and Anadrone launched a ₹275 Cr target drone plant in <mark class=\"exam-target\">Nellore</mark>.",
    "detailedAnalysis": "Distinguish **IADT** (Integrated Air Drop Test — testing parachute deployment from an IAF Chinook helicopter) from **TV-D1 / Pad Abort Test** (Crew Escape System testing) in the Gaganyaan qualification roadmap.",
    "backgroundContext": "NVS-01, NVS-02, and NVS-03 replenish the original IRNSS-1 series with indigenous atomic clocks developed by Space Applications Centre (SAC), Ahmedabad.",
    "stakeholders": ["ISRO (Gaganyaan / NavIC)", "NASA", "Skyroot Aerospace & Anadrone Systems"],
    "relatedTopics": ["Gaganyaan IADT-02 & Crew Escape Tests", "NavIC Constellation (3 GEO + 4 GSO, NVS-03)", "Skyroot Vikram-1 & Nellore Drone Hub"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "High" },
    "mcq": {
      "question": "Which Indian indigenous satellite navigation system achieved full operational status in December 2026 following the successful integration of the NVS-03 satellite, while ISRO also completed the IADT-02 parachute test for Gaganyaan?",
      "options": ["GAGAN", "NavIC (IRNSS)", "Bhuvan", "Aditya-L1"],
      "correct": 1,
      "explanation": "ISRO's indigenous Navigation with Indian Constellation (NavIC) achieved full operational status following the integration of NVS-03, alongside completion of Gaganyaan's Integrated Air Drop Test (IADT-02)."
    }
  },
  {
    "id": "dec-2026-010",
    "topic": "Awards & Global Recognition",
    "publicationDate": "2026-12-10",
    "originalSource": "TIME / Nobel Foundation",
    "relatedOfficialDocuments": "TIME Person of the Year 2026 (Dario Amodei) & 2026 Nobel Prize Ceremonies (Dec 10, Stockholm & Oslo)",
    "text": "**TIME magazine** named Anthropic CEO **Dario Amodei** as the **2026 Person of the Year**, coinciding with the **2026 Nobel Prize Ceremonies** in **Stockholm and Oslo** on **December 10** (Alfred Nobel's death anniversary) honouring **Francis Halzen, Henri Kagan, Kenso Soai, Karl Deisseroth, Peter Hegemann, Georg Nagel, Anne Carson, Navi Pillay, Robert Hall, and Michael Woodford**.",
    "details": {
      "winner": "Dario Amodei (TIME Person of the Year 2026) & 2026 Nobel Laureates",
      "award": "TIME Person of the Year 2026 & Dec 10 Nobel Ceremonies",
      "nationality": "USA / International",
      "summary": "TIME recognised Dario Amodei for pioneering AI leadership and safety; Dec 10 Nobel Ceremonies marked 130th anniversary of Alfred Nobel's death (Dec 10, 1896)."
    },
    "upscHighlights": [
      "TIME Person of the Year 2026: **Dario Amodei** (CEO & co-founder of Anthropic) for steering frontier Artificial Intelligence development and safety.",
      "December 10 Nobel Ceremony Tradition: Peace Prize awarded in **Oslo, Norway** (**Navanethem 'Navi' Pillay**); Physics (**Francis Halzen**), Chemistry (**Henri B. Kagan & Kenso Soai**), Medicine (**Karl Deisseroth, Peter Hegemann & Georg Nagel**), Literature (**Anne Carson**), and Economics (**Robert E. Hall & Michael Woodford**) awarded in **Stockholm, Sweden**.",
      "Dual Dec 10 Significance: Alfred Nobel's death anniversary (10 Dec 1896) AND **UN Human Rights Day** (1948 Universal Declaration of Human Rights)."
    ],
    "institutionalContext": "The Nobel Prizes were first awarded in 1901; Economics (Sveriges Riksbank Prize) was instituted in 1968 and first awarded in 1969.",
    "strategicImportance": "Classic AFCAT, CDS, and NDA Awards & Personalities question.",
    "quickSummary": "<mark class=\"exam-target\">Dario Amodei</mark> (Anthropic CEO) was named <mark class=\"exam-target\">TIME Person of the Year 2026</mark>, while Stockholm and Oslo hosted the <mark class=\"exam-target\">Dec 10 Nobel Prize ceremonies</mark> for the 2026 laureates.",
    "detailedAnalysis": "Remember the city split on December 10: **Oslo (Norway)** presents ONLY the **Nobel Peace Prize** (selected by the Norwegian Nobel Committee); **Stockholm (Sweden)** presents Physics, Chemistry, Medicine, Literature, and Economic Sciences.",
    "backgroundContext": "TIME has awarded Person of the Year annually since 1927 (initially 'Man of the Year').",
    "stakeholders": ["TIME Magazine", "Nobel Foundation (Stockholm & Oslo)"],
    "relatedTopics": ["TIME Person of the Year 2026 (Dario Amodei)", "2026 Nobel Laureates Complete List", "Stockholm vs Oslo Nobel Tradition (Dec 10)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Medium" },
    "mcq": {
      "question": "Who was named TIME magazine's 2026 Person of the Year in December 2026?",
      "options": [
        "Sam Altman",
        "Dario Amodei (CEO of Anthropic)",
        "Jensen Huang",
        "Demis Hassabis"
      ],
      "correct": 1,
      "explanation": "TIME magazine named Anthropic CEO Dario Amodei as the 2026 Person of the Year for his leading role in artificial intelligence."
    }
  },
  {
    "id": "dec-2026-011",
    "topic": "Sports & Sports Governance",
    "publicationDate": "2026-12-06",
    "originalSource": "FIDE / BWF / IOA / Hockey India",
    "relatedOfficialDocuments": "World Chess Championship 2026 Final (Geneva), IOA & Hockey India Elections (Dec 5) & Guwahati Masters 2026 (Dec 1–6)",
    "text": "Uzbekistan's **Javokhir Sindarov** defeated defending Indian champion **D. Gukesh** (**7.5–5.5**) in **Geneva** to become the **19th undisputed World Chess Champion**; Olympic medallist **Gagan Narang** was elected **IOA President** and **Dr. R.P. Singh** elected **Hockey India President** (Dec 5); and **Isharani Baruah** won Women's Singles at **Guwahati Masters 2026** (Dec 6).",
    "details": {
      "winner": "Javokhir Sindarov (Chess), Gagan Narang (IOA), Dr. R.P. Singh (Hockey India), Isharani Baruah & Arnaud Merklé (Badminton)",
      "award": "2026 World Chess Championship, IOA & Hockey India Leadership, Guwahati Masters",
      "nationality": "Uzbekistan / India / France",
      "summary": "Sindarov sealed title in Game 13 (7.5–5.5); Gagan Narang became 1st Olympic medallist athlete to head IOA (2026–2030) succeeding P.T. Usha; Isharani Baruah beat Tanvi Sharma in Guwahati."
    },
    "upscHighlights": [
      "2026 FIDE World Chess Championship (Geneva): **Javokhir Sindarov** (21, Uzbekistan) defeated India's **D. Gukesh** **7.5–5.5** (clinching the match after Game 13) to become the **19th undisputed World Chess Champion**.",
      "Indian Olympic Association (IOA) Election (Dec 5, 2026): London 2012 bronze-medallist shooter **Gagan Narang** was elected unopposed as **IOA President (2026–2030)**, succeeding **P.T. Usha** and becoming the first Olympic medallist to lead the IOA.",
      "Hockey India & Guwahati Masters: Triple Asian Games medallist **Dr. R.P. Singh** elected **Hockey India President** (succeeding Dilip Tirkey); at **Guwahati Masters 2026** (BWF Super 100, Dec 1–6), India's **Isharani Baruah** won Women's Singles (def. Tanvi Sharma) and **Arnaud Merklé** (France) won Men's Singles (def. India's Rounak Chouhan)."
    ],
    "institutionalContext": "IOA drives India's formal bid to host the 2036 Summer Olympic & Paralympic Games.",
    "strategicImportance": "High-yield Sports & Appointments question for AFCAT, CDS, and NDA.",
    "quickSummary": "<mark class=\"exam-target\">Javokhir Sindarov</mark> (Uzbekistan) defeated <mark class=\"exam-target\">D. Gukesh</mark> (7.5–5.5) to win the 2026 World Chess Championship; <mark class=\"exam-target\">Gagan Narang</mark> was elected IOA President (Dec 5); <mark class=\"exam-target\">Dr. R.P. Singh</mark> became Hockey India President; and <mark class=\"exam-target\">Isharani Baruah</mark> won Guwahati Masters.",
    "detailedAnalysis": "Note the back-to-back BWF titles in India for Frenchman **Arnaud Merklé** (winning both Syed Modi Super 300 in Lucknow and Guwahati Masters Super 100 in Assam), while Indian youngster **Tanvi Sharma** reached back-to-back Women's Singles finals.",
    "backgroundContext": "Gagan Narang won Bronze in the Men's 10m Air Rifle at the 2012 London Olympics and was awarded the Rajiv Gandhi Khel Ratna (2010–11).",
    "stakeholders": ["FIDE & AICF", "Indian Olympic Association (Gagan Narang)", "Hockey India (Dr. R.P. Singh) & BAI"],
    "relatedTopics": ["2026 World Chess Championship (Sindarov vs Gukesh)", "Gagan Narang (IOA President) & Dr. R.P. Singh (Hockey India)", "Guwahati Masters 2026 (Isharani Baruah)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Low" },
    "mcq": {
      "question": "Which Olympic medallist was elected unopposed as President of the Indian Olympic Association (IOA) on December 5, 2026, succeeding P.T. Usha, on the same day Dr. R.P. Singh was elected President of Hockey India?",
      "options": ["Abhinav Bindra", "Gagan Narang", "Rajyavardhan Singh Rathore", "Yogeshwar Dutt"],
      "correct": 1,
      "explanation": "Olympic bronze-medallist shooter Gagan Narang was elected unopposed as President of the IOA (2026–2030) on December 5, 2026, succeeding P.T. Usha, while Dr. R.P. Singh succeeded Dilip Tirkey as Hockey India President."
    }
  },
  {
    "id": "dec-2026-012",
    "topic": "Important Days & Themes (Dec 1–10)",
    "publicationDate": "2026-12-10",
    "originalSource": "UN / WHO / PIB",
    "relatedOfficialDocuments": "World AIDS Day (Dec 1), BSF Raising Day (Dec 1), Navy Day (Dec 4), Armed Forces Flag Day (Dec 7) & Human Rights Day (Dec 10, 2026)",
    "text": "Early December 2026 featured key national and UN observances: **World AIDS Day** (**Dec 1** — *'Ending AIDS starts with access'*), **BSF Raising Day** (**Dec 1**, est. 1965), **National Pollution Control Day** (**Dec 2**, 1984 Bhopal tragedy), **55th Indian Navy Day** (**Dec 4** — *'Surakshit Sagar, Samriddh Bharat'*), **World Soil Day** (**Dec 5**), **Armed Forces Flag Day** (**Dec 7**), and **Human Rights Day** (**Dec 10** — *'Making Humanity Together'*).",
    "details": {
      "winner": "UN / WHO / Indian Armed Forces & CAPFs",
      "award": "December 1–10 Important Days & 2026 Official Themes",
      "nationality": "India / International",
      "summary": "Covers World AIDS Day ('Ending AIDS starts with access'), BSF Raising Day, Bhopal Gas Tragedy remembrance (Dec 2), Navy Day (Dec 4), Armed Forces Flag Day (Dec 7), and Human Rights Day ('Making Humanity Together')."
    },
    "upscHighlights": [
      "December 1 — World AIDS Day & BSF Raising Day: 2026 UN/WHO theme ***'Ending AIDS starts with access'***; **Border Security Force (BSF)** raised on **1 Dec 1965** (post-1965 war, guards India–Pakistan & India–Bangladesh borders; motto *'Duty Unto Death'*).",
      "December 2 — National Pollution Control Day: Honours victims of the **1984 Bhopal Gas Tragedy** (Methyl Isocyanate leak at Union Carbide).",
      "December 10 — Human Rights Day: Marks the adoption of the **Universal Declaration of Human Rights (UDHR)** by UNGA in Paris on **10 December 1948**; 2026 theme: ***'Making Humanity Together'*** (*Building our shared humanity*). In India, **NHRC** was established in **1993** under the Protection of Human Rights Act."
    ],
    "institutionalContext": "Also note Dec 5 (World Soil Day — FAO, HQ Rome) and Dec 7 (Armed Forces Flag Day & International Civil Aviation Day — ICAO).",
    "strategicImportance": "High-yield Important Days & CAPF/Static GK question for NDA, CDS, AFCAT, and CAPF.",
    "quickSummary": "**Dec 1**: <mark class=\"exam-target\">World AIDS Day</mark> (*'Ending AIDS starts with access'*) & BSF Raising Day; **Dec 2**: National Pollution Control Day; **Dec 4**: <mark class=\"exam-target\">55th Navy Day</mark>; **Dec 7**: Armed Forces Flag Day; **Dec 10**: <mark class=\"exam-target\">Human Rights Day</mark> (*'Making Humanity Together'*).",
    "detailedAnalysis": "CAPF Raising Days to distinguish in exams: **BSF** (1 Dec 1965), **ITBP** (24 Oct 1962), **CRPF** (27 Jul 1939), **CISF** (10 Mar 1969), **SSB** (20 Dec 1963), **Assam Rifles** (1835 — oldest paramilitary).",
    "backgroundContext": "Human Rights Day (Dec 10) also closes the UN's annual 16 Days of Activism against Gender-Based Violence (Nov 25–Dec 10).",
    "stakeholders": ["UNAIDS / WHO & UN OHCHR", "Border Security Force (BSF) & Kendriya Sainik Board", "NHRC India"],
    "relatedTopics": ["World AIDS Day 2026 & Human Rights Day 2026", "BSF Raising Day (Dec 1) vs Armed Forces Flag Day (Dec 7)", "1984 Bhopal Gas Tragedy (MIC) & NHRC 1993"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Which of the following pairs of December Observances and their 2026 Themes / Significance is/are correctly matched?\n1. World AIDS Day (Dec 1) — 'Ending AIDS starts with access'\n2. Indian Navy Day (Dec 4) — 'Surakshit Sagar, Samriddh Bharat'\n3. Human Rights Day (Dec 10) — 'Making Humanity Together'\nSelect the correct answer using the code given below:",
      "options": ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
      "correct": 3,
      "explanation": "All three pairs are correctly matched for December 2026: World AIDS Day ('Ending AIDS starts with access'), 55th Indian Navy Day ('Surakshit Sagar, Samriddh Bharat'), and Human Rights Day ('Making Humanity Together')."
    }
  }
];

caDb['December 2026'] = [
  ...DEC_1_TO_12_ITEMS,
  ...cleanedDecAuto
];

fs.writeFileSync('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n`, 'utf8');
console.log(`1. Updated current_affairs_db.js — December 2026 now has ${caDb['December 2026'].length} clean items (12 curated + ${cleanedDecAuto.length} deduplicated auto).`);

// ============================================================================
// 2. UPDATE military_exercises_db.js ("December 2026")
// ============================================================================
const meLive = require('./military_exercises_db.js');

meLive['December 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "November 25 – December 8, 2026",
    "exercise_name": "Surya Kiran",
    "edition": "20th (XX) Edition",
    "type": "Bilateral Army Exercise",
    "participant_nations": ["India", "Nepal"],
    "exercise_domain": ["Army", "HADR"],
    "location": "Nepal Army Battle School, Saljhandi, Nepal",
    "strategic_significance": "20th edition strengthening bilateral interoperability between the Indian Army and Nepali Army in counter-insurgency, counter-terrorism, jungle warfare, and Humanitarian Assistance and Disaster Relief (HADR).",
    "exam_importance": "Top-tier CDS/NDA question: 20th edition of India–Nepal Exercise Surya Kiran concluded Dec 8, 2026 at Saljhandi, Nepal.",
    "units_and_hardware": {
      "India": ["Indian Army Infantry Battalion Contingent"],
      "Nepal": ["Nepali Army Contingent"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "December 2026",
    "exercise_name": "Ex Dweep Shakti 2026",
    "edition": "2026 Joint Edition",
    "type": "Tri-Service Multi-Domain Exercise",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Navy", "Air", "Tri-Service"],
    "location": "Andaman & Nicobar Islands (Andaman & Nicobar Command)",
    "strategic_significance": "Comprehensive multi-domain joint warfighting exercise executed by India's only operational Tri-Service Theatre Command (ANC) validating amphibious, air, and maritime deterrence near the Malacca Strait.",
    "exam_importance": "High-yield CDS/NDA question on Andaman & Nicobar Command (ANC) integrated theatre operations.",
    "units_and_hardware": {
      "India": ["Andaman & Nicobar Command (ANC)", "Army, Navy, Air Force & Coast Guard Component Units"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "December 2026",
    "exercise_name": "Operation Urja Suraksha",
    "edition": "Active Maritime Escort Operation",
    "type": "Naval Maritime Security Operation",
    "participant_nations": ["India"],
    "exercise_domain": ["Navy", "Maritime Security"],
    "location": "Western Arabian Sea & Strait of Hormuz",
    "strategic_significance": "Highlighted during the 55th Navy Day (Dec 4, 2026): Indian Navy deployed ~20 warships to escort energy tankers and safeguard India's critical maritime trade routes amid regional volatility.",
    "exam_importance": "Key Maritime Operations question alongside Operation Sankalp.",
    "units_and_hardware": {
      "India": ["~20 Indian Navy Surface Warships & Maritime Reconnaissance Assets"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "December 2–9, 2026",
    "exercise_name": "DAC ₹1.10L Cr AoN & HAL ₹650 Cr ICG Dornier EO/IR Upgrade",
    "edition": "MoD December 2026 Procurements",
    "type": "Procurement",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Navy", "Air", "Coast Guard"],
    "location": "Ministry of Defence / HAL / Indian Coast Guard",
    "strategic_significance": "DAC cleared ₹1.10 lakh crore capital acquisition proposals (~98% indigenous) on Dec 2; MoD signed a ₹650 crore contract with HAL (Dec 9) under Buy (Indian) to install upgraded EO/IR systems on 32 ICG Dornier aircraft.",
    "exam_importance": "High-yield Defence Indigenisation & Acquisitions question.",
    "units_and_hardware": {
      "India": ["Hindustan Aeronautics Limited (HAL)", "32 ICG Dornier-228 Maritime Patrol Aircraft", "Tri-Service Capital Acquisitions (98% Domestic)"]
    }
  }
];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('2. Updated military_exercises_db.js — December 2026 now has', meLive['December 2026'].length, 'entries.');

// ============================================================================
// 3. UPDATE ca_data.js (through December 12, 2026)
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInNewContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

caDataCtx.window.CA_META.lastRefreshed = "December 12, 2026";

const NEW_DEC_VISITS = [
  {
    "visit": "PM Narendra Modi's State Visit to Prague, Czech Republic (Strategic Partnership)",
    "period": "December 10, 2026",
    "purpose": "PM Narendra Modi visited Prague to elevate India–Czech Republic diplomatic ties to a full Strategic Partnership.",
    "deals": "Signed 7 bilateral pacts spanning heavy engineering, defence-industrial manufacturing, clean energy, technology, and EU–India market connectivity."
  },
  {
    "visit": "Canada's New Foreign Policy Framework ('Trusted Partner'), 5th India–Tanzania JDCC & Kimberley Process Plenary",
    "period": "December 2–10, 2026",
    "purpose": "Canada named India a 'trusted partner' in its first major foreign policy framework in 20+ years; Jaipur hosted the 5th India–Tanzania JDCC (Dec 3); New Delhi hosted the Kimberley Process Plenary.",
    "deals": "Strengthened bilateral defence-industrial ties with Tanzania and Bhutan (Royal Bhutan Army COO visit Dec 4), and handed over the 2027 Kimberley Process Chair to Ghana at Bharat Mandapam."
  },
  {
    "visit": "20th India–Nepal Exercise Surya Kiran (Saljhandi) & ANC Ex Dweep Shakti 2026",
    "period": "November 25 – December 8, 2026",
    "purpose": "20th edition of bilateral Army exercise Surya Kiran concluded in Saljhandi, Nepal (Dec 8), alongside Andaman & Nicobar Command's multi-domain Ex Dweep Shakti 2026 (Dec 2).",
    "deals": "Enhanced India–Nepal counter-terrorism, jungle warfare, and HADR interoperability; validated India's only operational Tri-Service Theatre Command near the Malacca Strait alongside Navy Day's Operation Urja Suraksha."
  }
];

caDataCtx.window.CA_VISITS_DATA = [
  ...NEW_DEC_VISITS,
  ...caDataCtx.window.CA_VISITS_DATA.filter(v => !NEW_DEC_VISITS.some(nv => nv.visit === v.visit))
];

const NEW_DEC_AWARDS = [
  {
    "awardName": "TIME Person of the Year 2026",
    "categoryOfWork": "Artificial Intelligence & Global Technology Leadership",
    "workName": "Recognized for leading frontier AI development, safety governance, and navigating a transformative technological epoch as CEO of Anthropic",
    "recipient": "Dario Amodei",
    "recipientCountry": "United States",
    "givingCountry": "United States (TIME Magazine, December 2026)"
  }
];

caDataCtx.window.CA_AWARDS_DATA = [
  ...NEW_DEC_AWARDS,
  ...caDataCtx.window.CA_AWARDS_DATA.filter(a => !NEW_DEC_AWARDS.some(na => na.awardName === a.awardName))
];

const NEW_DEC_DATES = [
  { "date": "Dec 1", "name": "World AIDS Day & BSF Raising Day", "theme": "Ending AIDS starts with access", "significance": "Marks global solidarity against HIV/AIDS (WHO/UNAIDS 2030 target) and the raising of the Border Security Force (BSF) on 1 December 1965 ('Duty Unto Death')." },
  { "date": "Dec 2", "name": "National Pollution Control Day & Int. Day for Abolition of Slavery", "theme": "Clean Air, Zero Industrial Hazards", "significance": "Commemorates victims of the 1984 Bhopal Gas Tragedy (Methyl Isocyanate leak at Union Carbide on the night of Dec 2–3, 1984)." },
  { "date": "Dec 4", "name": "55th Indian Navy Day", "theme": "Surakshit Sagar, Samriddh Bharat (Safe Seas, Prosperous India)", "significance": "Honours Operation Trident (1971 Karachi missile-boat raid); 2026 demonstration hosted at Ernakulam Wharf, Kochi with CNS Admiral Krishna Swaminathan." },
  { "date": "Dec 5", "name": "World Soil Day (FAO) & International Volunteer Day", "theme": "Caring for Soils: Measure, Monitor, Manage", "significance": "Observed by UN FAO (HQ Rome) alongside India's Soil Health Card Mission." },
  { "date": "Dec 7", "name": "Armed Forces Flag Day & Int. Civil Aviation Day", "theme": "Honouring Heroes, Supporting Veterans (AFFDF)", "significance": "Observed annually since 1949 across India to honour Armed Forces martyrs and collect contributions for the Armed Forces Flag Day Fund (Kendriya Sainik Board)." },
  { "date": "Dec 10", "name": "Human Rights Day & Nobel Prize Ceremony Day", "theme": "Making Humanity Together (Building Our Shared Humanity)", "significance": "Marks UNGA adoption of the Universal Declaration of Human Rights (UDHR, 1948) and Alfred Nobel's death anniversary (1896), when Nobel Prizes are presented in Oslo (Peace) and Stockholm." }
];

caDataCtx.window.CA_DATES_DATA = [
  ...caDataCtx.window.CA_DATES_DATA.filter(d => !NEW_DEC_DATES.some(nd => nd.date === d.date)),
  ...NEW_DEC_DATES
];

const NEW_DEC_SPORTS = [
  {
    "event": "FIDE World Chess Championship 2026 (Final Result)",
    "winner": "Javokhir Sindarov (Uzbekistan, 21) defeated defending champion D. Gukesh (India) 7.5–5.5 (after Game 13) to become the 19th Undisputed World Chess Champion",
    "country": "Uzbekistan (Champion) / India (Runner-up)",
    "placeHeld": "Geneva, Switzerland",
    "period": "November–December 2026"
  },
  {
    "event": "IOA & Hockey India Presidential Elections (2026–2030 Term)",
    "winner": "Gagan Narang Elected Unopposed as IOA President (1st Olympic medallist to head IOA, succeeding P.T. Usha); Dr. R.P. Singh Elected Hockey India President (48–2, succeeding Dilip Tirkey)",
    "country": "India",
    "placeHeld": "New Delhi, India",
    "period": "December 5, 2026"
  },
  {
    "event": "Guwahati Masters 2026 (BWF World Tour Super 100)",
    "winner": "Women's Singles: Isharani Baruah (India, def. Tanvi Sharma); Men's Singles: Arnaud Merklé (France, def. Rounak Chouhan)",
    "country": "India / France",
    "placeHeld": "Sarusajai Sports Complex, Guwahati, Assam, India",
    "period": "December 1–6, 2026"
  }
];

caDataCtx.window.CA_SPORTS_DATA = [
  ...NEW_DEC_SPORTS,
  ...caDataCtx.window.CA_SPORTS_DATA.filter(s =>
    s.event !== 'FIDE World Chess Championship 2026 (Gukesh vs. Sindarov)' &&
    !NEW_DEC_SPORTS.some(ns => ns.event === s.event)
  )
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
console.log('3. Updated ca_data.js through December 12, 2026.');
