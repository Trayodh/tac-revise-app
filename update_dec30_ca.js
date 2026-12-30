/**
 * update_dec30_ca.js
 * Complete December 2026 Current Affairs update through December 30, 2026:
 * 1. Deduplicates & cleans Dec 26–30 auto-cron entries in current_affairs_db.js["December 2026"] (excluding stale Upendra Dwivedi Dec 24 retirement, Sept GSLV-F17/ESA/SpaDeX duplicates, and items absorbed into dec-2026-025..028) and adds 4 curated entries (dec-2026-025 to dec-2026-028).
 * 2. Expands military_exercises_db.js["December 2026"] with Pinaka LRGR & HEAUV Trials and Joint Conclave 'Samanvay 2026' / Defence Forces Vision 2047.
 * 3. Updates ca_data.js (CA_META, CA_AWARDS_DATA, CA_DATES_DATA, CA_SPORTS_DATA) through December 30, 2026.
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
const preservedCurated = rawDec.filter(x => /^dec-2026-0(0[1-9]|1[0-9]|2[0-4])$/.test(x.id || ''));
const existingAuto = rawDec.filter(x => !/^dec-2026-\d+$/.test(x.id || ''));

const DEC_EXCLUDE_RX = [
  /dhiraj seth.*slated to assume command/i,
  /General Upendra Dwivedi retires as Chief of the Army Staff.*December 24, 2026/i, // Stale — retired June 30, 2026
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
  /CSIR-IMTECH, in collaboration with NASA/i,
  /GSLV-F17 carrying.*EOS-05/i, // Already covered in Sept 2026 cycle
  /approved two foundational SpaDeX/i, // SpaDeX launched Dec 2024 / completed in 2026
  /European Space Agency \(ESA\) and.*formalized a landmark framework/i, // Sept 2026 extension
  /Reserve Bank of India \(RBI\) released its December 2026 Bulletin/i, // Covered in dec-2026-022
  /Defence Forces Vision 2047/i, // Covered in curated dec-2026-025
  /Samanvay 2026/i, // Covered in curated dec-2026-025
  /AVS Rathee.*Chief of Staff/i, // Covered in curated dec-2026-025
  /Krishna Swaminathan visited the Konark Corps/i, // Covered in curated dec-2026-025
  /Prime Minister Research Chair Scheme 2026/i, // Covered in curated dec-2026-027
  /supplementary spending toward fertilizer subsidies/i // Covered in curated dec-2026-028
];

function getDecFingerprint(item) {
  const t = ((item.text || '') + ' ' + (item.quickSummary || '')).toLowerCase();
  if (/cyber defences and crisis recovery frameworks/i.test(t)) return 'psb-cyber-defence-dec2026';
  if (/cost the indian economy.*72 trillion by 2030/i.test(t)) return 'climate-cost-72t-2030';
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

const DEC_26_TO_30_ITEMS = [
  {
    "id": "dec-2026-025",
    "topic": "DRDO Pinaka LRGR Test, HEAUV & Defence Forces Vision 2047",
    "publicationDate": "2026-12-29",
    "originalSource": "PIB / DRDO / Ministry of Defence",
    "relatedOfficialDocuments": "Pinaka LRGR Flight-Test (Dec 29, Chandipur), HEAUV Deep-Sea Trials, Defence Forces Vision 2047 & Samanvay 2026",
    "text": "On **December 29, 2026**, **DRDO** successfully flight-tested the advanced **Pinaka Long Range Guided Rocket (LRGR)** from **ITR Chandipur, Odisha**, alongside deep-sea Arabian Sea trials of the **High Endurance Autonomous Underwater Vehicle (HEAUV)**, RM Rajnath Singh's release of **'Defence Forces Vision 2047'**, Army–IAF **'Samanvay 2026'** conclave in **Prayagraj**, Navy Chief Adm. Krishna Swaminathan visiting **Konark Corps HQ**, and **Lt Gen AVS Rathee** taking charge as Chief of Staff, **Eastern Command**.",
    "details": {
      "winner": "DRDO (ITR Chandipur & NSTL), Indian Navy, CSL & Indian Armed Forces",
      "award": "Pinaka LRGR Test, HEAUV Arabian Sea Trials & Defence Forces Vision 2047",
      "nationality": "India / Egypt (MoD Bilateral)",
      "summary": "Pinaka LRGR met Army PSQRs from an in-service launcher; HEAUV built with CSL demonstrated deep diving & sonar mapping; Vision 2047 charts 'purple' jointness across AI, space, cyber & cognitive warfare."
    },
    "upscHighlights": [
      "Pinaka Long Range Guided Rocket (LRGR) (Dec 29, 2026 — ITR Chandipur): Fired to maximum range from an in-service launcher, validating Army Provisional Staff Qualitative Requirements (PSQR) with precision guidance and control.",
      "High Endurance Autonomous Underwater Vehicle (HEAUV): Jointly developed by DRDO's NSTL, NPOL, CAIR, Indian Navy & **Cochin Shipyard Ltd. (CSL)**; demonstrated deep-sea diving, autonomous navigation & indigenous sonar mapping in the Arabian Sea.",
      "Vision 2047 & Jointness Milestones: **'Defence Forces Vision 2047'** aligns Tri-Service integration ('purple culture'), cyber, space & AI with *Viksit Bharat 2047*; **Samanvay 2026** (Central Air Command HQ, Prayagraj, Dec 25) boosted Army–IAF synergy; **Adm. Krishna Swaminathan** visited **Konark Corps (XII Corps)** HQ (Dec 29); **Lt Gen AVS Rathee** took over as COS, Eastern Command; RM Rajnath Singh met Egypt's Defence Minister **Lt Gen Ashraf Salem Zaher** (Dec 21)."
    ],
    "institutionalContext": "Pinaka MBRL was originally developed by DRDO's ARDE (Pune) and operates alongside guided/extended-range variants (75–120+ km capability in LRGR progression).",
    "strategicImportance": "Guaranteed CDS/NDA/AFCAT Missile Trials, Autonomous Naval Tech & Tri-Service Doctrine question.",
    "quickSummary": "<mark class=\"exam-target\">DRDO</mark> flight-tested the <mark class=\"exam-target\">Pinaka LRGR</mark> at Chandipur (Dec 29), paired with <mark class=\"exam-target\">HEAUV</mark> deep-sea trials (with CSL), the <mark class=\"exam-target\">Defence Forces Vision 2047</mark> roadmap, and Army–IAF conclave <mark class=\"exam-target\">Samanvay 2026</mark> (Prayagraj).",
    "detailedAnalysis": "Note HQ alignments updated in Dec 2026: **Central Air Command** HQ is **Prayagraj** (Samanvay 2026); **Eastern Command (Army)** HQ is **Kolkata** (COS Lt Gen AVS Rathee); **Konark Corps (XII Corps)** HQ is **Jodhpur**.",
    "backgroundContext": "RM Rajnath Singh also rolled out DFPM-2026 effective December 21, 2026 covering >₹1.25 lakh crore revenue procurements.",
    "stakeholders": ["DRDO (ITR Chandipur & NSTL)", "Indian Army, Navy, IAF & HQ IDS", "Cochin Shipyard Limited (CSL)"],
    "relatedTopics": ["Pinaka LRGR Guided Rocket (ITR Chandipur)", "HEAUV Autonomous Underwater Vehicle (CSL / NSTL)", "Defence Forces Vision 2047 & Samanvay 2026"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "On December 29, 2026, DRDO successfully flight-tested which long-range guided artillery rocket system from ITR Chandipur, Odisha, alongside deep-sea Arabian Sea trials of the High Endurance Autonomous Underwater Vehicle (HEAUV) built with Cochin Shipyard Ltd.?",
      "options": [
        "Smerch-ER",
        "Pinaka Long Range Guided Rocket (LRGR)",
        "Prahaar Tactical Rocket",
        "Pralay Quasi-Ballistic Missile"
      ],
      "correct": 1,
      "explanation": "DRDO successfully flight-tested the Pinaka Long Range Guided Rocket (LRGR) from ITR Chandipur on December 29, 2026, validating precision guidance and Army PSQRs alongside HEAUV deep-sea trials."
    }
  },
  {
    "id": "dec-2026-026",
    "topic": "Sports — 2026 FIDE World Rapid Chess Championship",
    "publicationDate": "2026-12-28",
    "originalSource": "FIDE / ChessBase / Sports",
    "relatedOfficialDocuments": "2026 FIDE World Rapid & Blitz Chess Championships (Istanbul, Türkiye — Dec 26–30, 2026)",
    "text": "20-year-old Indian Grandmaster **Pranav V** (Pranav Venkatesh) won the **2026 FIDE World Rapid Chess Championship** Open title in **Istanbul, Türkiye** (**Dec 26–28, 2026**) undefeated with **10/13 points**, beating **Magnus Carlsen** (Silver, 9.5) and **Alexey Sarana** (Bronze, 9.5) to become only the **second Indian** after **Viswanathan Anand (2017)** to win World Rapid Gold; **Lei Tingjie** (China) won the Women's title (9/11).",
    "details": {
      "winner": "GM Pranav V (India — Open Gold) & GM Lei Tingjie (China — Women's Gold)",
      "award": "2026 FIDE World Rapid Chess Championship",
      "nationality": "India / China",
      "summary": "Pranav V defeated R. Praggnanandhaa in Round 13 to clinch sole 1st (10/13); Lei Tingjie won 4 straight closing games including vs Kateryna Lagno (Silver) while Mariya Muzychuk took Bronze; World Blitz runs Dec 29–30."
    },
    "upscHighlights": [
      "Open World Rapid Champion (Dec 28, Istanbul): **GM Pranav V** (20, India) scored an undefeated **10/13**, defeating R. Praggnanandhaa in the final round to finish half a point clear of **Magnus Carlsen** (Silver) & **Alexey Sarana** (Bronze).",
      "Historic Indian Milestone: Pranav V became only the **2nd Indian in history** to win the FIDE World Rapid Championship Open title after **Viswanathan Anand** (2017, Riyadh).",
      "Women's World Rapid Champion: China's **Lei Tingjie** rallied with 4 consecutive wins (defeating Kateryna Lagno in the final round) for Gold (**9/11**), ahead of **Kateryna Lagno** (Silver) and **Mariya Muzychuk** (Bronze); World Blitz Championships held Dec 29–30 at Istanbul's WOW Convention Center."
    ],
    "institutionalContext": "Closes an extraordinary 2026 chess year featuring D. Gukesh vs Javokhir Sindarov (World Classical Final in Geneva) and India's Nona Gaprindashvili Cup at the 46th Olympiad (Samarkand).",
    "strategicImportance": "Guaranteed AFCAT, CDS, and NDA Sports & Chess Champions question.",
    "quickSummary": "India's 20-year-old GM <mark class=\"exam-target\">Pranav V</mark> won the <mark class=\"exam-target\">2026 FIDE World Rapid Chess Championship</mark> in <mark class=\"exam-target\">Istanbul</mark> (undefeated 10/13 ahead of Magnus Carlsen), becoming the 2nd Indian champion after Viswanathan Anand (2017); <mark class=\"exam-target\">Lei Tingjie</mark> won Women's Gold.",
    "detailedAnalysis": "Distinguish the two 2026 World Chess champions cleanly: **Javokhir Sindarov** (Uzbekistan — **World Classical Champion**, def. D. Gukesh 7.5–5.5 in Geneva) vs **Pranav V** (India — **World Rapid Champion**, 10/13 in Istanbul).",
    "backgroundContext": "Viswanathan Anand won the Open World Rapid title in 2017, while Koneru Humpy won Women's World Rapid in 2019 and 2024.",
    "stakeholders": ["FIDE", "All India Chess Federation (AICF)", "GM Pranav V & GM Lei Tingjie"],
    "relatedTopics": ["GM Pranav V (2026 World Rapid Champion, Istanbul)", "Lei Tingjie (Women's World Rapid 2026)", "2026 Chess Honours (Sindarov, Samarkand Olympiad & Pranav V)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Medium" },
    "mcq": {
      "question": "Which 20-year-old Indian Grandmaster remained undefeated (10/13 points) ahead of Magnus Carlsen to win the 2026 FIDE World Rapid Chess Championship in Istanbul, Türkiye, becoming only the second Indian Open winner after Viswanathan Anand (2017)?",
      "options": [
        "R. Praggnanandhaa",
        "Pranav V (Pranav Venkatesh)",
        "Arjun Erigaisi",
        "Nihal Sarin"
      ],
      "correct": 1,
      "explanation": "20-year-old Indian GM Pranav V scored an undefeated 10/13 points in Istanbul (Dec 26–28, 2026) to win the 2026 FIDE World Rapid Championship ahead of Magnus Carlsen and Alexey Sarana."
    }
  },
  {
    "id": "dec-2026-027",
    "topic": "7th National Water Awards, Veer Baal Diwas & PMRC 2026",
    "publicationDate": "2026-12-28",
    "originalSource": "PIB / President's Secretariat / MoE",
    "relatedOfficialDocuments": "7th National Water Awards Ceremony (Dec 28), Veer Baal Diwas & Bal Puraskar (Dec 26) & PM Research Chair (PMRC) Scheme 2026",
    "text": "On **December 28, 2026**, President **Droupadi Murmu** conferred the **7th National Water Awards** (69 winners; **Uttar Pradesh** 1st in Best State WRM) urging **'Water Discipline'** and revival of traditional **Naulas, Surangams, Johads & Vavs**; on **December 26**, India marked **Veer Baal Diwas** (*Chhote Sahibzadas*) & **PM Rashtriya Bal Puraskar** at **Bharat Mandapam**; and the Union Govt launched the **Prime Minister Research Chair (PMRC) Scheme 2026**.",
    "details": {
      "winner": "Uttar Pradesh (7th NWA Top State), Bal Puraskar Awardees & Indian HEIs",
      "award": "7th National Water Awards (Dec 28), Veer Baal Diwas (Dec 26) & PMRC 2026",
      "nationality": "India",
      "summary": "President Murmu stressed water budgeting alongside financial budgeting; Veer Baal Diwas honoured Sahibzada Zorawar Singh & Fateh Singh Ji; PMRC under NEP 2020 attracts diaspora scientists to Indian HEIs."
    },
    "upscHighlights": [
      "7th National Water Awards Presidential Ceremony (Dec 28, New Delhi): Conferred on 69 winners (Best State WRM: **1st Uttar Pradesh**, 2nd Haryana, 3rd Gujarat); President Murmu urged adoption of local **water budgeting** ('Water Discipline') combining modern tech with traditional systems — *Naulas/Gharats* (Himalayas), *Surangams* (Kerala), *Johads* (Rajasthan), and *Vavs* (Gujarat).",
      "Veer Baal Diwas (Dec 26, Bharat Mandapam, New Delhi): Honours the martyrdom of Guru Gobind Singh Ji's younger sons, *Chhote Sahibzadas* **Sahibzada Zorawar Singh Ji** and **Sahibzada Fateh Singh Ji**, paired with the **Pradhan Mantri Rashtriya Bal Puraskar** (MWCD).",
      "Prime Minister Research Chair (PMRC) Scheme 2026 & Dec 27 Epidemic Day: Central Sector Scheme by **Ministry of Education** under **NEP 2020** to bring top Indian-origin researchers abroad back into premier HEIs/labs for AI, quantum, semiconductor & materials R&D. Dec 27 also marked the **International Day of Epidemic Preparedness**."
    ],
    "institutionalContext": "Match traditional Indian water-harvesting systems frequently tested in UPSC Prelims/CDS: **Kuls/Naulas** (HP/Uttarakhand), **Surangam** (Kerala/Karnataka), **Johad/Khadin/Tanka** (Rajasthan), **Vav/Baori** (Gujarat/North India), **Zing** (Ladakh), **Ahar-Pyne** (Bihar).",
    "strategicImportance": "High-yield Culture, Environment (Traditional Water Conservation), Schemes & Awards question for UPSC, CDS & CAPF.",
    "quickSummary": "President Murmu presented the <mark class=\"exam-target\">7th National Water Awards (Dec 28)</mark> urging 'Water Discipline' & traditional <mark class=\"exam-target\">Naulas/Surangams/Johads/Vavs</mark>; Dec 26 marked <mark class=\"exam-target\">Veer Baal Diwas</mark> (Bharat Mandapam); and Govt launched the <mark class=\"exam-target\">PM Research Chair (PMRC) Scheme 2026</mark>.",
    "detailedAnalysis": "Note **Surangam** (horizontal tunnel wells carved in laterite hills of Kasaragod, Kerala) vs **Karez/Qanat** (underground aqueducts in Deccan/Bidar) vs **Vav** (stepwells of Gujarat like Rani ki Vav).",
    "backgroundContext": "The 7th NWA also crowned Tamil Nadu (1st in Jal Jeevan Mission) and Andhra Pradesh (1st in Jal Sanchay Jan Bhagidari).",
    "stakeholders": ["President's Secretariat & Ministry of Jal Shakti", "Ministry of Women & Child Development", "Ministry of Education (NEP 2020)"],
    "relatedTopics": ["7th National Water Awards & Traditional Water Systems", "Veer Baal Diwas (Dec 26) & Bal Puraskar", "Prime Minister Research Chair (PMRC) Scheme 2026"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "While conferring the 7th National Water Awards on December 28, 2026 (where Uttar Pradesh topped the Best State WRM category), President Droupadi Murmu urged reviving traditional water conservation structures. Which traditional water-harvesting structure is correctly paired with its region?",
      "options": [
        "Surangams — Rajasthan; Johads — Kerala",
        "Naulas — Himalayas; Surangams — Kerala; Johads — Rajasthan; Vavs — Gujarat",
        "Vavs — Himachal Pradesh; Naulas — Tamil Nadu",
        "Johads — Assam; Surangams — Bihar"
      ],
      "correct": 1,
      "explanation": "Naulas and Gharats belong to the Himalayan region, Surangams to Kerala, Johads to Rajasthan, and Vavs (stepwells) to Gujarat."
    }
  },
  {
    "id": "dec-2026-028",
    "topic": "Parliament Winter Session Conclusion & Legislative Outcomes",
    "publicationDate": "2026-12-30",
    "originalSource": "PIB / PRS Legislative Research / Parliament",
    "relatedOfficialDocuments": "Parliament Winter Session Conclusion (Dec 21–30, 2026): Railways, Anti-Doping, GI Goods, 3 GST Bills & Tobacco Board Amendment",
    "text": "Parliament's compact **10-day Winter Session (Dec 21–30, 2026 — 7 sittings)** concluded on **December 30, 2026**, having enacted/advanced key reforms including the **Railways (Amendment) Bill, 2026**, **National Anti-Doping (Amendment) Bill, 2026** (criminal penalties against PED traffickers & WADA 2027 alignment), **Geographical Indications of Goods (Amendment) Bill, 2026**, **three GST Amendment Bills**, and Supplementary Demands (₹1.10L Cr fertilizer allocation).",
    "details": {
      "winner": "Parliament of India (Winter Session Dec 21–30, 2026)",
      "award": "Railways, Anti-Doping, GI Protection & GST Amendment Legislation",
      "nationality": "India",
      "summary": "Session spanned 7 sittings over 10 days; Govt categorically ruled out privatization of Indian Railways during debate on Railways (Amendment) Bill, 2026; Rajya Sabha passed the GI Goods Amendment Bill."
    },
    "upscHighlights": [
      "Railways (Amendment) Bill, 2026: Passed by Parliament amending the Railways Act, 1989 to modernize railway governance while explicitly ruling out privatization of Indian Railways.",
      "National Anti-Doping (Amendment) Bill, 2026: Passed introducing stringent criminal penalties against traffickers and suppliers of performance-enhancing drugs (PEDs) and aligning India with the 2027 World Anti-Doping Code.",
      "Trade, GI & Fiscal Legislation: Rajya Sabha passed the **Geographical Indications of Goods (Registration & Protection) Amendment Bill, 2026**; Lok Sabha cleared **CGST, IGST & UTGST (Amendment) Bills, 2026**, Supplementary Demands (incl. ₹1.10L Cr fertilizer subsidy), and took up the **Tobacco Board (Amendment) Bill, 2026**."
    ],
    "institutionalContext": "Geographical Indications of Goods (Registration & Protection) Act, 1999 (in force 2003) protects region-specific handicrafts, agri-products & manufactures under WTO TRIPS Article 22.",
    "strategicImportance": "High-yield Polity & Governance Legislation question for UPSC, CDS & CAPF.",
    "quickSummary": "Parliament's <mark class=\"exam-target\">Winter Session (Dec 21–30, 2026)</mark> passed the <mark class=\"exam-target\">Railways (Amendment) Bill</mark>, <mark class=\"exam-target\">National Anti-Doping (Amendment) Bill</mark>, <mark class=\"exam-target\">GI of Goods (Amendment) Bill</mark>, and <mark class=\"exam-target\">3 GST Amendment Bills</mark>.",
    "detailedAnalysis": "Note **Article 85** constitutional rules tested around brief sessions like Dec 21–30: the maximum permissible gap between two sessions of Parliament is **6 months**, and **Prorogation** ends a session (done by the President on Cabinet advice) vs **Adjournment Sine Die** (done by the Presiding Officer).",
    "backgroundContext": "Session also featured debates on Rabi crop El Niño risks and Ministry of Finance directives on PSB cyber-resilience.",
    "stakeholders": ["Lok Sabha & Rajya Sabha", "Ministry of Railways & Ministry of Commerce", "Ministry of Youth Affairs & Sports (NADA)"],
    "relatedTopics": ["Railways (Amendment) Bill 2026 & Anti-Doping Amendment", "GI of Goods Act 1999 Amendment", "Article 85 (Prorogation vs Adjournment Sine Die)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Which set of bills formed key legislative business during Parliament's compact Winter Session (December 21–30, 2026)?\n1. Railways (Amendment) Bill, 2026 (amending the Railways Act, 1989)\n2. National Anti-Doping (Amendment) Bill, 2026 (penalties on PED traffickers & WADA 2027 alignment)\n3. Geographical Indications of Goods (Registration & Protection) Amendment Bill, 2026 & three GST Amendment Bills\nSelect the correct answer:",
      "options": ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
      "correct": 3,
      "explanation": "All three groups were central to the Dec 21–30, 2026 Winter Session of Parliament alongside the Tobacco Board (Amendment) Bill and Supplementary Demands for Grants."
    }
  }
];

const rankCurated = id => {
  const n = parseInt(id.split('-')[2], 10);
  if (n >= 25) return 50 - n; // 028..025 newest at very top
  if (n >= 20) return 100 - n;
  if (n === 19) return 110;
  if (n === 14) return 111; // G20 Miami close to top
  if (n === 18) return 112;
  if (n >= 13) return 150 - n;
  return 200 + n;
};

const allCurated = [...DEC_26_TO_30_ITEMS, ...preservedCurated].sort((a, b) => rankCurated(a.id) - rankCurated(b.id));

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
  "Pinaka LRGR Flight-Test (ITR Chandipur) & DRDO–CSL HEAUV Deep-Sea Trials",
  "Army–IAF Joint Conclave 'Samanvay 2026' & Defence Forces Vision 2047"
].includes(e.exercise_name));

meLive['December 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "December 29, 2026",
    "exercise_name": "Pinaka LRGR Flight-Test (ITR Chandipur) & DRDO–CSL HEAUV Deep-Sea Trials",
    "edition": "Indigenous Guided Rocket & Autonomous Underwater Trials",
    "type": "Missile & Maritime Trials",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Navy", "DRDO"],
    "location": "ITR Chandipur (Odisha) & Arabian Sea",
    "strategic_significance": "On Dec 29, DRDO successfully flight-tested the Pinaka Long Range Guided Rocket (LRGR) from an in-service launcher at ITR Chandipur meeting Army PSQRs; separately, DRDO's NSTL, NPOL, CAIR, Indian Navy & Cochin Shipyard Ltd. completed Arabian Sea deep-diving and sonar-mapping trials of the High Endurance Autonomous Underwater Vehicle (HEAUV).",
    "exam_importance": "Top-tier CDS/NDA/AFCAT question on Pinaka guided artillery upgrades and autonomous underwater surveillance.",
    "units_and_hardware": {
      "India": ["Pinaka LRGR (ITR Chandipur)", "High Endurance Autonomous Underwater Vehicle (HEAUV — NSTL / CSL / Indian Navy)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "December 25–26, 2026",
    "exercise_name": "Army–IAF Joint Conclave 'Samanvay 2026' & Defence Forces Vision 2047",
    "edition": "Tri-Service Theaterization & Long-Term Doctrine",
    "type": "Joint Exercise & Doctrine",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Air", "Navy", "Tri-Service"],
    "location": "Central Air Command HQ (Prayagraj) & MoD (New Delhi)",
    "strategic_significance": "Indian Army and IAF conducted joint operational conclave 'Samanvay 2026' at Central Air Command HQ, Prayagraj (Dec 25) to sharpen theaterization & integrated logistics; RM Rajnath Singh released 'Defence Forces Vision 2047' charting purple jointness across AI, space, cyber & cognitive warfare.",
    "exam_importance": "Key Tri-Service Doctrine & Command HQ location question (Prayagraj Central Air Command; Eastern Command COS Lt Gen AVS Rathee).",
    "units_and_hardware": {
      "India": ["Indian Army & IAF (Central Air Command, Prayagraj)", "HQ Integrated Defence Staff (Defence Forces Vision 2047)"]
    }
  },
  ...existingDecMe
];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('2. Updated military_exercises_db.js — December 2026 now has', meLive['December 2026'].length, 'entries.');

// ============================================================================
// 3. UPDATE ca_data.js (through December 30, 2026)
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInNewContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

caDataCtx.window.CA_META.lastRefreshed = "December 30, 2026";

const NEW_AWARD_BAL = {
  "awardName": "Pradhan Mantri Rashtriya Bal Puraskar 2026 (Veer Baal Diwas)",
  "categoryOfWork": "Bravery, Innovation, Social Service, Sports & Culture (Children)",
  "workName": "Conferred on Dec 26, 2026 alongside Veer Baal Diwas celebrations at Bharat Mandapam honouring the Chhote Sahibzadas",
  "recipient": "National Child Awardees (2026 Cohort)",
  "recipientCountry": "India",
  "givingCountry": "Ministry of Women & Child Development / President of India (Dec 26, 2026)"
};

// Also ensure 7th National Water Awards reflects actual Dec 28 Presidential Ceremony
caDataCtx.window.CA_AWARDS_DATA = [
  NEW_AWARD_BAL,
  ...caDataCtx.window.CA_AWARDS_DATA
    .filter(a => a.awardName !== NEW_AWARD_BAL.awardName)
    .map(a => a.awardName && a.awardName.includes('7th National Water Awards')
      ? { ...a, givingCountry: 'Ministry of Jal Shakti — Conferred by President Droupadi Murmu (Dec 28, 2026)' }
      : a
    )
];

const NEW_CLOSING_DATES = [
  { "date": "Dec 26", "name": "Veer Baal Diwas", "theme": "Homage to Chhote Sahibzadas & PM Rashtriya Bal Puraskar", "significance": "Honours Sahibzada Zorawar Singh Ji & Sahibzada Fateh Singh Ji (sons of Guru Gobind Singh Ji); national event at Bharat Mandapam, New Delhi." },
  { "date": "Dec 27", "name": "International Day of Epidemic Preparedness", "theme": "WHO & UN Global Health Resilience", "significance": "Observed by the UN/WHO (est. 2020) to strengthen pandemic early-warning, One Health coordination, and vaccine research." }
];

caDataCtx.window.CA_DATES_DATA = [
  ...caDataCtx.window.CA_DATES_DATA.filter(d => !NEW_CLOSING_DATES.some(nd => nd.date === d.date)),
  ...NEW_CLOSING_DATES
];

const WORLD_RAPID_CHESS = {
  "event": "2026 FIDE World Rapid Chess Championship",
  "winner": "Open Gold: GM Pranav V (India, undefeated 10/13, 2nd Indian after V. Anand 2017; Magnus Carlsen Silver, Alexey Sarana Bronze); Women's Gold: GM Lei Tingjie (China, 9/11)",
  "country": "India (Open) / China (Women's)",
  "placeHeld": "Istanbul, Türkiye (WOW Convention Center)",
  "period": "December 26–28, 2026 (Blitz: Dec 29–30)"
};

caDataCtx.window.CA_SPORTS_DATA = [
  WORLD_RAPID_CHESS,
  ...caDataCtx.window.CA_SPORTS_DATA.filter(s => s.event !== WORLD_RAPID_CHESS.event)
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
console.log('3. Updated ca_data.js through December 30, 2026.');
