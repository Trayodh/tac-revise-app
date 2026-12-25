/**
 * update_dec25_ca.js
 * Comprehensive Current Affairs update through December 25, 2026:
 * 1. Deduplicates & cleans Dec 18–25 auto-cron entries in current_affairs_db.js["December 2026"] (excluding duplicates of curated entries) and adds 5 curated entries (dec-2026-020 to dec-2026-024).
 * 2. Adds BEL ₹440 Cr 'Shakti' EW / PRATHAM Sovereign AI and 65th Goa Liberation Day (Operation Vijay 1961) to military_exercises_db.js["December 2026"].
 * 3. Updates ca_data.js (CA_META, CA_DATES_DATA, CA_SPORTS_DATA) through December 25, 2026.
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
// Retain existing curated dec-2026-001..019 (remove 020..024 if re-running)
const preservedCurated = rawDec.filter(x => /^dec-2026-0(0[1-9]|1[0-9])$/.test(x.id || ''));
const existingAuto = rawDec.filter(x => !/^dec-2026-\d+$/.test(x.id || ''));

// Exclude stale items & auto items superseded by our rich curated dec-2026-020..024
const DEC_EXCLUDE_RX = [
  /dhiraj seth.*slated to assume command/i,
  /india and south korea hold their 6th foreign policy/i,
  /ISRO Chairman S\.\s*Somanath/i,
  /National Military Drone Technology Centre at IIT Kanpur/i,
  /high-stakes diplomatic visit to Ottawa/i,
  /Lieutenant General Subhasis Das/i,
  /Raphe mPhibr raises Rs 200 crore/i,
  /Bharat Electronics Limited.*440 crore/i,
  /revised timeline for India's maiden human spaceflight mission, 'Gaganyaan'/i,
  /Prasoon Joshi.*Prasar Bharati/i,
  /introduced five key legislative bills during Parliament's Winter Session/i,
  /critical safety system test for the Gaganyaan crew module/i,
  /Ravi Ranjan.*National Sports Tribunal/i,
  /Indian Army introduced 'PRATHAM'/i,
  /CSIR-IMTECH, in collaboration with NASA/i
];

function getDecFingerprint(item) {
  const t = ((item.text || '') + ' ' + (item.quickSummary || '')).toLowerCase();
  if (/oxford economics.*gdp growth forecast/i.test(t)) return 'oxford-economics-gdp-2027';
  if (/2032 brisbane olympic.*hockey.*t20/i.test(t)) return 'brisbane-2032-hockey-cricket';
  if (/foreign exchange reserves rose by \$3\.45 billion/i.test(t)) return 'rbi-forex-702b';
  if (/consultations with commercial banks.*rebuilding foreign exchange/i.test(t)) return 'rbi-forex-rebuilding';
  if (/climate investment of \$22\.7 trillion/i.test(t)) return 'india-netzero-22-7t';
  if (/threaten up to 98% of coral reefs/i.test(t)) return 'coral-reefs-98pct-study';
  if (/beena vaheed.*uco bank/i.test(t)) return 'fsib-beena-vaheed-uco';
  if (/brickwork ratings.*7\.5%/i.test(t)) return 'brickwork-fy27-7-5';
  if (/george thomas.*mohit malhotra/i.test(t)) return 'jaipur-army-iaf-talks';
  if (/vmb krishnan.*gurcharan singh/i.test(t)) return 'kolkata-army-navy-talks';
  if (/european union foreign policy chief kallas/i.test(t)) return 'eu-kallas-india-defence';
  if (/s\. jaishankar.*evolving foreign policy doctrine/i.test(t)) return 'jaishankar-doctrine-dec2026';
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

const DEC_18_TO_25_ITEMS = [
  {
    "id": "dec-2026-020",
    "topic": "Defence Tech — BEL 'Shakti' EW & Army AI 'PRATHAM'",
    "publicationDate": "2026-12-23",
    "originalSource": "MoD / PIB / Indian Navy / Indian Army",
    "relatedOfficialDocuments": "BEL ₹440 Cr Navy 'Shakti' EW Contract (Dec 23), Indian Army Sovereign LLM 'PRATHAM' (Dec 15) & DRDO NASM-SR/VSHORADS ToTs",
    "text": "**Bharat Electronics Limited (BEL)** secured a **₹440 crore contract** from the MoD/Indian Navy (Dec 23, 2026) for two indigenous **'Shakti' Electronic Warfare (EW)** suites, complementing President Droupadi Murmu's launch of the Indian Army's offline sovereign military LLM **'PRATHAM'** (10B MoE model built by Neuralix AI under ADITI/iDEX), *JalaSimha* ROVs, HAL **HTT-40 *Ankur*** integration, and DRDO **NASM-SR / VSHORADS** tech transfers.",
    "details": {
      "winner": "BEL (Shakti EW), Indian Army (PRATHAM AI / Neuralix AI), HAL & DRDO",
      "award": "₹440 Cr Navy 'Shakti' EW Systems & Sovereign Defence AI 'PRATHAM'",
      "nationality": "India",
      "summary": "'PRATHAM' runs air-gapped on 'EKAM AI' networks; BEL's 'Shakti' EW boosts frontline warship survivability; Adani Defence & partners advance NASM-SR & VSHORADS manufacturing."
    },
    "upscHighlights": [
      "BEL ₹440 Cr 'Shakti' EW Contract (Dec 23, 2026): MoD contracted **BEL** to supply two indigenous **'Shakti' Electronic Warfare systems** for frontline Indian Navy warships to intercept, deceive, and jam hostile radar emitters.",
      "Indian Army 'PRATHAM' Sovereign AI: Launched by President Droupadi Murmu (Dec 15), **PRATHAM** is India's first sovereign military Large Language Model (10B-parameter Mixture-of-Experts built by Neuralix AI under **ADITI/iDEX**) operating offline inside air-gapped **EKAM AI** defence networks.",
      "Multi-Domain Indigenisation: Navy tracked **JalaSimha** underwater ROVs & **Jalkapi** XLUUV; HAL & IAF advanced **HTT-40 *Ankur*** basic trainer integration; DRDO finalized **NASM-SR** & **VSHORADS** ToTs with Adani Defence and sought production partners for UCAV **Ghatak**; Vajra Corps displayed winter anti-drone 'cope cages'."
    ],
    "institutionalContext": "ADITI (Acing Development of Innovative Technologies with iDEX) funds critical deep-tech military breakthroughs such as sovereign air-gapped AI models like PRATHAM.",
    "strategicImportance": "Guaranteed CDS/NDA/AFCAT Defence Technology, Naval Systems & Military AI question.",
    "quickSummary": "<mark class=\"exam-target\">BEL</mark> won a <mark class=\"exam-target\">₹440 crore</mark> contract for two Navy <mark class=\"exam-target\">'Shakti' EW</mark> systems (Dec 23), while President Murmu launched the Indian Army's 10B-parameter offline sovereign military LLM <mark class=\"exam-target\">'PRATHAM'</mark> under ADITI/iDEX.",
    "detailedAnalysis": "Pair Naval underwater/air milestones clearly: **JalaSimha** (indigenous ROV) & **Jalkapi** (XLUUV); **HTT-40 *Ankur*** (IAF basic turboprop trainer); **Shakti EW** (BEL naval electronic warfare); **PRATHAM** (air-gapped Army LLM).",
    "backgroundContext": "Additionally, Air Marshal George Thomas held talks with Lt Gen Mohit Malhotra in Jaipur (Dec 22) and Lt Gen VMB Krishnan met Vice Adm Gurcharan Singh in Kolkata (Dec 18) on theatre synergy.",
    "stakeholders": ["Bharat Electronics Limited (BEL) & Indian Navy", "Indian Army & Neuralix AI (ADITI/iDEX)", "DRDO, HAL & Adani Defence"],
    "relatedTopics": ["BEL 'Shakti' Electronic Warfare Suite", "Indian Army Sovereign LLM 'PRATHAM' (EKAM AI)", "HTT-40 Ankur, NASM-SR & VSHORADS"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "Which public sector defence enterprise secured a ₹440 crore contract in December 2026 to supply two indigenous 'Shakti' Electronic Warfare (EW) systems to the Indian Navy, alongside the launch of the Indian Army's air-gapped sovereign military LLM named 'PRATHAM'?",
      "options": [
        "Hindustan Aeronautics Limited (HAL)",
        "Bharat Electronics Limited (BEL)",
        "Bharat Dynamics Limited (BDL)",
        "Mazagon Dock Shipbuilders Limited (MDL)"
      ],
      "correct": 1,
      "explanation": "Bharat Electronics Limited (BEL) secured the ₹440 crore contract to supply two indigenous 'Shakti' EW systems to the Indian Navy, while 'PRATHAM' is the Indian Army's 10B-parameter air-gapped sovereign LLM developed under ADITI/iDEX."
    }
  },
  {
    "id": "dec-2026-021",
    "topic": "Parliament Winter Session & Gaganyaan Revised Schedule",
    "publicationDate": "2026-12-24",
    "originalSource": "PIB / PRS / Parliament of India / ISRO",
    "relatedOfficialDocuments": "Parliament Winter Session (Dec 21–30, 2026): 3 GST Amendment Bills, National Anti-Doping (Amendment) Bill & Revised Gaganyaan Schedule (Q1 2027 / 2028)",
    "text": "During Parliament's **Winter Session (Dec 21–30, 2026)**, Lok Sabha passed **three GST Amendment Bills (CGST, IGST, UTGST 2026)** implementing the 57th GST Council decisions while Rajya Sabha took up the **National Anti-Doping (Amendment) Bill, 2026** (WADA Code 2027), and the Government confirmed **Gaganyaan's 1st uncrewed G-1 flight (*Vyommitra*) in Q1 2027** ahead of the **2028 maiden crewed flight**.",
    "details": {
      "winner": "Parliament of India, GST Council & ISRO (Gaganyaan / BAS-01)",
      "award": "Winter Session 2026 Bills & Revised Gaganyaan / BAS-01 Schedule",
      "nationality": "India",
      "summary": "Session also listed NCT of Delhi Laws (Special Provisions) Second Amendment Bill (extending protection till Dec 31, 2030) and Banking Corporate Governance Reforms Bill; CSIR-IMTECH (Chandigarh) partnered NASA on Gaganyaan microbial research."
    },
    "upscHighlights": [
      "GST Amendment Bills Passed by Lok Sabha (Dec 21–24): **CGST, IGST & UTGST (Amendment) Bills, 2026** adjust prosecution thresholds and streamline indirect tax compliance per the 57th GST Council.",
      "Sports & Urban Governance Bills: **National Anti-Doping (Amendment) Bill, 2026** aligns Indian law with the revised **World Anti-Doping Code (effective Jan 1, 2027)**; **NCT of Delhi Laws (Special Provisions) Second (Amendment) Bill, 2026** extends protection up to **Dec 31, 2030**; plus Supplementary Demands for Grants (2026–27) & Banking Corporate Governance Reforms Bill.",
      "Gaganyaan & Space Timeline Confirmed in Parliament: 1st uncrewed **G-1 orbital mission** (with half-humanoid **Vyommitra**) slated for **Q1 2027**; maiden **crewed flight & Bharatiya Antariksh Station (BAS-01)** planned by **2028**, backed by Launch Escape System tests, **Crew Module Up-righting System (CMUS)** trials, and **CSIR-IMTECH Chandigarh–NASA** life-support microbial research."
    ],
    "institutionalContext": "Parliament's Winter Session ran Dec 21–30 following PM Modi's Dec 21 opening remarks highlighting ~8% growth across 'Loktantra' and 'Arthtantra'.",
    "strategicImportance": "High-yield Polity (Parliamentary Bills, GST Council Article 279A) & Space Missions question for UPSC, CDS & CAPF.",
    "quickSummary": "In the <mark class=\"exam-target\">Winter Session (Dec 21–30)</mark>, Lok Sabha passed <mark class=\"exam-target\">3 GST Amendment Bills</mark> &amp; took up the <mark class=\"exam-target\">National Anti-Doping Bill</mark>, while ISRO confirmed <mark class=\"exam-target\">Gaganyaan G-1 (Vyommitra) for Q1 2027</mark> and the maiden <mark class=\"exam-target\">crewed flight by 2028</mark>.",
    "detailedAnalysis": "Key Gaganyaan milestones to keep straight: **TV-D1** (in-flight abort), **IADT-02** (parachute drop), **CMUS** (Crew Module Up-righting System after splashdown), **G-1 (Q1 2027)** uncrewed test with robot *Vyommitra*, and **crewed flight / BAS-01 (2028)**.",
    "backgroundContext": "57th GST Council recommendations also guided the CGST/IGST/UTGST amendments under the constitutional framework of Article 279A.",
    "stakeholders": ["Parliament of India (Lok Sabha & Rajya Sabha)", "ISRO & CSIR-IMTECH Chandigarh", "GST Council & NADA India"],
    "relatedTopics": ["Parliament Winter Session 2026 Bills", "Gaganyaan Q1 2027 (G-1) & 2028 Crewed Timeline", "National Anti-Doping Amendment & WADA 2027 Code"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "According to official Government disclosures during Parliament's Winter Session (Dec 21–24, 2026), when is ISRO's first uncrewed 'Gaganyaan' orbital flight (carrying half-humanoid 'Vyommitra') targeted, and when is the maiden crewed mission planned?",
      "options": [
        "Q3 2026; 2027",
        "Q1 2027 (uncrewed G-1); 2028 (crewed flight & BAS-01 module)",
        "Q4 2027; 2030",
        "January 2027; July 2027"
      ],
      "correct": 1,
      "explanation": "Parliamentary disclosures confirmed that Gaganyaan's first uncrewed G-1 orbital mission (with half-humanoid Vyommitra) is targeted for Q1 2027, followed by the maiden crewed flight and BAS-01 module by 2028."
    }
  },
  {
    "id": "dec-2026-022",
    "topic": "Appointments, Economy & RBI December Bulletin",
    "publicationDate": "2026-12-24",
    "originalSource": "RBI / FSIB / PIB / News",
    "relatedOfficialDocuments": "Justice Ravi Ranjan (1st National Sports Tribunal Chair), Prasoon Joshi (Prasar Bharati), Beena Vaheed (UCO Bank) & RBI Dec 2026 Bulletin ($702.04B Forex)",
    "text": "Key institutional updates in mid-to-late December 2026 saw former Jharkhand HC Chief Justice **Ravi Ranjan** appointed as the first Chairperson of the **National Sports Tribunal** (under National Sports Governance Act, 2025), **Beena Vaheed** recommended by FSIB as **UCO Bank MD & CEO**, **Prasoon Joshi** leading **Prasar Bharati's** modernization, and the **RBI December 2026 Bulletin (Dec 24)** alongside India's forex reserves climbing to **$702.04 billion**.",
    "details": {
      "winner": "Justice Ravi Ranjan (NST), Beena Vaheed (UCO Bank), Prasoon Joshi (Prasar Bharati) & RBI",
      "award": "Statutory & Banking Appointments + $702.04B Forex Reserves",
      "nationality": "India",
      "summary": "64th MPC minutes (Dec 18) explained the +50 bps hike to 6.00%; RBI consulted banks on non-disruptive forex accumulation; Brickwork Ratings lifted FY27 GDP forecast to 7.5%."
    },
    "upscHighlights": [
      "1st Chairperson of National Sports Tribunal (NST): Former Jharkhand HC Chief Justice **Justice Ravi Ranjan** appointed to lead India's dedicated sports dispute-resolution tribunal constituted under the **National Sports Governance Act, 2025**.",
      "Public Broadcaster & Banking Leadership: Noted lyricist **Prasoon Joshi** (appointed Prasar Bharati Chairman in May 2026) steered Prasar Bharati modernization drives; **FSIB** (Financial Services Institutions Bureau) recommended Bank of Baroda ED **Beena Vaheed** as MD & CEO of **UCO Bank**.",
      "RBI MPC Minutes (Dec 18), Dec Bulletin (Dec 24) & Forex Reserves: 64th MPC minutes underscored anti-inflation 'calibrated tightening' (repo **6.00%**); RBI December Bulletin reviewed *State of the Economy* & *Government Finances 2026-27*; forex reserves jumped $3.45B to **$702.04 billion**, with RBI consulting commercial banks on non-volatility reserve rebuilding."
    ],
    "institutionalContext": "Prasar Bharati is India's autonomous public broadcaster established under the Prasar Bharati Act, 1990 (comprising Doordarshan & Akashvani/AIR).",
    "strategicImportance": "High-yield Appointments & Banking/Economy question for CDS, AFCAT, and CAPF.",
    "quickSummary": "Former Jharkhand HC CJ <mark class=\"exam-target\">Justice Ravi Ranjan</mark> was named 1st Chairperson of the <mark class=\"exam-target\">National Sports Tribunal</mark>; FSIB picked <mark class=\"exam-target\">Beena Vaheed</mark> for UCO Bank; and the <mark class=\"exam-target\">RBI Dec Bulletin</mark> accompanied forex reserves reaching <mark class=\"exam-target\">$702.04B</mark>.",
    "detailedAnalysis": "Note **FSIB** (replaced the Banks Board Bureau in 2022): recommends top full-time directors for Public Sector Banks, PSIs, and financial institutions.",
    "backgroundContext": "Additionally, Brickwork Ratings raised India's FY27 real GDP growth projection to 7.5%.",
    "stakeholders": ["Ministry of Youth Affairs & Sports (NST)", "Reserve Bank of India (RBI) & FSIB", "Prasar Bharati (Chairman Prasoon Joshi)"],
    "relatedTopics": ["National Sports Tribunal (Act 2025 & Justice Ravi Ranjan)", "RBI December 2026 Bulletin & $702.04B Forex Reserves", "FSIB & UCO Bank (Beena Vaheed)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "Who was appointed as the first Chairperson of India's National Sports Tribunal (constituted under the National Sports Governance Act, 2025) in December 2026, while FSIB recommended Beena Vaheed to head UCO Bank?",
      "options": [
        "Justice D.Y. Chandrachud",
        "Former Jharkhand HC Chief Justice Ravi Ranjan",
        "Justice Sanjiv Khanna",
        "Justice Indira Banerjee"
      ],
      "correct": 1,
      "explanation": "Former Jharkhand High Court Chief Justice Ravi Ranjan was appointed the first Chairperson of the National Sports Tribunal under the National Sports Governance Act, 2025."
    }
  },
  {
    "id": "dec-2026-023",
    "topic": "Sports — KIYG 2026 Final Tally, 3rd ODI & Senior Badminton",
    "publicationDate": "2026-12-23",
    "originalSource": "MYAS / BCCI / BAI / PIB",
    "relatedOfficialDocuments": "8th KIYG 2026 Final Medal Tally (Dec 22 — Maharashtra Champion), India vs SL 3rd ODI (Dec 19 — India 2-1 Series Win) & 88th Senior National Badminton (Bhubaneswar)",
    "text": "**Maharashtra** clinched its **4th consecutive (6th overall)** **Khelo India Youth Games** crown on Dec 22 in Telangana with **143 medals (58 Gold)** ahead of **Haryana (2nd — 49G)** and **Rajasthan (3rd — 22G)**; in cricket, **India beat Sri Lanka by 9 wickets** at Ahmedabad (Dec 19) to win the ODI series **2–1** (**Shubman Gill 172\*, Virat Kohli 107\*** — 273\* stand); and **Dhruv Negi & Anmol Kharb** won the **88th Senior National Badminton** singles titles in Bhubaneswar.",
    "details": {
      "winner": "Maharashtra (8th KIYG Champion), Team India (2–1 ODI Series) & Dhruv Negi / Anmol Kharb (88th Sr Nationals)",
      "award": "8th KIYG 2026 Title, India–Sri Lanka ODI Series (2–1) & 88th Sr National Badminton",
      "nationality": "India",
      "summary": "Maharashtra tallied 58G-35S-50B (143); Gill (172*) & Kohli (107*) chased 311/5 in Ahmedabad; Anmol Kharb def. Ashmita Chaliha & Dhruv Negi def. Tankara Gnana Dattu Talasila at Kalinga Stadium."
    },
    "upscHighlights": [
      "8th Khelo India Youth Games 2026 Final Tally (Telangana, Dec 11–22): **Maharashtra (1st)** won its 4th consecutive & 6th overall title with **143 medals (58 Gold, 35 Silver, 50 Bronze)**; **Haryana (2nd)** tallied **49G, 25S, 31B**; **Rajasthan (3rd)** tallied **22G, 18S, 17B** (host Telangana finished inside the top 10).",
      "India vs Sri Lanka 3rd ODI Decider (Dec 19 — Narendra Modi Stadium, Ahmedabad): India defeated Sri Lanka by **9 wickets** to win the series **2–1**; **Shubman Gill (172*)** and **Virat Kohli (107*)** forged a record unbroken **273-run** 2nd-wicket partnership chasing 311/5.",
      "88th Senior National Badminton Championships 2026 (Kalinga Stadium, Bhubaneswar): **Dhruv Negi** won Men's Singles (def. Tankara Gnana Dattu Talasila), **Anmol Kharb** won Women's Singles (def. Ashmita Chaliha), **Bhargav Ram Arigela & Viswa Tej Gobburu** (MD), **Diya Bheemaiah B. & Angel Punera** (WD), and **Divyansh Rawat & Dianka Waldia** (XD)."
    ],
    "institutionalContext": "Earlier at the 2nd ODI in Bengaluru (Dec 16), Captain Rohit Sharma hammered 179 as India levelled the series 1–1 before clinching the 3rd ODI in Ahmedabad.",
    "strategicImportance": "Guaranteed AFCAT, CDS, and NDA Sports Medal Tallies, Cricket Records & Badminton Champions question.",
    "quickSummary": "<mark class=\"exam-target\">Maharashtra</mark> topped the <mark class=\"exam-target\">8th KIYG 2026</mark> tally with <mark class=\"exam-target\">143 medals (58 Gold)</mark>; India beat Sri Lanka 2–1 behind <mark class=\"exam-target\">Shubman Gill (172*) & Virat Kohli (107*)</mark> in Ahmedabad (Dec 19); and <mark class=\"exam-target\">Dhruv Negi & Anmol Kharb</mark> won the 88th Senior National Badminton singles crowns.",
    "detailedAnalysis": "Memorize the top 3 medal-tally podium of **8th KIYG 2026 (Telangana)**: 1st **Maharashtra** (58G, 143 total) > 2nd **Haryana** (49G, 105 total) > 3rd **Rajasthan** (22G, 57 total).",
    "backgroundContext": "Also note that sporting bodies raised concern regarding potential omission of hockey and T20 cricket from initial 2032 Brisbane Olympics discussions.",
    "stakeholders": ["Ministry of Youth Affairs & Sports / Maharashtra / Telangana", "BCCI & Indian Cricket Team", "Badminton Association of India (BAI)"],
    "relatedTopics": ["8th KIYG 2026 Final Tally (Maharashtra 58G)", "India vs Sri Lanka 2026 ODI Series (2–1)", "88th Senior National Badminton (Dhruv Negi & Anmol Kharb)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Medium" },
    "mcq": {
      "question": "Which state topped the overall medal tally at the 8th Khelo India Youth Games (KIYG) 2026 in Telangana (Dec 11–22) with 143 medals (58 Gold) ahead of Haryana and Rajasthan, while Dhruv Negi and Anmol Kharb won singles titles at the 88th Senior National Badminton Championships in Bhubaneswar?",
      "options": [
        "Haryana",
        "Maharashtra",
        "Telangana",
        "Tamil Nadu"
      ],
      "correct": 1,
      "explanation": "Maharashtra won its fourth consecutive (and sixth overall) Khelo India Youth Games championship title in Telangana with 143 medals (58G, 35S, 50B), finishing ahead of Haryana (2nd, 49G) and Rajasthan (3rd, 22G)."
    }
  },
  {
    "id": "dec-2026-024",
    "topic": "Important Days Dec 19–25 & Good Governance Week",
    "publicationDate": "2026-12-25",
    "originalSource": "PIB / Ministry of Consumer Affairs / DARPG",
    "relatedOfficialDocuments": "Goa Liberation Day (Dec 19), National Mathematics Day (Dec 22), Kisan Diwas (Dec 23), National Consumer Rights Day (Dec 24) & Good Governance Day (Dec 25, 2026)",
    "text": "Late December 2026 featured flagship national observances: **Goa Liberation Day** (**Dec 19**, 1961 *Operation Vijay*), **National Mathematics Day** (**Dec 22**, 139th Ramanujan Jayanti), **Kisan Diwas** (**Dec 23**, Chaudhary Charan Singh), **National Consumer Rights Day** (**Dec 24**, 40 years of CPA 1986 — *'Technology-Enabled Consumer Protection: Safe Products and Smart Governance'*, showcasing *SAJAG* & *e-Jagriti*), and **Good Governance Day** (**Dec 25**, Atal Bihari Vajpayee Jayanti & **Prashasan Gaon Ki Ore**).",
    "details": {
      "winner": "DARPG, Department of Consumer Affairs & National Observances",
      "award": "December 19–25 National Days, Themes & Governance Portals",
      "nationality": "India",
      "summary": "Good Governance Week (Dec 18–25) ran Prashasan Gaon Ki Ore grassroots redressal; National Consumer Day showcased SAJAG Dashboard and e-Jagriti marking 40 years of the Consumer Protection Act, 1986."
    },
    "upscHighlights": [
      "December 19 (Goa Liberation Day — 65th Anniversary): Commemorates **Operation Vijay (Dec 19, 1961)** liberating Goa, Daman & Diu from 451 years of Portuguese rule (Goa later became India's 25th state on 30 May 1987).",
      "December 22 (National Mathematics Day) & December 23 (Kisan Diwas): Dec 22 honours the **139th birth anniversary of Srinivasa Ramanujan**; Dec 23 honours 5th PM **Chaudhary Charan Singh** (*Kisan Diwas* / National Farmers' Day).",
      "December 24 (National Consumer Rights Day — 40 Years of CPA 1986): 2026 Theme ***'Technology-Enabled Consumer Protection: Safe Products and Smart Governance'*** — highlighted the **SAJAG Dashboard** & **e-Jagriti** portal.",
      "December 25 (Good Governance Day / Sushasan Diwas): Birth anniversary of Bharat Ratna **Atal Bihari Vajpayee**, culminating **Good Governance Week (Dec 18–25, 2026)** and DARPG's **Prashasan Gaon Ki Ore** rural grievance redressal drive."
    ],
    "institutionalContext": "Consumer Protection Act, 1986 (assented Dec 24, 1986) was later replaced and modernized by the **Consumer Protection Act, 2019** (establishing the Central Consumer Protection Authority — CCPA).",
    "strategicImportance": "Guaranteed NDA, CDS, AFCAT, and CAPF Important Days, Themes & Portals question.",
    "quickSummary": "**Dec 19**: <mark class=\"exam-target\">Goa Liberation Day</mark> (*Op Vijay 1961*); **Dec 22**: <mark class=\"exam-target\">National Mathematics Day</mark> (139th Ramanujan); **Dec 23**: <mark class=\"exam-target\">Kisan Diwas</mark>; **Dec 24**: <mark class=\"exam-target\">National Consumer Rights Day</mark> (40 yrs of CPA 1986, *SAJAG/e-Jagriti*); **Dec 25**: <mark class=\"exam-target\">Good Governance Day</mark> (*Prashasan Gaon Ki Ore*).",
    "detailedAnalysis": "Don't mix up **World Consumer Rights Day (March 15)** with India's **National Consumer Rights Day (December 24)** marking the Presidential assent to the Consumer Protection Act, 1986.",
    "backgroundContext": "Also remember CAPF Raising Day on **Dec 20**: Sashastra Seema Bal (**SSB** — est. Dec 20, 1963 guarding India–Nepal & India–Bhutan borders).",
    "stakeholders": ["Department of Administrative Reforms & Public Grievances (DARPG)", "Department of Consumer Affairs (e-Jagriti / SAJAG)", "Government of Goa & Farming Community"],
    "relatedTopics": ["Dec 19 Goa Liberation (Op Vijay 1961) vs Dec 20 SSB Day", "Dec 24 National Consumer Day (40 Yrs CPA 1986, e-Jagriti/SAJAG)", "Dec 25 Good Governance Day (Atal Bihari Vajpayee / Prashasan Gaon Ki Ore)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Which of the following late-December Indian national observances and their 2026 milestones are correctly matched?\n1. December 19 — Goa Liberation Day (Operation Vijay, 1961)\n2. December 24 — National Consumer Rights Day ('Technology-Enabled Consumer Protection: Safe Products and Smart Governance'; SAJAG & e-Jagriti, marking 40 years of the 1986 Act)\n3. December 25 — Good Governance Day (birth anniversary of Atal Bihari Vajpayee; culminating 'Prashasan Gaon Ki Ore' Good Governance Week)\nSelect the correct answer:",
      "options": ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
      "correct": 3,
      "explanation": "All three are correctly matched: Goa Liberation Day (Dec 19, Operation Vijay 1961), National Consumer Rights Day (Dec 24, 40 years of CPA 1986 with SAJAG & e-Jagriti), and Good Governance Day (Dec 25, Atal Bihari Vajpayee Jayanti & Prashasan Gaon Ki Ore)."
    }
  }
];

const rankCurated = id => {
  const n = parseInt(id.split('-')[2], 10);
  if (n >= 20) return 100 - n; // 024..020 newest first
  if (n === 19) return 110;
  if (n === 14) return 111; // Keep G20 prominently near top
  if (n === 18) return 112;
  if (n >= 13) return 150 - n;
  return 200 + n;
};

const allCurated = [...DEC_18_TO_25_ITEMS, ...preservedCurated].sort((a, b) => rankCurated(a.id) - rankCurated(b.id));

caDb['December 2026'] = [
  ...allCurated,
  ...cleanedDecAuto
];

fs.writeFileSync('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n`, 'utf8');
console.log(`1. Updated current_affairs_db.js — December 2026 now has ${caDb['December 2026'].length} clean items (${allCurated.length} curated + ${cleanedDecAuto.length} deduplicated auto).`);

// ============================================================================
// 2. UPDATE military_exercises_db.js ("December 2026")
// ============================================================================
const meLive = require('./military_exercises_db.js');
const existingDecMe = (meLive['December 2026'] || []).filter(e => ![
  "BEL ₹440 Cr 'Shakti' EW Contract (Indian Navy) & Army Sovereign AI 'PRATHAM'",
  "Operation Vijay Commemoration (65th Goa Liberation Day — Dec 19)"
].includes(e.exercise_name));

meLive['December 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "December 15–23, 2026",
    "exercise_name": "BEL ₹440 Cr 'Shakti' EW Contract (Indian Navy) & Army Sovereign AI 'PRATHAM'",
    "edition": "Indigenous Naval EW, Military AI & DRDO Tech Transfers",
    "type": "Procurement & Defence Tech",
    "participant_nations": ["India"],
    "exercise_domain": ["Navy", "Army", "Air", "Cyber & AI"],
    "location": "New Delhi / Multi-Command (India)",
    "strategic_significance": "On Dec 23, BEL secured a ₹440 crore Indian Navy contract for two indigenous 'Shakti' Electronic Warfare systems; President Droupadi Murmu launched 'PRATHAM' (India's 1st offline air-gapped 10B-parameter sovereign military LLM for the Indian Army under ADITI/iDEX), alongside HAL HTT-40 'Ankur' integration and DRDO NASM-SR/VSHORADS technology transfers.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT question on defence electronic warfare ('Shakti' EW) and sovereign military AI ('PRATHAM').",
    "units_and_hardware": {
      "India": ["BEL 'Shakti' EW Suite (2 Naval Units — ₹440 Cr)", "Indian Army Sovereign LLM 'PRATHAM' (Neuralix AI / EKAM AI)", "JalaSimha ROV, HTT-40 Ankur & NASM-SR / VSHORADS"]
    }
  },
  {
    "tier": 2,
    "year": 2026,
    "date": "December 19, 2026",
    "exercise_name": "Operation Vijay Commemoration (65th Goa Liberation Day — Dec 19)",
    "edition": "65th Anniversary (1961–2026)",
    "type": "Historical / Tri-Service Operation",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Navy", "Air", "Tri-Service"],
    "location": "Goa, Daman & Diu",
    "strategic_significance": "Marks the 65th anniversary of Operation Vijay (December 18–19, 1961), the swift tri-service military action led by Indian Army, Navy, and Air Force liberating Goa, Daman & Diu from 451 years of Portuguese colonial rule.",
    "exam_importance": "Classic CDS/NDA Historical Military Operations distinction: Operation Vijay 1961 (Goa Liberation, Dec 19) vs Operation Vijay 1999 (Kargil, July 26).",
    "units_and_hardware": {
      "India": ["Indian Armed Forces (Operation Vijay 1961)"]
    }
  },
  ...existingDecMe
];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('2. Updated military_exercises_db.js — December 2026 now has', meLive['December 2026'].length, 'entries.');

// ============================================================================
// 3. UPDATE ca_data.js (through December 25, 2026)
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInNewContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

caDataCtx.window.CA_META.lastRefreshed = "December 25, 2026";

const NEW_LATE_DEC_DATES = [
  { "date": "Dec 19", "name": "Goa Liberation Day (65th Anniversary)", "theme": "Operation Vijay (December 19, 1961)", "significance": "Marks the liberation of Goa, Daman & Diu from 451 years of Portuguese rule via Tri-Service Operation Vijay (1961)." },
  { "date": "Dec 20", "name": "Sashastra Seema Bal (SSB) Raising Day", "theme": "Service, Security and Brotherhood", "significance": "SSB raised on Dec 20, 1963 guarding India–Nepal and India–Bhutan borders." },
  { "date": "Dec 22", "name": "National Mathematics Day", "theme": "139th Birth Anniversary of Srinivasa Ramanujan", "significance": "Celebrates mathematical genius Srinivasa Ramanujan (born Dec 22, 1887); 2026 programs highlighted AI and foundational mathematics." },
  { "date": "Dec 23", "name": "Kisan Diwas (National Farmers' Day)", "theme": "Honouring Chaudhary Charan Singh & Rural India", "significance": "Commemorates the birth anniversary of 5th Prime Minister Chaudhary Charan Singh." },
  { "date": "Dec 24", "name": "National Consumer Rights Day", "theme": "Technology-Enabled Consumer Protection: Safe Products and Smart Governance", "significance": "Marks 40 years of the Consumer Protection Act, 1986; 2026 highlighted SAJAG Dashboard and e-Jagriti portal." },
  { "date": "Dec 25", "name": "Good Governance Day (Sushasan Diwas)", "theme": "Prashasan Gaon Ki Ore (Good Governance Week Dec 18–25)", "significance": "Honours former PM Bharat Ratna Atal Bihari Vajpayee with citizen-centric digital & rural governance campaigns." }
];

caDataCtx.window.CA_DATES_DATA = [
  ...caDataCtx.window.CA_DATES_DATA.filter(d => !NEW_LATE_DEC_DATES.some(nd => nd.date === d.date)),
  ...NEW_LATE_DEC_DATES
];

const UPDATED_SPORTS = [
  {
    "event": "8th Khelo India Youth Games (KIYG) 2026 (Final Medal Tally)",
    "winner": "Maharashtra Champion (4th consecutive / 6th overall) with 143 medals (58G, 35S, 50B); Haryana 2nd (49G, 25S, 31B); Rajasthan 3rd (22G, 18S, 17B)",
    "country": "India",
    "placeHeld": "Hyderabad & 5 Telangana Cities (Telangana)",
    "period": "December 11–22, 2026"
  },
  {
    "event": "India vs Sri Lanka ODI Series 2026 (Final Result — 2–1 India)",
    "winner": "India won the series 2–1 after winning 3rd ODI in Ahmedabad (Dec 19) by 9 wickets via Shubman Gill (172*) & Virat Kohli (107*) unbroken 273* stand (2nd ODI Bengaluru Dec 16: India won by 96 runs, Rohit Sharma 179)",
    "country": "India / Sri Lanka",
    "placeHeld": "Visakhapatnam (Dec 13), Bengaluru (Dec 16) & Ahmedabad (Dec 19)",
    "period": "December 13–19, 2026"
  },
  {
    "event": "88th Senior National Badminton Championships 2026",
    "winner": "Men's Singles: Dhruv Negi (def. Tankara Gnana Dattu Talasila); Women's Singles: Anmol Kharb (def. Ashmita Chaliha)",
    "country": "India",
    "placeHeld": "Kalinga Stadium, Bhubaneswar, Odisha",
    "period": "December 2026"
  }
];

caDataCtx.window.CA_SPORTS_DATA = [
  ...UPDATED_SPORTS,
  ...caDataCtx.window.CA_SPORTS_DATA.filter(s =>
    s.event !== '8th Khelo India Youth Games (KIYG) 2026' &&
    s.event !== 'India vs Sri Lanka ODI Series 2026 (2nd ODI — Bengaluru)' &&
    !UPDATED_SPORTS.some(us => us.event === s.event)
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
console.log('3. Updated ca_data.js through December 25, 2026.');
