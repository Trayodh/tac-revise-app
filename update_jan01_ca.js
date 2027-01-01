/**
 * update_jan01_ca.js
 * Complete Current Affairs update through January 1, 2027:
 * 1. Finalizes December 2026 in current_affairs_db.js (dec-2026-028 enhanced with 141%/119% productivity; adds curated dec-2026-029..032 for Delimitation Commission, RBI Dec 2026 FSR, ISRO 2027 14-launch roadmap/RLV, and 2026 FIDE World Blitz Chess; removes raw auto duplicates).
 * 2. Inaugurates clean, curated January 2027 in current_affairs_db.js (jan-2027-001..004: 69th DRDO Foundation Day, Horizon Europe Pillar II & €500M EU Climate Package, UNSC 2027–28 / BRICS China / EU Lithuania / G20 UK transitions, and Jan 1 RBI/DoT/TRAI regulatory reforms & appointments; removes stale Nov RAHAT MITRA and Dec 30–31 auto duplicates).
 * 3. Updates military_exercises_db.js with January 2027 milestone entry (69th DRDO Foundation Day & 2027 Operational Readiness).
 * 4. Updates ca_data.js (CA_META, CA_VISITS_DATA, CA_FTA_DATA, CA_DATES_DATA, CA_SPORTS_DATA) through January 1, 2027.
 */
const fs = require('fs');
const vm = require('vm');
const stringSimilarity = require('string-similarity');

// ============================================================================
// 1. UPDATE current_affairs_db.js ("December 2026" & "January 2027")
// ============================================================================
const caCtx = { window: {} };
vm.createContext(caCtx);
vm.runInNewContext(fs.readFileSync('current_affairs_db.js', 'utf8'), caCtx);
const caDb = caCtx.window.CURRENT_AFFAIRS_DB;

const rawDec = caDb['December 2026'] || [];
const preservedCurated = rawDec
  .filter(x => /^dec-2026-0(0[1-9]|1[0-9]|2[0-8])$/.test(x.id || ''))
  .map(item => {
    if (item.id === 'dec-2026-028') {
      return {
        ...item,
        "text": "Parliament's compact **10-day Winter Session (Dec 21–30, 2026 — 7 sittings)** adjourned *sine die* on **December 30, 2026** with exceptional productivity — **~141% in Lok Sabha** (~52 hrs) and **~119% in Rajya Sabha** (~42 hrs) — passing **7 Bills** including the **Railways (Amendment) Bill, 2026**, **National Anti-Doping (Amendment) Bill, 2026**, **three GST Amendment Bills**, **NCT of Delhi Laws (Special Provisions) Second (Amendment) Bill, 2026**, and advancing the **GI of Goods (Amendment) Bill, 2026**.",
        "details": {
          ...item.details,
          "summary": "7 sittings across 10 days achieved ~141% LS & ~119% RS productivity; 7 Bills passed by both Houses alongside First Batch Supplementary Demands for Grants (₹1.10L Cr fertilizer allocation) & tribal development debate."
        },
        "upscHighlights": [
          "Session Metrics (Dec 21–30, 2026): Adjourned *sine die* after **7 sittings** with **~141% Lok Sabha** (~52 hrs) and **~119% Rajya Sabha** (~42 hrs) productivity; passed **7 Bills** and First Batch Supplementary Demands for Grants (2026–27) plus Appropriation Bill.",
          "Key Enacted Legislation: **Railways (Amendment) Bill, 2026** (amending Railways Act 1989; high-speed rail & safety framework while ruling out privatization), **National Anti-Doping (Amendment) Bill, 2026** (penalties on PED traffickers & WADA 2027 alignment), **CGST/IGST/UTGST (Amendment) Bills, 2026**, and **NCT of Delhi Laws (Special Provisions) Second (Amendment) Bill, 2026**.",
          "Trade & Thematic Debates: Rajya Sabha passed the **GI of Goods (Registration & Protection) Amendment Bill, 2026**; both Houses held short-duration discussions on *'Ensuring Dignity, Opportunities and Inclusive Development of Tribals – Journey towards Viksit Bharat'*."
        ],
        "quickSummary": "Parliament's <mark class=\"exam-target\">Winter Session (Dec 21–30, 2026)</mark> closed at <mark class=\"exam-target\">141% LS / 119% RS productivity</mark>, passing 7 Bills incl. <mark class=\"exam-target\">Railways, Anti-Doping, NCT Delhi &amp; 3 GST Amendment Bills</mark>."
      };
    }
    return item;
  });

const existingAuto = rawDec.filter(x => !/^dec-2026-\d+$/.test(x.id || ''));

const DEC_EXCLUDE_RX = [
  /Financial Stability Report \(FSR\) in late December 2026/i, // Promoted to curated dec-2026-030
  /targeting 14 space launches for 2027/i, // Promoted to curated dec-2026-031
  /Parliament's Winter Session concluded successfully on December 30, 2026, recording exceptional productivity/i, // Absorbed into dec-2026-028
  /Reusable Launch Vehicle \(RLV\) program, aiming to significantly slash/i, // Absorbed into dec-2026-031
  /Justice Satish Chandra/i // Promoted to curated dec-2026-029
];

const seenDecNorms = [];
const cleanedDecAuto = [];
let autoSeq = 1;
for (const item of existingAuto) {
  const txt = item.text || '';
  if (DEC_EXCLUDE_RX.some(rx => rx.test(txt))) continue;
  const norm = txt.replace(/\*\*/g, '').toLowerCase().trim();
  if (seenDecNorms.some(prev => stringSimilarity.compareTwoStrings(prev, norm) >= 0.55)) continue;
  seenDecNorms.push(norm);
  cleanedDecAuto.push({
    ...item,
    id: `dec-2026-auto-${String(autoSeq++).padStart(2, '0')}`
  });
}

const DEC_30_TO_31_ITEMS = [
  {
    "id": "dec-2026-029",
    "topic": "Delimitation Commission Constituted — Justice Satish Chandra Sharma (Retd.) Chair",
    "publicationDate": "2026-12-31",
    "originalSource": "PIB / Ministry of Law & Justice / ECI",
    "relatedOfficialDocuments": "Delimitation Commission Notification (Dec 30–31, 2026) under Delimitation Act, 2026 & 107th Constitutional Amendment Act, 2026",
    "text": "The Union Government constituted the **Delimitation Commission** under the **Delimitation Act, 2026** and **107th Constitutional Amendment Act, 2026**, appointing retired Supreme Court judge **Justice Satish Chandra Sharma** as Chairperson (assumed charge at **Nirvachan Sadan** on **December 31, 2026**) for a **2-year term** alongside ex-officio member **CEC Gyanesh Kumar**.",
    "details": {
      "winner": "Justice Satish Chandra Sharma (Retd. SC Judge — Chairperson)",
      "award": "Delimitation Commission (2-Year Term, effective Dec 30, 2026)",
      "nationality": "India",
      "summary": "Mandated to redraw constituency boundaries and implement 1/3rd Women's Reservation plus SC/ST reservations; permits up to 50% seat expansion (Lok Sabha cap up to 850) while preserving the inter-state seat ratio freeze."
    },
    "upscHighlights": [
      "Composition & Tenure: Chaired by **Justice Satish Chandra Sharma** (Retd. Supreme Court Judge) for a **2-year term** (effective Dec 30; assumed office Dec 31 at Nirvachan Sadan); ex-officio members include **Chief Election Commissioner Gyanesh Kumar** and respective **State Election Commissioners**.",
      "Associate Members: Each State/UT is assisted by **10 non-voting associate members** (**5 Lok Sabha MPs + 5 MLAs** from the respective legislature).",
      "Constitutional Mandate: Gives operational effect to **one-third Women's Reservation** (*Nari Shakti Vandan* framework) and **SC/ST seat reservations** while allowing up to **50% increase in legislative strength** (Lok Sabha cap raised to **850 seats**) with the **inter-state seat proportion frozen** to protect population-stabilising states."
    ],
    "institutionalContext": "Article 82 (Parliament enacts Delimitation Act after each Census) and Article 170 (State Assemblies). Under Article 329(a), orders of a Delimitation Commission have the force of law and cannot be called in question before any court.",
    "strategicImportance": "Guaranteed UPSC Prelims, CDS, CAPF & NDA Polity headline question for 2027 exams.",
    "quickSummary": "Retd. SC Judge <mark class=\"exam-target\">Justice Satish Chandra Sharma</mark> took charge (Dec 31) as Chair of the 2-year <mark class=\"exam-target\">Delimitation Commission</mark> alongside <mark class=\"exam-target\">CEC Gyanesh Kumar</mark> to redraw seats (up to 850 LS cap) &amp; operationalize <mark class=\"exam-target\">1/3rd Women's Reservation</mark>.",
    "detailedAnalysis": "Previous Delimitation Commissions in India were constituted in **1952, 1963, 1973, and 2002** (under the 2002 Act, chaired by Justice Kuldip Singh). The 2026 Commission is India's **5th national Delimitation Commission**, uniquely paired with a 50% seat-cap expansion and inter-state ratio protection.",
    "backgroundContext": "Follows Presidential assent to the 107th Constitutional Amendment Act, 2026 and the Delimitation Act, 2026 earlier in December 2026.",
    "stakeholders": ["Ministry of Law & Justice", "Election Commission of India (CEC Gyanesh Kumar)", "Delimitation Commission (Nirvachan Sadan)"],
    "relatedTopics": ["Justice Satish Chandra Sharma (Delimitation Commission Chair)", "Article 82, 170 & 329(a) Delimitation Immunity", "107th Constitutional Amendment & 1/3rd Women's Reservation"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Who assumed charge on December 31, 2026 as the Chairperson of the newly constituted two-year Delimitation Commission under the Delimitation Act, 2026 (alongside ex-officio member CEC Gyanesh Kumar)?",
      "options": [
        "Justice Sanjiv Khanna (Retd.)",
        "Justice Satish Chandra Sharma (Retd.)",
        "Justice Ravi Ranjan (Retd.)",
        "Justice Ranjana Prakash Desai (Retd.)"
      ],
      "correct": 1,
      "explanation": "Retired Supreme Court Judge Justice Satish Chandra Sharma assumed charge at Nirvachan Sadan on December 31, 2026 as Chairperson of the 2-year Delimitation Commission."
    }
  },
  {
    "id": "dec-2026-030",
    "topic": "RBI Financial Stability Report (December 2026) — Multi-Decadal Low 1.6% GNPA",
    "publicationDate": "2026-12-30",
    "originalSource": "Reserve Bank of India (RBI) / PIB",
    "relatedOfficialDocuments": "RBI Financial Stability Report (FSR) — December 2026 Edition",
    "text": "The **Reserve Bank of India (RBI)** released its bi-annual **Financial Stability Report (December 2026)**, reporting that Scheduled Commercial Banks' **Gross NPA (GNPA)** ratio dropped to a **multi-decadal low of 1.6%** (Sept 2026; **NNPA 0.4%**, **CRAR 17.6%**, **CET1 15.7%**) amid **7.9% Q2 FY27 GDP growth**, while flagging rapid **gold-loan expansion (+51.3% YoY)**, large-borrower concentration, and cyber/AI risks.",
    "details": {
      "winner": "Indian Banking System (SCBs — GNPA 1.6%, CRAR 17.6%)",
      "award": "RBI Bi-Annual Financial Stability Report (December 2026)",
      "nationality": "India",
      "summary": "Asset quality reached historic highs (GNPA 1.6%, NNPA 0.4%, slippage 0.5%); macro stress tests confirmed capital adequacy stays well above the 9% regulatory floor through March 2028 even under severe shocks."
    },
    "upscHighlights": [
      "Banking Asset Quality (as of Sept 2026): **GNPA ratio fell to 1.6%** (down from 1.8% in March 2026 — multi-decadal low), **Net NPA (NNPA)** held at **0.4%**, and half-year **slippage ratio** declined to **0.5%**.",
      "Capital Buffers & Growth: System **CRAR stood at 17.6%** (regulatory minimum: 9%) and **CET1 ratio at 15.7%**; backed by **7.9% Q2 FY27 real GDP growth**, **17.7% bank credit growth**, and **16.8% deposit growth**.",
      "Flagged Vulnerabilities: Surge in **gold loans (+51.3% YoY)** especially consumption-oriented NBFC gold loans, top-3 corporate borrower concentration risk (up to +510 bps GNPA impact in tail-risk tests), high global public debt, and emerging **cyber & AI operational risks**."
    ],
    "institutionalContext": "The RBI publishes the Financial Stability Report (FSR) twice a year (June & December), reflecting the collective assessment of the Sub-Committee of the Financial Stability and Development Council (FSDC — chaired by the Finance Minister, with the Sub-Committee chaired by the RBI Governor).",
    "strategicImportance": "Classic UPSC Prelims & CDS Economics question on who publishes FSR, FSDC Sub-Committee, GNPA/CRAR trends, and Basel III norms.",
    "quickSummary": "RBI's <mark class=\"exam-target\">Dec 2026 Financial Stability Report</mark> reported SCB <mark class=\"exam-target\">GNPA at a multi-decadal low of 1.6%</mark> (NNPA 0.4%, <mark class=\"exam-target\">CRAR 17.6%</mark>) alongside 7.9% Q2 GDP growth, while flagging <mark class=\"exam-target\">NBFC gold-loan (+51.3%)</mark> &amp; cyber/AI risks.",
    "detailedAnalysis": "Note the UPSC Economics trap: the **FSDC** (apex body) is chaired by the **Union Finance Minister**, whereas the **FSDC Sub-Committee** (which oversees the FSR) is chaired by the **RBI Governor** (Sanjay Malhotra).",
    "backgroundContext": "Under Basel III norms in India, RBI mandates a minimum CRAR of 9% (plus 2.5% Capital Conservation Buffer = 11.5%), well below SCBs' actual 17.6% buffer.",
    "stakeholders": ["Reserve Bank of India (RBI)", "FSDC Sub-Committee", "Scheduled Commercial Banks & NBFCs"],
    "relatedTopics": ["RBI Financial Stability Report (Dec 2026 — 1.6% GNPA)", "FSDC vs FSDC Sub-Committee Chairmanship", "Basel III CRAR & CET1 Capital Adequacy Ratios"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "Medium", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "According to the Reserve Bank of India's December 2026 Financial Stability Report (FSR), Scheduled Commercial Banks' Gross NPA (GNPA) ratio improved to a multi-decadal low of what level (with CRAR at 17.6%)?",
      "options": [
        "3.2%",
        "2.4%",
        "1.6%",
        "0.9%"
      ],
      "correct": 2,
      "explanation": "RBI's December 2026 FSR reported SCB GNPA at a multi-decadal low of 1.6% (NNPA 0.4%, CRAR 17.6%, CET1 15.7%) as of September 2026."
    }
  },
  {
    "id": "dec-2026-031",
    "topic": "ISRO 2027 Roadmap (14 Launches, $45B Space Economy) & RLV Milestones",
    "publicationDate": "2026-12-30",
    "originalSource": "PIB / Department of Space / ISRO",
    "relatedOfficialDocuments": "Lok Sabha Statement by MoS Space Dr. Jitendra Singh & ISRO Year-End RLV Hardware Report (Dec 2026)",
    "text": "Union MoS for Space **Dr. Jitendra Singh** informed the Lok Sabha that **ISRO has scheduled 14 launches in 2027** (alongside **2 by NSIL** and **5 by private NGEs**), charting India's space economy from **~$9 billion** (~2% global share) toward **$45 billion** over the coming decade; **399 of 434** foreign satellites launched by India (>90%) occurred post-2014, while ISRO completed key **Reusable Launch Vehicle (RLV)** thermal protection & hot-structure qualifications.",
    "details": {
      "winner": "ISRO, NSIL & Indian Private Space Sector (IN-SPACe / NGEs)",
      "award": "2027 Launch Manifest (21 Total Missions) & RLV Qualification Milestones",
      "nationality": "India",
      "summary": "2027 launch slate totals 21 flights (14 ISRO + 2 NSIL + 5 NGEs) focusing on Gaganyaan, NavIC & Earth observation; RLV progressed via C-SiC wing leading-edge, C-C nose-cap, thruster & landing-gear tests."
    },
    "upscHighlights": [
      "2027 National Launch Manifest: **14 launches by ISRO**, **2 commercial launches by NSIL** (NewSpace India Limited), and **5 launches by private Non-Government Entities (NGEs)** — prioritizing *Gaganyaan*, navigation, and Earth observation.",
      "Space Economy Scale-Up: Currently valued at **~$9 billion** (~2% of the global market), targeted to expand five-fold to **$45 billion**; out of **434 foreign satellites** launched by India, **399 (>90%)** were launched since 2014.",
      "Reusable Launch Vehicle (RLV) Progress: ISRO completed Thermal Protection System (TPS) testing, hot-structure interface qualifications for **Carbon-Silicon Carbide (C-SiC)** wing leading edges and **Carbon-Carbon (C-C)** nose caps, sea-level thruster firings, and nose landing-gear drop tests."
    ],
    "institutionalContext": "India's space institutional triad: **ISRO** (R&D and flagship national missions), **IN-SPACe** (single-window regulator/promoter for private NGEs, HQ Ahmedabad), and **NSIL** (commercial PSU arm, HQ Bengaluru).",
    "strategicImportance": "High-yield Science & Tech question for CDS, NDA, AFCAT & UPSC Prelims.",
    "quickSummary": "Dept. of Space unveiled <mark class=\"exam-target\">21 launches for 2027 (14 ISRO + 2 NSIL + 5 NGEs)</mark> targeting a <mark class=\"exam-target\">$45B space economy</mark> (from $9B; 399/434 foreign satellites post-2014) alongside <mark class=\"exam-target\">RLV C-SiC / C-C</mark> thermal protection qualifications.",
    "detailedAnalysis": "Distinguish **NSIL** (commercial arm under DoS selling PSLV/LVM3 capacity & building operational launchers) from **IN-SPACe** (autonomous nodal regulator authorizing private NGEs like Skyroot & Agnikul).",
    "backgroundContext": "Complements Gaganyaan's revised schedule (uncrewed G-1 with *Vyommitra* in Q1 2027; maiden crewed flight and BAS-01 module by 2028).",
    "stakeholders": ["ISRO & Department of Space", "NSIL & IN-SPACe", "Private Space Startups (NGEs)"],
    "relatedTopics": ["ISRO 2027 Launch Manifest (14 ISRO + 2 NSIL + 5 NGEs)", "India Space Economy ($9B to $45B Target)", "ISRO Reusable Launch Vehicle (RLV) C-SiC / C-C TPS"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "According to the Department of Space statement in the Lok Sabha (late December 2026), how many launches are scheduled for 2027 across ISRO, NSIL, and private NGEs as India targets growing its ~$9B space economy to $45B?",
      "options": [
        "10 ISRO, 1 NSIL, and 2 NGE launches",
        "14 ISRO, 2 NSIL, and 5 NGE launches (21 total)",
        "20 ISRO, 5 NSIL, and 10 NGE launches",
        "8 ISRO, 4 NSIL, and 3 NGE launches"
      ],
      "correct": 1,
      "explanation": "MoS Space Dr. Jitendra Singh informed the Lok Sabha that 2027 will see 14 launches by ISRO, 2 by NSIL, and 5 by private Non-Government Entities (NGEs), totaling 21 missions."
    }
  },
  {
    "id": "dec-2026-032",
    "topic": "Sports — 2026 FIDE World Blitz Chess Championships (Istanbul)",
    "publicationDate": "2026-12-30",
    "originalSource": "FIDE / Chess.com / Lichess",
    "relatedOfficialDocuments": "2026 FIDE World Blitz Chess Championships (Istanbul, Türkiye — Dec 29–30, 2026)",
    "text": "At the **2026 FIDE World Blitz Chess Championships** in **Istanbul, Türkiye (Dec 29–30, 2026)**, Norway's **GM Magnus Carlsen** captured a record-extending **10th World Blitz title** (and 5th consecutive) by defeating Türkiye's **Ediz Gurel** in the final, while China's **GM Zhu Jiner** won her maiden **Women's World Blitz** crown against 11-year-old English prodigy **IM Bodhana Sivanandan**.",
    "details": {
      "winner": "GM Magnus Carlsen (Norway — 10th Open Blitz Gold) & GM Zhu Jiner (China — Women's Blitz Gold)",
      "award": "2026 FIDE World Blitz Chess Championships (Istanbul)",
      "nationality": "Norway / China",
      "summary": "Carlsen bounced back from Rapid Silver (behind India's GM Pranav V) to defeat home favourite Ediz Gurel; Zhu Jiner beat 11-year-old IM Bodhana Sivanandan to complete a Chinese Women's sweep after Lei Tingjie's Rapid Gold."
    },
    "upscHighlights": [
      "Open World Blitz Champion (Dec 30, Istanbul): **GM Magnus Carlsen** (Norway) defeated Türkiye's **Ediz Gurel** in the final to clinch a record **10th FIDE World Blitz title** (5th consecutive).",
      "Women's World Blitz Champion: **GM Zhu Jiner** (China) defeated 11-year-old **IM Bodhana Sivanandan** (England) in the final for her first World Blitz title, giving China both Women's titles in Istanbul (after Lei Tingjie's Rapid Gold).",
      "Complete 2026 FIDE World Champions Summary: **Classical** — *Javokhir Sindarov* (UZB, def. D. Gukesh 7.5–5.5 in Geneva); **Rapid** — *GM Pranav V* (India, Open) & *Lei Tingjie* (China, Women's); **Blitz** — *Magnus Carlsen* (Norway, Open) & *Zhu Jiner* (China, Women's)."
    ],
    "institutionalContext": "All three FIDE time-control World Championships concluded in December 2026 (Geneva for Classical; WOW Convention Center, Istanbul for Rapid & Blitz).",
    "strategicImportance": "High-yield AFCAT, CDS & NDA Sports Champions matching question.",
    "quickSummary": "<mark class=\"exam-target\">GM Magnus Carlsen</mark> won his record <mark class=\"exam-target\">10th FIDE World Blitz title</mark> in Istanbul (def. Ediz Gurel), while China's <mark class=\"exam-target\">GM Zhu Jiner</mark> won Women's Blitz Gold (def. 11-year-old IM Bodhana Sivanandan).",
    "detailedAnalysis": "Keep the 2026 Istanbul Rapid vs Blitz medalists clear: **Rapid** = Pranav V (India) & Lei Tingjie (China); **Blitz** = Magnus Carlsen (Norway) & Zhu Jiner (China).",
    "backgroundContext": "11-year-old IM Bodhana Sivanandan (England, Indian-origin chess prodigy) reached the Women's World Blitz Final in a historic run.",
    "stakeholders": ["FIDE", "GM Magnus Carlsen & GM Zhu Jiner", "IM Bodhana Sivanandan & GM Ediz Gurel"],
    "relatedTopics": ["2026 FIDE World Blitz Champions (Carlsen & Zhu Jiner)", "Complete 2026 World Chess Champions (Classical/Rapid/Blitz)", "IM Bodhana Sivanandan Historic Blitz Final"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "Medium", "UPSC": "Medium" },
    "mcq": {
      "question": "Who won the Open and Women's titles respectively at the 2026 FIDE World Blitz Chess Championships held in Istanbul, Türkiye (December 29–30, 2026)?",
      "options": [
        "Pranav V and Lei Tingjie",
        "Magnus Carlsen (10th title, def. Ediz Gurel) and Zhu Jiner (def. IM Bodhana Sivanandan)",
        "Javokhir Sindarov and Koneru Humpy",
        "Ian Nepomniachtchi and Ju Wenjun"
      ],
      "correct": 1,
      "explanation": "Magnus Carlsen won his record 10th World Blitz title (defeating Ediz Gurel) and China's Zhu Jiner won the Women's World Blitz title (defeating 11-year-old IM Bodhana Sivanandan) in Istanbul on Dec 29–30, 2026."
    }
  }
];

const rankCurated = id => {
  const n = parseInt(id.split('-')[2], 10);
  if (n >= 29) return 30 - n; // 032..029 newest at very top
  if (n >= 25) return 50 - n;
  if (n >= 20) return 100 - n;
  if (n === 19) return 110;
  if (n === 14) return 111;
  if (n === 18) return 112;
  if (n >= 13) return 150 - n;
  return 200 + n;
};

const allDecCurated = [...DEC_30_TO_31_ITEMS, ...preservedCurated].sort((a, b) => rankCurated(a.id) - rankCurated(b.id));
caDb['December 2026'] = [...allDecCurated, ...cleanedDecAuto];

// Curated January 2027 items (as of January 1, 2027 — replacing stale Nov RAHAT MITRA & Dec 30–31 duplicates)
const JAN_2027_CURATED = [
  {
    "id": "jan-2027-001",
    "topic": "69th DRDO Foundation Day (January 1, 2027) & Aatmanirbhar Defence Milestones",
    "publicationDate": "2027-01-01",
    "originalSource": "PIB / Ministry of Defence / DRDO",
    "relatedOfficialDocuments": "69th DRDO Foundation Day Commemoration (January 1, 2027 — Est. Jan 1, 1958)",
    "text": "On **January 1, 2027**, the **Defence Research and Development Organisation (DRDO)** celebrated its **69th Foundation Day**, marking 69 years since its establishment on **January 1, 1958**; Raksha Mantri **Rajnath Singh** lauded DRDO scientists (led by Chairman **Dr. Jagannath Nayak**) for *Aatmanirbhar* breakthroughs including the **Pinaka LRGR** flight-test (ITR Chandipur) and **NSTL's HEAUV** deep-sea trials.",
    "details": {
      "winner": "Defence Research and Development Organisation (DRDO — 69th Foundation Day)",
      "award": "69th DRDO Foundation Day (January 1, 2027)",
      "nationality": "India",
      "summary": "Formed Jan 1, 1958 by merging Technical Development Establishment (TDE), Directorate of Technical Development & Production (DTDP) and Defence Science Organisation (DSO); operates under Dept. of Defence R&D (MoD)."
    },
    "upscHighlights": [
      "Founding & Mandate (Jan 1, 1958): Created by combining **TDE** (Indian Army), **DTDP**, and the **Defence Science Organisation (DSO)**; motto: **'Balasya Mulam Vigyanam'** (*'Strength's Origin is in Science'*); HQ: **DRDO Bhawan, New Delhi**.",
      "Recent Flagship Milestones Cited on Jan 1, 2027: Precision **Pinaka LRGR** flight-test from an in-service launcher at ITR Chandipur (Dec 29, 2026), **HEAUV** deep-dive autonomous sonar trials in the Arabian Sea (NSTL/NPOL/CAIR with CSL), **1,000+ km LRLACM**, **Pralay**, and **DIA-CoEs** academia-startup collaboration.",
      "Armed Forces New Year 2027 Readiness: Indian Army (incl. Sapta Shakti / South Western Command) and IAF issued New Year operational-vigilance directives alongside commencement of **Jan 1, 2027 Agniveer training cohorts** and UPSC **CDS I / NDA I 2027** exam cycles."
    ],
    "institutionalContext": "DRDO functions under the Department of Defence Research and Development (DDR&D), Ministry of Defence; current Chairman & Secretary DDR&D is **Dr. Jagannath Nayak** (assumed charge Dec 2, 2026).",
    "strategicImportance": "Classic AFCAT, NDA & CDS Static + Current Defence Foundation Day question.",
    "quickSummary": "<mark class=\"exam-target\">DRDO</mark> celebrated its <mark class=\"exam-target\">69th Foundation Day</mark> on <mark class=\"exam-target\">January 1, 2027</mark> (est. Jan 1, 1958; motto <em>Balasya Mulam Vigyanam</em>), highlighting recent <mark class=\"exam-target\">Pinaka LRGR</mark> &amp; <mark class=\"exam-target\">HEAUV</mark> milestones under Chairman Dr. Jagannath Nayak.",
    "detailedAnalysis": "Compare key Indian Defence Raising/Foundation Days tested in CDS/NDA/AFCAT: **DRDO (Jan 1, 1958)**, **Indian Army Day (Jan 15)**, **ICG Raising Day (Feb 1, 1977)**, **IAF Day (Oct 8, 1932)**, **TA Day (Oct 9, 1949)**, **BSF (Dec 1, 1965)**, **Navy Day (Dec 4)**, and **SSB (Dec 20, 1963)**.",
    "backgroundContext": "DRDO's Technology Development Fund (TDF) and iDEX/ADITI programs partner over 1,800 Indian industry/MSME and startup units.",
    "stakeholders": ["DRDO (Chairman Dr. Jagannath Nayak)", "Ministry of Defence (DDR&D)", "Indian Armed Forces & Defence Industry/Startups"],
    "relatedTopics": ["69th DRDO Foundation Day (Jan 1, 1958 — Balasya Mulam Vigyanam)", "DRDO Pinaka LRGR & HEAUV Breakthroughs", "Indian Armed Forces & Defence Raising Days"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "Medium" },
    "mcq": {
      "question": "On January 1, 2027, the Defence Research and Development Organisation (DRDO) celebrated its 69th Foundation Day. DRDO was established on January 1, 1958 with which Sanskrit motto?",
      "options": [
        "Nabha Sparsham Deeptam",
        "Balasya Mulam Vigyanam (Strength's Origin is in Science)",
        "Sham No Varunah",
        "Vayam Rakshamah"
      ],
      "correct": 1,
      "explanation": "DRDO was established on January 1, 1958 with the motto 'Balasya Mulam Vigyanam' ('Strength's Origin is in Science'). (IAF: Nabha Sparsham Deeptam; Navy: Sham No Varunah; ICG: Vayam Rakshamah.)"
    }
  },
  {
    "id": "jan-2027-002",
    "topic": "India Joins Horizon Europe (€93.5B Pillar II) & €500M EU Clean Energy Package Effective Jan 1",
    "publicationDate": "2027-01-01",
    "originalSource": "MEA / European Commission / PIB",
    "relatedOfficialDocuments": "India–EU Horizon Europe Association Agreement (Signed Dec 16, 2026 in Brussels; Effective Jan 1, 2027) & India–EU FTA Rollout",
    "text": "Effective **January 1, 2027**, India officially enters association with the European Union's **€93.5 billion Horizon Europe** research programme (**Pillar II — Global Challenges & European Industrial Competitiveness**) as the **25th non-EU associated nation**, following the **December 16, 2026 Brussels** agreement signed alongside a **€500 million** EU–India clean energy package and the landmark **India–EU FTA** rollout.",
    "details": {
      "winner": "India–European Union Strategic, Trade & R&D Partnership",
      "award": "Horizon Europe Pillar II Association & €500M Climate Package (Effective Jan 1, 2027)",
      "nationality": "India / European Union",
      "summary": "Signed in Brussels by PM Modi, EU Council President António Costa & EU Commission President Ursula von der Leyen; enables Indian universities, labs & firms to directly apply for EU R&D grants and lead consortia."
    },
    "upscHighlights": [
      "Horizon Europe Pillar II Association (Effective Jan 1, 2027): India becomes the **25th non-EU associated country** (similar to South Korea's model); Indian universities, labs, and businesses can directly access **€93.5B Horizon Europe** grants and coordinate European consortia.",
      "Priority R&D Clusters: Covers **Pillar II** thematic domains — **Health, Digital/AI & Industry, Climate, Energy, Mobility, and Food & Natural Resources**.",
      "Brussels Package & India–EU FTA Rollout: Signed **December 16, 2026** in Brussels with EU Council President **António Costa** and EU Commission President **Ursula von der Leyen** alongside a **€500 million** clean energy/decarbonisation financial package and rollout of the **India–EU Free Trade Agreement** (cutting tariffs on >99% of Indian exports to the EU)."
    ],
    "institutionalContext": "Horizon Europe (2021–2027) is the European Union's flagship €93.5 billion research and innovation framework programme structured across 3 Pillars: Excellent Science (I), Global Challenges & Industrial Competitiveness (II), and Innovative Europe (III).",
    "strategicImportance": "High-yield UPSC Prelims, CDS & CAPF International Relations and Science & Tech question.",
    "quickSummary": "Effective <mark class=\"exam-target\">January 1, 2027</mark>, India becomes the <mark class=\"exam-target\">25th non-EU nation</mark> associated with the EU's <mark class=\"exam-target\">€93.5B Horizon Europe (Pillar II)</mark> R&amp;D programme alongside a <mark class=\"exam-target\">€500M clean energy package</mark> &amp; India–EU FTA rollout.",
    "detailedAnalysis": "Note the institutional leaders in Brussels: **António Costa** (former Portuguese PM) is President of the **European Council**, while **Ursula von der Leyen** is President of the **European Commission**.",
    "backgroundContext": "Follows the conclusion of India–EU FTA negotiations announced in January 2026 and strengthens India's Trade and Technology Council (TTC) with the EU.",
    "stakeholders": ["Ministry of External Affairs & DST", "European Commission & European Council", "Indian Universities, CSIR/IITs & Deep-Tech Startups"],
    "relatedTopics": ["Horizon Europe Pillar II Association (Jan 1, 2027)", "India–EU FTA & €500M Climate Package (Brussels)", "EU Leadership (António Costa & Ursula von der Leyen)"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Effective January 1, 2027, India officially joined which flagship €93.5 billion European Union research and innovation programme (under Pillar II) as the 25th non-EU associated nation, alongside a €500 million EU clean energy package?",
      "options": [
        "Erasmus+ Defence Pact",
        "Horizon Europe",
        "Copernicus Strategic Shield",
        "Eurostars Sovereign Fund"
      ],
      "correct": 1,
      "explanation": "Following the December 16, 2026 Brussels leaders' meeting, India's association with Horizon Europe (Pillar II) took effect on January 1, 2027 alongside a €500M clean energy package."
    }
  },
  {
    "id": "jan-2027-003",
    "topic": "Global Leadership Transitions Effective Jan 1, 2027 — UNSC, BRICS, EU & G20",
    "publicationDate": "2027-01-01",
    "originalSource": "United Nations / EU Council / BRICS / G20",
    "relatedOfficialDocuments": "January 1, 2027 Multilateral Rotations: UNSC (2027–28 Cohort), BRICS 2027 (China), EU Council H1 2027 (Lithuania) & G20 2027 (UK)",
    "text": "On **January 1, 2027**, major global multilateral rotations took effect: **Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe** began 2-year terms as **UN Security Council (UNSC)** non-permanent members (2027–28); **China** assumed the **2027 BRICS Chairship** from India; **Lithuania** took over the **H1 2027 EU Council Presidency**; and the **United Kingdom** holds the **2027 G20 Presidency**.",
    "details": {
      "winner": "UNSC New 5 (AT, KG, PT, TT, ZW) | BRICS: China | EU H1: Lithuania | G20: UK",
      "award": "2027 Multilateral Leadership Rotations (Effective Jan 1, 2027)",
      "nationality": "Multilateral",
      "summary": "New UNSC non-permanent cohort replaces Denmark, Greece, Pakistan, Panama & Somalia; continuing 2026–27 UNSC members are Bahrain, Colombia, DRC, Latvia & Liberia; Greece follows Lithuania in EU H2 2027."
    },
    "upscHighlights": [
      "UNSC 10 Non-Permanent Members in 2027: **New 2027–28 cohort** (effective Jan 1, 2027) — **Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe** (replacing Denmark, Greece, Pakistan, Panama & Somalia); **Continuing 2026–27 cohort** — **Bahrain, Colombia, DRC, Latvia, and Liberia**.",
      "BRICS 2027 Chairship: **China** officially succeeded **India** (host of the 18th BRICS Summit in New Delhi, Sept 2026) on **January 1, 2027** to host the **19th BRICS Summit**.",
      "EU Council & G20 2027 Presidencies: **Lithuania** holds the rotating **EU Council Presidency** for **Jan 1 – June 30, 2027** (succeeded by **Greece** for July–Dec 2027 under the Ireland–Lithuania–Greece 18-month trio), while the **United Kingdom** holds the **2027 G20 Presidency** (following USA's Dec 2026 Miami Summit)."
    ],
    "institutionalContext": "Under the UN Charter (Article 23), the UNSC has 15 members: 5 permanent (P5: US, UK, France, Russia, China) and 10 non-permanent members elected by the UNGA for staggered 2-year terms (5 replaced every January 1) with no immediate re-election.",
    "strategicImportance": "Guaranteed CDS, NDA, AFCAT & UPSC Prelims International Organisations & Presidencies question.",
    "quickSummary": "Effective <mark class=\"exam-target\">Jan 1, 2027</mark>: <mark class=\"exam-target\">Austria, Kyrgyzstan, Portugal, Trinidad &amp; Tobago &amp; Zimbabwe</mark> joined the <mark class=\"exam-target\">UNSC</mark> (replacing Pakistan, Denmark, Greece, Panama, Somalia); <mark class=\"exam-target\">China</mark> took BRICS Chair, <mark class=\"exam-target\">Lithuania</mark> took EU H1 Presidency &amp; <mark class=\"exam-target\">UK</mark> holds G20 2027.",
    "detailedAnalysis": "Key UPSC/CDS match-the-following for 2027 Presidencies: **G20 2027** → UK; **BRICS 2027** → China (19th Summit); **EU Council H1/H2 2027** → Lithuania / Greece; **Kimberley Process 2027** → Ghana (handed over by India in Dec 2026).",
    "backgroundContext": "Notice Pakistan completed its 2-year UNSC non-permanent term on December 31, 2026 and was succeeded in the Asia-Pacific seat by Kyrgyzstan.",
    "stakeholders": ["United Nations Security Council (UNSC)", "BRICS (China 2027 Chair)", "Council of the European Union (Lithuania) & G20 (UK)"],
    "relatedTopics": ["UNSC 2027–28 Non-Permanent Members", "BRICS 2027 Chair (China) & G20 2027 (UK)", "EU Council Rotating Presidency 2027 (Lithuania & Greece)"],
    "examRelevanceMatrix": { "NDA": "High", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Which group of multilateral leadership transitions took effect on January 1, 2027?\n1. Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe began 2-year UNSC non-permanent terms (replacing Denmark, Greece, Pakistan, Panama, and Somalia).\n2. China succeeded India as the rotating BRICS Chair for 2027 (19th BRICS Summit).\n3. Lithuania assumed the H1 2027 EU Council Presidency (Jan–June 2027), while the United Kingdom holds the 2027 G20 Presidency.\nSelect the correct answer:",
      "options": ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
      "correct": 3,
      "explanation": "All three multilateral transitions took effect on January 1, 2027: the new 5-nation UNSC cohort, China's 2027 BRICS Chairship, Lithuania's H1 2027 EU Council Presidency, and the UK's 2027 G20 Presidency."
    }
  },
  {
    "id": "jan-2027-004",
    "topic": "Jan 1, 2027 India Reforms — RBI Digital Fraud Relief, DoT SIM-Binding & Key Appointments",
    "publicationDate": "2027-01-01",
    "originalSource": "RBI / DoT / TRAI / MEA / MoD",
    "relatedOfficialDocuments": "RBI Consumer Protection & Recovery Directives (Jan 1, 2027), DoT SIM-Binding & TRAI QoS Rules, Key 2027 Diplomatic & Naval Appointments",
    "text": "Landmark consumer-protection and cyber-security rules took effect on **January 1, 2027**: **RBI** rolled out a **digital banking fraud compensation framework** (up to **85% of net loss or ₹25,000** for losses ≤₹50,000 if reported within 5 days via **1930**) and **mandatory SMS alerts above ₹500**; **DoT** enforced **SIM-binding** for messaging apps and **TRAI** activated **24-hour outage compensation**; alongside key diplomatic, judicial, PSU & Navy leadership appointments.",
    "details": {
      "winner": "Indian Consumers, RBI, DoT, TRAI & Senior Officials Entering 2027",
      "award": "January 1, 2027 Regulatory Reforms & Key Institutional Appointments",
      "nationality": "India",
      "summary": "RBI fraud relief (85% or ₹25k max, once-in-lifetime), 8 AM–7 PM loan recovery limits, DoT SIM-binding for WhatsApp/Telegram/Signal, TRAI >24h outage rebates, plus appointments of Amit Kumar (UN Geneva), Arindam Bagchi (Sri Lanka), Justice Shalinder Kaur (Mediation Council) & Tarun Chhabra (BSNL)."
    },
    "upscHighlights": [
      "RBI Banking Reforms (Effective Jan 1, 2027): Once-in-a-lifetime compensation for digital banking frauds up to ₹50,000 gross loss (**85% of net loss or ₹25,000, whichever is lower**, reported within 5 calendar days to bank & **1930** national cyber helpline); mandatory instant bank SMS alerts for electronic transactions **above ₹500**; stricter loan recovery agent norms (**8 AM–7 PM** window, mandatory ID); full electronic access to FDI records back to June 2000.",
      "DoT & TRAI Telecom Security: **DoT SIM-binding** mandates new accounts on messaging apps (WhatsApp, Telegram, Signal) stay bound to an active physical SIM to curb cyber fraud; **TRAI Quality of Service (QoS)** mandates extra validity (prepaid) or rental rebates (postpaid) for network outages exceeding **24 hours**; CCPA/e-commerce dark-pattern & 30-day reference-price transparency rules tightened.",
      "Key Diplomatic, Statutory & Armed Forces Leadership Entering 2027: **Amit Kumar** (Ambassador/PR to UN Geneva), **Arindam Bagchi** (High Commissioner to Sri Lanka), **Justice Shalinder Kaur** (full-time Chair, **Mediation Council of India**), **Tarun Chhabra** (CMD BSNL), **Vice Adm. Rahul Vilas Gokhale** (Controller Personnel Services) & **Vice Adm. Anil Jaggi** (COS Western Naval Command); IAF/IDS top leadership includes **ACM Ashutosh Dixit** (CAS), **AM Inderpal Singh Walia** (VCAS) & **AM Tejinder Singh** (CISC)."
    ],
    "institutionalContext": "The Mediation Council of India is a statutory body established under the **Mediation Act, 2023**; **1930** is the MHA/I4C National Cyber Crime Helpline operated alongside cybercrime.gov.in.",
    "strategicImportance": "High-yield Economy, Digital Governance, Internal Security (Cyber Fraud) & Appointments question for CDS, CAPF, AFCAT & UPSC.",
    "quickSummary": "Effective <mark class=\"exam-target\">Jan 1, 2027</mark>: <mark class=\"exam-target\">RBI</mark> launched digital fraud compensation (85% / ₹25k max; helpline <mark class=\"exam-target\">1930</mark>) &amp; >₹500 SMS rule; <mark class=\"exam-target\">DoT</mark> enforced messaging <mark class=\"exam-target\">SIM-binding</mark> &amp; <mark class=\"exam-target\">TRAI</mark> >24h outage rebates; <mark class=\"exam-target\">Justice Shalinder Kaur</mark> (Mediation Council), <mark class=\"exam-target\">Amit Kumar</mark> (UN Geneva) &amp; <mark class=\"exam-target\">Arindam Bagchi</mark> (Sri Lanka) head key posts.",
    "detailedAnalysis": "Also track multi-year scheme extensions heading into 2027: **Atal Pension Yojana (APY)**, **Sagarmala 2.0**, and **DoNER** frameworks extended up to **2030–31** alongside **India Semiconductor Mission (ISM 2.0 / Semicon 2.0)** and the **4% ± 2%** CPI inflation-targeting anchor.",
    "backgroundContext": "TRAI is a statutory regulator established under the TRAI Act, 1997; I4C (Indian Cyber Crime Coordination Centre) operates under the Ministry of Home Affairs.",
    "stakeholders": ["Reserve Bank of India (RBI)", "DoT, TRAI & I4C (MHA)", "Mediation Council of India, MEA & Indian Navy"],
    "relatedTopics": ["RBI Jan 1, 2027 Digital Fraud Compensation & ₹500 SMS Rule", "DoT Messaging SIM-Binding & TRAI 24-Hr Outage Compensation", "Mediation Council of India (Justice Shalinder Kaur) & 2027 Diplomatic/Naval Appointments"],
    "examRelevanceMatrix": { "NDA": "Medium", "CDS": "High", "AFCAT": "High", "CAPF": "High", "UPSC": "High" },
    "mcq": {
      "question": "Under the Reserve Bank of India's consumer protection framework effective January 1, 2027, eligible victims of digital banking frauds involving gross losses up to ₹50,000 can claim once-in-a-lifetime compensation up to what ceiling (when reported within 5 days to the bank and cyber helpline 1930)?",
      "options": [
        "50% of net loss or ₹10,000, whichever is lower",
        "85% of net loss or ₹25,000, whichever is lower",
        "100% of net loss up to ₹50,000",
        "75% of net loss or ₹15,000, whichever is lower"
      ],
      "correct": 1,
      "explanation": "Effective January 1, 2027, RBI's digital fraud relief framework compensates eligible customers up to 85% of net loss or ₹25,000 (whichever is lower) for gross losses up to ₹50,000, provided the fraud is reported within 5 calendar days to the bank and via helpline 1930."
    }
  }
];

caDb['January 2027'] = JAN_2027_CURATED;

fs.writeFileSync('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n`, 'utf8');
console.log(`1. Updated current_affairs_db.js — December 2026: ${caDb['December 2026'].length} items (${allDecCurated.length} curated + ${cleanedDecAuto.length} auto); January 2027: ${caDb['January 2027'].length} curated items.`);

// ============================================================================
// 2. UPDATE military_exercises_db.js (add "January 2027")
// ============================================================================
const meLive = require('./military_exercises_db.js');
meLive['January 2027'] = [
  {
    "tier": 1,
    "year": 2027,
    "date": "January 1, 2027",
    "exercise_name": "69th DRDO Foundation Day & Armed Forces New Year 2027 Operational Directives",
    "edition": "69th Foundation Day (Est. Jan 1, 1958) & 2027 Command Posture",
    "type": "Defence R&D & Operational Readiness",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Navy", "Air", "DRDO", "Tri-Service"],
    "location": "DRDO Bhawan (New Delhi) & Operational Commands Pan-India",
    "strategic_significance": "DRDO marked its 69th Foundation Day (motto: Balasya Mulam Vigyanam) under Chairman Dr. Jagannath Nayak, highlighting recent Pinaka LRGR (ITR Chandipur) and NSTL/CSL HEAUV Arabian Sea breakthroughs; Army (incl. Sapta Shakti Command) & IAF issued New Year 2027 operational readiness directives alongside Jan 1 Agniveer training cohorts and key naval appointments (Vice Adm. Rahul Vilas Gokhale, CPS; Vice Adm. Anil Jaggi, COS WNC).",
    "exam_importance": "High-yield CDS/NDA/AFCAT question on DRDO Foundation Day (Jan 1, 1958), motto, leadership & 2027 Tri-Service command posture.",
    "units_and_hardware": {
      "India": ["DRDO Labs & DIA-CoEs (Pinaka LRGR, HEAUV, LRLACM)", "Indian Army, Navy (WNC) & IAF (ACM Ashutosh Dixit CAS / AM Inderpal Singh Walia VCAS / AM Tejinder Singh CISC)"]
    }
  }
];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('2. Updated military_exercises_db.js — added January 2027 section.');

// ============================================================================
// 3. UPDATE ca_data.js (through January 1, 2027)
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInNewContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

caDataCtx.window.CA_META.lastRefreshed = "January 1, 2027";

const NEW_VISITS = [
  {
    "visit": "2027 Multilateral Leadership Transitions (UNSC, BRICS China, EU Lithuania & G20 UK)",
    "period": "Effective January 1, 2027",
    "purpose": "Global institutional rotations took effect on Jan 1, 2027 across the UN Security Council, BRICS, Council of the European Union, and G20.",
    "deals": "Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe began 2-year UNSC non-permanent terms (replacing Denmark, Greece, Pakistan, Panama, Somalia); China assumed 2027 BRICS Chair from India; Lithuania took H1 2027 EU Council Presidency (Greece H2); UK holds 2027 G20 Presidency."
  },
  {
    "visit": "PM Narendra Modi's Brussels Leaders' Meeting — India–EU FTA Rollout & Horizon Europe Association",
    "period": "Signed December 16, 2026 (Effective January 1, 2027)",
    "purpose": "PM Narendra Modi met European Council President António Costa and European Commission President Ursula von der Leyen in Brussels to formalize India's association with Horizon Europe and advance the India–EU FTA rollout.",
    "deals": "India became the 25th non-EU country associated with the €93.5B Horizon Europe (Pillar II) R&D framework (effective Jan 1, 2027), paired with a €500M clean energy/decarbonisation package and landmark India–EU FTA tariff cuts across >99% of Indian exports."
  }
];

caDataCtx.window.CA_VISITS_DATA = [
  ...NEW_VISITS,
  ...caDataCtx.window.CA_VISITS_DATA.filter(v => !NEW_VISITS.some(nv => nv.visit === v.visit))
];

// Update India-EU FTA status in CA_FTA_DATA
caDataCtx.window.CA_FTA_DATA = caDataCtx.window.CA_FTA_DATA.map(f => {
  if (f.deal && f.deal.includes('India–European Union Free Trade Agreement')) {
    return {
      ...f,
      "status": "Signed / Entering Rollout Phase (Brussels Dec 16, 2026; Horizon Europe Effective Jan 1, 2027)",
      "scope": "Landmark 'mother of all deals' cutting tariffs across >99% of Indian exports to the EU, paired in Brussels (Dec 16, 2026) with a €500M EU clean energy package and India's Pillar II association with the €93.5B Horizon Europe R&D programme (effective Jan 1, 2027)."
    };
  }
  return f;
});

// Prepend Jan 1 (69th DRDO Foundation Day) to CA_DATES_DATA
const JAN1_DRDO_DATE = {
  "date": "Jan 1",
  "name": "69th DRDO Foundation Day",
  "theme": "Balasya Mulam Vigyanam (Strength's Origin is in Science)",
  "significance": "Marks the establishment of the Defence Research and Development Organisation (DRDO) on 1 January 1958 by merging TDE, DTDP, and DSO; 2027 celebrations highlighted Pinaka LRGR and HEAUV breakthroughs."
};

caDataCtx.window.CA_DATES_DATA = [
  JAN1_DRDO_DATE,
  ...caDataCtx.window.CA_DATES_DATA.filter(d => d.date !== 'Jan 1')
];

// Add 2026 FIDE World Blitz Chess Championships to CA_SPORTS_DATA and tidy World Rapid entry
const WORLD_BLITZ_CHESS = {
  "event": "2026 FIDE World Blitz Chess Championships",
  "winner": "Open Gold: GM Magnus Carlsen (Norway — record 10th World Blitz title / 5th straight, def. Ediz Gurel); Women's Gold: GM Zhu Jiner (China — maiden title, def. 11-year-old IM Bodhana Sivanandan)",
  "country": "Norway (Open) / China (Women's)",
  "placeHeld": "Istanbul, Türkiye (WOW Convention Center)",
  "period": "December 29–30, 2026"
};

caDataCtx.window.CA_SPORTS_DATA = [
  WORLD_BLITZ_CHESS,
  ...caDataCtx.window.CA_SPORTS_DATA
    .filter(s => s.event !== WORLD_BLITZ_CHESS.event)
    .map(s => s.event === '2026 FIDE World Rapid Chess Championship'
      ? { ...s, period: 'December 26–28, 2026' }
      : s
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
console.log('3. Updated ca_data.js through January 1, 2027.');
