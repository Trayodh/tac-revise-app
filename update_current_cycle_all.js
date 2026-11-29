/**
 * update_current_cycle_all.js
 * Comprehensive Current Cycle (Aug 2026 – Apr 2027 / AFCAT Aug 2026 – Jan 2027) update:
 * 1. Updates military_exercises_db.js (Aug–Nov 2026 exercises & DRDO/Naval tests with verified 2026 dates/venues/editions).
 * 2. Updates ca_data.js (CA_META, CA_VISITS_DATA, CA_AWARDS_DATA, CA_FTA_DATA, CA_DATES_DATA, CA_SPORTS_DATA)
 *    removing stale 2024 holdovers and replacing them with verified 2026 cycle data.
 */
const fs = require('fs');
const vm = require('vm');

// ============================================================================
// 1. UPDATE military_exercises_db.js (Aug–Nov 2026)
// ============================================================================
const meLive = require('./military_exercises_db.js');

meLive['August 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "August 2026",
    "exercise_name": "Udara Shakti",
    "edition": "2026",
    "type": "Bilateral Air Combat Exercise",
    "participant_nations": ["India", "Malaysia"],
    "exercise_domain": ["Air"],
    "location": "Kuantan Air Base, Malaysia",
    "strategic_significance": "Deepens aerial combat tactics between Indian Air Force Su-30MKI and Royal Malaysian Air Force (RMAF) Su-30MKM fighter jets alongside C-17 and Il-78 refuelling support.",
    "exam_importance": "Important for AFCAT aviation GK. Both nations fly variants of the Sukhoi Flanker platform.",
    "units_and_hardware": {
      "India": ["Su-30 MKI", "C-17 Globemaster III", "Il-78 Mid-Air Refueller"],
      "Malaysia": ["Su-30 MKM", "F/A-18D Hornet"]
    }
  }
];

meLive['September 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "September 2026",
    "exercise_name": "Tarang Shakti",
    "edition": "Phase 2 (Jodhpur)",
    "type": "Mega Multilateral Air Exercise",
    "participant_nations": ["India", "USA", "Australia", "Singapore", "Greece", "UAE", "Japan"],
    "exercise_domain": ["Air"],
    "location": "Air Force Station Jodhpur, Rajasthan",
    "strategic_significance": "India's largest-ever hosted multilateral air combat drill, demonstrating complex beyond-visual-range (BVR) engagements, composite air operations (COMAO), and network-centric warfare.",
    "exam_importance": "Top-tier AFCAT/CDS current affair showcasing indigenous Tejas LCA, Prachand LCH, Netra AEW&C alongside Rafale, Su-30MKI, F-15, and F/A-18 jets.",
    "units_and_hardware": {
      "India": ["Rafale", "Tejas LCA", "Su-30 MKI", "Mirage 2000", "Netra AEW&C", "Prachand LCH"],
      "USA": ["F-15C Eagle", "C-130J"],
      "Australia": ["F/A-18F Super Hornet"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "September 2026",
    "exercise_name": "Yudh Abhyas",
    "edition": "22nd Edition",
    "type": "Bilateral Army Exercise",
    "participant_nations": ["India", "USA"],
    "exercise_domain": ["Army", "Counter-UAS"],
    "location": "Auli Foreign Training Node (Uttarakhand) & Mahajan Field Firing Range (Rajasthan)",
    "strategic_significance": "22nd edition focusing on high-altitude warfare, multi-domain operations, long-range precision fires, loitering munitions (SkyStriker), and integrated counter-drone systems including the US Mobile Low, Slow, Small Unmanned Aircraft Integrated Defeat System (MLIDS).",
    "exam_importance": "Recurring CDS/NDA staple: 22nd edition at Auli & Mahajan Range featuring US MLIDS counter-UAS and indigenous SkyStriker loitering munitions.",
    "units_and_hardware": {
      "India": ["Indian Army Infantry & Mechanised Forces", "SkyStriker Loitering Munitions"],
      "USA": ["US Army", "MLIDS Counter-Drone System", "Stryker Combat Vehicles"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "September 28 – October 11, 2026",
    "exercise_name": "KAZIND-2026",
    "edition": "9th Edition",
    "type": "Bilateral Joint Military Exercise",
    "participant_nations": ["India", "Kazakhstan"],
    "exercise_domain": ["Army", "Air", "UAS"],
    "location": "Oskemen, Kazakhstan",
    "strategic_significance": "9th edition concentrating on joint counter-terrorism operations in semi-urban and mountainous terrain under UN Chapter VII, highlighting air mobility and Unmanned Aerial Systems (UAS) integration.",
    "exam_importance": "Key Central Asia security partnership (formerly Exercise Prabal Dostyk): 9th edition held in Oskemen, Kazakhstan.",
    "units_and_hardware": {
      "India": ["Indian Army Contingent", "IAF Detachment & UAS Units"],
      "Kazakhstan": ["Kazakhstan Armed Forces"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "September 2026",
    "exercise_name": "SLINEX",
    "edition": "11th Edition",
    "type": "Bilateral Maritime Exercise",
    "participant_nations": ["India", "Sri Lanka"],
    "exercise_domain": ["Navy"],
    "location": "Colombo, Sri Lanka",
    "strategic_significance": "Strengthens mutual maritime surveillance, anti-piracy operations, VBSS, and interoperability in the Gulf of Mannar under India's SAGAR/MAHASAGAR vision.",
    "exam_importance": "Regular naval exercise asked in CDS/NDA: SLINEX (Navy) vs Mitra Shakti (Army).",
    "units_and_hardware": {
      "India": ["INS Kamorta (ASW Corvette)", "Chetak Helicopters", "Dornier Maritime Patrol"],
      "Sri Lanka": ["SLNS Sayurala", "SLNS Gajabahu"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "September 2026",
    "exercise_name": "Varuna",
    "edition": "22nd Edition",
    "type": "Bilateral Naval Exercise",
    "participant_nations": ["India", "France"],
    "exercise_domain": ["Navy"],
    "location": "Mediterranean Sea",
    "strategic_significance": "Carrier strike group operations, coordinated anti-submarine tracking, and live surface firing drills validating blue-water naval power projection.",
    "exam_importance": "High-yield India–France strategic naval partnership.",
    "units_and_hardware": {
      "India": ["INS Tabar (Stealth Frigate)", "P-8I Neptune"],
      "France": ["FS Chevalier Paul (Horizon-class Destroyer)", "Nuclear Submarines (SSN)"]
    }
  }
];

meLive['October 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "October 5–18, 2026",
    "exercise_name": "Mountain Guardian 2026",
    "edition": "2026 Edition",
    "type": "Bilateral Mountain Warfare Exercise",
    "participant_nations": ["India", "UAE"],
    "exercise_domain": ["Army", "UAS & Surveillance"],
    "location": "Foreign Training Node, Chaubattia, Uttarakhand",
    "strategic_significance": "India–UAE joint military exercise centered on high-altitude mountain warfare, technology-enabled combat operations, and drone/surveillance integration in rugged Himalayan terrain.",
    "exam_importance": "High-yield new bilateral drill: India–UAE Mountain Guardian 2026 at Chaubattia, Uttarakhand (distinct from Desert Cyclone).",
    "units_and_hardware": {
      "India": ["Indian Army Mountain Warfare Contingent", "Tactical Surveillance Drones"],
      "UAE": ["UAE Land Forces Contingent"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 19 – November 1, 2026",
    "exercise_name": "AUSTRAHIND 2026",
    "edition": "5th Edition",
    "type": "Bilateral Joint Military Exercise",
    "participant_nations": ["India", "Australia"],
    "exercise_domain": ["Army", "Air", "HADR"],
    "location": "Foreign Training Node, Thiruvananthapuram, Kerala",
    "strategic_significance": "5th edition focusing on joint sub-conventional operations in island, coastal, and semi-urban environments under Chapter VII of the UN Mandate, featuring integrated land, sea, and air HADR drills.",
    "exam_importance": "Top-tier QUAD exercise update: 5th edition of AUSTRAHIND 2026 hosted in Thiruvananthapuram, Kerala.",
    "units_and_hardware": {
      "India": ["Indian Army Contingent", "IAF & Naval HADR Detachment"],
      "Australia": ["Australian Army Contingent"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 21–26, 2026",
    "exercise_name": "SIMBEX-2026",
    "edition": "33rd Edition",
    "type": "Bilateral Maritime Exercise",
    "participant_nations": ["India", "Singapore"],
    "exercise_domain": ["Navy", "Anti-Submarine", "Air"],
    "location": "Visakhapatnam & Bay of Bengal",
    "strategic_significance": "33rd edition of the Indian Navy's longest continuous bilateral maritime exercise (started 1994 as Exercise Lion King). Featured Republic of Singapore Navy ship RSS Supreme across Harbour and Sea Phases covering ASW, anti-air, and anti-surface warfare.",
    "exam_importance": "Core CDS/NDA question: 33rd edition of SIMBEX in Oct 2026 at Visakhapatnam with RSN RSS Supreme.",
    "units_and_hardware": {
      "India": ["Eastern Naval Command Surface Fleet", "Submarines", "P-8I Maritime Patrol"],
      "Singapore": ["RSS Supreme (Formidable-class Stealth Frigate)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 2026",
    "exercise_name": "Al Najah",
    "edition": "5th Edition",
    "type": "Bilateral Army Exercise",
    "participant_nations": ["India", "Oman"],
    "exercise_domain": ["Army"],
    "location": "Rabkoot Training Area, Oman",
    "strategic_significance": "Tactical interoperability, weapon handling, and joint counter-terror cordoning in desert conditions.",
    "exam_importance": "Oman is India's closest defence partner in West Asia: Al Najah (Army), Naseem Al Bahr (Navy), Eastern Bridge (Air Force).",
    "units_and_hardware": {
      "India": ["Mechanised Infantry Regiment"],
      "Oman": ["Royal Army of Oman (Frontier Force)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 2026",
    "exercise_name": "Naseem Al Bahr",
    "edition": "14th Edition",
    "type": "Bilateral Naval Exercise",
    "participant_nations": ["India", "Oman"],
    "exercise_domain": ["Navy", "Maritime Air"],
    "location": "Off Goa Coast, Arabian Sea",
    "strategic_significance": "Strengthens maritime security in the Western Indian Ocean and Arabian Sea with gun firings, cross-deck helicopter landings, and RAS drills.",
    "exam_importance": "Instituted in 1993; pairs INS Trikand and Dornier MPA with RNOV Al Seeb.",
    "units_and_hardware": {
      "India": ["INS Trikand (Talwar-class Frigate)", "Dornier Do-228 MPA"],
      "Oman": ["RNOV Al Seeb"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 2026",
    "exercise_name": "IBSAMAR VIII",
    "edition": "8th Edition",
    "type": "Trilateral Maritime Exercise",
    "participant_nations": ["India", "Brazil", "South Africa"],
    "exercise_domain": ["Navy", "Air"],
    "location": "Simon's Town, South Africa (South Atlantic Ocean)",
    "strategic_significance": "Trilateral maritime cooperation between IBSA navies in the South Atlantic featuring anti-submarine warfare and surface live firing.",
    "exam_importance": "High-yield UPSC/CDS question: INS Talwar deployment to Simon's Town, South Africa.",
    "units_and_hardware": {
      "India": ["INS Talwar (Stealth Frigate)"],
      "Brazil": ["BNS Defensora"],
      "South Africa": ["SAS Amatola"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 2026",
    "exercise_name": "Sagar Kavach 02/26",
    "edition": "2026 Bi-annual",
    "type": "Coastal Security Drill",
    "participant_nations": ["India"],
    "exercise_domain": ["Navy", "Coast Guard", "Marine Police"],
    "location": "Coastline of Andhra Pradesh, Odisha & West Bengal",
    "strategic_significance": "Multi-agency validation of the 3-tier coastal security architecture (Marine Police 0–5 NM, Coast Guard 5–12 NM, Indian Navy 12–200 NM EEZ).",
    "exam_importance": "Core internal security topic.",
    "units_and_hardware": {
      "India": ["Indian Navy Fast Attack Craft", "ICG Interceptor Boats", "Marine Police", "Dornier Do-228"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 2026",
    "exercise_name": "Prasthan",
    "edition": "2026 Bi-Annual",
    "type": "Offshore Security Exercise",
    "participant_nations": ["India"],
    "exercise_domain": ["Navy", "Air Force", "Coast Guard", "ONGC"],
    "location": "Western Offshore Development Area (Mumbai High) & Kakinada",
    "strategic_significance": "Validates SOPs against terrorist threats, oil spills, and medical evacuations on offshore oil rigs.",
    "exam_importance": "Distinguish Prasthan (Offshore Oil Rig Security) from Sagar Kavach / Sea Vigil (Coastal Security).",
    "units_and_hardware": {
      "India": ["MARCOS", "Indian Navy OPVs", "ICG Pollution Control Vessels", "IAF & Naval Helicopters"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "October 2026",
    "exercise_name": "Swavlamban 3.0",
    "edition": "3rd Edition",
    "type": "Naval Innovation & Indigenisation Seminar",
    "participant_nations": ["India"],
    "exercise_domain": ["Navy", "Defence R&D (iDEX / NIIO)"],
    "location": "Bharat Mandapam, New Delhi",
    "strategic_significance": "Flagship showcase of NIIO and DIO, launching ADITI 3.0 (up to ₹25 Cr grants) and DISC 13 challenges.",
    "exam_importance": "Very High Yield for CDS/AFCAT: SPRINT, ADITI, DISC, and TDAC.",
    "units_and_hardware": {
      "India": ["NIIO", "iDEX", "Autonomous Underwater Vehicles (AUVs)"]
    }
  }
];

meLive['November 2026'] = [
  {
    "tier": 1,
    "year": 2026,
    "date": "November 4–18, 2026",
    "exercise_name": "MALABAR 2026",
    "edition": "2026 Quad Edition",
    "type": "Multilateral Naval Exercise (QUAD)",
    "participant_nations": ["India", "USA", "Japan", "Australia"],
    "exercise_domain": ["Navy", "Anti-Submarine", "Air"],
    "location": "Yokosuka Naval Base & Pacific Waters, Japan",
    "strategic_significance": "Premier QUAD multilateral naval exercise hosted by Japan in Yokosuka. Indian Navy indigenous guided-missile stealth frigate INS Sahyadri participated in complex maritime, ASW, and cross-deck flying operations under India's MAHASAGAR vision.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT question: Malabar 2026 hosted in Yokosuka, Japan; India represented by INS Sahyadri.",
    "units_and_hardware": {
      "India": ["INS Sahyadri (Project 17 Shivalik-class Stealth Frigate)"],
      "USA": ["US Navy 7th Fleet Assets"],
      "Japan": ["JMSDF Destroyers & P-1 Maritime Patrol"],
      "Australia": ["Royal Australian Navy Frigates"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 5, 2026",
    "exercise_name": "DRDO 'Pralay' Quasi-Ballistic Missile Trial",
    "edition": "User Evaluation Trials",
    "type": "Missile Test",
    "participant_nations": ["India"],
    "exercise_domain": ["Missile", "Army", "Air"],
    "location": "Dr. APJ Abdul Kalam Island, Odisha",
    "strategic_significance": "DRDO successfully conducted flight-test of the indigenous solid-fueled quasi-ballistic missile 'Pralay' (150–500 km range, mid-flight maneuvering to defeat enemy air defences), clearing the path for Armed Forces induction. Developed by RCI/DRDO and produced by BDL.",
    "exam_importance": "High-yield Defence Technology question: Pralay (surface-to-surface quasi-ballistic missile, RCI + BDL, tested Nov 5, 2026).",
    "units_and_hardware": {
      "India": ["DRDO Research Centre Imarat (RCI)", "Bharat Dynamics Limited (BDL)", "ITR Odisha"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 11–19, 2026",
    "exercise_name": "Sea Vigil-26",
    "edition": "5th Edition",
    "type": "Pan-India Coastal Defence Exercise",
    "participant_nations": ["India"],
    "exercise_domain": ["Navy", "Coast Guard", "Maritime Security"],
    "location": "Entire Indian Coastline, Island Territories & Exclusive Economic Zone (EEZ)",
    "strategic_significance": "Biennial multi-agency coastal security validation coordinated by the Indian Navy in two phases: Coastal Defence and Security Readiness Evaluation (CDSRE, Nov 11–17) and Sea Phase (Nov 18–19), serving as a precursor to TROPEX.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT/CAPF question: 5th edition of Sea Vigil (initiated 2019 post-26/11) preceding TROPEX.",
    "units_and_hardware": {
      "India": ["Indian Navy & Indian Coast Guard", "State Marine Police, Customs, CISF, Port Authorities", "IMAC / NC3I Network"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 13–26, 2026",
    "exercise_name": "Mitra Shakti 2026",
    "edition": "12th Edition",
    "type": "Bilateral Joint Military Exercise",
    "participant_nations": ["India", "Sri Lanka"],
    "exercise_domain": ["Army", "Air"],
    "location": "Army Training School, Maduru Oya, Sri Lanka",
    "strategic_significance": "170-member Indian Armed Forces contingent (led by a Rajputana Rifles battalion alongside IAF personnel) rehearsed semi-urban counter-terrorism, urban patrolling, and convoy protection under Chapter VII of the UN Mandate.",
    "exam_importance": "High-yield CDS/NDA bilateral exercise: 12th edition of Mitra Shakti (India–Sri Lanka Army) vs SLINEX (Navy).",
    "units_and_hardware": {
      "India": ["Indian Army (Rajputana Rifles Battalion)", "Indian Air Force Contingent"],
      "Sri Lanka": ["Sri Lanka Army & Sri Lanka Air Force"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 19–30, 2026",
    "exercise_name": "Harimau Shakti 2026",
    "edition": "6th Edition",
    "type": "Bilateral Army Exercise",
    "participant_nations": ["India", "Malaysia"],
    "exercise_domain": ["Army", "UAS & Counter-UAS"],
    "location": "Ipoh, Perak, Malaysia",
    "strategic_significance": "120 personnel each from the Indian Army and Royal Malaysian Army practising jungle and semi-urban sub-conventional operations under UN Chapter VII, with special focus on Unmanned Aerial Systems (UAS), Counter-UAS (C-UAS), Manned-Unmanned Teaming (MUM-T), and Counter-IED.",
    "exam_importance": "Guaranteed match-the-following question: 6th edition of Harimau Shakti = India–Malaysia Army; Udara Shakti = India–Malaysia Air Force.",
    "units_and_hardware": {
      "India": ["Indian Army Contingent (120 personnel)", "UAS, C-UAS & MUM-T Tactical Units"],
      "Malaysia": ["Royal Malaysian Army (120 personnel)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 2026",
    "exercise_name": "Exercise Rahat Mitra 2026",
    "edition": "Inaugural (1st Edition)",
    "type": "Bilateral Tri-Services HADR Exercise",
    "participant_nations": ["India", "Myanmar"],
    "exercise_domain": ["Army", "Navy", "Air", "HADR"],
    "location": "Chennai, Tamil Nadu, India",
    "strategic_significance": "Inaugural India–Myanmar bilateral Tri-Services Humanitarian Assistance and Disaster Relief (HADR) exercise across land, sea, and air domains to strengthen disaster-response interoperability in the Bay of Bengal.",
    "exam_importance": "New exercise alert for CDS/NDA/AFCAT: 1st India-Myanmar Tri-Services HADR exercise 'Rahat Mitra' in Chennai.",
    "units_and_hardware": {
      "India": ["Indian Army, Indian Navy & Indian Air Force HADR Units"],
      "Myanmar": ["Myanmar Armed Forces HADR Delegation"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 10–18, 2026",
    "exercise_name": "Poorvi Prahar",
    "edition": "2026 High-Altitude Theatre Edition",
    "type": "Tri-Service Integrated Combat Exercise",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Air", "Navy", "Tri-Service"],
    "location": "Eastern Theatre (Forward Areas of Arunachal Pradesh along LAC)",
    "strategic_significance": "9-day Tri-Service integrated exercise spearheaded by the Indian Army's Eastern Command across high-altitude mountain sectors of Arunachal Pradesh, integrating Indian Navy P-8I reconnaissance aircraft with IAF Rafale, Su-30MKI, Chinook, Prachand LCH, and Army swarm drones.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT question: Tri-Service high-altitude exercise in the Eastern Theatre.",
    "units_and_hardware": {
      "India": ["Indian Army Eastern Command (M777, Swarm/FPV Drones)", "IAF (Rafale, Su-30MKI, LCH Prachand)", "Indian Navy (P-8I Poseidon)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 11–13, 2026",
    "exercise_name": "Antariksha Abhyas – 2026",
    "edition": "1st Edition (Inaugural)",
    "type": "Tri-Service Military Space Exercise",
    "participant_nations": ["India"],
    "exercise_domain": ["Space", "Tri-Service", "Cyber & Electronic Warfare"],
    "location": "New Delhi (Hosted by Defence Space Agency, HQ IDS)",
    "strategic_significance": "India's first-ever dedicated Tri-Service military space exercise, conducted by the Defence Space Agency (DSA) under HQ IDS and inaugurated by CDS General Anil Chauhan to war-game Space Situational Awareness (SSA) and satellite protection.",
    "exam_importance": "Very high yield for CDS/NDA/AFCAT: 1st edition conducted by the Defence Space Agency (DSA, HQ IDS).",
    "units_and_hardware": {
      "India": ["Defence Space Agency (DSA) & HQ IDS", "Army, Navy & IAF Space Cells", "ISRO & DRDO"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 4–23, 2026",
    "exercise_name": "VINBAX 2026",
    "edition": "5th Edition",
    "type": "Bilateral Bi-Service Military Exercise",
    "participant_nations": ["India", "Vietnam"],
    "exercise_domain": ["Army", "Air", "UN Peacekeeping & HADR"],
    "location": "Ambala & Chandimandir, Haryana, India",
    "strategic_significance": "First-ever bi-service edition involving both Army and Air Force personnel from India and Vietnam for UN Peacekeeping (Chapter VII) engineering and medical operations.",
    "exam_importance": "Top-tier CDS/NDA/AFCAT question: 5th edition at Ambala; first Bi-Service (Army + Air Force) format.",
    "units_and_hardware": {
      "India": ["Indian Army Corps of Engineers", "Indian Air Force Contingent"],
      "Vietnam": ["Vietnam People's Army & Air Force"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 2–22, 2026",
    "exercise_name": "Vajra Prahar",
    "edition": "15th Edition",
    "type": "Bilateral Special Forces Exercise",
    "participant_nations": ["India", "USA"],
    "exercise_domain": ["Special Forces", "Army"],
    "location": "Orchard Combat Training Centre (OCTC), Idaho, USA",
    "strategic_significance": "Special Forces interoperability between Indian Army Para SF and US Army Green Berets in joint mission planning, UAS, and JTAC operations.",
    "exam_importance": "Distinguish Vajra Prahar (Special Forces) from Yudh Abhyas (regular Army) and Tiger Triumph (Tri-Service HADR).",
    "units_and_hardware": {
      "India": ["Indian Army Parachute Regiment (Para SF)"],
      "USA": ["US Army Green Berets"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 1–12, 2026",
    "exercise_name": "Garud Shakti",
    "edition": "9th Edition",
    "type": "Bilateral Special Forces Exercise",
    "participant_nations": ["India", "Indonesia"],
    "exercise_domain": ["Special Forces", "Army"],
    "location": "Cijantung, Jakarta, Indonesia",
    "strategic_significance": "Jungle warfare and counter-terrorism synergy between Indian Para SF and Indonesian Kopassus.",
    "exam_importance": "Exam Trap: Garud Shakti (India-Indonesia SF) vs Garuda (India-France Air) vs Samudra Shakti (India-Indonesia Navy).",
    "units_and_hardware": {
      "India": ["Parachute Regiment (Special Forces)"],
      "Indonesia": ["Indonesian Special Forces (Kopassus)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 5, 2026",
    "exercise_name": "MAHASAGAR (3rd Edition)",
    "edition": "3rd Edition",
    "type": "Multilateral Maritime Heads Interaction",
    "participant_nations": ["India", "Bangladesh", "Comoros", "Kenya", "Madagascar", "Maldives", "Mauritius", "Mozambique", "Seychelles", "Sri Lanka", "Tanzania"],
    "exercise_domain": ["Navy", "Maritime Security"],
    "location": "Indian Ocean Region (Hosted by Indian Navy, New Delhi)",
    "strategic_significance": "MAHASAGAR = 'Maritime Heads for Active Security And Growth for All in the Region'; hosted by CNS Admiral Dinesh K. Tripathi with 10 IOR littoral partners.",
    "exam_importance": "Crucial acronym and 10 IOR littoral partner nations for CDS/NDA/CAPF.",
    "units_and_hardware": {
      "India": ["Indian Navy", "IFC-IOR Gurugram"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 2026",
    "exercise_name": "8 Next-Generation Corvettes (NGC) & Barak Missile Upgrade",
    "edition": "MoD Naval Procurement Contracts",
    "type": "Procurement",
    "participant_nations": ["India", "Israel"],
    "exercise_domain": ["Navy", "Missile"],
    "location": "GRSE Kolkata, GSL Goa & Indian Navy Fleet",
    "strategic_significance": "MoD signed ₹53,866.50 crore contracts with GRSE (5 NGCs) and GSL (3 NGCs) for 8 indigenous Next-Generation Corvettes, plus a ₹1,976.40 crore contract with Israel Aerospace Industries (IAI, Nov 18) for Barak Point Defence Missile System upgrades.",
    "exam_importance": "High-yield Defence Acquisitions question: 8 NGCs (5 GRSE + 3 GSL) and Barak upgrade with IAI.",
    "units_and_hardware": {
      "India": ["GRSE Kolkata (5 NGCs)", "Goa Shipyard Limited (3 NGCs)", "Indian Navy"],
      "Israel": ["Israel Aerospace Industries (IAI — Barak Upgrade)"]
    }
  },
  {
    "tier": 1,
    "year": 2026,
    "date": "November 2026",
    "exercise_name": "ASMI 9x19mm Machine Pistol Induction",
    "edition": "First Operational Batch (550 Units)",
    "type": "Indigenous Infantry Weapon Induction",
    "participant_nations": ["India"],
    "exercise_domain": ["Army", "Special Forces"],
    "location": "Indian Army Northern Command",
    "strategic_significance": "India's first indigenously designed and manufactured 9x19mm submachine gun ('Asmi'), co-developed by DRDO ARDE (Pune) and Lt Col Prasad Bansod and manufactured by Lokesh Machines (Hyderabad).",
    "exam_importance": "High-probability Defence Indigenisation question.",
    "units_and_hardware": {
      "India": ["DRDO (ARDE Pune)", "Lokesh Machines Ltd (Hyderabad)", "Northern Command"]
    }
  }
];

const meOut = `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\nif (typeof window !== "undefined") {\n  window.MILITARY_EXERCISES_LIVE = MILITARY_EXERCISES_LIVE;\n}\nif (typeof module !== "undefined" && module.exports) {\n  module.exports = MILITARY_EXERCISES_LIVE;\n}\n`;
fs.writeFileSync('military_exercises_db.js', meOut, 'utf8');
console.log('1. Updated military_exercises_db.js for current cycle (Aug–Nov 2026).');

// ============================================================================
// 2. UPDATE ca_data.js (PURE CURRENT CYCLE: AUG–NOV 2026 / VERIFIED 2026 DATA)
// ============================================================================
const caDataCtx = { window: {} };
vm.createContext(caDataCtx);
vm.runInNewContext(fs.readFileSync('ca_data.js', 'utf8'), caDataCtx);

const CA_META = {
  "examCycle": "CDS 1/NDA 1 2027 & AFCAT 1 2027",
  "lastRefreshed": "November 29, 2026",
  "coverageFrom": "August 2026",
  "coverageTo": "April 2027",
  "cycleNote": "CDS/NDA Cycle: Sep 2026 — Apr 2027 | AFCAT Cycle: Aug 2026 — Jan 2027"
};

const CA_VISITS_DATA = [
  {
    "visit": "25th IORA Council of Ministers Meeting (New Delhi) — PM Modi & EAM Jaishankar",
    "period": "Late November 2026",
    "purpose": "India hosted the 25th Meeting of the Indian Ocean Rim Association (IORA) Council of Ministers, holding bilateral meetings with Foreign Ministers of Sri Lanka, Maldives, Seychelles, and Mauritius.",
    "deals": "Advanced India's MAHASAGAR ('Maritime Heads for Active Security And Growth for All in the Region') vision, blue economy, HADR interoperability, and Indian Ocean Region maritime domain awareness."
  },
  {
    "visit": "State Visit of Nepal's Prime Minister Balendra Shah to India",
    "period": "November 22–23, 2026",
    "purpose": "In his first overseas visit after assuming office, Nepalese PM Balendra Shah held bilateral talks with PM Narendra Modi in New Delhi under India's 'Neighbourhood First' policy.",
    "deals": "Unveiled a 10-pillar 'Joint Vision' ('Viksit Bharat and Samunnat Nepal') and a ₹15,000 crore Indian assistance package (₹3,500 Cr grants for post-flood reconstruction + ₹11,500 Cr Rupee Line of Credit for energy projects), plus 8 MoUs on space, UPI digital payments, and hydropower."
  },
  {
    "visit": "PM Narendra Modi's State Visit to Manila, Philippines — 23rd ASEAN–India & 21st East Asia Summits",
    "period": "November 16–17, 2026",
    "purpose": "Participated in the 23rd ASEAN–India Summit and 21st East Asia Summit in Manila and held a bilateral meeting with Thailand's PM Anutin Charnvirakul.",
    "deals": "PM Modi proposed waiving tourist e-Visa fees for citizens of all 11 ASEAN member states, expanded trade, defence (India–Philippines BrahMos cooperation), and digital fintech integration."
  },
  {
    "visit": "UNFCCC COP31 Climate Summit in Antalya, Türkiye & Launch of LeadIT 3.0",
    "period": "November 9–22, 2026",
    "purpose": "UN climate conference in Antalya, Türkiye, which concluded without an overarching cover consensus over fossil-fuel phase-out language and climate finance.",
    "deals": "India and Sweden launched LeadIT 3.0 (with Brazil joining) to decarbonise heavy industry; India championed Big Cat Conservation (IBCA) as climate mitigation and approved 2031–35 emissions intensity cut target of 47%; CCPI 2027 ranked India 28th."
  },
  {
    "visit": "6th India–South Korea Security Dialogue (Seoul), 19th Japan–India Strategic Dialogue & 12th India–EU Consultations",
    "period": "November 18–27, 2026",
    "purpose": "Intensified Indo-Pacific and European strategic diplomacy across Seoul (Nov 18), Tokyo/New Delhi (Nov 19), and Brussels/New Delhi (Nov 27).",
    "deals": "Advanced defence-industrial supply chains, semiconductor resilience, critical technologies, and early signing/implementation steps for the concluded India–EU Free Trade Agreement."
  },
  {
    "visit": "Exercise Malabar 2026 (Yokosuka, Japan), Sea Vigil-26, 12th Mitra Shakti (Sri Lanka) & 6th Harimau Shakti (Malaysia)",
    "period": "November 2026",
    "purpose": "INS Sahyadri represented India at Quad Exercise Malabar 2026 in Yokosuka; Indian Navy coordinated 5th Sea Vigil-26 (Nov 11–19); Army/IAF deployed for 12th Mitra Shakti (Maduru Oya, Nov 13–26) and 6th Harimau Shakti (Ipoh, Nov 19–30).",
    "deals": "Validated Quad maritime/ASW interoperability, post-26/11 coastal security ahead of TROPEX, and UN Chapter VII counter-terror drills featuring UAS, Counter-UAS, and Manned-Unmanned Teaming (MUM-T)."
  },
  {
    "visit": "Polish Prime Minister Donald Tusk's Official Visit to India & EAM Jaishankar's UAE/Azerbaijan Visits",
    "period": "October 14–23, 2026",
    "purpose": "Polish PM Donald Tusk visited India (Oct 21–23) with a major business delegation to deepen the India–Poland Strategic Partnership; EAM Jaishankar visited UAE (Oct 14–16) and Baku, Azerbaijan (Oct 23).",
    "deals": "Followed up on the concluded India–EU FTA framework, advanced defence-industrial collaboration, clean energy, and West Asia / South Caucasus connectivity."
  },
  {
    "visit": "BRICS Summit in New Delhi & PM Modi–Vietnam PM Le Minh Hung Bilateral",
    "period": "September 2026",
    "purpose": "India hosted the 2026 BRICS Summit in New Delhi, adopting the New Delhi Leaders' Declaration; PM Modi held bilateral talks with Vietnamese PM Le Minh Hung and EAM Jaishankar led India at the 81st UNGA (Sept 20–26), Ukraine/Poland (Sept 3–5), and Bhutan (Sept 15).",
    "deals": "Deepened Enhanced Comprehensive Strategic Partnership with Vietnam, local-currency trade mechanisms, Global South development priorities, and UNSC reform advocacy at the 81st UNGA."
  },
  {
    "visit": "PM Modi's State Visit to Tashkent, Uzbekistan & EAM Jaishankar's Visit to Russia",
    "period": "August 23–30, 2026",
    "purpose": "PM Modi visited Tashkent (Aug 29–30) at the invitation of President Shavkat Mirziyoyev; EAM Dr. S. Jaishankar visited Russia (Aug 23–24) to review bilateral economic and energy ties.",
    "deals": "India and Uzbekistan elevated bilateral relations to a Comprehensive Strategic Partnership covering critical minerals, digital transformation (AI/IT/space), energy transition, and Central Asian transport corridors."
  }
];

const CA_AWARDS_DATA = [
  {
    "awardName": "Golden Peacock Award — 57th IFFI Goa 2026",
    "categoryOfWork": "International Cinema (Best Film)",
    "workName": "Portuguese-French drama film 'Aquí', directed by Tiago Guedes and produced by Paulo Branco (57th IFFI theme: 'Stories Without Borders'; Spain Country of Honour; Russia Partner Country)",
    "recipient": "Tiago Guedes ('Aquí')",
    "recipientCountry": "Portugal / France",
    "givingCountry": "India (Ministry of I&B / NFDC, Goa — Nov 20–28, 2026)"
  },
  {
    "awardName": "Indira Gandhi Prize for Peace, Disarmament and Development",
    "categoryOfWork": "Peace, Humanitarianism & Women's Rights",
    "workName": "Lifelong humanitarian service, conflict resolution, and advocacy for women's and children's rights globally",
    "recipient": "Graça Machel",
    "recipientCountry": "Mozambique",
    "givingCountry": "India (Indira Gandhi Memorial Trust)"
  },
  {
    "awardName": "75th Miss Universe 2026",
    "categoryOfWork": "International Pageant",
    "workName": "Crowned at the 75th Miss Universe finale in San Juan; made history as the first married woman and mother to win the title",
    "recipient": "Jennifer Barreto",
    "recipientCountry": "Puerto Rico",
    "givingCountry": "Miss Universe Organization (San Juan, Puerto Rico)"
  },
  {
    "awardName": "National Gopal Ratna Awards 2026",
    "categoryOfWork": "Animal Husbandry, Dairying & Indigenous Breeds",
    "workName": "Conferred on National Milk Day (Nov 26) in Patna for excellence in indigenous cattle/buffalo farming, dairy cooperatives/FPOs, and Artificial Insemination",
    "recipient": "Top Dairy Farmers, Cooperatives & AITs (incl. NER/Himalayan category)",
    "recipientCountry": "India",
    "givingCountry": "India (Dept. of Animal Husbandry & Dairying, Patna)"
  },
  {
    "awardName": "Nobel Prize in Physics 2026",
    "categoryOfWork": "Astrophysics & Particle Physics",
    "workName": "Decisive contributions to the IceCube Neutrino Observatory and the discovery of high-energy neutrinos of astrophysical origin",
    "recipient": "Francis Halzen (University of Wisconsin–Madison)",
    "recipientCountry": "United States",
    "givingCountry": "Sweden (Royal Swedish Academy of Sciences)"
  },
  {
    "awardName": "Nobel Prize in Chemistry 2026",
    "categoryOfWork": "Asymmetric Organic Synthesis",
    "workName": "Discovery of non-linear effects and autocatalysis in asymmetric organic synthesis",
    "recipient": "Henri B. Kagan (France) & Kenso Soai (Japan)",
    "recipientCountry": "France & Japan",
    "givingCountry": "Sweden (Royal Swedish Academy of Sciences)"
  },
  {
    "awardName": "Nobel Prize in Physiology or Medicine 2026",
    "categoryOfWork": "Neuroscience & Optogenetics",
    "workName": "Discoveries concerning light-gated ion channels and optogenetics",
    "recipient": "Karl Deisseroth (USA), Peter Hegemann (Germany) & Georg Nagel (Germany)",
    "recipientCountry": "USA & Germany",
    "givingCountry": "Sweden (Nobel Assembly at Karolinska Institute)"
  },
  {
    "awardName": "Nobel Prize in Literature 2026",
    "categoryOfWork": "Literature & Poetry",
    "workName": "Bold and inventive oeuvre that, in playful dialogue with the classical tradition, has created new forms for contemporary literature",
    "recipient": "Anne Carson",
    "recipientCountry": "Canada",
    "givingCountry": "Sweden (Swedish Academy)"
  },
  {
    "awardName": "Nobel Peace Prize 2026",
    "categoryOfWork": "Peace & International Humanitarian Law",
    "workName": "Efforts to promote peace and international law and her instrumental role in prosecuting war crimes, crimes against humanity, and genocide",
    "recipient": "Navanethem 'Navi' Pillay",
    "recipientCountry": "South Africa",
    "givingCountry": "Norway (Norwegian Nobel Committee, Oslo)"
  },
  {
    "awardName": "Sveriges Riksbank Prize in Economic Sciences in Memory of Alfred Nobel 2026",
    "categoryOfWork": "Macroeconomics",
    "workName": "Microeconomic foundations of macroeconomic stabilisation",
    "recipient": "Robert E. Hall (Stanford) & Michael Woodford (Columbia)",
    "recipientCountry": "United States",
    "givingCountry": "Sweden (Royal Swedish Academy of Sciences)"
  },
  {
    "awardName": "Booker Prize 2026 (Fiction)",
    "categoryOfWork": "English Literature (Novel)",
    "workName": "'The End of Everything' — Dystopian satirical novel; at age 81, became both the oldest-ever recipient and the first science-fiction writer to win the Booker Prize",
    "recipient": "M. John Harrison",
    "recipientCountry": "United Kingdom",
    "givingCountry": "United Kingdom (Booker Prize Foundation, London)"
  },
  {
    "awardName": "Dadasaheb Phalke Award (Lifetime Achievement)",
    "categoryOfWork": "Indian Cinema & Cultural Arts",
    "workName": "India's highest cinema honour conferred for decades of distinguished contribution to Kannada and Indian cinema",
    "recipient": "Anant Nag",
    "recipientCountry": "India",
    "givingCountry": "India (Ministry of Information and Broadcasting)"
  },
  {
    "awardName": "Ballon d'Or Awards 2026 (Men's & Women's Football)",
    "categoryOfWork": "International Sports (Football)",
    "workName": "Best Male and Female Footballers in the World (Harry Kane became the first Englishman in 25 years to win; Alexia Putellas claimed her 3rd Ballon d'Or)",
    "recipient": "Harry Kane (Men's — Bayern Munich/England) & Alexia Putellas (Women's — Barcelona/Spain)",
    "recipientCountry": "England & Spain",
    "givingCountry": "France Football / UEFA (Paris)"
  },
  {
    "awardName": "IBSF World Billiards Championship 2026 (28th Career World Title)",
    "categoryOfWork": "International Sports (Cue Sports / Billiards)",
    "workName": "Clinched his 7th consecutive IBSF World Billiards title (defeating England's Robert Hall 4–2 in Doha on Nov 12), taking his career tally to 28 World Titles",
    "recipient": "Pankaj Advani",
    "recipientCountry": "India",
    "givingCountry": "International Billiards & Snooker Federation (Doha, Qatar)"
  },
  {
    "awardName": "Prince William Conservation Award 2026 & Las Vegas Indie Best Film",
    "categoryOfWork": "Wildlife Conservation / Independent Cinema",
    "workName": "Wildlife & nature preservation excellence (Dr. Colleen Begg) and Assamese feature 'Adishakti' winning Best Film at Las Vegas Indie Awards",
    "recipient": "Dr. Colleen Begg / Team 'Adishakti' (Assam)",
    "recipientCountry": "International / India",
    "givingCountry": "Global / USA"
  },
  {
    "awardName": "Padma Vibhushan 2026",
    "categoryOfWork": "Art, Public Affairs, Music & Literature",
    "workName": "India's second-highest civilian honour conferred across Cinema, Judiciary/Public Affairs, Hindustani Classical Violin, and Literature & Education",
    "recipient": "Dharmendra Singh Deol (Posthumous), V.S. Achuthanandan (Posthumous), Justice (Retd.) K.T. Thomas, Dr. N. Rajam & P. Narayanan",
    "recipientCountry": "India",
    "givingCountry": "India (President of India)"
  },
  {
    "awardName": "Padma Bhushan 2026 & Major Dhyan Chand Khel Ratna",
    "categoryOfWork": "Music & Elite Sports Excellence",
    "workName": "Playback singing excellence (Alka Yagnik & Udit Narayan) and India's highest sporting honour (D. Gukesh, Harmanpreet Singh, Manu Bhaker, Praveen Kumar)",
    "recipient": "Alka Yagnik, Udit Narayan / D. Gukesh, Harmanpreet Singh, Manu Bhaker, Praveen Kumar",
    "recipientCountry": "India",
    "givingCountry": "India (President of India / Ministry of Youth Affairs & Sports)"
  }
];

const CA_FTA_DATA = [
  {
    "deal": "India–New Zealand Free Trade Agreement (FTA)",
    "status": "Announced / Implementation Rules Rolling Out (Oct–Nov 2026)",
    "scope": "Finalized bilateral trade framework with streamlined Customs Rules of Origin and expanded post-study work rights for Indian graduates activated on November 16, 2026 alongside dairy/services safeguards.",
    "significance": "Strengthens Indo-Pacific economic, agricultural-tech, and skilled mobility integration ('Trade with Trust')."
  },
  {
    "deal": "India–United Kingdom CETA (Comprehensive Economic & Trade Agreement)",
    "status": "In Force (July 15, 2026)",
    "scope": "Eliminates or reduces tariffs on ~99% of Indian goods entering the UK and ~90% of UK goods entering India, accompanied by a reciprocal Double Contribution Convention (social security exemption).",
    "significance": "Landmark FTA linking Indian textiles, pharma, IT services, and defence co-development with the UK."
  },
  {
    "deal": "India–Oman CEPA (Comprehensive Economic Partnership Agreement)",
    "status": "In Force (June 1, 2026)",
    "scope": "Signed Dec 2025, effective June 1, 2026; grants Indian exporters zero-duty access across 98–99% of tariff lines (textiles, agriculture, gems & jewellery) with a fully digitalized Certificate of Origin framework.",
    "significance": "Anchors India's West Asia trade gateway and strategic maritime access near the Strait of Hormuz (Duqm Port)."
  },
  {
    "deal": "India–European Union Free Trade Agreement (FTA)",
    "status": "Negotiations Concluded (Jan 27, 2026) — Legal Scrubbing",
    "scope": "Political agreement & formal conclusion of negotiations announced Jan 27, 2026; undergoing final legal scrubbing and translation as of Nov 2026 ahead of formal signing, addressing CBAM, Rules of Origin, and GI.",
    "significance": "Integrates India with the EU single market across aerospace, clean energy, semiconductors, and manufacturing."
  },
  {
    "deal": "India–EFTA TEPA (Switzerland, Norway, Iceland, Liechtenstein)",
    "status": "In Force (October 1, 2025)",
    "scope": "Operational trade agreement featuring a landmark $100 billion FDI investment target from EFTA nations into India over 15 years to generate 1 million direct jobs.",
    "significance": "First modern FTA linking tariff concessions to binding FDI and job-creation benchmarks in precision engineering and pharma."
  },
  {
    "deal": "India–UAE CEPA & Bilateral Investment Treaty (BIT)",
    "status": "In Force & Expanding",
    "scope": "Zero-duty access for 90%+ of Indian exports and operationalization of the INR–AED Local Currency Settlement (LCS) system alongside BIT investment protection.",
    "significance": "Gateway for Indian exports into the GCC and India–Middle East–Europe Economic Corridor (IMEC)."
  },
  {
    "deal": "India–Australia ECTA & CECA",
    "status": "ECTA In Force; CECA Advanced Rounds",
    "scope": "Covers 100% tariff lines for Indian exports to Australia and duty-free entry for critical minerals (lithium, cobalt, rare earths) for defence and EVs.",
    "significance": "Secures critical mineral supply chains among Quad partners."
  },
  {
    "deal": "India–Chile CEPA Upgrade & India–Peru Trade Talks",
    "status": "Active Negotiations (Chile CEPA) / Exploratory Talks (Peru)",
    "scope": "Upgrading the existing limited India–Chile PTA into a comprehensive CEPA alongside early-stage India–Peru trade architecture discussions.",
    "significance": "Expands India's Latin American footprint for copper, lithium, and diversified mineral sourcing."
  },
  {
    "deal": "India–ASEAN Trade in Goods Agreement (AITIGA) Review",
    "status": "Active Renegotiation",
    "scope": "Comprehensive modernization of the 2009 India–ASEAN FTA to eliminate non-tariff barriers, address trade asymmetry, and align digital/supply-chain rules.",
    "significance": "Reiterated at the 23rd ASEAN–India Summit in Manila (Nov 2026) under India's Act East Policy."
  }
];

const CA_SPORTS_DATA = [
  {
    "event": "FIDE World Chess Championship 2026 (Gukesh vs. Sindarov)",
    "winner": "Defending World Champion D. Gukesh (India) vs Challenger Javokhir Sindarov (Uzbekistan) — Locked Level After First 4 Classical Games (Heading to Game 5 on Nov 29)",
    "country": "India vs Uzbekistan",
    "placeHeld": "Geneva, Switzerland",
    "period": "November–December 2026"
  },
  {
    "event": "Syed Modi India International 2026 (BWF World Tour Super 300)",
    "winner": "MS: Arnaud Merklé (France); WS: Supanida Katethong (Thailand, def. India's Tanvi Sharma); WD: Meida/Nastine (Indonesia, def. Treesa Jolly & Gayatri Gopichand)",
    "country": "International (Hosted by India)",
    "placeHeld": "Lucknow, Uttar Pradesh, India",
    "period": "November 24–29, 2026"
  },
  {
    "event": "100th Edition of Fit India Sundays on Cycle & Khelo India Youth Games 2026",
    "winner": "100th Fit India Cycle Milestone ('Nasha Mukt Yuva for Viksit Bharat'); Telangana Confirmed Host for KIYG 2026 (adding Softball & Sailing)",
    "country": "India",
    "placeHeld": "Nationwide / Telangana",
    "period": "November 29, 2026"
  },
  {
    "event": "IBSF World Billiards Championship 2026",
    "winner": "Pankaj Advani (Clinched his 28th Career World Title & 7th Consecutive IBSF Billiards Crown; defeated England's Robert Hall 4–2)",
    "country": "India",
    "placeHeld": "Doha, Qatar",
    "period": "November 12, 2026"
  },
  {
    "event": "Chennai Grand Masters 2026 & FIDE 2800 ELO Club",
    "winner": "GM Aravindh Chithambaram (Masters Winner); GM V. Pranav (Challengers Winner); GM Arjun Erigaisi Crossed 2800 FIDE ELO Rating (2nd Indian after V. Anand)",
    "country": "India",
    "placeHeld": "Chennai, Tamil Nadu, India",
    "period": "November 5–11, 2026"
  },
  {
    "event": "India's Official Bid for 2036 Summer Olympic & Paralympic Games",
    "winner": "Indian Olympic Association (IOA) Submitted Formal 'Letter of Intent' to IOC",
    "country": "India (Proposed Host; lobbying for inclusion of Yoga, Kho-Kho, Kabaddi, Chess, T20 Cricket & Squash)",
    "placeHeld": "IOC Future Host Commission, Lausanne, Switzerland",
    "period": "November 2026"
  },
  {
    "event": "U-19 World Boxing Championships 2026 (Inaugural World Boxing Event)",
    "winner": "India Clinched 17 Medals (4 Gold, 8 Silver, 5 Bronze — Gold by Parthavi Grewal, Vanshika Goswami, Krisha Verma, Hemant Sangwan)",
    "country": "India (Finished 3rd Overall in Medal Tally)",
    "placeHeld": "Pueblo, Colorado, USA",
    "period": "November 2026"
  },
  {
    "event": "68th Ballon d'Or Awards 2026 (Football)",
    "winner": "Harry Kane (Men's — Bayern Munich/England; 1st Englishman in 25 years) & Alexia Putellas (Women's — Barcelona/Spain; 3rd title)",
    "country": "England & Spain",
    "placeHeld": "Paris, France",
    "period": "October 2026"
  },
  {
    "event": "20th Asian Games 2026 (Aichi-Nagoya)",
    "winner": "India Finished 4th Overall with 85 Medals (21 Gold, 27 Silver, 37 Bronze)",
    "country": "India (4th Overall)",
    "placeHeld": "Aichi-Nagoya, Japan",
    "period": "September–October 2026"
  },
  {
    "event": "46th FIDE Chess Olympiad 2026",
    "winner": "Open: Uzbekistan (Gold), India (Silver); Women's: China (Gold), India (Bronze); India Won Nona Gaprindashvili Cup (Best Overall Combined Performance)",
    "country": "Uzbekistan / China / India",
    "placeHeld": "Samarkand, Uzbekistan",
    "period": "September 16–27, 2026"
  },
  {
    "event": "US Open 2026 (Tennis Grand Slam)",
    "winner": "Men's Singles: Alexander Zverev (def. Ben Shelton); Women's Singles: Elena Rybakina (def. Aryna Sabalenka)",
    "country": "Germany & Kazakhstan",
    "placeHeld": "Flushing Meadows, New York, USA",
    "period": "September 2026"
  },
  {
    "event": "TIME100 Next India 2026 Sports Honourees",
    "winner": "9 Indian Sports Personalities Featured (including Olympic Boxing Medallist Lovlina Borgohain)",
    "country": "India",
    "placeHeld": "Global / India",
    "period": "November 20, 2026"
  }
];

const caDataOut = `// =============================================================================
// CURRENT AFFAIRS DATA — SINGLE SOURCE OF TRUTH
// =============================================================================
window.CA_META = ${JSON.stringify(CA_META, null, 2)};

window.CA_VISITS_DATA = ${JSON.stringify(CA_VISITS_DATA, null, 2)};

window.CA_AWARDS_DATA = ${JSON.stringify(CA_AWARDS_DATA, null, 2)};

window.CA_FTA_DATA = ${JSON.stringify(CA_FTA_DATA, null, 2)};

window.CA_DATES_DATA = ${JSON.stringify(caDataCtx.window.CA_DATES_DATA, null, 2)};

window.CA_SPORTS_DATA = ${JSON.stringify(CA_SPORTS_DATA, null, 2)};
`;
fs.writeFileSync('ca_data.js', caDataOut, 'utf8');
console.log('2. Updated ca_data.js cleanly for Current Cycle (Aug–Nov 2026):',
  'Visits:', CA_VISITS_DATA.length,
  'Awards:', CA_AWARDS_DATA.length,
  'FTAs:', CA_FTA_DATA.length,
  'Dates:', caDataCtx.window.CA_DATES_DATA.length,
  'Sports:', CA_SPORTS_DATA.length);

// ============================================================================
// 3. PATCH curated Nov 2026 cards in current_affairs_db.js for consistency
// ============================================================================
const caDbCtx = { window: {} };
vm.createContext(caDbCtx);
vm.runInNewContext(fs.readFileSync('current_affairs_db.js', 'utf8'), caDbCtx);
const caDb = caDbCtx.window.CURRENT_AFFAIRS_DB;
const novCards = caDb['November 2026'] || [];

const patchCard = (id, fn) => {
  const it = novCards.find(x => x.id === id);
  if (it) fn(it);
};

patchCard('nov-2026-007', it => {
  it.publicationDate = '2026-11-01';
  it.text = 'The **5th edition** of the India–Australia Joint Military Exercise **AUSTRAHIND 2026** was conducted from **October 19 to November 1, 2026** at the **Foreign Training Node in Thiruvananthapuram, Kerala**, integrating land, sea, and air HADR and sub-conventional counter-terrorism drills under Chapter VII of the UN Mandate.';
  it.quickSummary = 'The 5th edition of India–Australia Joint Military Exercise <mark class="exam-target">AUSTRAHIND 2026</mark> took place at <mark class="exam-target">Thiruvananthapuram, Kerala</mark> (Oct 19–Nov 1, 2026) with integrated land, sea, and air HADR drills.';
  it.mcq = {
    question: 'Where was the 5th edition of the India–Australia Joint Military Exercise "AUSTRAHIND 2026" conducted from October 19 to November 1, 2026?',
    options: ['Mahajan Field Firing Ranges, Rajasthan', 'Foreign Training Node, Thiruvananthapuram, Kerala', 'Aundh, Pune', 'Chaubattia, Uttarakhand'],
    correct: 1,
    explanation: 'The 5th edition of Exercise AUSTRAHIND 2026 was held at the Foreign Training Node in Thiruvananthapuram, Kerala (Oct 19–Nov 1, 2026).'
  };
});

patchCard('nov-2026-025', it => {
  it.text = 'The **31st UN Climate Change Conference (UNFCCC COP31)** took place in **Antalya, Türkiye** (**November 9–22, 2026**), where India and Sweden (joined by Brazil) launched **LeadIT 3.0** and India championed **Big Cat Conservation** and a country-specific Just Transition Mechanism.';
  it.quickSummary = '<mark class="exam-target">UNFCCC COP31</mark> took place in <mark class="exam-target">Antalya, Türkiye</mark> (Nov 9–22, 2026), where India and Sweden launched <mark class="exam-target">LeadIT 3.0</mark>.';
  it.mcq = {
    question: 'Where was the 31st UN Climate Change Conference (UNFCCC COP31) hosted in November 2026, where India and Sweden launched LeadIT 3.0?',
    options: ['Baku, Azerbaijan', 'Antalya, Türkiye', 'Belém, Brazil', 'Cali, Colombia'],
    correct: 1,
    explanation: 'UNFCCC COP31 was held in Antalya, Türkiye (Nov 9–22, 2026), where India and Sweden launched LeadIT 3.0.'
  };
});

patchCard('nov-2026-029', it => {
  it.text = "Key 2026 literary and sporting milestones include **M. John Harrison** winning the **2026 Booker Prize** for *The End of Everything* (becoming at 81 the oldest winner & first sci-fi author), **Harry Kane** and **Alexia Putellas** winning the **2026 Ballon d'Or**, **Pankaj Advani** clinching his **28th career World Title** (IBSF Billiards, Doha), and **Arjun Erigaisi** breaching **2800 FIDE ELO**.";
  it.quickSummary = "<strong>M. John Harrison</strong> won the <mark class=\"exam-target\">2026 Booker Prize</mark> (<em>The End of Everything</em>); <strong>Harry Kane &amp; Alexia Putellas</strong> won the <mark class=\"exam-target\">2026 Ballon d'Or</mark>; <mark class=\"exam-target\">Pankaj Advani</mark> won his 28th World Title.";
  it.mcq = {
    question: 'Who won the 2026 Booker Prize for the novel "The End of Everything", becoming both the oldest-ever recipient (81) and the first science-fiction writer to win?',
    options: ['Samantha Harvey', 'M. John Harrison', 'Anne Carson', 'Paul Lynch'],
    correct: 1,
    explanation: 'British author M. John Harrison won the 2026 Booker Prize for The End of Everything.'
  };
});

fs.writeFileSync('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n`, 'utf8');
console.log('3. Patched curated Nov 2026 cards in current_affairs_db.js.');
