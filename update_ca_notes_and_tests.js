/**
 * update_ca_notes_and_tests.js
 * Synchronizes Current Affairs Syllabus Notes, Monthly Capsules, Official Syllabus Map,
 * AI Generated Notes, and Practice Mock Tests (CBT_EXAMS_DATABASE) through November 2026.
 */
const fs = require('fs');
const path = require('path');

// 1. Define the 4 Master Monthly Capsules (August, September, October, November 2026)
const CAPSULE_AUG_2026 = `
<div class="revision-card" style="background: rgba(20,20,30,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 20px; margin-bottom: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
    <h3 style="color: #4ade80; margin:0; font-weight: 700; font-size:1.3rem;">Tactical Sitrep: August 2026 Master Current Affairs Capsule</h3>
    <span style="background:rgba(34,197,94,0.15); color:#4ade80; border:1px solid #4ade80; border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:600;">HIGH-YIELD CYCLE 2026-27</span>
  </div>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:10px; font-size:1.1rem;">1. Defence Production &amp; Force Modernization</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Historic Domestic Defence Production Record:</strong> Crossed <strong>₹1.78 lakh crore</strong> in FY 2025–26, marking a near 4-fold increase since 2014 driven by private &amp; public sector defence corridors.</li>
    <li><strong>Diving Support Vessel (DSV) INS Nipun Commissioned:</strong> Second indigenously designed DSV built by Hindustan Shipyard Limited (HSL), Visakhapatnam. Equipped with Deep Submergence Rescue Vehicle (DSRV) mating capability for submarine rescue. Fifth Diving Support Craft (DSC A24) also launched at Titagarh (Kolkata).</li>
    <li><strong>Xtreme Weather Grade (XWG) Diesel:</strong> Indian Army and IOCL launched winterized diesel engineered to operate effectively down to <strong>-42°C</strong>, ensuring uninterrupted winter mobility across Eastern Ladakh and the Siachen Glacier.</li>
    <li><strong>Javelin ATGM &amp; SAFHAL IMRH Engine:</strong> Tata Advanced Systems (TASL) and Lockheed Martin signed an agreement to explore domestic co-production of the Javelin anti-tank missile. HAL and Safran operationalized the SAFHAL joint venture in Bengaluru for the Aravalli engine (IMRH helicopter).</li>
    <li><strong>Global Combat Air Programme (GCAP) Engagement:</strong> India joined the 6th-generation fighter programme (UK, Japan, Italy) as a Dialogue Partner to study fifth-plus generation avionics while advancing the indigenous AMCA project.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:10px; font-size:1.1rem;">2. Joint Exercises &amp; Bilateral Strategic Dialogues</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Exercise Udara Shakti 2026:</strong> Bilateral combat air drill between Indian Air Force (Su-30MKI) and Royal Malaysian Air Force (Su-30MKM) at Kuantan, Malaysia.</li>
    <li><strong>Exercise Mitra Shakti 2026 (10th Edition):</strong> India-Sri Lanka joint military counter-insurgency exercise at Maduru Oya, Sri Lanka.</li>
    <li><strong>India-Japan High-Level Engagements:</strong> Defence Minister Rajnath Singh hosted Japanese Minister Shinjiro Koizumi in New Delhi, reaffirming QUAD coordination and Free and Open Indo-Pacific (FOIP) security.</li>
    <li><strong>Rejection of China's Renaming in Arunachal Pradesh:</strong> India firmly rejected China's 4th list of 30 renamed places in Arunachal Pradesh, reiterating the 1914 McMahon Line boundary framework.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:10px; font-size:1.1rem;">3. Space, Environment &amp; Economy</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>National Space Day (August 23):</strong> Celebrated nationwide commemorating the landing of Chandrayaan-3 at 'Shiv Shakti Point' on the Moon's South Pole.</li>
    <li><strong>Arunachal Pradesh's 1st Ramsar Site:</strong> High-altitude glacial lake <em>Sangetsar Tso</em> (Madhuri Lake) in Tawang district designated as a Ramsar Wetland of International Importance.</li>
    <li><strong>Record Forex Reserves:</strong> Surged to an all-time high of <strong>$729.33 billion</strong> in August 2026.</li>
  </ul>
</div>
`.trim();

const CAPSULE_SEP_2026 = `
<div class="revision-card" style="background: rgba(20,20,30,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 20px; margin-bottom: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
    <h3 style="color: #4ade80; margin:0; font-weight: 700; font-size:1.3rem;">Tactical Sitrep: September 2026 Master Current Affairs Capsule</h3>
    <span style="background:rgba(34,197,94,0.15); color:#4ade80; border:1px solid #4ade80; border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:600;">HIGH-YIELD CYCLE 2026-27</span>
  </div>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:10px; font-size:1.1rem;">1. Air Power, Missile Procurement &amp; Stand-off Weapons</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Exercise Tarang Shakti 2026:</strong> IAF hosted its largest-ever multinational air exercise at Jodhpur, Rajasthan, featuring nearly 40 air forces. Validated complex composite air operations (COMAO) alongside indigenous LCA Tejas, Prachand LCH, and Netra AEW&amp;C.</li>
    <li><strong>160 SAT-SAAW Precision Glide Bombs:</strong> Ministry of Defence signed ₹810.79 crore contract with Bharat Dynamics Limited (BDL) for 160 Satellite Smart Anti-Airfield Weapons (SAT-SAAW), capable of precision stand-off runway cratering from up to 100 km.</li>
    <li><strong>Exercise Yudh Abhyas 2026 (22nd Edition):</strong> India-US joint military exercise at Mahajan Field Firing Range (Rajasthan); featured field combat demonstrations of indigenously assembled <strong>SkyStriker</strong> loitering munitions.</li>
    <li><strong>Exercise Varuna 2026:</strong> 22nd edition of Indo-French naval exercise in the Arabian Sea and Mediterranean featuring French Carrier Strike Group and Indian stealth destroyers.</li>
    <li><strong>Exercise SLINEX-26:</strong> Bilateral naval exercise between Indian Navy and Sri Lanka Navy conducted at Colombo, validating surface gunnery, VBSS, and maritime domain awareness under SAGAR.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:10px; font-size:1.1rem;">2. Strategic Space, Quantum Tech &amp; National Manufacturing</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>ISRO EOS-05 Earth Observation Satellite:</strong> Launched via GSLV Mark II rocket into Geosynchronous Transfer Orbit (GTO) / GEO for real-time 24/7 disaster monitoring and border surveillance.</li>
    <li><strong>Indo-French TRISHNA Mission:</strong> Joint thermal infrared satellite project between ISRO and CNES (France) progressed towards final payload integration for microclimate and water management.</li>
    <li><strong>DRDO TDF Quantum Breakthrough:</strong> DRDO contracted Zero mK India to indigenously develop a <strong>20 mK Dilution Refrigerator</strong>, a vital component for superconducting quantum computing and ultra-cold sensors.</li>
    <li><strong>12th Anniversary of 'Make in India' (Sept 25):</strong> Marked by milestone domestic production numbers across defence, electronics, and automotive sectors under DPIIT.</li>
    <li><strong>BEL Electronic Artillery Fuses:</strong> Ministry of Defence agreement with Bharat Electronics Limited to domestically produce proximity fuses for 155mm Dhanush, K9 Vajra, and ATAGS artillery systems.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:10px; font-size:1.1rem;">3. Global Diplomacy, Sports &amp; Economy</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Historic Double Gold at 45th Chess Olympiad (Budapest):</strong> India clinched historic team Gold in both Open and Women's categories (D. Gukesh, Arjun Erigaisi, Praggnanandhaa, Divya Deshmukh).</li>
    <li><strong>20th Asian Games (Aichi-Nagoya, Japan):</strong> Indian Men's and Women's Kabaddi teams both bagged Gold medals.</li>
    <li><strong>COAS General Dhiraj Seth Visits Russia:</strong> High-level review in Moscow on T-90 spares, AK-203 rifle production at Korwa (Amethi), and S-400 Triumf delivery schedules.</li>
    <li><strong>Defence Minister's Sri Lanka Visit:</strong> Signed three key defence MoUs in Colombo regarding maritime security infrastructure and patrol craft spares under the SAGAR doctrine.</li>
    <li><strong>OECD Upgrades India's GDP Forecast to 7.1%:</strong> Upgraded for FY 2026-27 citing strong domestic manufacturing and service exports.</li>
    <li><strong>World Ozone Day (Sept 16):</strong> Themed 'Montreal Protocol: Advancing Climate Action', commemorating the 1987 treaty and Kigali Amendment.</li>
  </ul>
</div>
`.trim();

const CAPSULE_OCT_2026 = `
<div class="revision-card" style="background: rgba(20,20,30,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 20px; margin-bottom: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
    <h3 style="color: #4ade80; margin:0; font-weight: 700; font-size:1.3rem;">Tactical Sitrep: October 2026 Master Current Affairs Capsule</h3>
    <span style="background:rgba(34,197,94,0.15); color:#4ade80; border:1px solid #4ade80; border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:600;">HIGH-YIELD CYCLE 2026-27</span>
  </div>

  <p style="color:#e2e8f0; line-height:1.6;">
    October 2026 represents a watershed month in India's defence modernization, border diplomacy, strategic deterrence, and geopolitical posture. This capsule provides structured, exam-calibrated notes designed specifically for <strong>UPSC CDS, NDA, AFCAT, and CAPF</strong> aspirants.
  </p>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">1. Strategic Deterrence, Submarine Nuclear Triad &amp; Shipbuilding</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Launch of SSBN S4* (Visakhapatnam):</strong> India launched its 4th Nuclear-Powered Ballistic Missile Submarine codenamed <em>S4*</em> at the Ship Building Centre (SBC).
      <ul style="color:#cbd5e1; margin-top:4px;">
        <li>Sequence of Indian SSBNs: <strong>INS Arihant (S2) &rarr; INS Arighaat (S3) &rarr; S4 (Aridhaman) &rarr; S4*</strong>.</li>
        <li>Features enlarged vertical launch systems capable of carrying intermediate-range nuclear SLBMs (K-4 with ~3,500 km range, and future K-5 with ~5,000 km range).</li>
        <li>Completes India's continuous at-sea deterrence (CASD) posture, ensuring a credible second-strike capability under India's 'No First Use' (NFU) nuclear doctrine.</li>
      </ul>
    </li>
    <li><strong>Project 77 (SSN Hunter-Killer Submarines):</strong> Cabinet Committee on Security (CCS) sanctioned over <strong>₹40,000 crore</strong> for indigenous design and construction of two Nuclear-Powered Attack Submarines (SSNs) at SBC, Visakhapatnam.</li>
    <li><strong>Naval &amp; Coast Guard Vessel Milestones:</strong>
      <ul style="color:#cbd5e1; margin-top:4px;">
        <li><strong>Nirdeshak (Yard 3026):</strong> 2nd of four Survey Vessels (Large) delivered by GRSE, Kolkata (after <em>INS Sandhayak</em>).</li>
        <li><strong>Abhay:</strong> 7th Anti-Submarine Warfare Shallow Water Craft (ASW-SWC) built by GRSE launched at L&amp;T Kattupalli; <strong>INS Mangrol</strong> built by CSL also inducted.</li>
        <li><strong>Adamya &amp; Akshar:</strong> Fast Patrol Vessels (FPVs) built by Goa Shipyard Limited (GSL) for the Indian Coast Guard featuring indigenous Controllable Pitch Propellers (CPP).</li>
      </ul>
    </li>
  </ul>

  <div style="background: rgba(74,222,128,0.08); border-left: 4px solid #4ade80; padding: 14px 16px; margin: 16px 0; border-radius: 0 8px 8px 0;">
    <strong style="color:#4ade80;">⚡ Exam Memory Trick (Submarine Sequence):</strong><br>
    Remember the acronym <strong>A-A-A-S</strong>: <strong>A</strong>rihant (S2) &rarr; <strong>A</strong>righaat (S3) &rarr; <strong>A</strong>ridhaman (S4) &rarr; <strong>S</strong>4* (S4 Star).
  </div>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">2. Major Defence Acquisitions, Aviation &amp; Indigenisation</h4>
  <table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:0.85rem;">
    <thead>
      <tr style="background:rgba(74,222,128,0.15); color:#4ade80;">
        <th style="padding:10px; border:1px solid rgba(255,255,255,0.1); text-align:left;">Platform / Initiative</th>
        <th style="padding:10px; border:1px solid rgba(255,255,255,0.1); text-align:left;">Key Specifications &amp; Partners</th>
        <th style="padding:10px; border:1px solid rgba(255,255,255,0.1); text-align:left;">Strategic Role</th>
      </tr>
    </thead>
    <tbody style="color:#e2e8f0;">
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Tata-Airbus C-295 FAL (Vadodara)</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Inaugurated by PM Modi &amp; Spanish PM Pedro Sánchez.<br>56 total aircraft: 16 fly-away from Seville (Spain) + <strong>40 manufactured in Vadodara by TASL</strong>.</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">India's 1st private sector military aircraft Final Assembly Line; replaces legacy HS-748 Avro fleet with STOL capability for ALGs.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>MQ-9B Predator (General Atomics)</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">31 Drones ($3.99B, FMS route)<br>&bull; Navy: 16 SeaGuardians<br>&bull; Army: 8 SkyGuardians &bull; IAF: 8 SkyGuardians</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">High-Altitude Long-Endurance (HALE) armed ISR over LAC and Indian Ocean Region (IOR). Over 35 hours endurance.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Swavlamban 3.0 &amp; ADITI 3.0</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">NIIO seminar at Bharat Mandapam.<br>Launched <strong>ADITI 3.0</strong> (up to ₹25 Cr grant for deep-tech) &amp; <strong>DISC 13</strong> under iDEX.</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Includes high-power microwave weapons, autonomous underwater swarm drones, and quantum key distribution.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Pralay Quasi-Ballistic Missile</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">DRDO developed, Range: 350-500 km, Solid-fuel canisterised</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Conventional tactical strike weapon capable of mid-flight maneuver to defeat missile defence shields.</td>
      </tr>
    </tbody>
  </table>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">3. Border Diplomacy, Summits &amp; Geopolitics</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>India-China LAC Patrolling Agreement (Depsang &amp; Demchok):</strong> Landmark disengagement and patrolling restoration pact along the Line of Actual Control (LAC) in Eastern Ladakh.
      <ul style="color:#cbd5e1; margin-top:4px;">
        <li>Restores coordinated patrolling rights up to traditional Patrolling Points (PP-10 to PP-13 in Depsang Bulge near Daulat Beg Oldie/Sub-Sector North, and Charding Ninglung Nallah junction in Demchok).</li>
        <li>Complements India's active global diplomacy following the <strong>2026 BRICS Summit hosted in New Delhi</strong> (New Delhi Leaders' Declaration).</li>
      </ul>
    </li>
    <li><strong>Polish PM Donald Tusk's Visit to India (Oct 21–23, 2026):</strong> Reinforced the India–Poland Strategic Partnership (2024–2028 Action Plan) and follow-up on the concluded <strong>India–EU Free Trade Agreement</strong> framework.</li>
    <li><strong>EAM Dr. S. Jaishankar's Engagements (Oct 2026):</strong> Strategic visits to the <strong>UAE (Oct 14–16)</strong> and <strong>Baku, Azerbaijan (Oct 23)</strong> strengthening West Asian and South Caucasus connectivity.</li>
    <li><strong>India–UK CETA &amp; India–Oman CEPA In Force (2026):</strong> India–UK Comprehensive Economic and Trade Agreement (in force July 15, 2026) and India–Oman CEPA (in force June 1, 2026) expanded tariff-free market access.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">4. Joint Military Exercises Tracker (October 2026)</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Exercise SIMBEX-2026 (33rd Edition — Oct 21–26):</strong> Singapore-India Maritime Bilateral Exercise at Visakhapatnam &amp; Bay of Bengal featuring RSN ship <em>RSS Supreme</em> across Harbour and Sea Phases (ASW, anti-air, surface drills). Longest uninterrupted bilateral naval exercise of the Indian Navy.</li>
    <li><strong>Exercise AUSTRAHIND 2026 (5th Edition — Oct 19–Nov 1):</strong> India–Australia joint military exercise at Foreign Training Node, <strong>Thiruvananthapuram (Kerala)</strong> focusing on coastal, island, and semi-urban HADR/sub-conventional operations.</li>
    <li><strong>Exercise Mountain Guardian 2026 (Oct 5–18):</strong> India–UAE joint military exercise at Foreign Training Node, <strong>Chaubattia (Uttarakhand)</strong> focusing on high-altitude mountain warfare and drone/surveillance integration.</li>
    <li><strong>Exercise Naseem Al Bahr (14th Edition):</strong> Bilateral naval exercise between Indian Navy (<em>INS Trikand</em>, Dornier MPA) and Royal Navy of Oman (<em>RNOV Al Seeb</em>) off Goa.</li>
    <li><strong>Exercise IBSAMAR VIII:</strong> Trilateral exercise between India (<em>INS Talwar</em>), Brazil, and South Africa at Simon's Town, South Africa.</li>
    <li><strong>Exercise KAZIND-2026 (9th Edition — Sept 28–Oct 11):</strong> India–Kazakhstan joint counter-terrorism drill in <strong>Oskemen, Kazakhstan</strong>; <strong>Exercise Al Najah V:</strong> India–Oman army exercise at Rabkoot.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">5. Nobel Prizes 2026 &amp; Major Awards Summary</h4>
  <table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:0.85rem;">
    <thead>
      <tr style="background:rgba(74,222,128,0.15); color:#4ade80;">
        <th style="padding:10px; border:1px solid rgba(255,255,255,0.1); text-align:left;">Award / Category</th>
        <th style="padding:10px; border:1px solid rgba(255,255,255,0.1); text-align:left;">Laureates &amp; Country</th>
        <th style="padding:10px; border:1px solid rgba(255,255,255,0.1); text-align:left;">Contribution / Breakthrough</th>
      </tr>
    </thead>
    <tbody style="color:#e2e8f0;">
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Medicine 2026</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Karl Deisseroth (USA), Peter Hegemann &amp; Georg Nagel (Germany)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Discoveries concerning light-gated ion channels and <em>optogenetics</em>.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Physics 2026</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Francis Halzen (USA)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Decisive contributions to the <em>IceCube Neutrino Observatory</em> and high-energy astrophysical neutrinos.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Chemistry 2026</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Henri B. Kagan (France) &amp; Kenso Soai (Japan)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Discovery of non-linear effects and autocatalysis in asymmetric organic synthesis.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Literature 2026</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Anne Carson (Canada)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Bold, inventive oeuvre in playful dialogue with the classical tradition creating new literary forms.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Peace 2026</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Navanethem "Navi" Pillay (South Africa)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Promoting peace, international law, and prosecuting war crimes, crimes against humanity, and genocide.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Economics 2026</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Robert E. Hall &amp; Michael Woodford (USA)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Microeconomic foundations of macroeconomic stabilisation.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Dadasaheb Phalke Award</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Anant Nag (India)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">India's highest cinema honour conferred for decades of excellence in Kannada and Indian cinema.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Ballon d'Or 2026</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Harry Kane (England) &amp; Alexia Putellas (Spain)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Kane became 1st Englishman in 25 years to win; Putellas won her 3rd Ballon d'Or Féminin.</td>
      </tr>
    </tbody>
  </table>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">6. Polity, Governance, Climate &amp; Welfare Schemes</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>5 New Classical Languages (Total 11):</strong> Union Cabinet approved Classical status for <strong>Marathi, Pali, Prakrit, Assamese, and Bengali</strong> (joining Tamil, Sanskrit, Kannada, Telugu, Malayalam, Odia).</li>
    <li><strong>51st Chief Justice of India:</strong> Justice Sanjiv Khanna appointed under Article 124(2), succeeding Justice D.Y. Chandrachud.</li>
    <li><strong>16th Finance Commission (Article 280):</strong> Chaired by <strong>Dr. Arvind Panagariya</strong> (Secretary: Ritvik Ranjanam Pandey) covering the 5-year award period beginning April 1, 2026.</li>
    <li><strong>Ayushman Vay Vandana Card &amp; U-WIN Portal:</strong> Launched on 9th Ayurveda Day (Oct 29). Provides universal free health coverage of <strong>₹5 lakh per year</strong> to all senior citizens aged <strong>70 years and above</strong> irrespective of income under AB PM-JAY, alongside the nationwide U-WIN digital immunization platform.</li>
    <li><strong>Severe Cyclonic Storm 'Dana':</strong> Made landfall between Bhitarkanika National Park and Dhamra Port (Odisha) on Oct 24–25; name contributed by <strong>Qatar</strong> (meaning 'generosity' or 'most perfectamente sized pearl' in Arabic).</li>
    <li><strong>UN CBD COP16 (Cali, Colombia):</strong> Established the <strong>'Cali Fund'</strong> for fair sharing of benefits from Digital Sequence Information (DSI) on genetic resources. India submitted its updated NBSAP aligned with the Kunming-Montreal Global Biodiversity Framework (30x30 target).</li>
  </ul>
</div>
`.trim();

const CAPSULE_JAN_2027 = `
<div class="revision-card" style="background: rgba(20,20,30,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 20px; margin-bottom: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
    <h3 style="color: #4ade80; margin:0; font-weight: 700; font-size:1.3rem;">Tactical Sitrep: January 2027 Master Current Affairs Capsule</h3>
    <span style="background:rgba(34,197,94,0.15); color:#4ade80; border:1px solid #4ade80; border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:600;">LATEST SITREP — JAN 1, 2027</span>
  </div>

  <p style="color:#e2e8f0; line-height:1.6;">
    January 2027 opens (updated <strong>January 1, 2027</strong>) with major defence, international, and regulatory milestones taking effect on Day 1: <strong>69th DRDO Foundation Day (Jan 1, 1958)</strong> under Chairman Dr. Jagannath Nayak, <strong>India joining the EU's €93.5B Horizon Europe (Pillar II)</strong> R&amp;D programme alongside a <strong>€500M EU clean energy package</strong> &amp; India–EU FTA rollout, sweeping <strong>2027 multilateral leadership transitions</strong> (new 5-nation <strong>UNSC</strong> cohort, <strong>China</strong> BRICS Chair, <strong>Lithuania</strong> EU Council H1 Presidency, <strong>UK</strong> G20 Presidency), and landmark <strong>RBI, DoT &amp; TRAI consumer/cyber reforms</strong> (digital fraud compensation up to 85%/₹25k via 1930, &gt;₹500 SMS alert rule, messaging SIM-binding &amp; &gt;24h outage rebates) plus key diplomatic, judicial, and naval appointments.
  </p>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:12px; font-size:1.1rem;">1. 69th DRDO Foundation Day &amp; Armed Forces 2027 Command Posture</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>69th DRDO Foundation Day (Jan 1, 2027):</strong> Established on <strong>January 1, 1958</strong> (merging TDE, DTDP &amp; DSO); motto <em>Balasya Mulam Vigyanam</em> ('Strength's Origin is in Science'). Led by Chairman <strong>Dr. Jagannath Nayak</strong>, highlighting Dec 29 <strong>Pinaka LRGR</strong> (ITR Chandipur) and NSTL/CSL <strong>HEAUV</strong> deep-sea trials.</li>
    <li><strong>Armed Forces New Year 2027 Readiness &amp; Key Postings:</strong> Army (incl. Sapta Shakti Command) and IAF issued New Year vigilance directives alongside Jan 1 Agniveer training intakes; key leadership entering 2027 includes <strong>ACM Ashutosh Dixit</strong> (CAS), <strong>AM Inderpal Singh Walia</strong> (VCAS), <strong>AM Tejinder Singh</strong> (CISC), <strong>Vice Adm. Rahul Vilas Gokhale</strong> (Controller Personnel Services) &amp; <strong>Vice Adm. Anil Jaggi</strong> (COS, Western Naval Command).</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:12px; font-size:1.1rem;">2. India–EU Horizon Europe Association &amp; 2027 Global Presidencies</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Horizon Europe Pillar II (Effective Jan 1, 2027):</strong> Following the Dec 16, 2026 Brussels meeting (PM Modi, EU Council Pres. <strong>António Costa</strong>, EU Commission Pres. <strong>Ursula von der Leyen</strong>), India becomes the <strong>25th non-EU country</strong> associated with the <strong>€93.5B</strong> programme (direct EU grant &amp; consortium access across Health, Digital/AI, Climate, Energy, Mobility), paired with a <strong>€500M clean energy package</strong> and <strong>India–EU FTA</strong> rollout (&gt;99% Indian exports tariff-cut).</li>
    <li><strong>UNSC Non-Permanent Members (Jan 1, 2027):</strong> <strong>Austria, Kyrgyzstan, Portugal, Trinidad &amp; Tobago, and Zimbabwe</strong> began 2-year terms (2027–28), replacing Denmark, Greece, Pakistan, Panama &amp; Somalia (joining continuing 2026–27 members Bahrain, Colombia, DRC, Latvia &amp; Liberia).</li>
    <li><strong>2027 Multilateral Chairs:</strong> <strong>China</strong> assumed <strong>2027 BRICS Chair</strong> (succeeding India; 19th Summit); <strong>Lithuania</strong> assumed <strong>H1 2027 EU Council Presidency</strong> (Jan–Jun; Greece H2); <strong>UK</strong> holds <strong>2027 G20 Presidency</strong>; <strong>Ghana</strong> holds <strong>2027 Kimberley Process Chair</strong>.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:12px; font-size:1.1rem;">3. Jan 1, 2027 RBI, DoT, TRAI Reforms &amp; Key Appointments</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>RBI Consumer Protection (Effective Jan 1, 2027):</strong> Digital banking fraud relief for gross losses ≤₹50,000 — <strong>85% of net loss or ₹25,000 (whichever is lower)</strong> once-in-a-lifetime (reported within 5 days to bank &amp; helpline <strong>1930</strong>); mandatory SMS alerts for electronic transactions <strong>above ₹500</strong>; stricter loan recovery rules (8 AM–7 PM window, mandatory ID); FDI records from June 2000 digitized.</li>
    <li><strong>DoT &amp; TRAI Telecom Rules:</strong> Mandatory <strong>SIM-binding</strong> for new messaging app accounts (WhatsApp, Telegram, Signal); <strong>TRAI</strong> mandates extra validity/rental rebates for network outages exceeding <strong>24 hours</strong>; tighter e-commerce dark-pattern &amp; 30-day reference-price norms.</li>
    <li><strong>Senior Appointments Entering 2027:</strong> <strong>Amit Kumar</strong> (PR to UN Geneva), <strong>Arindam Bagchi</strong> (High Commissioner to Sri Lanka), <strong>Justice Shalinder Kaur</strong> (full-time Chair, <strong>Mediation Council of India</strong> under Mediation Act 2023), and <strong>Tarun Chhabra</strong> (CMD, BSNL).</li>
  </ul>
</div>
`.trim();

const CAPSULE_DEC_2026 = `
<div class="revision-card" style="background: rgba(20,20,30,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 20px; margin-bottom: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
    <h3 style="color: #4ade80; margin:0; font-weight: 700; font-size:1.3rem;">Tactical Sitrep: December 2026 Master Current Affairs Capsule</h3>
    <span style="background:rgba(148,163,184,0.15); color:#cbd5e1; border:1px solid rgba(148,163,184,0.4); border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:600;">COMPLETE MONTH — DEC 1–31, 2026</span>
  </div>

  <p style="color:#e2e8f0; line-height:1.6;">
    December 2026 (complete <strong>Dec 1–31, 2026</strong>) closes with landmark year-end developments — constitution of the 2-year <strong>Delimitation Commission</strong> under <strong>Justice Satish Chandra Sharma (Retd.)</strong> (Dec 31, Nirvachan Sadan, alongside CEC Gyanesh Kumar), <strong>RBI's Dec 2026 Financial Stability Report (GNPA at multi-decadal low 1.6%, CRAR 17.6%)</strong>, <strong>ISRO's 2027 14-launch roadmap (+2 NSIL, +5 NGEs; $9B→$45B space economy) &amp; RLV TPS milestones</strong>, <strong>2026 FIDE World Blitz Chess (Magnus Carlsen 10th title &amp; Zhu Jiner)</strong> following India's <strong>GM Pranav V</strong> winning <strong>World Rapid Gold</strong>, <strong>Parliament Winter Session closing at 141% LS / 119% RS productivity (7 Bills passed)</strong>, <strong>DRDO Pinaka LRGR (ITR Chandipur, Dec 29) &amp; HEAUV deep-sea trials</strong>, <strong>'Defence Forces Vision 2047' &amp; 'Samanvay 2026'</strong>, <strong>7th National Water Awards Presidential ceremony (Dec 28)</strong>, <strong>Veer Baal Diwas (Dec 26)</strong>, <strong>PMRC 2026</strong>, <strong>Brussels India–EU Horizon Europe pact (Dec 16)</strong>, <strong>21st G20 Miami Summit (Doral Declaration, UK 2027 Presidency, ACITI &amp; Interim India–US Trade Pact)</strong>, <strong>DFPM-2026</strong>, <strong>55th Navy Day (Kochi)</strong>, <strong>107th Constitutional Amendment</strong>, &amp; <strong>64th RBI MPC (6.00%)</strong>.
  </p>

  <h4 style="color:#4ade80; margin-top:20px; margin-bottom:12px; font-size:1.1rem;">1. Year-End Closing Headlines: Delimitation, RBI FSR, ISRO 2027, World Chess &amp; Missiles (Dec 26–31)</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Delimitation Commission Constituted (Dec 30–31):</strong> Retd. SC Judge <strong>Justice Satish Chandra Sharma</strong> assumed charge at Nirvachan Sadan (Dec 31) as Chair of the 2-year Commission under the <strong>Delimitation Act, 2026</strong> &amp; <strong>107th Amendment</strong> (ex-officio: <strong>CEC Gyanesh Kumar</strong> &amp; State ECs; 10 non-voting associate members/state) to operationalize <strong>1/3rd Women's Reservation</strong> &amp; SC/ST seats (up to 50% seat expansion / 850 LS cap while freezing inter-state ratio).</li>
    <li><strong>RBI Financial Stability Report (Dec 2026):</strong> SCB <strong>GNPA fell to multi-decadal low 1.6%</strong> (Sept 2026; <strong>NNPA 0.4%</strong>, slippage 0.5%, <strong>CRAR 17.6%</strong>, CET1 15.7%) amid 7.9% Q2 GDP growth; flagged <strong>gold-loan surge (+51.3% YoY, esp. NBFCs)</strong>, top-3 borrower concentration &amp; cyber/AI risks.</li>
    <li><strong>ISRO 2027 Launch Roadmap &amp; RLV Progress (Dec 30):</strong> MoS Space Dr. Jitendra Singh announced <strong>21 launches for 2027</strong> (<strong>14 ISRO + 2 NSIL + 5 private NGEs</strong>) scaling India's <strong>$9B</strong> space economy toward <strong>$45B</strong> (399 of 434 foreign satellites launched post-2014); ISRO qualified RLV <strong>C-SiC</strong> wing leading-edge &amp; <strong>C-C</strong> nose-cap thermal protection.</li>
    <li><strong>Pinaka LRGR Flight-Test (Dec 29, Chandipur), HEAUV &amp; Defence Vision 2047:</strong> DRDO flight-tested <strong>Pinaka LRGR</strong> from an in-service launcher meeting Army PSQRs; NSTL/NPOL/CAIR/Navy &amp; <strong>CSL</strong> completed Arabian Sea <strong>HEAUV</strong> deep-sea trials; MoD released <strong>'Defence Forces Vision 2047'</strong>; Army–IAF held <strong>'Samanvay 2026'</strong> (Prayagraj); <strong>Lt Gen AVS Rathee</strong> became COS, Eastern Command.</li>
    <li><strong>2026 FIDE World Rapid &amp; Blitz Chess (Istanbul, Dec 26–30):</strong> India's 20-year-old <strong>GM Pranav V</strong> won <strong>World Rapid Open Gold</strong> undefeated (<strong>10/13</strong> ahead of Magnus Carlsen — 2nd Indian after V. Anand 2017) &amp; <strong>Lei Tingjie</strong> won Women's Rapid; in <strong>World Blitz (Dec 29–30)</strong>, <strong>GM Magnus Carlsen</strong> won a record <strong>10th title</strong> (def. Ediz Gurel) &amp; China's <strong>GM Zhu Jiner</strong> won Women's Blitz Gold (def. 11-year-old IM Bodhana Sivanandan).</li>
    <li><strong>Parliament Winter Session Closing (Dec 21–30 — 7 Sittings):</strong> Adjourned <em>sine die</em> at <strong>~141% Lok Sabha</strong> &amp; <strong>~119% Rajya Sabha</strong> productivity, passing <strong>7 Bills</strong> — <strong>Railways (Amendment) Bill 2026</strong> (privatization ruled out), <strong>National Anti-Doping (Amendment) Bill 2026</strong>, <strong>CGST/IGST/UTGST Bills</strong>, <strong>NCT of Delhi Laws Second Amendment Bill</strong>, Supplementary Demands (₹1.10L Cr fertilizer subsidy) &amp; RS passage of GI of Goods Amendment Bill.</li>
    <li><strong>7th National Water Awards (Dec 28), Veer Baal Diwas (Dec 26) &amp; PMRC 2026:</strong> President Murmu presented 7th NWA (1st UP WRM, Tamil Nadu JJM, Andhra Pradesh JSJB) urging <strong>'Water Discipline'</strong> &amp; traditional <em>Naulas/Surangams/Johads/Vavs</em>; Dec 26 marked <strong>Veer Baal Diwas</strong> &amp; <strong>PM Rashtriya Bal Puraskar</strong>; MoE launched <strong>PMRC 2026</strong>.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">2. Mid- &amp; Late-December Defence, G20 Miami Summit, Brussels EU Pact &amp; Sports (Dec 12–25)</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>21st G20 Miami Summit (Dec 14–16 — Doral Declaration) &amp; Brussels EU Leaders' Meeting (Dec 16):</strong> Adopted Doral Declaration sans Brazil; <strong>UK</strong> received <strong>2027 Presidency</strong>. PM Modi unveiled <strong>G20 DEEP, FAIR &amp; FAST</strong>, <strong>1st ACITI Summit</strong>, <strong>Interim India–US Trade Agreement</strong> ($500B target, 17% reciprocal tariff, 1,850+ categories exempt, dairy/cereals/millets shielded) &amp; <strong>$50B India–Canada CEPA</strong> (Ottawa); in Brussels (Dec 16), signed <strong>Horizon Europe Pillar II</strong> association (effective Jan 1, 2027) &amp; <strong>€500M EU climate package</strong> alongside India–EU FTA rollout.</li>
    <li><strong>BEL 'Shakti' EW, Army 'PRATHAM' AI, DFPM-2026 &amp; Gaganyaan Schedule:</strong> BEL ₹440 Cr Navy <em>Shakti</em> EW suites; Army air-gapped 10B LLM <em>PRATHAM</em>; <strong>DFPM-2026</strong> (₹1,000 Cr DMA power, DGQA/DGNCC, ECHS); 100% indigenous AK-203 <em>'Sher'</em> (Korwa) &amp; ₹500 Cr IIT Kanpur Drone Hub; Gaganyaan G-1 (<em>Vyommitra</em>) in <strong>Q1 2027</strong> &amp; crewed/BAS-01 by <strong>2028</strong>.</li>
    <li><strong>Appointments, Forex &amp; Sports (Dec 15–25):</strong> <strong>Justice Ravi Ranjan</strong> (1st NST Chair); <strong>Beena Vaheed</strong> (UCO Bank); <strong>Prasoon Joshi</strong> (Prasar Bharati); Forex <strong>$702.04B</strong>; <strong>Maharashtra</strong> won <strong>8th KIYG Telangana</strong> (143 medals / 58G); India beat SL <strong>2–1</strong> in ODIs (Gill 172*, Kohli 107*, Rohit 179); <strong>Dhruv Negi &amp; Anmol Kharb</strong> won 88th Senior National Badminton.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">3. Early-December Core &amp; Complete December Important Days Calendar (Dec 1–31)</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Early Dec Highlights:</strong> <strong>55th Navy Day (Dec 4, Kochi)</strong> &amp; <em>Op Urja Suraksha</em>; DAC ₹1.10L Cr AoN &amp; HAL ₹650 Cr ICG Dorniers; <strong>Dr. Jagannath Nayak</strong> (DRDO Chairman) &amp; <strong>Wg Cdr Khushboo Gupta</strong> (1st woman IAF flying-unit commander); <strong>20th Ex Surya Kiran</strong> (Saljhandi, Nepal) &amp; <strong>Ex Dweep Shakti 2026</strong> (ANC); <strong>107th Constitutional Amendment</strong>; <strong>64th RBI MPC (6.00%)</strong>; UN BBNJ ratification; <strong>Odisha</strong> (NECA 2026); <strong>Dario Amodei</strong> (TIME 2026) &amp; Dec 10 Nobels; <strong>Javokhir Sindarov</strong> def. D. Gukesh (7.5–5.5); <strong>Gagan Narang</strong> (IOA) &amp; <strong>Dr. R.P. Singh</strong> (Hockey India).</li>
    <li><strong>Complete Dec 1–31 Important Days:</strong> <strong>Dec 1</strong> World AIDS Day &amp; BSF Raising Day (1965); <strong>Dec 2</strong> National Pollution Control Day; <strong>Dec 4</strong> 55th Navy Day (<em>'Surakshit Sagar, Samriddh Bharat'</em>); <strong>Dec 5</strong> World Soil Day; <strong>Dec 7</strong> Armed Forces Flag Day; <strong>Dec 10</strong> Human Rights Day; <strong>Dec 14</strong> National Energy Conservation Day; <strong>Dec 15</strong> Sanchar Lekha Diwas; <strong>Dec 16</strong> 55th Vijay Diwas; <strong>Dec 19</strong> Goa Liberation Day (1961 <em>Op Vijay</em>); <strong>Dec 20</strong> SSB Raising Day; <strong>Dec 22</strong> National Mathematics Day; <strong>Dec 23</strong> Kisan Diwas; <strong>Dec 24</strong> National Consumer Rights Day (40 yrs CPA 1986); <strong>Dec 25</strong> Good Governance Day; <strong>Dec 26</strong> Veer Baal Diwas; <strong>Dec 27</strong> Int. Day of Epidemic Preparedness.</li>
  </ul>
</div>
`.trim();

const CAPSULE_NOV_2026 = `
<div class="revision-card" style="background: rgba(20,20,30,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 20px; margin-bottom: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
    <h3 style="color: #4ade80; margin:0; font-weight: 700; font-size:1.3rem;">Tactical Sitrep: November 2026 Master Current Affairs Capsule</h3>
    <span style="background:rgba(148,163,184,0.15); color:#cbd5e1; border:1px solid rgba(148,163,184,0.4); border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:600;">NOV 2026 — THROUGH NOV 29</span>
  </div>

  <p style="color:#e2e8f0; line-height:1.6;">
    November 2026 (updated through <strong>November 29, 2026</strong>) covers major military exercises (<strong>Sea Vigil-26</strong>, <strong>Mitra Shakti 2026</strong> in Sri Lanka, <strong>Harimau Shakti 2026</strong> in Malaysia, <strong>Poorvi Prahar</strong>, <strong>Antariksha Abhyas 2026</strong>, <strong>Rahat Mitra</strong>, <strong>Malabar 2026</strong>, <strong>Vajra Prahar</strong>, <strong>Garud Shakti</strong>, <strong>VINBAX</strong>, <strong>AUSTRAHIND</strong>), landmark naval contracts (<strong>₹53,866.50 Cr for 8 Next-Generation Corvettes</strong> &amp; <strong>₹1,976.40 Cr Barak Upgrade</strong>, Draft DAP 2026), DRDO <strong>LRLACM</strong> &amp; <strong>Pralay</strong> tests, President Murmu's <strong>INA Ezhimala POP</strong> &amp; RM's <strong>151st NDA POP / DIAT Pune</strong> convocation, <strong>UNFCCC COP31</strong> (Antalya, Türkiye) &amp; <strong>CCPI 2027</strong>, PM Modi's <strong>Manila (ASEAN/EAS)</strong> &amp; Nepal PM <strong>Balendra Shah</strong> visits, <strong>India–New Zealand FTA</strong>, 26th RBI Governor <strong>Sanjay Malhotra</strong>, <strong>77th Constitution Day</strong> &amp; <strong>53rd CJI Justice Surya Kant</strong>, <strong>National Milk Day &amp; Gopal Ratna Awards</strong>, <strong>57th IFFI Goa</strong>, <strong>World Chess Championship 2026</strong> &amp; <strong>Syed Modi 2026</strong>.
  </p>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">1. Joint Military Exercises, Naval Acquisitions &amp; Armed Forces Milestones</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>5th Pan-India Coastal Defence Exercise 'Sea Vigil-26' (Nov 11–19):</strong> Coordinated by the <strong>Indian Navy</strong> across India's entire coastline and EEZ in two stages — <strong>CDSRE phase (Nov 11–17)</strong> and <strong>Sea Phase (Nov 18–19)</strong> — involving Coast Guard, Marine Police, Customs, and Port Authorities as a precursor to <strong>TROPEX</strong>.</li>
    <li><strong>12th Exercise MITRA SHAKTI 2026 (Nov 13–26 — Maduru Oya, Sri Lanka):</strong> 170-member Indian contingent led by the <strong>Rajputana Rifles</strong> + <strong>IAF</strong> conducting UN Chapter VII semi-urban counter-terrorism drills with Sri Lankan forces.</li>
    <li><strong>6th Exercise HARIMAU SHAKTI 2026 (Nov 19–30 — Ipoh, Malaysia):</strong> 120 soldiers each from India and Malaysia rehearsing jungle/semi-urban counter-terror tactics with <strong>UAS, Counter-UAS (C-UAS), Manned-Unmanned Teaming (MUM-T)</strong>, and Counter-IED.</li>
    <li><strong>Inaugural India–Myanmar Tri-Services HADR Exercise 'RAHAT MITRA' (Chennai):</strong> First bilateral Tri-Services disaster-relief drill between India and Myanmar across land, sea, and air domains; <strong>INS Sahyadri</strong> also joined <strong>Exercise Malabar 2026</strong> at Yokosuka, Japan.</li>
    <li><strong>MoD ₹53,866.50 Cr Next-Generation Corvettes &amp; ₹1,976.40 Cr Barak Upgrade (Nov 18):</strong> Contracts split between <strong>GRSE Kolkata (5 NGCs)</strong> and <strong>GSL Goa (3 NGCs)</strong>; <strong>IAI (Israel)</strong> contracted on Nov 18 for Barak Point Defence Missile System upgrades; <strong>Draft DAP 2026</strong> raises <em>Buy (Indian-IDDM)</em> content to <strong>60%</strong>.</li>
    <li><strong>INA Ezhimala POP (Nov 28), 151st NDA POP &amp; DIAT Pune Convocation (Nov 29):</strong> President Droupadi Murmu reviewed 427 trainees (69 women, 18 foreign) at INA Ezhimala; RM Rajnath Singh reviewed NDA Khadakwasla's 151st Course, addressed <strong>DIAT Pune's 15th Convocation</strong> &amp; <strong>66th NDC Valedictory (Nov 26)</strong>; <strong>INS Chilka</strong> passed out 3,300+ Agniveers/Naviks (Nov 13); women officers in Armed Forces crossed <strong>11,000</strong>.</li>
    <li><strong>DRDO LRLACM (Nov 12) &amp; Pralay (Nov 5) Flight Tests:</strong> Maiden flight-test of <strong>1,000+ km Long Range Land Attack Cruise Missile (LRLACM)</strong> from ITR Chandipur (ADE Bengaluru + BDL + BEL; ground &amp; naval UVLM launch) and user-evaluation flight test of <strong>Pralay</strong> quasi-ballistic missile from Dr. APJ Abdul Kalam Island.</li>
    <li><strong>Tri-Service Exercises 'POORVI PRAHAR' (Nov 10–18) &amp; 'ANTARIKSHA ABHYAS – 2026' (Nov 11–13):</strong> Eastern Command high-altitude Arunachal LAC exercise integrating Navy P-8I &amp; IAF Prachand/Rafale; India's 1st Tri-Service military space exercise by <strong>Defence Space Agency (DSA, HQ IDS)</strong>.</li>
    <li><strong>Early-November Bilateral Exercises &amp; Indigenisation:</strong> <strong>15th Vajra Prahar</strong> (Idaho, USA), <strong>9th Garud Shakti</strong> (Jakarta, Indonesia), <strong>5th VINBAX</strong> (first Bi-Service Army+IAF format at Ambala), <strong>5th AUSTRAHIND 2026</strong> (Oct 19–Nov 1, Thiruvananthapuram, Kerala), <strong>Mountain Guardian 2026</strong> (India–UAE at Chaubattia, Uttarakhand), <strong>3rd MAHASAGAR</strong> (10 IOR nations), <strong>550 'ASMI' 9&times;19mm</strong> pistols (Northern Command), <strong>Air Marshal Inderpal Singh Walia</strong> as <strong>52nd VCAS</strong>, and <strong>AFCAT 01/2027 Notification</strong>.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">2. Climate Summits, Space, Science &amp; Disaster Management</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>UNFCCC COP31 Concludes in Antalya, Türkiye (Nov 9–22, 2026):</strong> Ended without an overarching cover consensus amid fossil-fuel phase-out and finance disputes while advancing Just Transition &amp; electrification tracks. India advocated <strong>Big Cat Conservation</strong> as climate mitigation and a country-specific Just Transition Mechanism; <strong>CCPI 2027</strong> ranked India <strong>28th</strong>.</li>
    <li><strong>ISRO GSLV-F18 / NVS-03, Hab-1 Analog Mission &amp; ESA Proba-3:</strong> GSLV-F18 deployed NavIC satellite <strong>NVS-03</strong> (Oct 30) alongside ISRO's plan for 4 launch pads by 2029; ISRO HSFC launched India's 1st Analog Space Mission <strong>'Hab-1'</strong> in <strong>Leh, Ladakh</strong>; ESA's twin solar mission <strong>Proba-3</strong> arrived at Sriharikota; Japan launched <strong>LignoSat</strong> (wooden satellite).</li>
    <li><strong>Cyclone 'Akvan' &amp; Public Health Milestones:</strong> Cyclone <em>Akvan</em> made landfall near <strong>Gopalpur, Odisha</strong> triggering rapid coastal evacuations; India crossed <strong>1 crore HPV vaccination doses</strong> and developed its first indigenous <strong>H5N1 bird flu vaccine</strong>.</li>
    <li><strong>7th ISA Assembly (New Delhi, Nov 3–6):</strong> <strong>Ashish Khanna</strong> elected 3rd Director General of the International Solar Alliance (HQ: Gurugram).</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">3. Diplomacy, Economy, Polity &amp; Governance</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>PM Modi Visits Manila (Nov 16–17), Hosts Nepal PM Balendra Shah (Nov 22–23) &amp; 25th IORA (New Delhi):</strong> Proposed ASEAN tourist e-Visa fee waiver in Manila; unveiled 10-pillar Joint Vision &amp; <strong>₹15,000 crore package</strong> with Nepal PM Balendra Shah; hosted <strong>25th IORA Council of Ministers</strong> advancing MAHASAGAR.</li>
    <li><strong>India's 2026 Trade Deals &amp; FTAs + 26th RBI Governor Sanjay Malhotra:</strong> <strong>India–UK CETA</strong> (in force July 15, 2026), <strong>India–Oman CEPA</strong> (in force June 1, 2026), <strong>India–EU FTA</strong> (negotiations concluded Jan 27, 2026; legal scrubbing), <strong>India–New Zealand FTA</strong> (post-study work rights Nov 16), and <strong>India–Chile CEPA</strong> upgrade talks. 26th RBI Governor <strong>Sanjay Malhotra</strong> maintained repo rate at 5.25% and projected $685B AI value for MSMEs.</li>
    <li><strong>77th Constitution Day / Samvidhan Diwas (Nov 26) &amp; 53rd CJI Justice Surya Kant:</strong> Celebrated under theme <em>"The Constitution @77: Dr. B.R. Ambedkar's Constitutional Vision and the Future of Indian Democracy"</em> with Preamble readings in <strong>23 languages</strong>; <strong>53rd CJI Justice Surya Kant</strong> highlighted Supreme Court tech upgrades and broader access to justice.</li>
    <li><strong>Major Nov 2026 SC Verdicts &amp; Schemes:</strong> 9-Judge Bench on <strong>Article 39(b)</strong> (8:1, <em>Property Owners Association</em>); 7-Judge Bench on <strong>AMU Article 30(1)</strong> (4:3, overruling <em>Azeez Basha</em>); <strong>Article 142</strong> pan-India anti-bulldozer guidelines (15-day notice); <strong>LMV licence</strong> up to 7,500 kg; <strong>PM-Vidyalaxmi Scheme</strong> (₹3,600 Cr, 75% guarantee up to ₹7.5L).</li>
    <li><strong>Key Appointments:</strong> <strong>Karthik Muralidharan</strong> appointed Chief Economist of the <strong>Asian Development Bank (ADB, Manila)</strong>; <strong>Dr. Sharan Kumar Limbale</strong> elected President of the <strong>100th Marathi Sahitya Sammelan</strong>.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">4. Awards, Sports, Culture &amp; Complete November Important Days</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>57th IFFI Goa (Nov 20–28), Booker Prize 2026, Miss Universe 2026 &amp; Indira Gandhi Peace Prize:</strong> Portuguese-French film <em><strong>Aquí</strong></em> (dir. <strong>Tiago Guedes</strong>) won the <strong>Golden Peacock</strong> at 57th IFFI; <strong>M. John Harrison</strong> won the <strong>Booker Prize 2026</strong> for <em>The End of Everything</em>; <strong>Anant Nag</strong> named for Dadasaheb Phalke Award; <strong>Jennifer Barreto</strong> (Puerto Rico) won <strong>75th Miss Universe 2026</strong>; <strong>Graça Machel</strong> selected for the <strong>Indira Gandhi Prize for Peace, Disarmament and Development</strong>.</li>
    <li><strong>Sports Highlights (Aug–Nov 2026):</strong> Defending World Champion <strong>D. Gukesh</strong> vs Uzbekistan's <strong>Javokhir Sindarov</strong> in <strong>FIDE World Chess Championship 2026 (Geneva)</strong>; <strong>46th Chess Olympiad (Samarkand)</strong> — India Open Silver, Women's Bronze &amp; Nona Gaprindashvili Cup; <strong>20th Asian Games (Aichi-Nagoya)</strong> — India 4th with <strong>85 medals (21G, 27S, 37B)</strong>; <strong>Ballon d'Or 2026</strong> — Harry Kane &amp; Alexia Putellas; <strong>US Open 2026</strong> — Alexander Zverev &amp; Elena Rybakina; <strong>Syed Modi Super 300 (Lucknow, Nov 24–29)</strong>; <strong>100th Fit India Sundays on Cycle (Nov 29)</strong>; <strong>Pankaj Advani</strong> (28th World Billiards title).</li>
    <li><strong>Important Days (Nov 1–29):</strong> <strong>Nov 5</strong> World Tsunami Day; <strong>Nov 7</strong> National Cancer Awareness Day (<em>NexCAR19</em>) &amp; Sir C.V. Raman Jayanti; <strong>Nov 9</strong> National Legal Services Day &amp; Uttarakhand Day; <strong>Nov 11</strong> National Education Day (Maulana Azad); <strong>Nov 12</strong> Public Service Broadcasting Day; <strong>Nov 14</strong> Children's Day &amp; World Diabetes Day; <strong>Nov 15</strong> <strong>Janjatiya Gaurav Divas</strong> (151st Birsa Munda Jayanti, PM-JANMAN/DAJGUA) &amp; Jharkhand Day; <strong>Nov 16</strong> <strong>National Press Day</strong> (PCI: <em>"Journalism: Populist or Responsible"</em>); <strong>Nov 19</strong> <strong>World Toilet Day</strong> (<em>"Safe toilets. Equal futures."</em> / India <strong>SSGB</strong> campaign); <strong>Nov 26</strong> <strong>77th Constitution Day</strong> &amp; <strong>National Milk Day</strong> (Dr. Verghese Kurien / <strong>National Gopal Ratna Awards 2026</strong> in Patna); <strong>Nov 29</strong> Bhupen Hazarika Birth Centenary Closing (New Delhi) &amp; 100th Fit India Cycle.</li>
  </ul>
</div>
`.trim();

// 2. Write clean notes_extra_current-affairs.js
const notesExtraContent = `// =============================================================================
// EXPANDED_NOTES_DATA — STRATEGIC CURRENT AFFAIRS CAPSULES (AUG 2026–JAN 2027)
// =============================================================================
window.EXPANDED_NOTES_DATA = window.EXPANDED_NOTES_DATA || {};
var EXPANDED_NOTES_DATA = window.EXPANDED_NOTES_DATA;

window.EXPANDED_NOTES_DATA["ca-january-2027-capsule"] = \`${CAPSULE_JAN_2027.replace(/`/g, '\\`')}\`;

window.EXPANDED_NOTES_DATA["ca-december-2026-capsule"] = \`${CAPSULE_DEC_2026.replace(/`/g, '\\`')}\`;

window.EXPANDED_NOTES_DATA["ca-november-2026-capsule"] = \`${CAPSULE_NOV_2026.replace(/`/g, '\\`')}\`;

window.EXPANDED_NOTES_DATA["ca-october-2026-capsule"] = \`${CAPSULE_OCT_2026.replace(/`/g, '\\`')}\`;

window.EXPANDED_NOTES_DATA["ca-september-2026-capsule"] = \`${CAPSULE_SEP_2026.replace(/`/g, '\\`')}\`;

window.EXPANDED_NOTES_DATA["ca-august-2026-capsule"] = \`${CAPSULE_AUG_2026.replace(/`/g, '\\`')}\`;
`;

fs.writeFileSync('notes_extra_current-affairs.js', notesExtraContent, 'utf8');
console.log('Updated notes_extra_current-affairs.js');

// 3. Update syllabus_data.js
const sylCtx = { window: {} };
const vm = require('vm');
vm.createContext(sylCtx);
vm.runInContext(fs.readFileSync('syllabus_data.js', 'utf8'), sylCtx);
const officialSyl = sylCtx.window.OFFICIAL_SYLLABUS_DATA;

officialSyl['ca-january-2027-capsule'] = "1. Sub-topics: 69th DRDO Foundation Day (Jan 1, 1958 — Balasya Mulam Vigyanam, Dr. Jagannath Nayak, Pinaka LRGR & HEAUV); Armed Forces 2027 Command Posture (ACM Ashutosh Dixit CAS, AM Inderpal Singh Walia VCAS, AM Tejinder Singh CISC, Vice Adm. Rahul Vilas Gokhale & Vice Adm. Anil Jaggi); India Joins Horizon Europe (€93.5B Pillar II — 25th non-EU nation) & €500M EU Clean Energy Package + India-EU FTA Rollout; 2027 Global Multilateral Rotations (UNSC 2027-28 Austria/Kyrgyzstan/Portugal/Trinidad & Tobago/Zimbabwe, China BRICS 2027 Chair, Lithuania EU Council H1 2027 Presidency, UK G20 2027); Jan 1 RBI Digital Fraud Compensation (85% / ₹25,000 max, helpline 1930) & >₹500 SMS Rule, DoT Messaging SIM-Binding, TRAI >24h Outage Compensation & Appointments (Amit Kumar UN Geneva, Arindam Bagchi Sri Lanka, Justice Shalinder Kaur Mediation Council, Tarun Chhabra BSNL). 2. Standard: UPSC CDS/NDA/AFCAT High-Yield Sitrep (Updated Jan 1, 2027). 3. Exams: CDS, NDA, AFCAT, CAPF.";
officialSyl['ca-december-2026-capsule'] = "1. Sub-topics: Delimitation Commission Constituted (Dec 30-31 — Retd. SC Judge Justice Satish Chandra Sharma Chair, CEC Gyanesh Kumar, 2-yr term, 1/3rd Women's Reservation & 850 LS cap); RBI Dec 2026 Financial Stability Report (GNPA multi-decadal low 1.6%, NNPA 0.4%, CRAR 17.6%, Gold Loans +51.3%); ISRO 2027 Launch Manifest (14 ISRO + 2 NSIL + 5 NGEs, $9B to $45B Space Economy, 399/434 post-2014 foreign satellites) & RLV C-SiC/C-C TPS; 2026 FIDE World Rapid (GM Pranav V Open Gold 10/13, Lei Tingjie) & World Blitz (Magnus Carlsen 10th title, Zhu Jiner) in Istanbul; Parliament Winter Session Closing (141% LS / 119% RS productivity, 7 Bills — Railways, Anti-Doping, NCT Delhi & 3 GST Bills); DRDO Pinaka LRGR (Dec 29), HEAUV (CSL), Defence Forces Vision 2047 & Samanvay 2026; 7th National Water Awards (Dec 28), Veer Baal Diwas (Dec 26) & PMRC 2026; Brussels EU Horizon Europe Pact (Dec 16), 21st G20 Miami Summit (Doral Declaration, UK 2027, ACITI & Interim India-US Trade Pact), DFPM-2026, BEL Shakti EW, Army PRATHAM LLM, 8th KIYG Maharashtra (143 Medals), 55th Navy Day (Kochi) & Dec 1-31 Important Days. 2. Standard: UPSC CDS/NDA/AFCAT High-Yield Sitrep (Complete Dec 1-31, 2026). 3. Exams: CDS, NDA, AFCAT, CAPF.";
officialSyl['ca-november-2026-capsule'] = "1. Sub-topics: 5th Sea Vigil-26 Coastal Defence Exercise; 12th Mitra Shakti 2026 (Maduru Oya, Sri Lanka); 6th Harimau Shakti 2026 (Ipoh, Malaysia — UAS/C-UAS/MUM-T); Inaugural India-Myanmar Rahat Mitra HADR (Chennai) & INS Sahyadri at Malabar 2026; MoD ₹53,866.50 Cr 8 NGCs (5 GRSE, 3 GSL), ₹1,976.40 Cr Barak Upgrade (IAI) & Draft DAP 2026; President Murmu INA Ezhimala POP (Nov 28) & RM 151st NDA POP / 15th DIAT Pune Convocation (Nov 29); DRDO LRLACM (1,000+ km) & Pralay Tests; Poorvi Prahar & Antariksha Abhyas 2026; Vajra Prahar, Garud Shakti, VINBAX, AUSTRAHIND & 3rd MAHASAGAR; UNFCCC COP31 Antalya & CCPI 2027 (India 28th); PM Modi Manila (ASEAN/EAS) & Nepal PM Balendra Shah Visit; India-New Zealand FTA & 26th RBI Governor Sanjay Malhotra ($685B MSME AI); 77th Constitution Day (Nov 26) & 53rd CJI Justice Surya Kant; National Milk Day & Gopal Ratna Awards 2026 (Patna); Janjatiya Gaurav Divas (151st Birsa Munda Jayanti), National Press Day & World Toilet Day (SSGB); 57th IFFI Goa Golden Peacock ('Aquí' by Tiago Guedes), 75th Miss Universe 2026 (Jennifer Barreto) & Indira Gandhi Peace Prize (Graça Machel); World Chess Championship 2026 (D. Gukesh vs J. Sindarov), Syed Modi Super 300 & 100th Fit India Cycle; Cyclone Akvan & ADB Chief Economist Karthik Muralidharan. 2. Standard: UPSC CDS/NDA/AFCAT High-Yield Sitrep (Updated Nov 29, 2026). 3. Exams: CDS, NDA, AFCAT, CAPF.";
officialSyl['ca-october-2026-capsule'] = "1. Sub-topics: 4th SSBN S4* launch & Project 77 SSNs, India-China LAC Patrolling Agreement (Depsang & Demchok), Tata-Airbus C-295 FAL Vadodara, 31 MQ-9B Predators, Swavlamban 3.0 & ADITI 3.0, Nobel Prizes 2026, 5 New Classical Languages (11 total), 51st CJI Justice Sanjiv Khanna, 16th Finance Commission, Ayushman Vay Vandana 70+ card, Cyclone Dana, CBD COP16 Cali Fund. 2. Standard: UPSC CDS/NDA/AFCAT High-Yield Sitrep. 3. Exams: CDS, NDA, AFCAT, CAPF.";
officialSyl['ca-september-2026-capsule'] = "1. Sub-topics: Exercise Tarang Shakti 2026, 160 SAT-SAAW Glide Bombs, Exercise Yudh Abhyas & SkyStriker, Exercise Varuna & SLINEX, ISRO EOS-05 & TRISHNA Mission, 45th Chess Olympiad Double Gold (Budapest), 20th Asian Games Kabaddi Gold. 2. Standard: UPSC CDS/NDA/AFCAT High-Yield Sitrep. 3. Exams: CDS, NDA, AFCAT, CAPF.";
officialSyl['ca-august-2026-capsule'] = "1. Sub-topics: Record ₹1.78L Cr Defence Production, INS Nipun DSV, Xtreme Weather Grade (-42°C) Diesel, SAFHAL Aravalli Engine, GCAP Dialogue Partner, Exercise Udara Shakti & Mitra Shakti, National Space Day (Aug 23), Sangetsar Tso Ramsar Site. 2. Standard: UPSC CDS/NDA/AFCAT High-Yield Sitrep. 3. Exams: CDS, NDA, AFCAT, CAPF.";

const sylOut = '// Official UPSC CDS/NDA/AFCAT Detailed Syllabus Context Map\nwindow.OFFICIAL_SYLLABUS_DATA = ' + JSON.stringify(officialSyl, null, 2) + ';\n';
fs.writeFileSync('syllabus_data.js', sylOut, 'utf8');
console.log('Updated syllabus_data.js');

// 4. Update notes_data.js (sync CURRENT_AFFAIRS_DB from current_affairs_db.js & add the 4 monthly capsules)
const caCtx = { window: {} };
vm.createContext(caCtx);
vm.runInContext(fs.readFileSync('current_affairs_db.js', 'utf8'), caCtx);
const caDb = caCtx.window.CURRENT_AFFAIRS_DB;

const notesDataMod = require('./notes_data.js');
const notesDb = notesDataMod.NOTES_DATABASE;

const capsuleChapters = [
  {
    id: 'ca-january-2027-capsule',
    title: 'January 2027 Master Current Affairs Capsule',
    icon: 'fa-solid fa-rocket',
    topics: [{ id: 'ca-january-2027-capsule', title: 'January 2027 Master Current Affairs Capsule', notes: CAPSULE_JAN_2027 }]
  },
  {
    id: 'ca-december-2026-capsule',
    title: 'December 2026 Master Current Affairs Capsule',
    icon: 'fa-solid fa-star',
    topics: [{ id: 'ca-december-2026-capsule', title: 'December 2026 Master Current Affairs Capsule', notes: CAPSULE_DEC_2026 }]
  },
  {
    id: 'ca-november-2026-capsule',
    title: 'November 2026 Master Current Affairs Capsule',
    icon: 'fa-solid fa-bolt',
    topics: [{ id: 'ca-november-2026-capsule', title: 'November 2026 Master Current Affairs Capsule', notes: CAPSULE_NOV_2026 }]
  },
  {
    id: 'ca-october-2026-capsule',
    title: 'October 2026 Master Current Affairs Capsule',
    icon: 'fa-solid fa-fire',
    topics: [{ id: 'ca-october-2026-capsule', title: 'October 2026 Master Current Affairs Capsule', notes: CAPSULE_OCT_2026 }]
  },
  {
    id: 'ca-september-2026-capsule',
    title: 'September 2026 Master Current Affairs Capsule',
    icon: 'fa-solid fa-calendar-check',
    topics: [{ id: 'ca-september-2026-capsule', title: 'September 2026 Master Current Affairs Capsule', notes: CAPSULE_SEP_2026 }]
  },
  {
    id: 'ca-august-2026-capsule',
    title: 'August 2026 Master Current Affairs Capsule',
    icon: 'fa-solid fa-calendar-days',
    topics: [{ id: 'ca-august-2026-capsule', title: 'August 2026 Master Current Affairs Capsule', notes: CAPSULE_AUG_2026 }]
  }
];

const existingCaChapters = (notesDb['current-affairs'].chapters || []).filter(
  ch => !['ca-january-2027-capsule', 'ca-december-2026-capsule', 'ca-november-2026-capsule', 'ca-october-2026-capsule', 'ca-september-2026-capsule', 'ca-august-2026-capsule'].includes(ch.id)
);
notesDb['current-affairs'].chapters = [...capsuleChapters, ...existingCaChapters];

const notesDataOut = `let CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n\nconst NOTES_DATABASE = ${JSON.stringify(notesDb, null, 2)};\n\nif (typeof window !== 'undefined') {\n  window.NOTES_DATABASE = NOTES_DATABASE;\n}\nif (typeof module !== 'undefined') {\n  module.exports = { NOTES_DATABASE, CURRENT_AFFAIRS_DB };\n}\n`;
fs.writeFileSync('notes_data.js', notesDataOut, 'utf8');
console.log('Updated notes_data.js with synced CURRENT_AFFAIRS_DB & 6 Monthly Master Capsules (Aug 2026–Jan 2027)');

// 5. Update ai_generated_notes.js
const aiCtx = {};
vm.createContext(aiCtx);
vm.runInContext(fs.readFileSync('ai_generated_notes.js', 'utf8').replace('const AI_GENERATED_NOTES', 'var AI_GENERATED_NOTES'), aiCtx);
let aiNotes = aiCtx.AI_GENERATED_NOTES;

// Remove any existing monthly capsule entries if re-running
aiNotes = aiNotes.filter(x => !['ca-january-2027-capsule', 'ca-december-2026-capsule', 'ca-november-2026-capsule', 'ca-october-2026-capsule', 'ca-september-2026-capsule', 'ca-august-2026-capsule'].includes(x.id));

// Add the 6 monthly capsules to AI_GENERATED_NOTES
aiNotes.push(
  { id: 'ca-january-2027-capsule', title: 'January 2027 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_JAN_2027 },
  { id: 'ca-december-2026-capsule', title: 'December 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_DEC_2026 },
  { id: 'ca-november-2026-capsule', title: 'November 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_NOV_2026 },
  { id: 'ca-october-2026-capsule', title: 'October 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_OCT_2026 },
  { id: 'ca-september-2026-capsule', title: 'September 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_SEP_2026 },
  { id: 'ca-august-2026-capsule', title: 'August 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_AUG_2026 }
);

// Update thematic ca-* chapters in AI_GENERATED_NOTES with Jan 1, 2027 sitrep callouts
const THEMATIC_UPDATES = {
  'ca-schemes': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT 2026 – JAN 2027 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>Delimitation Commission (Dec 31) &amp; Jan 1 RBI/DoT/TRAI Reforms:</strong> Retd. SC Judge <strong>Justice Satish Chandra Sharma</strong> took charge as Chair of the 2-year Delimitation Commission (CEC Gyanesh Kumar ex-officio; 1/3rd Women's Reservation &amp; 850 LS cap); effective <strong>Jan 1, 2027</strong>, RBI launched digital fraud relief (<strong>85% or ₹25,000</strong> via helpline 1930) &amp; &gt;₹500 SMS alert rule, DoT enforced messaging <strong>SIM-binding</strong> &amp; TRAI activated &gt;24h outage rebates.</li><li><strong>RBI Dec 2026 FSR &amp; Winter Session Closing (141% LS / 119% RS):</strong> SCB <strong>GNPA hit multi-decadal low 1.6%</strong> (CRAR 17.6%; gold loans +51.3%); Parliament passed 7 Bills (Railways, Anti-Doping, NCT Delhi &amp; 3 GST Bills); MoE launched <strong>PMRC 2026</strong>; APY &amp; Sagarmala 2.0 extended to 2030–31.</li><li><strong>7th National Water Awards (Dec 28), 64th RBI MPC (6.00%) &amp; Welfare Schemes:</strong> 1st <strong>UP</strong> WRM, <strong>TN</strong> JJM, <strong>AP</strong> JSJB; <strong>Odisha</strong> topped NECA 2026; PM-Vidyalaxmi (₹3,600 Cr) &amp; Ayushman Vay Vandana (70+, ₹5L/yr).</li></ul></div>`,
  'ca-relations': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT 2026 – JAN 2027 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>India–EU Horizon Europe (Jan 1, 2027), €500M Climate Pact &amp; EU FTA Rollout:</strong> Signed Dec 16 in Brussels with António Costa &amp; Ursula von der Leyen; India became the <strong>25th non-EU nation</strong> in €93.5B Horizon Europe (Pillar II) alongside India–EU FTA rollout (&gt;99% Indian exports tariff-cut).</li><li><strong>21st G20 Miami, Interim India–US Trade Pact &amp; 1st ACITI Summit:</strong> Piyush Goyal &amp; USTR Jamieson Greer sealed Phase-1 ($500B BTA by 2030, 17% reciprocal tariff, dairy/cereals/millets protected); <strong>$50B India–Canada CEPA</strong> (Ottawa) &amp; Czech Strategic Partnership (Prague).</li><li><strong>2027 Diplomatic Postings &amp; Global Rotations (Jan 1):</strong> <strong>Amit Kumar</strong> (UN Geneva) &amp; <strong>Arindam Bagchi</strong> (Sri Lanka); <strong>China</strong> assumed BRICS 2027 Chair from India; <strong>Lithuania</strong> took H1 EU Council Presidency; <strong>UK</strong> holds G20 2027.</li></ul></div>`,
  'ca-summits': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT 2026 – JAN 2027 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>Jan 1, 2027 Multilateral Transitions:</strong> <strong>Austria, Kyrgyzstan, Portugal, Trinidad &amp; Tobago &amp; Zimbabwe</strong> began 2-year <strong>UNSC</strong> terms (replacing Denmark, Greece, Pakistan, Panama &amp; Somalia); <strong>China</strong> took <strong>2027 BRICS Chair</strong> (19th Summit); <strong>Lithuania</strong> took <strong>EU Council H1 2027</strong> (Greece H2); <strong>UK</strong> holds <strong>2027 G20 Presidency</strong>.</li><li><strong>21st G20 Miami (Dec 14–16 — Doral Declaration) &amp; Brussels EU Meeting (Dec 16):</strong> PM Modi unveiled <strong>G20 DEEP, FAIR &amp; FAST</strong>, <strong>1st ACITI Summit</strong> &amp; signed <strong>Horizon Europe</strong> Pillar II association (effective Jan 1, 2027).</li><li><strong>Kimberley Process (Ghana 2027), UN BBNJ Ratification &amp; COP31 Antalya:</strong> India handed 2027 KP Chair to <strong>Ghana</strong>, approved BBNJ ratification &amp; ranked <strong>28th in CCPI 2027</strong>.</li></ul></div>`,
  'ca-awards': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT 2026 – JAN 2027 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>2026 FIDE World Rapid &amp; Blitz Chess (Istanbul, Dec 26–30):</strong> India's <strong>GM Pranav V</strong> won Rapid Open Gold (10/13 undefeated; 2nd Indian after V. Anand 2017) &amp; <strong>Lei Tingjie</strong> won Women's Rapid; <strong>GM Magnus Carlsen</strong> won his record <strong>10th World Blitz title</strong> (def. Ediz Gurel) &amp; <strong>GM Zhu Jiner</strong> won Women's Blitz (def. 11-yr-old IM Bodhana Sivanandan).</li><li><strong>Key Dec 31 – Jan 1 Appointments &amp; 7th NWA Ceremony:</strong> <strong>Justice Satish Chandra Sharma</strong> (Delimitation Commission Chair), <strong>Justice Shalinder Kaur</strong> (Mediation Council of India), <strong>Amit Kumar</strong> (UN Geneva), <strong>Arindam Bagchi</strong> (Sri Lanka), <strong>Tarun Chhabra</strong> (BSNL), <strong>Justice Ravi Ranjan</strong> (1st NST Chair); President Murmu conferred <strong>7th National Water Awards</strong> (UP/TN/AP) &amp; <strong>Bal Puraskar</strong>.</li><li><strong>KIYG, TIME &amp; Nobels:</strong> <strong>Maharashtra</strong> topped 8th KIYG (143 medals / 58G); <strong>Dario Amodei</strong> (TIME 2026); <strong>Javokhir Sindarov</strong> def. D. Gukesh (7.5–5.5); <strong>Gagan Narang</strong> (IOA) &amp; <strong>Dr. R.P. Singh</strong> (Hockey India).</li></ul></div>`,
  'ca-science-tech-space': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT 2026 – JAN 2027 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>ISRO 2027 Roadmap (14 Launches), RLV TPS &amp; Horizon Europe (Jan 1, 2027):</strong> Dept. of Space announced <strong>21 launches for 2027</strong> (14 ISRO + 2 NSIL + 5 NGEs) scaling the <strong>$9B</strong> space economy to <strong>$45B</strong> (399/434 foreign satellites post-2014) + RLV C-SiC/C-C TPS qualifications; India entered <strong>€93.5B Horizon Europe Pillar II</strong> on Jan 1, 2027.</li><li><strong>69th DRDO Foundation Day (Jan 1), Pinaka LRGR, HEAUV &amp; Gaganyaan Q1 2027:</strong> DRDO tested <strong>Pinaka LRGR</strong> (Chandipur) &amp; <strong>HEAUV</strong> (CSL, Arabian Sea); uncrewed <strong>Gaganyaan G-1 (Vyommitra)</strong> set for <strong>Q1 2027</strong> &amp; crewed/BAS-01 by <strong>2028</strong>.</li><li><strong>Army AI 'PRATHAM', Semicon 2.0, PMRC 2026 &amp; NITI Quantum Risk:</strong> 10B offline LLM <strong>'PRATHAM'</strong>, ₹500 Cr IIT Kanpur Drone Hub, <strong>ISM 2.0</strong>, PMRC 2026 &amp; NITI Quantum Risk Framework.</li></ul></div>`,
  'ca-defense-acquisitions': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT 2026 – JAN 2027 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>69th DRDO Foundation Day (Jan 1, 2027), Pinaka LRGR &amp; HEAUV:</strong> Est. Jan 1, 1958 (<em>Balasya Mulam Vigyanam</em>; Chairman Dr. Jagannath Nayak); highlighted Dec 29 <strong>Pinaka LRGR</strong> (Chandipur), <strong>HEAUV</strong> (NSTL/CSL), <strong>Defence Forces Vision 2047</strong>, Army–IAF <strong>Samanvay 2026</strong> (Prayagraj) &amp; 2027 naval/air command posture (<strong>ACM Ashutosh Dixit</strong> CAS, <strong>Vice Adm. Rahul Vilas Gokhale</strong> CPS, <strong>Vice Adm. Anil Jaggi</strong> COS WNC).</li><li><strong>BEL ₹440 Cr Navy 'Shakti' EW, Army 'PRATHAM' AI &amp; DFPM-2026:</strong> BEL EW suites; offline LLM <strong>PRATHAM</strong>; <strong>DFPM-2026</strong> raised DMA Secretary power to <strong>₹1,000 Cr</strong> (DGQA/DGNCC, ECHS); AK-203 <em>'Sher'</em> (Korwa), ₹500 Cr IIT Kanpur Drone Hub &amp; HAL LUH &gt;19,600 ft Leh trials.</li><li><strong>55th Navy Day (Dec 4), 55th Vijay Diwas (Dec 16) &amp; Surya Kiran XX:</strong> DAC ₹1.10L Cr AoN, HAL ₹650 Cr ICG Dorniers, Wg Cdr Khushboo Gupta (IAF) &amp; Lt Gen AVS Rathee (COS Eastern Command).</li></ul></div>`
};

aiNotes.forEach(item => {
  if (THEMATIC_UPDATES[item.id]) {
    // Strip any old tactical update banner before prepending the refreshed Jan 1, 2027 banner
    item.notes = item.notes.replace(/<div class="msc-checkpoint"[\s\S]*?(?:OCT–NOV|OCT–DEC|OCT 2026 – JAN) 202[67] TACTICAL UPDATE:[\s\S]*?<\/div>\s*/g, '');
    item.notes = THEMATIC_UPDATES[item.id] + '\n' + item.notes;
  }
});

const aiOut = `// AI_GENERATED_NOTES — Master Synthesized Compendium for Jayastra\n// Canonical Knowledge Base for Defence Examinations Revision\n// Updated through January 1, 2027\n\nconst AI_GENERATED_NOTES = ${JSON.stringify(aiNotes, null, 2)};\n`;
fs.writeFileSync('ai_generated_notes.js', aiOut, 'utf8');
console.log('Updated ai_generated_notes.js with 6 Monthly Capsules & Jan 1, 2027 tactical banners');

// 6. Update questions_data.js with late-October and November 1–7, 2026 MCQs
const qCtx = {};
vm.createContext(qCtx);
vm.runInContext(fs.readFileSync('questions_data.js', 'utf8').replace('const CBT_EXAMS_DATABASE', 'var CBT_EXAMS_DATABASE'), qCtx);
let cbtDb = qCtx.CBT_EXAMS_DATABASE;

const LATE_OCT_QUESTIONS = [
  {
    question: "In October 2026, India and China reached a landmark disengagement and patrolling agreement regarding which two friction points along the Line of Actual Control (LAC) in Eastern Ladakh?",
    options: ["Galwan Valley and Pangong Tso", "Depsang Plains and Demchok", "Gogra-Hot Springs and Rezang La", "Chumar and Daulat Beg Oldie"],
    correct: 1,
    explanation: "India and China reached an agreement in late October 2026 to restore coordinated patrolling to pre-April 2020 positions at the Depsang Plains (PP-10 to PP-13) and Demchok (Charding Ninglung Nallah junction) in Eastern Ladakh.",
    topicId: "ca-relations"
  },
  {
    question: "India's first private sector military aircraft Final Assembly Line (FAL) for the Airbus C-295 transport aircraft was jointly inaugurated by PM Narendra Modi and Spanish PM Pedro Sánchez in which city?",
    options: ["Hyderabad, Telangana", "Bengaluru, Karnataka", "Vadodara, Gujarat", "Nagpur, Maharashtra"],
    correct: 2,
    explanation: "The Tata Advanced Systems Limited (TASL)–Airbus C-295 Final Assembly Line was inaugurated in Vadodara, Gujarat on October 28, 2026. Out of 56 aircraft, 16 come in fly-away condition from Seville (Spain) and 40 are manufactured in Vadodara.",
    topicId: "ca-spain-c295"
  },
  {
    question: "Under the 'ADITI 3.0' scheme launched during the Indian Navy's Swavlamban 3.0 seminar, startups and MSMEs are eligible for a maximum grant-in-aid of up to what amount for developing deep-tech military technologies?",
    options: ["₹10 Crore", "₹15 Crore", "₹25 Crore", "₹50 Crore"],
    correct: 2,
    explanation: "The Acing Development of Innovative Technologies with iDEX (ADITI) scheme provides startups up to ₹25 crore in grant-in-aid for deep-tech military R&D.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which yard built and delivered 'Nirdeshak' (Yard 3026), the second of four Survey Vessels (Large) inducted by the Indian Navy in October 2026?",
    options: ["Mazagon Dock Shipbuilders Limited (MDL), Mumbai", "Garden Reach Shipbuilders & Engineers (GRSE), Kolkata", "Cochin Shipyard Limited (CSL), Kochi", "Goa Shipyard Limited (GSL), Vasco-da-Gama"],
    correct: 1,
    explanation: "Nirdeshak (succeeding INS Sandhayak) was built and delivered by Garden Reach Shipbuilders & Engineers (GRSE), Kolkata.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Severe Cyclonic Storm 'Dana', which made landfall near Bhitarkanika National Park and Dhamra Port in Odisha in October 2026, was named by which country?",
    options: ["Oman", "Qatar", "UAE", "Saudi Arabia"],
    correct: 1,
    explanation: "The name 'Dana' (meaning generosity or most perfectly sized pearl in Arabic) was contributed by Qatar under the WMO/ESCAP Tropical Cyclone naming panel.",
    topicId: "ca-reports"
  },
  {
    question: "The 'Cali Fund', established during the 16th Conference of the Parties to the UN Convention on Biological Diversity (CBD COP16) in October 2026, is related to:",
    options: ["Loss and Damage compensation for Small Island Developing States", "Equitable sharing of benefits from Digital Sequence Information (DSI) on genetic resources", "Phasing out coal-fired thermal power plants by 2035", "Global plastic treaty enforcement"],
    correct: 1,
    explanation: "Adopted at CBD COP16 in Cali, Colombia, the Cali Fund mandates commercial users of Digital Sequence Information (DSI) on genetic resources to contribute towards global biodiversity conservation.",
    topicId: "env-treaties"
  },
  {
    question: "The 14th edition of the bilateral naval exercise 'Naseem Al Bahr' was conducted in October 2026 off the coast of Goa between the Indian Navy and the navy of which nation?",
    options: ["UAE", "Saudi Arabia", "Oman", "Bahrain"],
    correct: 2,
    explanation: "Exercise Naseem Al Bahr ('Sea Breeze') is the biennial naval exercise between the Indian Navy (INS Trikand) and the Royal Navy of Oman (RNOV Al Seeb).",
    topicId: "bilateral-exercises"
  },
  {
    question: "Under the 'Ayushman Vay Vandana Card' launched on October 29, 2026, universal free health insurance coverage of ₹5 lakh per year is provided to:",
    options: ["All citizens aged 60 years and above below the poverty line", "All senior citizens aged 70 years and above irrespective of their income status", "Retired defence and paramilitary personnel only", "Women senior citizens aged 65 years and above"],
    correct: 1,
    explanation: "The Ayushman Vay Vandana Card under AB PM-JAY provides universal ₹5 lakh annual health cover to all senior citizens aged 70 years and above regardless of socio-economic status.",
    topicId: "ca-schemes"
  },
  {
    question: "Who is the Chairman of the 16th Finance Commission of India, constituted under Article 280 of the Constitution for the five-year award period beginning April 1, 2026?",
    options: ["N.K. Singh", "Dr. Arvind Panagariya", "Dr. Urjit Patel", "Shaktikanta Das"],
    correct: 1,
    explanation: "Former NITI Aayog Vice-Chairman Dr. Arvind Panagariya chairs the 16th Finance Commission.",
    topicId: "ca-economic-measures"
  },
  {
    question: "Who was conferred the prestigious 54th Dadasaheb Phalke Lifetime Achievement Award at the 70th National Film Awards in October 2026?",
    options: ["Waheeda Rehman", "Mithun Chakraborty", "Rajinikanth", "Mohanlal"],
    correct: 1,
    explanation: "Veteran actor and former MP Mithun Chakraborty was awarded the 54th Dadasaheb Phalke Award.",
    topicId: "ca-awards"
  }
];

['cds-ca-oct2026', 'nda-ca-oct2026', 'afcat-ca-oct2026'].forEach(testId => {
  const testObj = cbtDb.find(t => t.id === testId);
  if (testObj) {
    const baseQs = testObj.questions.slice(0, 20);
    const examTag = testObj.exam;
    testObj.questions = [
      ...baseQs,
      ...LATE_OCT_QUESTIONS.map(q => ({ ...q, exam: examTag }))
    ];
  }
});

// Create comprehensive 30-Question November 2026 & Strategic Sitrep Mock Tests for CDS, NDA, and AFCAT
const NOV_SITREP_QUESTIONS = [
  {
    question: "The 15th edition of the India–US Joint Special Forces Exercise 'VAJRA PRAHAR' (November 2026) was conducted at which location?",
    options: ["Bakloh, Himachal Pradesh", "Orchard Combat Training Center, Idaho, USA", "Joint Base Lewis-McChord, Washington, USA", "Umroi, Meghalaya"],
    correct: 1,
    explanation: "The 15th edition of Exercise Vajra Prahar between Indian Army Para (SF) and US Army Green Berets commenced on November 2, 2026 at the Orchard Combat Training Center in Idaho, USA.",
    topicId: "bilateral-exercises"
  },
  {
    question: "The 9th edition of Exercise 'GARUD SHAKTI' (November 2026) in Cijantung, Jakarta involved the Indian Army's Parachute Regiment (Special Forces) and which foreign special operations unit?",
    options: ["Kopassus of Indonesia", "GGK of Malaysia", "Commandos of Singapore", "Scout Rangers of the Philippines"],
    correct: 0,
    explanation: "Exercise Garud Shakti is the bilateral Special Forces exercise between India's Para (SF) and Indonesia's Kopassus (Komando Pasukan Khusus).",
    topicId: "bilateral-exercises"
  },
  {
    question: "The 5th edition of the Vietnam–India Bilateral Military Exercise 'VINBAX 2026', which was expanded for the first time into a bi-service (Army and Air Force) format in November 2026, was held at:",
    options: ["Da Nang, Vietnam", "Ambala and Chandimandir, Haryana", "Jabalpur, Madhya Pradesh", "Binnaguri, West Bengal"],
    correct: 1,
    explanation: "The 5th edition of Exercise VINBAX 2026 was held at Ambala and Chandimandir (Nov 4–23, 2026), featuring Army (Corps of Engineers) and Air Force personnel from both nations for UN Peacekeeping tasks.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Where was the 5th edition of the India–Australia Joint Military Exercise 'AUSTRAHIND 2026' conducted from October 19 to November 1, 2026?",
    options: ["Mahajan Field Firing Ranges, Rajasthan", "Foreign Training Node, Thiruvananthapuram, Kerala", "Perth, Western Australia", "Chaubattia, Uttarakhand"],
    correct: 1,
    explanation: "The 5th edition of Exercise AUSTRAHIND 2026 was conducted from Oct 19 to Nov 1, 2026 at the Foreign Training Node in Thiruvananthapuram, Kerala, integrating land, sea, and air HADR drills.",
    topicId: "bilateral-exercises"
  },
  {
    question: "In November 2026, Chief of the Naval Staff Admiral Dinesh K. Tripathi hosted the 3rd edition of 'MAHASAGAR' with 10 Indian Ocean Region (IOR) littoral nations. What does the acronym 'MAHASAGAR' stand for?",
    options: ["Maritime Alliance for Humanitarian Assistance, Security And Growth Across Regions", "Maritime Heads for Active Security And Growth for All in the Region", "Multilateral Architecture for High-Seas Anti-Submarine Governance And Readiness", "Mission for Atmanirbhar Hydrography And Security Across Global Arterial Routes"],
    correct: 1,
    explanation: "MAHASAGAR stands for 'Maritime Heads for Active Security And Growth for All in the Region', connecting the Indian Navy with 10 IOR littoral states (Bangladesh, Comoros, Kenya, Madagascar, Maldives, Mauritius, Mozambique, Seychelles, Sri Lanka, Tanzania).",
    topicId: "ca-relations"
  },
  {
    question: "The Indian Army's Northern Command recently inducted 550 units of 'ASMI', India's first indigenously designed and manufactured 9×19mm machine pistol. It was developed and manufactured by:",
    options: ["HAL Bengaluru and Bharat Forge", "DRDO's ARDE (Pune) with Lt Col Prasad Bansod, and manufactured by Lokesh Machines (Hyderabad)", "Ordnance Factory Tiruchirappalli and Adani Defence", "DRDO's DRDL (Hyderabad) and Tata Advanced Systems"],
    correct: 1,
    explanation: "The 9×19mm 'Asmi' (meaning Pride, Self-Respect & Hard Work) submachine gun was co-developed by DRDO's ARDE (Pune) and Lt Col Prasad Bansod, and manufactured by Lokesh Machines Ltd in Hyderabad.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "In November 2026, ISRO's Human Spaceflight Centre (HSFC) inaugurated India's first Analog Space Mission featuring an inflatable habitat pod named 'Hab-1' at which location?",
    options: ["Rann of Kutch, Gujarat", "Leh, Ladakh", "Spiti Valley, Himachal Pradesh", "Pokhran, Rajasthan"],
    correct: 1,
    explanation: "India's first Analog Space Mission ('Hab-1') was launched in Leh, Ladakh in collaboration with AAKA Space Studio, University of Ladakh, and IIT Bombay to simulate Lunar and Martian surface conditions.",
    topicId: "ca-science-tech-space"
  },
  {
    question: "The 'Proba-3' mission, which arrived at Sriharikota in November 2026 for launch aboard ISRO's PSLV-XL (PSLV-C59), is the world's first precision formation-flying twin-satellite mission developed by which agency to study the Sun's faint corona?",
    options: ["NASA (USA)", "European Space Agency (ESA)", "JAXA (Japan)", "CNES (France)"],
    correct: 1,
    explanation: "Proba-3 (Project for On-Board Autonomy-3) is an ESA mission featuring two spacecraft (Coronagraph and Occulter) flying 150 meters apart to cast an artificial solar eclipse in High Earth Orbit.",
    topicId: "ca-science-tech-space"
  },
  {
    question: "'LignoSat', the world's first wooden artificial satellite launched to the International Space Station in November 2026 to eliminate aluminium oxide re-entry pollution, was developed by researchers from which country?",
    options: ["Sweden", "Finland", "Japan (Kyoto University & Sumitomo Forestry)", "Canada"],
    correct: 2,
    explanation: "LignoSat was built in Japan by Kyoto University and Sumitomo Forestry using Honoki magnolia wood and traditional Japanese joinery without screws or glue.",
    topicId: "ca-science-tech-space"
  },
  {
    question: "In November 2026, a 9-Judge Constitution Bench of the Supreme Court delivered a landmark 8:1 judgment in 'Property Owners Association v. State of Maharashtra' holding that NOT every privately owned property automatically constitutes a 'material resource of the community'. This ruling interpreted which Article of the Constitution?",
    options: ["Article 38(2)", "Article 39(b)", "Article 43A", "Article 300A"],
    correct: 1,
    explanation: "The 9-Judge Bench interpreted Article 39(b) (DPSP) alongside Article 31C, overruling Justice Krishna Iyer's sweeping socialist view in Sanjeev Coke (1983) and holding that private property qualifies only if it meets the Public Trust & Scarcity criteria.",
    topicId: "polity-dpsp"
  },
  {
    question: "Under the 'PM-Vidyalaxmi' Scheme (outlay ₹3,600 crore) approved by the Union Cabinet in November 2026 for meritorious students admitted to the top 860 Quality Higher Educational Institutions (QHEIs), what is the sovereign credit guarantee provided for collateral-free loans up to ₹7.5 lakh?",
    options: ["50% credit guarantee", "75% credit guarantee", "80% credit guarantee", "100% credit guarantee"],
    correct: 1,
    explanation: "PM-Vidyalaxmi provides a 75% sovereign credit guarantee for loans up to ₹7.5 lakh (irrespective of income) and a 3% interest subvention on loans up to ₹10 lakh for students with annual family income up to ₹8 lakh.",
    topicId: "ca-schemes"
  },
  {
    question: "Where was the 7th Session of the International Solar Alliance (ISA) Assembly held in November 2026 under India's Presidency and France's Co-Presidency, where Ashish Khanna was elected as the 3rd Director General?",
    options: ["Gurugram, Haryana", "Bharat Mandapam, New Delhi", "Gandhinagar, Gujarat", "Paris, France"],
    correct: 1,
    explanation: "While the ISA Headquarters is in Gurugram, the 7th ISA Assembly was held at Bharat Mandapam in New Delhi from November 3–6, 2026, where Ashish Khanna was elected the 3rd Director General.",
    topicId: "ca-summits"
  },
  {
    question: "Where was the 46th FIDE Chess Olympiad 2026 held in September 2026, where India won Silver in the Open section, Bronze in the Women's section, and the Nona Gaprindashvili Cup?",
    options: ["Budapest, Hungary", "Samarkand, Uzbekistan", "Chennai, India", "Geneva, Switzerland"],
    correct: 1,
    explanation: "The 46th FIDE Chess Olympiad (Sept 16–27, 2026) was held in Samarkand, Uzbekistan: Uzbekistan won Open Gold (India Silver), China won Women's Gold (India Bronze), and India lifted the Nona Gaprindashvili Cup for best combined performance.",
    topicId: "ca-sports"
  },
  {
    question: "Padma Shri Dr. Bibek Debroy, Chairman of the Economic Advisory Council to the Prime Minister (EAC-PM) who passed away in November 2026, chaired the landmark 2015 committee that recommended:",
    options: ["Introduction of the Goods and Services Tax (GST)", "Merger of the separate Railway Budget with the Union General Budget", "Establishment of the Monetary Policy Committee (MPC)", "Privatization of nationalized commercial banks"],
    correct: 1,
    explanation: "The Bibek Debroy Committee (2015) on Indian Railways restructuring recommended merging the 92-year-old separate Railway Budget with the General Budget (implemented in 2017–18) and creating the IRMS.",
    topicId: "ca-economic-measures"
  },
  {
    question: "Padma Bhushan awardee Dr. Sharda Sinha, who passed away on November 5, 2026 and was affectionately known as 'Bihar Kokila', was celebrated for her iconic contributions to:",
    options: ["Mithila (Madhubani) folk painting", "Maithili, Bhojpuri, and Magahi folk music and Chhath Puja devotional songs", "Odissi classical dance", "Hindustani classical violin"],
    correct: 1,
    explanation: "Dr. Sharda Sinha ('Bihar Kokila') was an iconic Maithili, Bhojpuri, and Magahi folk singer renowned for her Chhath Puja devotional songs.",
    topicId: "ca-awards"
  },
  {
    question: "The 1st Asian Buddhist Summit was hosted in New Delhi on November 5–6, 2026 by the Ministry of Culture in collaboration with the International Buddhist Confederation (IBC) under which theme?",
    options: ["Dhamma Setu: Connecting Indo-Pacific Heritage", "Role of Buddha Dhamma in Strengthening Asia", "Buddha's Middle Path for Global Peace and Climate Action", "Shared Sangha Heritage of the Global South"],
    correct: 1,
    explanation: "Inaugurated by President Droupadi Murmu in New Delhi, the 1st Asian Buddhist Summit was held on the theme 'Role of Buddha Dhamma in Strengthening Asia'.",
    topicId: "ca-summits"
  },
  {
    question: "While upholding the UP Board of Madarsa Education Act, 2004 in November 2026, the Supreme Court struck down its provisions regulating 'Kamil' (UG) and 'Fazil' (PG) higher degrees because they conflict with the UGC Act, 1956 enacted under which Entry of the Seventh Schedule?",
    options: ["Entry 66 of List I (Union List)", "Entry 25 of List III (Concurrent List)", "Entry 11 of List II (State List)", "Entry 97 of List I (Residuary Powers)"],
    correct: 0,
    explanation: "Entry 66 of the Union List vests exclusive power in Parliament for coordination and determination of standards in institutions for higher education, under which Section 22 of the UGC Act, 1956 regulates the grant of degrees.",
    topicId: "polity-federalism"
  },
  {
    question: "A 5-Judge Constitution Bench of the Supreme Court ruled unanimously in November 2026 that a person holding a Light Motor Vehicle (LMV) driving licence is legally entitled to drive a transport vehicle whose unladen weight does not exceed:",
    options: ["3,500 kg", "5,000 kg", "7,500 kg", "12,000 kg"],
    correct: 2,
    explanation: "Upholding the 2017 Mukund Dewangan judgment, the 5-Judge Bench ruled that under Section 2(21) of the Motor Vehicles Act, 1988, an LMV licence covers transport vehicles with an unladen weight up to 7,500 kg.",
    topicId: "ca-schemes"
  },
  {
    question: "DRDO successfully completed flight trials of the Guided Pinaka Multi-Barrel Rocket System in November 2026. What is the approximate extended strike range of the Guided Pinaka variant, and which country was its first export buyer?",
    options: ["37.5 km; Philippines", "Over 75 km; Armenia", "150 km; Vietnam", "290 km; Indonesia"],
    correct: 1,
    explanation: "The Guided Pinaka extends strike range from 37.5 km (Mk-I) to over 75 km with sub-10m CEP accuracy, and Armenia became the first international export buyer of the Pinaka MBRL system.",
    topicId: "missiles-systems"
  },
  {
    question: "National Cancer Awareness Day is observed in India on November 7 (coinciding with the birth anniversaries of Nobel Laureate Marie Curie and Bharat Ratna Sir C.V. Raman). What is the name of India's first indigenously developed CAR-T cell cancer therapy?",
    options: ["Cervavac", "NexCAR19", "iNCOVACC", "ZyCoV-D"],
    correct: 1,
    explanation: "NexCAR19 (Actalycabtagene autoleucel), developed jointly by IIT Bombay, Tata Memorial Centre, and ImmunoAct, is India's first indigenous CAR-T cell therapy for B-cell blood cancers (whereas Cervavac is India's indigenous qHPV vaccine against cervical cancer).",
    topicId: "ca-science-tech-space"
  },
  {
    question: "On November 12, 2026, DRDO conducted the maiden flight-test of the Long Range Land Attack Cruise Missile (LRLACM) from ITR Chandipur. Designed by ADE Bengaluru with BDL and BEL, what is its approximate operational strike range?",
    options: ["290 km", "500 km", "Over 1,000 km", "3,500 km"],
    correct: 2,
    explanation: "The Long Range Land Attack Cruise Missile (LRLACM) is a 1,000+ km range subsonic cruise missile capable of being launched from both mobile ground launchers and naval warships (via UVLM).",
    topicId: "missiles-systems"
  },
  {
    question: "India's first-ever dedicated Tri-Service military space exercise, conducted by the Defence Space Agency (DSA) under HQ Integrated Defence Staff in New Delhi from November 11 to 13, 2026, is named:",
    options: ["Exercise IndSpaceEx-II", "Exercise Antariksha Abhyas – 2026", "Exercise Gaganyaan Kavach", "Exercise Akash Shakti"],
    correct: 1,
    explanation: "Inaugurated by CDS General Anil Chauhan on November 11, 2026, 'Antariksha Abhyas – 2026' is India's maiden Tri-Service military space exercise hosted by the Defence Space Agency (DSA).",
    topicId: "bilateral-exercises"
  },
  {
    question: "Which Tri-Service integrated combat exercise was conducted by the Indian Armed Forces across the high-altitude mountainous terrain of the Eastern Theatre (Arunachal Pradesh) from November 10 to 18, 2026, featuring Navy P-8I and IAF Prachand LCH?",
    options: ["Exercise Poorvi Prahar", "Exercise Him Vijay", "Exercise Gaganshakti", "Exercise Trishul"],
    correct: 0,
    explanation: "Exercise 'Poorvi Prahar' (Nov 10–18, 2026) was spearheaded by the Eastern Command in Arunachal Pradesh, integrating Army, IAF, and Indian Navy (P-8I) assets.",
    topicId: "bilateral-exercises"
  },
  {
    question: "In November 2026, a 7-Judge Constitution Bench of the Supreme Court overruled which 1967 judgment by a 4:3 majority, holding that an educational institution is NOT barred from claiming Minority Status under Article 30(1) merely because it was incorporated by a statute?",
    options: ["T.M.A. Pai Foundation v. State of Karnataka", "S. Azeez Basha v. Union of India (Aligarh Muslim University Case)", "St. Stephen's College v. University of Delhi", "In Re: Kerala Education Bill"],
    correct: 1,
    explanation: "On November 8, 2026, a 7-Judge Constitution Bench overruled the 1967 5-Judge ruling in 'S. Azeez Basha v. Union of India' by a 4:3 majority and laid down the 'Genesis / Brainchild Test' under Article 30(1).",
    topicId: "polity-fr"
  },
  {
    question: "How many total medals did India win at the 20th Asian Games 2026 in Aichi-Nagoya, Japan, finishing 4th in the overall medal tally?",
    options: ["68 medals (15 Gold, 22 Silver, 31 Bronze)", "85 medals (21 Gold, 27 Silver, 37 Bronze)", "107 medals (28 Gold, 38 Silver, 41 Bronze)", "74 medals (18 Gold, 26 Silver, 30 Bronze)"],
    correct: 1,
    explanation: "At the 2026 Asian Games in Aichi-Nagoya, Japan, India finished 4th overall with 85 medals (21 Gold, 27 Silver, and 37 Bronze).",
    topicId: "ca-sports"
  },
  {
    question: "Who won the 2026 Booker Prize for the dystopian satirical novel 'The End of Everything', becoming at age 81 both the oldest-ever recipient and the first science-fiction writer to win the prize?",
    options: ["Samantha Harvey", "M. John Harrison", "Anne Carson", "Salman Rushdie"],
    correct: 1,
    explanation: "British author M. John Harrison won the 2026 Booker Prize for 'The End of Everything' at age 81, becoming both the oldest winner and the first science-fiction writer to win.",
    topicId: "ca-awards"
  },
  {
    question: "In November 2026, which Indian chess Grandmaster became only the second Indian in history (after Viswanathan Anand) and the 16th player worldwide to breach the elite 2800 FIDE Classical ELO rating barrier?",
    options: ["D. Gukesh", "R. Praggnanandhaa", "Arjun Erigaisi", "Vidit Gujrathi"],
    correct: 2,
    explanation: "Grandmaster Arjun Erigaisi crossed the 2800 FIDE Classical Rating mark in November 2026, becoming only the second Indian after 5-time World Champion Viswanathan Anand to achieve this feat.",
    topicId: "ca-sports"
  },
  {
    question: "Padma Bhushan cueist Pankaj Advani clinched his 28th career World Title in November 2026 by winning the IBSF World Billiards Championship held in which city?",
    options: ["Kuala Lumpur, Malaysia", "Doha, Qatar", "Sheffield, United Kingdom", "Manama, Bahrain"],
    correct: 1,
    explanation: "Pankaj Advani defeated England's Robert Hall (4–2) in Doha, Qatar on November 12, 2026 to claim his 7th consecutive IBSF World Billiards crown and 28th career World Title.",
    topicId: "ca-sports"
  },
  {
    question: "National Education Day is celebrated across India on November 11 to commemorate the birth anniversary of Independent India's first Minister of Education, Maulana Abul Kalam Azad. Which of the following Urdu weekly journals was founded by him in 1912?",
    options: ["Comrade", "Al-Hilal", "Tahzib-ul-Akhlaq", "Zamindar"],
    correct: 1,
    explanation: "Maulana Abul Kalam Azad launched the Urdu weekly 'Al-Hilal' in 1912 (and 'Al-Balagh' in 1915) and authored 'India Wins Freedom'. ('Comrade' was started by Mohammad Ali Jauhar and 'Tahzib-ul-Akhlaq' by Sir Syed Ahmad Khan).",
    topicId: "ca-awards"
  },
  {
    question: "Public Service Broadcasting Day (Jan Prasaran Diwas) is observed in India every year on November 12 to commemorate which historic event of 1947?",
    options: ["Establishment of Prasar Bharati as an autonomous statutory corporation", "Mahatma Gandhi's first and only live visit and broadcast from All India Radio (New Delhi) to Partition refugees at Kurukshetra", "Launch of India's first television transmission by Doordarshan", "Renaming of the Indian State Broadcasting Service as Akashvani"],
    correct: 1,
    explanation: "November 12 marks Mahatma Gandhi's only visit to Broadcasting House, All India Radio (New Delhi) on 12 November 1947 to address displaced refugees stationed at Kurukshetra camp in Haryana.",
    topicId: "ca-awards"
  },
  {
    question: "The 5th edition of the pan-India coastal defence exercise 'Sea Vigil-26' (November 11–19, 2026), conducted across India's coastline and EEZ in two phases (CDSRE and Sea Phase), was coordinated by which force as a precursor to TROPEX?",
    options: ["Indian Coast Guard", "Indian Navy", "Border Security Force (Water Wing)", "CISF Maritime Command"],
    correct: 1,
    explanation: "Exercise Sea Vigil-26 (5th edition) was coordinated by the Indian Navy alongside the Indian Coast Guard, Coastal Police, Customs, and Port Authorities ahead of TROPEX.",
    topicId: "bilateral-exercises"
  },
  {
    question: "The 12th edition of the India–Sri Lanka joint military exercise 'MITRA SHAKTI 2026' (November 13–26, 2026), featuring an Indian contingent led by the Rajputana Rifles alongside IAF personnel, was held at:",
    options: ["Belagavi, Karnataka", "Aundh, Pune", "Army Training School, Maduru Oya, Sri Lanka", "Trincomalee Naval Base, Sri Lanka"],
    correct: 2,
    explanation: "The 12th edition of Exercise MITRA SHAKTI 2026 was held from November 13 to 26, 2026 at the Army Training School in Maduru Oya, Sri Lanka.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Exercise 'HARIMAU SHAKTI 2026' (6th edition, November 19–30, 2026), focusing on jungle counter-terrorism, Manned-Unmanned Teaming (MUM-T), and Counter-UAS operations, was conducted at Ipoh between India and which country?",
    options: ["Indonesia", "Malaysia", "Vietnam", "Singapore"],
    correct: 1,
    explanation: "Harimau Shakti is the bilateral Army exercise between India and Malaysia ('Harimau' means Tiger in Malay); its 6th edition was conducted at Ipoh, Malaysia.",
    topicId: "bilateral-exercises"
  },
  {
    question: "In November 2026, the Ministry of Defence signed contracts worth ₹53,866.50 crore for eight indigenous Next-Generation Corvettes (NGCs) for the Indian Navy. Which two shipyards were awarded these contracts?",
    options: ["Mazagon Dock Shipbuilders (5) and Cochin Shipyard (3)", "Garden Reach Shipbuilders & Engineers, GRSE (5) and Goa Shipyard Limited, GSL (3)", "Hindustan Shipyard Limited (5) and L&T Kattupalli (3)", "GRSE (4) and Mazagon Dock Shipbuilders (4)"],
    correct: 1,
    explanation: "GRSE Kolkata was contracted to build 5 Next-Generation Corvettes and Goa Shipyard Limited (GSL) 3 NGCs under the ₹53,866.50 crore project, alongside a ₹1,976.40 crore Barak upgrade contract with IAI on November 18, 2026.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "On November 28, 2026, President Droupadi Murmu reviewed the Autumn Term Passing Out Parade (427 trainees, including 69 women) at the Indian Naval Academy (INA). Where is INA located?",
    options: ["Kochi, Kerala", "Ezhimala, Kannur (Kerala)", "Chilka, Odisha", "Visakhapatnam, Andhra Pradesh"],
    correct: 1,
    explanation: "The Indian Naval Academy (INA) is located at Ezhimala in Kannur district, Kerala. On Nov 29, 2026, Raksha Mantri Rajnath Singh also reviewed the 151st Course POP at NDA Khadakwasla and addressed DIAT Pune's 15th Convocation.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Where was the 31st UN Climate Change Conference (UNFCCC COP31) held from November 9 to 22, 2026, on whose sidelines India also ranked 28th in the Climate Change Performance Index (CCPI) 2027?",
    options: ["Baku, Azerbaijan", "Belém, Brazil", "Antalya, Türkiye", "Sharm el-Sheikh, Egypt"],
    correct: 2,
    explanation: "UNFCCC COP31 was hosted in Antalya, Türkiye (Nov 9–22, 2026), ending without an overarching cover consensus while India championed Big Cat Conservation and ranked 28th in CCPI 2027.",
    topicId: "ca-summits"
  },
  {
    question: "In November 2026, Prime Minister Narendra Modi undertook a state visit to Manila (Philippines) for the ASEAN–India and East Asia Summits, and subsequently hosted which neighbouring country's Prime Minister, Balendra Shah, in India?",
    options: ["Bhutan", "Sri Lanka", "Nepal", "Maldives"],
    correct: 2,
    explanation: "PM Modi visited Manila on Nov 16–17, 2026 and hosted Nepal's Prime Minister Balendra Shah on a state visit to India on Nov 22–23, 2026.",
    topicId: "ca-relations"
  },
  {
    question: "Which bilateral Free Trade Agreement (FTA) of India entered into force on October 20, 2026 and activated expanded post-study work rights for Indian graduates on November 16, 2026 following parliamentary clearance?",
    options: ["India–United Kingdom FTA", "India–New Zealand FTA", "India–Oman CEPA", "India–Canada FTA"],
    correct: 1,
    explanation: "The India–New Zealand FTA entered into force on October 20, 2026, received New Zealand Parliamentary clearance in mid-November, and activated expanded post-study work rights on November 16, 2026.",
    topicId: "ca-relations"
  },
  {
    question: "During India's 77th Constitution Day (Samvidhan Diwas) celebrations on November 26, 2026, who was serving as the 53rd Chief Justice of India?",
    options: ["Justice Sanjiv Khanna", "Justice B.R. Gavai", "Justice Surya Kant", "Justice Vikram Nath"],
    correct: 2,
    explanation: "Justice Surya Kant served as the 53rd Chief Justice of India during the 77th Constitution Day celebrations on November 26, 2026 (theme: 'The Constitution @77: Dr. B.R. Ambedkar's Constitutional Vision and the Future of Indian Democracy').",
    topicId: "polity-fr"
  },
  {
    question: "On November 26, 2026 (National Milk Day commemorating Dr. Verghese Kurien), the Department of Animal Husbandry and Dairying conferred the National Gopal Ratna Awards 2026 in which city?",
    options: ["Anand, Gujarat", "Patna, Bihar", "Karnal, Haryana", "Lucknow, Uttar Pradesh"],
    correct: 1,
    explanation: "The National Milk Day 2026 main event and National Gopal Ratna Awards 2026 ceremony were hosted in Patna, Bihar, highlighting India's world-leading 247.87 million tonnes of milk production.",
    topicId: "ca-awards"
  },
  {
    question: "Which campaign was launched by the Ministry of Jal Shakti on World Toilet Day (November 19, 2026) under the UN theme 'Safe toilets. Equal futures.'?",
    options: ["Swachh Sagar, Surakshit Sagar", "Swachh Shauchalay – Garimamay Bhavishya (SSGB)", "Jal Jeevan – Swachh Gram Abhiyan", "Har Ghar Shauchalay Mission"],
    correct: 1,
    explanation: "On World Toilet Day (Nov 19, 2026), DDWS (Ministry of Jal Shakti) launched the 'Swachh Shauchalay – Garimamay Bhavishya' (SSGB) campaign running through Human Rights Day (Dec 10, 2026).",
    topicId: "ca-schemes"
  },
  {
    question: "At the 57th International Film Festival of India (IFFI) held in Goa from November 20 to 28, 2026 under the theme 'Stories Without Borders', which film won the Golden Peacock Award for Best Film?",
    options: ["Ramayana", "Adishakti", "Aquí (directed by Tiago Guedes)", "All We Imagine as Light"],
    correct: 2,
    explanation: "The Portuguese-French drama 'Aquí', directed by Tiago Guedes, won the Golden Peacock Award for Best Film at the 57th IFFI Goa (Spain was Country of Honour; Russia was Partner Country).",
    topicId: "ca-awards"
  },
  {
    question: "Who was selected for the Indira Gandhi Prize for Peace, Disarmament and Development in November 2026, and who won the 75th Miss Universe 2026 crown?",
    options: ["Graça Machel (Indira Gandhi Prize); Jennifer Barreto of Puerto Rico (Miss Universe 2026)", "Michelle Bachelet (Indira Gandhi Prize); Victoria Kjær Theilvig (Miss Universe 2026)", "Nihon Hidankyo (Indira Gandhi Prize); Sheynnis Palacios (Miss Universe 2026)", "Ellen Johnson Sirleaf (Indira Gandhi Prize); Jennifer Barreto (Miss Universe 2026)"],
    correct: 0,
    explanation: "Mozambican humanitarian and women's rights leader Graça Machel was selected for the Indira Gandhi Prize for Peace, Disarmament and Development, while Jennifer Barreto of Puerto Rico won the 75th Miss Universe 2026 title.",
    topicId: "ca-awards"
  },
  {
    question: "Who is defending Indian World Champion D. Gukesh facing in the 2026 FIDE World Chess Championship match in Geneva, Switzerland, and which state was confirmed as host for the Khelo India Youth Games (KIYG) 2026?",
    options: ["Arjun Erigaisi; Maharashtra", "Javokhir Sindarov (Uzbekistan); Telangana", "Ding Liren; Tamil Nadu", "R. Praggnanandhaa; Karnataka"],
    correct: 1,
    explanation: "D. Gukesh is defending his FIDE World Chess Championship crown against Uzbekistan's Javokhir Sindarov in Geneva, while Telangana was finalized as the host for Khelo India Youth Games (KIYG) 2026.",
    topicId: "ca-sports"
  },
  {
    question: "Who was appointed Chief Economist of the Asian Development Bank (ADB) in November 2026, while Dr. Sharan Kumar Limbale was elected President of the 100th Marathi Sahitya Sammelan?",
    options: ["Karthik Muralidharan", "Sanjay Malhotra", "Arvind Panagariya", "Bibek Debroy"],
    correct: 0,
    explanation: "Indian-origin economist Karthik Muralidharan was appointed Chief Economist of the Asian Development Bank (ADB, HQ: Manila) in November 2026.",
    topicId: "ca-awards"
  },
  ...LATE_OCT_QUESTIONS
];

// Patch any 2024 holdover questions inside Oct 2026 tests with verified 2026 cycle questions
const OCT_2026_VERIFIED_REPLACEMENTS = {
  7: {
    question: "Where was the 2026 BRICS Summit hosted in September 2026, adopting the Leaders' Declaration alongside PM Modi's bilateral meeting with Vietnamese PM Le Minh Hung?",
    options: ["Kazan, Russia", "New Delhi, India", "Rio de Janeiro, Brazil", "Johannesburg, South Africa"],
    correct: 1,
    explanation: "India hosted the 2026 BRICS Summit in New Delhi in September 2026, adopting the New Delhi Leaders' Declaration.",
    topicId: "ca-summits"
  },
  10: {
    question: "Who was awarded the 2026 Nobel Peace Prize for her lifelong efforts to promote peace, international law, and the prosecution of war crimes, crimes against humanity, and genocide?",
    options: ["Nihon Hidankyo", "Navanethem 'Navi' Pillay (South Africa)", "Graça Machel (Mozambique)", "María Corina Machado (Venezuela)"],
    correct: 1,
    explanation: "South African jurist Navanethem 'Navi' Pillay won the 2026 Nobel Peace Prize for promoting peace, international law, and prosecuting war crimes, crimes against humanity, and genocide.",
    topicId: "ca-awards"
  },
  11: {
    question: "Francis Halzen (USA) was awarded the 2026 Nobel Prize in Physics for decisive contributions to which landmark astrophysical facility and discovery?",
    options: ["LIGO Gravitational Wave Interferometer", "James Webb Space Telescope infrared exoplanet imaging", "IceCube Neutrino Observatory and high-energy astrophysical neutrinos", "Artificial neural networks and associative memory"],
    correct: 2,
    explanation: "Francis Halzen won the 2026 Nobel Prize in Physics for his decisive contributions to the IceCube Neutrino Observatory (Antarctica) and the discovery of high-energy neutrinos of astrophysical origin.",
    topicId: "ca-awards"
  },
  12: {
    question: "Henri B. Kagan (France) and Kenso Soai (Japan) shared the 2026 Nobel Prize in Chemistry for their pioneering discoveries in:",
    options: ["Computational protein design and AlphaFold2", "Non-linear effects and autocatalysis in asymmetric organic synthesis", "Click chemistry and bioorthogonal reactions", "Quantum dots synthesis"],
    correct: 1,
    explanation: "Henri B. Kagan and Kenso Soai won the 2026 Nobel Prize in Chemistry for discovering non-linear effects and autocatalysis in asymmetric organic synthesis.",
    topicId: "ca-awards"
  },
  13: {
    question: "Karl Deisseroth (USA), Peter Hegemann (Germany), and Georg Nagel (Germany) were awarded the 2026 Nobel Prize in Physiology or Medicine for discoveries concerning:",
    options: ["microRNA and post-transcriptional gene regulation", "Light-gated ion channels and optogenetics", "mRNA nucleoside base modifications", "CRISPR-Cas9 genome editing"],
    correct: 1,
    explanation: "Karl Deisseroth, Peter Hegemann, and Georg Nagel won the 2026 Nobel Prize in Physiology or Medicine for discoveries concerning light-gated ion channels and optogenetics.",
    topicId: "ca-awards"
  },
  14: {
    question: "Who won the 2026 Nobel Prize in Literature for a 'bold and inventive oeuvre that, in playful dialogue with the classical tradition, has created new forms for contemporary literature'?",
    options: ["Han Kang (South Korea)", "Anne Carson (Canada)", "Jon Fosse (Norway)", "Salman Rushdie (UK)"],
    correct: 1,
    explanation: "Canadian poet, essayist, and classicist Anne Carson won the 2026 Nobel Prize in Literature.",
    topicId: "ca-awards"
  },
  15: {
    question: "Robert E. Hall and Michael Woodford were awarded the 2026 Nobel Memorial Prize in Economic Sciences for their work on:",
    options: ["Inclusive vs. extractive institutions", "Microeconomic foundations of macroeconomic stabilisation", "Experimental alleviation of global poverty", "Auction theory and new auction formats"],
    correct: 1,
    explanation: "Robert E. Hall (Stanford) and Michael Woodford (Columbia) won the 2026 Economics Nobel for microeconomic foundations of macroeconomic stabilisation.",
    topicId: "ca-awards"
  },
  29: {
    question: "Veteran Kannada actor Anant Nag was honoured with which prestigious lifetime Indian cinema award in the 2026 cycle?",
    options: ["Padma Vibhushan", "Dadasaheb Phalke Award", "57th IFFI Golden Peacock", "Satyajit Ray Lifetime Achievement Award"],
    correct: 1,
    explanation: "Veteran Kannada actor Anant Nag was named for the prestigious Dadasaheb Phalke Award for his lifetime contribution to Indian cinema.",
    topicId: "ca-awards"
  }
};

['cds-ca-oct2026', 'nda-ca-oct2026', 'afcat-ca-oct2026'].forEach(testId => {
  const testObj = cbtDb.find(t => t.id === testId);
  if (testObj) {
    const examTag = testObj.exam;
    testObj.questions = testObj.questions.map((q, idx) =>
      OCT_2026_VERIFIED_REPLACEMENTS[idx]
        ? { ...OCT_2026_VERIFIED_REPLACEMENTS[idx], exam: examTag }
        : q
    );
  }
});

// Remove any prior jan2027, dec2026, nov2026 or cycle-master tests if re-running
cbtDb = cbtDb.filter(t => ![
  'cds-ca-jan2027', 'nda-ca-jan2027', 'afcat-ca-jan2027',
  'cds-ca-dec2026', 'nda-ca-dec2026', 'afcat-ca-dec2026',
  'cds-ca-nov2026', 'nda-ca-nov2026', 'afcat-ca-nov2026',
  'cds-ca-cycle-master-2026', 'nda-ca-cycle-master-2026', 'afcat-ca-cycle-master-2026'
].includes(t.id));

// Curated 10-Q January 2027 Sitrep Test (as of Jan 1, 2027)
const JAN_2027_QUESTIONS = [
  {
    question: "On January 1, 2027, DRDO celebrated its 69th Foundation Day (established Jan 1, 1958 by merging TDE, DTDP & DSO). What is DRDO's official Sanskrit motto, and who serves as Chairman?",
    options: ["Nabha Sparsham Deeptam; Dr. Samir V. Kamat", "Balasya Mulam Vigyanam (Strength's Origin is in Science); Dr. Jagannath Nayak", "Sham No Varunah; Dr. G. Satheesh Reddy", "Vayam Rakshamah; Dr. Tessy Thomas"],
    correct: 1,
    explanation: "DRDO (est. Jan 1, 1958) carries the motto 'Balasya Mulam Vigyanam' and is chaired by Dr. Jagannath Nayak; Jan 1, 2027 marked its 69th Foundation Day.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Effective January 1, 2027, India became the 25th non-EU country associated with which flagship €93.5 billion European Union research programme (Pillar II), paired with a €500 million EU clean energy package?",
    options: ["Copernicus Defence Programme", "Horizon Europe", "Erasmus Global Science", "Euratom Fusion Pact"],
    correct: 1,
    explanation: "Signed on Dec 16, 2026 in Brussels by PM Modi with EU leaders António Costa and Ursula von der Leyen, India's Pillar II association with Horizon Europe took effect on Jan 1, 2027 alongside a €500M clean energy package.",
    topicId: "ca-relations"
  },
  {
    question: "Which five countries commenced their two-year non-permanent terms on the UN Security Council (UNSC) on January 1, 2027 (replacing Denmark, Greece, Pakistan, Panama, and Somalia)?",
    options: ["Bahrain, Colombia, DRC, Latvia, and Liberia", "Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe", "Brazil, India, Japan, Germany, and South Africa", "Canada, Egypt, Norway, Peru, and Thailand"],
    correct: 1,
    explanation: "Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe joined the UNSC for 2027–28 on Jan 1, 2027, joining continuing 2026–27 members Bahrain, Colombia, DRC, Latvia, and Liberia.",
    topicId: "ca-summits"
  },
  {
    question: "Match the rotating 2027 international presidencies/chairships effective January 1, 2027:\n1. BRICS 2027 Chair (19th Summit) — China (succeeding India)\n2. Council of the European Union (H1 2027: Jan–June) — Lithuania (followed by Greece in H2)\n3. G20 2027 Presidency — United Kingdom (following USA's Miami Summit)\nWhich of the above pairs are correctly matched?",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three 2027 leadership rotations are correctly matched: China (BRICS 2027), Lithuania/Greece (EU Council 2027), and UK (G20 2027), alongside Ghana chairing the 2027 Kimberley Process.",
    topicId: "ca-summits"
  },
  {
    question: "Under RBI's consumer protection rule effective January 1, 2027 for digital banking frauds involving gross losses up to ₹50,000, what is the maximum once-in-a-lifetime compensation if reported within 5 calendar days to the bank and cyber helpline 1930?",
    options: ["50% of net loss or ₹10,000", "85% of net loss or ₹25,000 (whichever is lower)", "100% of net loss up to ₹50,000", "75% of net loss or ₹15,000"],
    correct: 1,
    explanation: "RBI's Jan 1, 2027 framework compensates eligible customers up to 85% of net loss or ₹25,000 (whichever is lower), alongside mandatory instant SMS alerts for electronic transactions above ₹500 and 8 AM–7 PM recovery agent limits.",
    topicId: "ca-schemes"
  },
  {
    question: "Which twin telecom consumer-security reforms by DoT and TRAI took effect in India on January 1, 2027?",
    options: ["Abolition of 5G roaming and ban on prepaid SIMs", "Mandatory SIM-binding for new messaging app accounts (WhatsApp/Telegram/Signal) and TRAI compensation for network outages exceeding 24 hours", "Nationalization of private telecom towers and satellite-only calling", "Mandatory Aadhaar OTP for every phone call"],
    correct: 1,
    explanation: "Effective Jan 1, 2027, DoT enforced SIM-binding for messaging apps to curb cyber fraud, while TRAI's updated QoS rules mandate prepaid validity extensions or postpaid rebates for network outages lasting over 24 hours.",
    topicId: "ca-schemes"
  },
  {
    question: "Which senior judicial/diplomatic appointments entering 2027 are correctly matched?\n1. Justice Shalinder Kaur — Full-time Chairperson, Mediation Council of India (Mediation Act, 2023)\n2. Amit Kumar — India's Permanent Representative to the UN in Geneva\n3. Arindam Bagchi — India's High Commissioner to Sri Lanka (and Tarun Chhabra as CMD BSNL)\nSelect the correct answer:",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three are correctly matched entering 2027, alongside Vice Adm. Rahul Vilas Gokhale (Controller Personnel Services) and Vice Adm. Anil Jaggi (COS, Western Naval Command).",
    topicId: "ca-awards"
  },
  {
    question: "Who assumed charge at Nirvachan Sadan on December 31, 2026 as Chairperson of India's newly constituted 2-year Delimitation Commission under the Delimitation Act, 2026 (with CEC Gyanesh Kumar as ex-officio member)?",
    options: ["Justice Sanjiv Khanna (Retd.)", "Justice Satish Chandra Sharma (Retd.)", "Justice Ravi Ranjan (Retd.)", "Justice U.U. Lalit (Retd.)"],
    correct: 1,
    explanation: "Retired Supreme Court Judge Justice Satish Chandra Sharma took charge on Dec 31, 2026 as Chairperson of the 2-year Delimitation Commission to redraw boundaries (up to 850 LS cap) and implement 1/3rd Women's Reservation.",
    topicId: "ca-schemes"
  },
  {
    question: "In the RBI's December 2026 Financial Stability Report (FSR), Scheduled Commercial Banks' Gross NPA (GNPA) ratio fell to a multi-decadal low of 1.6% (CRAR 17.6%). Which body's Sub-Committee (chaired by the RBI Governor) collectively assesses systemic risks in the FSR?",
    options: ["Monetary Policy Committee (MPC)", "Financial Stability and Development Council (FSDC)", "National Statistical Commission (NSC)", "16th Finance Commission"],
    correct: 1,
    explanation: "The bi-annual FSR reflects the collective assessment of the Sub-Committee of the Financial Stability and Development Council (FSDC — apex body chaired by the Finance Minister, Sub-Committee chaired by the RBI Governor).",
    topicId: "ca-schemes"
  },
  {
    question: "According to the Department of Space roadmap announced for 2027 (scaling India's ~$9B space economy toward $45B), how many orbital launches are scheduled across ISRO, NSIL, and private NGEs in 2027?",
    options: ["10 ISRO + 2 NSIL + 2 NGEs (14 total)", "14 ISRO + 2 NSIL + 5 NGEs (21 total)", "18 ISRO + 4 NSIL + 8 NGEs (30 total)", "12 ISRO + 1 NSIL + 3 NGEs (16 total)"],
    correct: 1,
    explanation: "MoS Space Dr. Jitendra Singh informed Lok Sabha that 2027 has 21 scheduled launches: 14 by ISRO, 2 by NSIL, and 5 by private Non-Government Entities (NGEs).",
    topicId: "ca-science-tech-space"
  }
];

// Curated 20-Q December 2026 Sitrep Test (Dec 1–12, 2026)
const DEC_2026_QUESTIONS = [
  {
    question: "What was the official theme of the 55th Indian Navy Day (December 4, 2026) celebrated at Ernakulam Wharf, Kochi, highlighting the Navy's 'Operation Urja Suraksha' energy-escort deployment?",
    options: ["Combat Ready, Credible, Cohesive and Future Proof", "Surakshit Sagar, Samriddh Bharat (Safe Seas, Prosperous India)", "Vayam Rakshamah: Guardians of the Blue Economy", "Maritime Synergy across the Indo-Pacific"],
    correct: 1,
    explanation: "The 55th Indian Navy Day (Dec 4, 2026, hosted at Kochi by CNS Admiral Krishna Swaminathan) carried the theme 'Surakshit Sagar, Samriddh Bharat' alongside ~20 warships deployed under Operation Urja Suraksha in the Western Arabian Sea and Strait of Hormuz.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "On December 9, 2026, the Ministry of Defence signed a ₹650 crore contract with Hindustan Aeronautics Limited (HAL) under the Buy (Indian) category for Electro Optical Infra-Red (EO/IR) upgrades on 32 Dornier aircraft belonging to which force?",
    options: ["Indian Air Force", "Indian Navy", "Indian Coast Guard (ICG)", "Border Security Force Air Wing"],
    correct: 2,
    explanation: "MoD signed a ₹650 crore Buy (Indian) contract with HAL on December 9, 2026 to install upgraded EO/IR systems on 32 Indian Coast Guard (ICG) Dornier maritime surveillance aircraft.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which of the following early-December 2026 Indian defence procurement and R&D milestones is/are accurate?\n1. The Defence Acquisition Council (DAC) cleared capital proposals worth ₹1.10 lakh crore on Dec 2, with ~98% earmarked for domestic industry.\n2. COAS General Dhiraj Seth (31st COAS) reviewed the Indian Army's Inno-Yoddha 2026-27 innovation display on Dec 11.\n3. Anadrone Systems broke ground on a ₹275 crore high-speed target drone manufacturing facility in Nellore, Andhra Pradesh.\nSelect the correct answer:",
    options: ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three statements are accurate: DAC's ₹1.10L Cr AoN (~98% indigenous, Dec 2), 31st COAS Gen. Dhiraj Seth reviewing Inno-Yoddha 2026-27 (Dec 11), and Anadrone Systems' ₹275 Cr Nellore target drone plant (Dec 10).",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Who assumed charge as the Chairman of DRDO on December 2, 2026, and who became the first woman Indian Air Force (IAF) officer to command an operational flying unit in December 2026?",
    options: ["Dr. Samir V. Kamat; Sqn Ldr Avani Chaturvedi", "Dr. Jagannath Nayak; Wing Commander Khushboo Gupta", "Dr. G. Satheesh Reddy; Wg Cdr Shaliza Dhami", "Dr. Tessy Thomas; Flt Lt Mohana Singh"],
    correct: 1,
    explanation: "Dr. Jagannath Nayak (former DG, Missiles & Strategic Systems) assumed charge as Chairman, DRDO on Dec 2, 2026, while Wing Commander Khushboo Gupta became the first woman IAF officer to command an operational flying unit (frontline helicopter unit) on Dec 8, 2026.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which two military training/operational events took place in early December 2026 involving Nepal and the Andaman & Nicobar Islands respectively?",
    options: ["20th Exercise Surya Kiran at Saljhandi, Nepal; Ex Dweep Shakti 2026 by the Andaman & Nicobar Command (ANC)", "19th Exercise Surya Kiran at Pithoragarh; Exercise Sea Vigil-26", "Exercise Dharma Guardian; Exercise Poorvi Prahar", "Exercise Mitra Shakti; Exercise Jal Prahar"],
    correct: 0,
    explanation: "The 20th edition of India–Nepal Exercise Surya Kiran concluded Dec 8, 2026 at Saljhandi, Nepal (Nov 25–Dec 8), while the Tri-Service Andaman & Nicobar Command (ANC) executed Ex Dweep Shakti 2026.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Consider the Constitution (132nd Amendment) Bill, 2026 (Delimitation Bill), which crossed the 14-of-28 state ratification mark on December 10, 2026:\n1. Because it alters state representation in Parliament, it required Special Majority in Parliament plus ratification by at least half of the State Legislatures under Article 368(2).\n2. It proposes expanding the Lok Sabha to 850 seats, increasing State Assembly strengths by ~50%, operationalizing 33% women's reservation, and freezing inter-state seat shares until 2051.\n3. Earlier freezes on Lok Sabha seat allocation were enacted by the 42nd and 84th Constitutional Amendment Acts.\nWhich of the statements given above are correct?",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three statements are correct under Articles 82 and 368(2) and India's delimitation history (42nd Amendment till 2001, 84th Amendment till 2026).",
    topicId: "ca-schemes"
  },
  {
    question: "At the 64th Monetary Policy Committee (MPC) meeting in December 2026 chaired by RBI Governor Sanjay Malhotra, the policy repo rate was raised by 50 basis points to what level, and what FY27 GDP growth rate did the RBI project?",
    options: ["5.75% repo rate; 7.0% FY27 GDP", "6.00% repo rate; 7.5% FY27 GDP", "6.25% repo rate; 7.2% FY27 GDP", "6.50% repo rate; 6.8% FY27 GDP"],
    correct: 1,
    explanation: "At the 64th MPC meeting (Dec 2–4, 2026), RBI raised the repo rate by 50 bps from 5.50% to 6.00% ('calibrated tightening') and lifted FY27 GDP growth forecast to 7.5% following a 7.9% Q2 print.",
    topicId: "ca-schemes"
  },
  {
    question: "Who serves as the Vice Chairperson of NITI Aayog who released the 10th edition of 'Trade Watch Quarterly' (Dec 10, 2026) and launched NITI Aayog's 'Quantum Risk Assessment Framework' (Dec 11, 2026)?",
    options: ["Suman Bery", "Dr. Ashok Kumar Lahiri", "Dr. V.K. Saraswat", "Prof. Ramesh Chand"],
    correct: 1,
    explanation: "NITI Aayog Vice Chairperson Dr. Ashok Kumar Lahiri released the 10th Trade Watch Quarterly on Dec 10 and launched the Quantum Risk Assessment Framework on Dec 11, 2026.",
    topicId: "ca-science-tech-space"
  },
  {
    question: "On December 10, 2026, Prime Minister Narendra Modi visited Prague to elevate bilateral ties to a full Strategic Partnership with 7 bilateral pacts with which European nation?",
    options: ["Poland", "Czech Republic", "Slovakia", "Austria"],
    correct: 1,
    explanation: "PM Narendra Modi visited Prague on December 10, 2026, elevating India–Czech Republic relations to a Strategic Partnership with 7 bilateral pacts.",
    topicId: "ca-relations"
  },
  {
    question: "At the Kimberley Process (KP) Plenary in New Delhi (Bharat Mandapam) in December 2026, India handed over the 2027 Kimberley Process Chairmanship to which African nation, and what commodity does the KPCS regulate?",
    options: ["Botswana; Strategic rare earths", "Ghana; Conflict ('blood') rough diamonds", "South Africa; Gold bullion", "Namibia; Uranium ore"],
    correct: 1,
    explanation: "India handed over the 2027 Chair of the Kimberley Process (which prevents trade in 'conflict diamonds' since 2003) to Ghana at Bharat Mandapam, New Delhi.",
    topicId: "ca-summits"
  },
  {
    question: "Which country designated India as a 'trusted partner' in its first major foreign policy framework in over two decades on December 10, 2026?",
    options: ["Australia", "Canada", "Germany", "United Kingdom"],
    correct: 1,
    explanation: "Canada designated India as a 'trusted partner' in its newly released foreign policy framework on December 10, 2026, signalling a diplomatic reset.",
    topicId: "ca-relations"
  },
  {
    question: "In December 2026, the Union Cabinet approved formal ratification of the UN High Seas Treaty (BBNJ Agreement). It operates as an implementing agreement under which parent international convention?",
    options: ["UNFCCC (1992)", "UNCLOS (1982)", "MARPOL (1973)", "Ramsar Convention (1971)"],
    correct: 1,
    explanation: "The BBNJ (Biodiversity Beyond National Jurisdiction) High Seas Treaty is an implementing agreement under the 1982 UN Convention on the Law of the Sea (UNCLOS).",
    topicId: "ca-summits"
  },
  {
    question: "In December 2026, scientists from the Zoological Survey of India (ZSI) discovered a new coral species in Lakshadweep. Which maritime channel separates Minicoy Island from the main Lakshadweep archipelago?",
    options: ["Eight Degree Channel", "Nine Degree Channel", "Ten Degree Channel", "Duncan Passage"],
    correct: 1,
    explanation: "The 9 Degree Channel separates Minicoy from the main Lakshadweep islands (whereas the 8 Degree Channel separates Minicoy from the Maldives, and the 10 Degree Channel separates Little Andaman from Car Nicobar).",
    topicId: "ca-science-tech-space"
  },
  {
    question: "ISRO achieved two major milestones reported in early December 2026: completing the IADT-02 Air Drop Test for Gaganyaan and bringing which indigenous 7-satellite navigation constellation to full operational status following NVS-03?",
    options: ["GAGAN", "NavIC (IRNSS)", "Cartosat", "RISAT"],
    correct: 1,
    explanation: "ISRO completed Gaganyaan's Integrated Air Drop Test (IADT-02) for crew module parachute validation and declared NavIC fully operational following integration of NVS-03.",
    topicId: "ca-science-tech-space"
  },
  {
    question: "Who was named TIME magazine's '2026 Person of the Year' in December 2026, coinciding with the December 10 Nobel Prize ceremonies in Stockholm and Oslo?",
    options: ["Jensen Huang (NVIDIA)", "Dario Amodei (CEO of Anthropic)", "Sam Altman (OpenAI)", "Demis Hassabis (Google DeepMind)"],
    correct: 1,
    explanation: "TIME magazine named Anthropic CEO Dario Amodei as its 2026 Person of the Year in December 2026.",
    topicId: "ca-awards"
  },
  {
    question: "Regarding the December 10 Nobel Prize Ceremonies, which Nobel Prize is traditionally presented in Oslo, Norway while all other Nobel Prizes are presented in Stockholm, Sweden?",
    options: ["Nobel Prize in Literature", "Nobel Peace Prize (2026 Laureate: Navanethem 'Navi' Pillay)", "Nobel Memorial Prize in Economic Sciences", "Nobel Prize in Physics"],
    correct: 1,
    explanation: "By Alfred Nobel's will, the Nobel Peace Prize (2026 Laureate: Navanethem 'Navi' Pillay) is presented in Oslo, Norway, while Physics, Chemistry, Medicine, Literature, and Economics are presented in Stockholm, Sweden on Dec 10.",
    topicId: "ca-awards"
  },
  {
    question: "In the 2026 FIDE World Chess Championship held in Geneva, Switzerland, who defeated India's defending champion D. Gukesh 7.5–5.5 (clinched after Game 13) to become the 19th undisputed World Chess Champion?",
    options: ["Nodirbek Abdusattorov", "Javokhir Sindarov (Uzbekistan)", "Alireza Firouzja", "Ian Nepomniachtchi"],
    correct: 1,
    explanation: "Uzbekistan's 21-year-old Grandmaster Javokhir Sindarov defeated D. Gukesh 7.5–5.5 after Game 13 in Geneva to become the 19th undisputed World Chess Champion.",
    topicId: "ca-sports"
  },
  {
    question: "On December 5, 2026, two major Indian sports governance elections saw which pair elected President of the Indian Olympic Association (IOA) and President of Hockey India respectively?",
    options: ["Abhinav Bindra (IOA) and Bhaichung Bhutia (Hockey India)", "Gagan Narang (IOA, unopposed, 1st Olympic medallist) and Dr. R.P. Singh (Hockey India, 48–2)", "Rajyavardhan Singh Rathore (IOA) and Dhanraj Pillay (Hockey India)", "P.T. Usha (IOA) and Dilip Tirkey (Hockey India)"],
    correct: 1,
    explanation: "London 2012 bronze-medallist Gagan Narang was elected unopposed as IOA President (2026–2030, succeeding P.T. Usha) and Dr. R.P. Singh was elected Hockey India President (succeeding Dilip Tirkey) on December 5, 2026.",
    topicId: "ca-sports"
  },
  {
    question: "At the Guwahati Masters 2026 (BWF World Tour Super 100, Dec 1–6), which Indian shuttler won the Women's Singles title by defeating Tanvi Sharma, while France's Arnaud Merklé defeated Rounak Chouhan in Men's Singles?",
    options: ["Unnati Hooda", "Isharani Baruah", "Malvika Bansod", "Aakarshi Kashyap"],
    correct: 1,
    explanation: "Assam's Isharani Baruah defeated compatriot Tanvi Sharma to win the Women's Singles title at Guwahati Masters 2026 (Sarusajai Sports Complex), while France's Arnaud Merklé defeated India's Rounak Chouhan in Men's Singles.",
    topicId: "ca-sports"
  },
  {
    question: "Match the December Observances (Dec 1–10) with their 2026 themes/origins:\n1. World AIDS Day (Dec 1) — 'Ending AIDS starts with access' (also BSF Raising Day 1965)\n2. National Pollution Control Day (Dec 2) — honours 1984 Bhopal Gas Tragedy (MIC) victims\n3. Human Rights Day (Dec 10) — 'Making Humanity Together' (UDHR 1948)\nWhich of the above statements are correct?",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three are correct: World AIDS Day ('Ending AIDS starts with access') & BSF Raising Day (Dec 1, 1965); National Pollution Control Day (Dec 2, Bhopal MIC tragedy); Human Rights Day (Dec 10, 'Making Humanity Together').",
    topicId: "ca-dates"
  },
  {
    question: "On December 12, 2026, Defence Minister Rajnath Singh received the first batch of 100% indigenous AK-203 assault rifles — named 'Sher' — at Korwa, Amethi (UP), followed on December 13 by inaugurating the ₹500 crore National Military Drone Technology Hub (NMDTH) at which institute?",
    options: ["IIT Madras", "IIT Kanpur", "IIT Delhi", "IISc Bengaluru"],
    correct: 1,
    explanation: "RM Rajnath Singh received the 100% indigenous AK-203 'Sher' rifles at IRRPL Korwa (Amethi) on Dec 12, 2026 and co-inaugurated the ₹500 crore National Military Drone Technology Hub (NMDTH) at IIT Kanpur on Dec 13, 2026.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which of the following mid-December 2026 Indian Armed Forces & DRDO developments are accurate?\n1. HAL's Light Utility Helicopter (LUH) completed high-altitude trials above 19,600 feet in Leh.\n2. DRDO and the Indian Air Force signed a Joint SOP on Dec 14 via DIA-CoEs to accelerate futuristic aerial R&D.\n3. Noida-based drone firm Raphe mPhibr became India's first defencetech unicorn ($2.25B valuation), while Lt Gen Subhasis Das took charge as Army DGFP.\nSelect the correct answer:",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three statements are accurate: HAL LUH tested above 19,600 ft in Leh, DRDO–IAF signed a Joint SOP (Dec 14), Raphe mPhibr hit $2.25B valuation, and Lt Gen Subhasis Das took charge as DGFP (Dec 12) alongside Dec 16's 55th Vijay Diwas.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "At the 21st G20 Leaders' Summit in Miami, USA (December 14–15, 2026, resulting in the 'Doral Declaration'), which three practical frameworks did PM Narendra Modi propose alongside hosting the 1st ACITI Summit and sealing a $50B India–Canada CEPA framework in Ottawa?",
    options: ["G20 LiFE, G20 ISA, and G20 CDRI", "G20 DEEP, G20 FAIR, and G20 FAST", "G20 BBNJ, G20 UPI, and G20 MAHASAGAR", "G20 QUAD, G20 GREEN, and G20 SWIFT"],
    correct: 1,
    explanation: "At G20 Miami (Dec 14–15, 2026), PM Modi proposed G20 DEEP (deregulation), G20 FAIR (credit ratings), and G20 FAST (remittances) under 'Growth that Delivers for People', hosted the 1st Australia–Canada–India (ACITI) Summit, and earlier concluded a $50B India–Canada CEPA framework (21 pacts) in Ottawa.",
    topicId: "ca-summits"
  },
  {
    question: "In the 7th National Water Awards (2025) announced on December 14, 2026 (69 winners) and National Energy Conservation Awards (NECA) 2026 presented the same day, which state won 1st Prize in NECA State Group 1, and which three states won First Place across the Best State sub-categories of the 7th National Water Awards?",
    options: ["Gujarat (NECA); Maharashtra, Kerala, Rajasthan (Water Awards)", "Odisha (NECA); Uttar Pradesh (WRM), Tamil Nadu (JJM), and Andhra Pradesh (JSJB)", "Tamil Nadu (NECA); Madhya Pradesh, Odisha, Gujarat (Water Awards)", "Haryana (NECA); Bihar, Punjab, Assam (Water Awards)"],
    correct: 1,
    explanation: "Odisha won 1st Prize in State Energy Performance (Group 1) at NECA 2026 (Dec 14), while Uttar Pradesh (Water Resource Management), Tamil Nadu (Jal Jeevan Mission), and Andhra Pradesh (Jal Sanchay Jan Bhagidari) won 1st Place in the 7th National Water Awards.",
    topicId: "ca-awards"
  },
  {
    question: "Which state is hosting the 8th Khelo India Youth Games (KIYG) 2026 (December 11–22, 2026, featuring ~5,914 athletes across 29 sports including demonstration martial art 'Karra Samu'), while Cuttack hosted the Odisha Masters 2026 (Dec 8–13)?",
    options: ["Maharashtra", "Telangana", "Haryana", "Karnataka"],
    correct: 1,
    explanation: "Telangana is hosting the 8th Khelo India Youth Games (Dec 11–22, 2026) across Hyderabad and five other districts, showcasing traditional stick-fighting 'Karra Samu' alongside Sailing, while Odisha Masters 2026 saw Eogene Ewe defeat India's Pranay Shettigar.",
    topicId: "ca-sports"
  },
  {
    question: "Which country hosted the 21st G20 Leaders' Summit (December 14–16, 2026 — yielding the 'Doral Declaration', notably without Brazil's endorsement), and to which country was the 2027 G20 Presidency formally handed over?",
    options: ["South Africa; France", "United States (Miami, Florida); United Kingdom", "United States (New York); Canada", "Brazil; India"],
    correct: 1,
    explanation: "The United States hosted the 21st G20 Summit at Trump National Doral in Miami, Florida (Dec 14–16, 2026), handing over the 2027 G20 Presidency to the United Kingdom (2026 Troika: South Africa–USA–UK).",
    topicId: "ca-summits"
  },
  {
    question: "At the 21st G20 Leaders' Summit in Miami, PM Narendra Modi redefined GDP as 'Growth that Delivers for People' and proposed three Global South frameworks — G20 DEEP, G20 FAIR, and G20 FAST. What does 'G20 FAIR' specifically target?",
    options: ["Zero-tariff agricultural imports across G20 states", "Fair and Accountable International Ratings (making sovereign credit ratings transparent so developing nations avoid inflated borrowing costs)", "Global Artificial Intelligence Regulation treaties", "Fossil-fuel phase-out financing"],
    correct: 1,
    explanation: "G20 FAIR stands for 'Fair and Accountable International Ratings' (credit-rating transparency), paired with G20 DEEP (deregulation exchange) and G20 FAST (fast, affordable cross-border remittances).",
    topicId: "ca-summits"
  },
  {
    question: "Signed by Commerce Minister Piyush Goyal and USTR Jamieson Greer on the G20 Miami sidelines, the Interim India–US Bilateral Trade Agreement targets $500B trade by 2030 and sets what reciprocal tariff rate on eligible Indian goods while exempting 1,850+ product categories (~$16B exports)?",
    options: ["10%", "17%", "25%", "5%"],
    correct: 1,
    explanation: "The Interim India–US Bilateral Trade Agreement sets a 17% reciprocal US tariff on eligible Indian goods, exempts 1,850+ product categories (~$16B exports), and excludes sensitive dairy, poultry, GM foods, cereals, and millets from concessions.",
    topicId: "ca-relations"
  },
  {
    question: "On December 17, 2026, Defence Minister Rajnath Singh released DFPM-2026 (effective Dec 21, replacing 2015 rules) streamlining >₹1.25 lakh crore revenue procurements. Financial powers of the Secretary, Department of Military Affairs (DMA) were enhanced up to what ceiling, and which two directorates were newly brought under it?",
    options: ["₹500 crore; BRO & ICG", "₹1,000 crore; DGQA & DGNCC (plus dedicated ECHS schedule)", "₹2,000 crore; DRDO & HAL", "₹250 crore; MES & CSD"],
    correct: 1,
    explanation: "DFPM-2026 raises Secretary (DMA) financial powers up to ₹1,000 crore for ammunition, fuel, and naval/aviation stores, brings DGQA and DGNCC under its scope, and introduces a dedicated ECHS schedule.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "At the M. Chinnaswamy Stadium in Bengaluru on December 16, 2026, India defeated Sri Lanka by 96 runs (397/8 vs 301) to level the ODI series 1–1. Which Indian captain smashed 179 off 122 balls in that victory?",
    options: ["Virat Kohli", "Rohit Sharma", "Shubman Gill", "Suryakumar Yadav"],
    correct: 1,
    explanation: "Indian captain Rohit Sharma scored 179 off 122 balls in the 2nd ODI at Bengaluru on December 16, 2026 as India beat Sri Lanka by 96 runs.",
    topicId: "ca-sports"
  },
  {
    question: "In December 2026, Bharat Electronics Limited (BEL) won a ₹440 crore Indian Navy contract for two indigenous 'Shakti' Electronic Warfare (EW) suites, while President Murmu launched which sovereign, air-gapped 10B-parameter military LLM for the Indian Army under ADITI/iDEX?",
    options: ["EKAM-Chat", "PRATHAM", "SAMRAT-AI", "KAVACH-LLM"],
    correct: 1,
    explanation: "BEL secured the ₹440 crore contract for two 'Shakti' EW systems for frontline naval warships, while 'PRATHAM' (developed by Neuralix AI under ADITI/iDEX) is India's first offline sovereign military LLM for the Indian Army.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Consider the following highlights of Parliament's Winter Session (December 21–30, 2026) and Gaganyaan disclosures:\n1. Lok Sabha passed the CGST, IGST, and UTGST (Amendment) Bills, 2026 implementing the 57th GST Council decisions.\n2. Rajya Sabha took up the National Anti-Doping (Amendment) Bill, 2026 aligning Indian law with the 2027 World Anti-Doping Code.\n3. The Government confirmed Gaganyaan's first uncrewed G-1 flight ('Vyommitra') is targeted for Q1 2027 ahead of the maiden crewed flight by 2028.\nWhich of the statements given above are correct?",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three statements accurately summarize Parliament's Winter Session legislative business (Dec 21–24) and the revised Gaganyaan schedule (G-1 in Q1 2027, crewed mission & BAS-01 by 2028).",
    topicId: "ca-schemes"
  },
  {
    question: "Who was appointed in December 2026 as the first Chairperson of India's National Sports Tribunal (under the National Sports Governance Act, 2025), while FSIB recommended Beena Vaheed to head UCO Bank and India's forex reserves reached $702.04 billion?",
    options: ["Justice Sanjiv Khanna", "Former Jharkhand HC Chief Justice Ravi Ranjan", "Justice Surya Kant", "Justice Vikram Nath"],
    correct: 1,
    explanation: "Former Jharkhand High Court Chief Justice Ravi Ranjan was appointed as the first Chairperson of the National Sports Tribunal (under the National Sports Governance Act, 2025).",
    topicId: "ca-awards"
  },
  {
    question: "Which state won its fourth consecutive overall championship at the 8th Khelo India Youth Games (KIYG) 2026 in Telangana (Dec 11–22) with 143 medals (58 Gold), while Shubman Gill (172*) and Virat Kohli (107*) powered India to a 2–1 ODI series win over Sri Lanka in Ahmedabad (Dec 19)?",
    options: ["Haryana (1st, 58G)", "Maharashtra (1st, 143 medals / 58G, ahead of Haryana & Rajasthan)", "Telangana (1st, 58G)", "Rajasthan (1st, 58G)"],
    correct: 1,
    explanation: "Maharashtra won its fourth consecutive KIYG title in Telangana with 143 medals (58 Gold, 35 Silver, 50 Bronze), finishing ahead of Haryana (2nd, 49G) and Rajasthan (3rd, 22G), alongside Dhruv Negi & Anmol Kharb winning the 88th Senior National Badminton singles titles.",
    topicId: "ca-sports"
  },
  {
    question: "Match the late-December national observances (Dec 19–25, 2026) with their significance:\n1. Dec 19 — Goa Liberation Day (Operation Vijay, 1961)\n2. Dec 22 — National Mathematics Day (139th birth anniversary of Srinivasa Ramanujan); Dec 23 — Kisan Diwas (Chaudhary Charan Singh)\n3. Dec 24 — National Consumer Rights Day (40 yrs CPA 1986; SAJAG & e-Jagriti); Dec 25 — Good Governance Day (Atal Bihari Vajpayee & 'Prashasan Gaon Ki Ore')\nWhich of the above pairs are correctly matched?",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three are correctly matched: Dec 19 (Goa Liberation Day), Dec 22 (National Mathematics Day), Dec 23 (Kisan Diwas), Dec 24 (National Consumer Rights Day — 'Technology-Enabled Consumer Protection: Safe Products and Smart Governance'), and Dec 25 (Good Governance Day).",
    topicId: "ca-dates"
  },
  {
    question: "On December 29, 2026, DRDO successfully flight-tested the advanced Pinaka Long Range Guided Rocket (LRGR) from ITR Chandipur, Odisha. Which autonomous underwater platform jointly built by DRDO (NSTL/NPOL/CAIR), Indian Navy, and Cochin Shipyard Ltd. also completed deep-sea trials in the Arabian Sea?",
    options: ["Varunastra-X", "High Endurance Autonomous Underwater Vehicle (HEAUV)", "Sindhu-ROV", "Matsya-6000"],
    correct: 1,
    explanation: "DRDO flight-tested Pinaka LRGR on Dec 29 at ITR Chandipur, while the High Endurance Autonomous Underwater Vehicle (HEAUV) built with Cochin Shipyard Ltd. completed deep-diving, autonomous navigation & sonar-mapping trials in the Arabian Sea.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which late-December 2026 Indian Armed Forces leadership and doctrine developments are accurate?\n1. Raksha Mantri Rajnath Singh released 'Defence Forces Vision 2047' aligning Tri-Service 'purple' integration with Viksit Bharat 2047.\n2. Indian Army and IAF conducted joint operational conclave 'Samanvay 2026' at Central Air Command HQ, Prayagraj.\n3. Lt Gen AVS Rathee took charge as Chief of Staff, Eastern Command, while Navy Chief Adm. Krishna Swaminathan visited Konark Corps HQ.\nSelect the correct answer:",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three are accurate: Defence Forces Vision 2047, Army–IAF Samanvay 2026 at Prayagraj (Central Air Command HQ), Lt Gen AVS Rathee as COS Eastern Command, and CNS Adm. Krishna Swaminathan visiting Konark Corps HQ (Dec 29).",
    topicId: "bilateral-exercises"
  },
  {
    question: "At the 2026 FIDE World Rapid Chess Championship in Istanbul, Türkiye (December 26–28, 2026), which 20-year-old Indian Grandmaster finished undefeated (10/13 points) ahead of Magnus Carlsen to become only the second Indian Open winner after Viswanathan Anand (2017)?",
    options: ["D. Gukesh", "Pranav V (Pranav Venkatesh)", "R. Praggnanandhaa", "Arjun Erigaisi"],
    correct: 1,
    explanation: "20-year-old Indian GM Pranav V finished undefeated on 10/13 points in Istanbul ahead of Magnus Carlsen (9.5) and Alexey Sarana (9.5), while China's Lei Tingjie won Women's Rapid Gold (9/11).",
    topicId: "ca-sports"
  },
  {
    question: "During Parliament's 10-day Winter Session concluding on December 30, 2026, which set of legislative bills formed major passed/transacted business alongside Supplementary Demands (₹1.10L Cr fertilizer allocation)?",
    options: ["Railways (Amendment) Bill 2026, National Anti-Doping (Amendment) Bill 2026, GI of Goods (Amendment) Bill 2026 & three GST Amendment Bills", "One Nation One Election Bill & Uniform Civil Code Bill", "Banking Nationalisation Repeal Bill & Forest Conservation Act", "Nuclear Liability Abolition Bill & Telecom Spectrum Act"],
    correct: 0,
    explanation: "During Dec 21–30, 2026, Parliament transacted/passed the Railways (Amendment) Bill, National Anti-Doping (Amendment) Bill, GI of Goods (Amendment) Bill, three GST Amendment Bills (CGST/IGST/UTGST), and Tobacco Board (Amendment) Bill.",
    topicId: "ca-schemes"
  },
  {
    question: "While conferring the 7th National Water Awards on December 28, 2026 (where UP topped WRM), President Murmu urged reviving traditional water structures alongside launching the PM Research Chair (PMRC) Scheme 2026 & Veer Baal Diwas (Dec 26). Which pairing of traditional water structure and region is INCORRECT?",
    options: ["Naulas & Gharats — Himalayas", "Surangams — Kerala", "Johads — Gujarat; Vavs — Rajasthan", "Zing — Ladakh"],
    correct: 2,
    explanation: "Johads are traditional earthen check-dams of Rajasthan, while Vavs (stepwells) belong primarily to Gujarat. Dec 26 also commemorated Veer Baal Diwas (Chhote Sahibzadas) at Bharat Mandapam.",
    topicId: "ca-awards"
  },
  // Dec 30–31, 2026 Year-End Closing Additions (5 Qs -> Total 45 Qs)
  {
    question: "On December 31, 2026, retired Supreme Court judge Justice Satish Chandra Sharma assumed charge at Nirvachan Sadan as Chairperson of the 2-year Delimitation Commission. Which Constitutional Article bars courts from questioning the validity of Delimitation Commission orders?",
    options: ["Article 82", "Article 170", "Article 329(a)", "Article 356"],
    correct: 2,
    explanation: "While Articles 82 and 170 provide for delimitation after each Census, Article 329(a) immunizes delimitation laws and orders from judicial challenge.",
    topicId: "ca-schemes"
  },
  {
    question: "According to the RBI's December 2026 Financial Stability Report (FSR), Scheduled Commercial Banks' GNPA ratio dropped to a multi-decadal low of 1.6% (NNPA 0.4%, CRAR 17.6%). Which credit segment's rapid +51.3% YoY surge (especially via NBFCs) was flagged as an emerging risk?",
    options: ["Agricultural crop loans", "Gold loans", "Education loans", "Infrastructure bonds"],
    correct: 1,
    explanation: "RBI's Dec 2026 FSR highlighted strong headline asset quality (1.6% GNPA, 17.6% CRAR) while flagging rapid +51.3% YoY growth in gold loans (notably consumption-oriented NBFC gold loans) and top-3 corporate concentration risks.",
    topicId: "ca-schemes"
  },
  {
    question: "In late December 2026, Union MoS Space Dr. Jitendra Singh informed Lok Sabha of 21 planned launches for 2027 (14 ISRO + 2 NSIL + 5 NGEs). Out of 434 total foreign satellites launched by India, how many were launched post-2014 as India scales its ~$9B space economy toward $45B?",
    options: ["210 foreign satellites", "399 foreign satellites (>90%)", "150 foreign satellites", "300 foreign satellites"],
    correct: 1,
    explanation: "399 out of 434 foreign satellites (>90%) were launched post-2014; ISRO also completed RLV C-SiC wing leading-edge & C-C nose-cap thermal protection qualifications.",
    topicId: "ca-science-tech-space"
  },
  {
    question: "Parliament's 10-day Winter Session (Dec 21–30, 2026 — 7 sittings) adjourned sine die after passing 7 Bills (including Railways, Anti-Doping, NCT Delhi Laws & 3 GST Bills). Approximately what productivity did Lok Sabha and Rajya Sabha achieve respectively?",
    options: ["85% Lok Sabha and 72% Rajya Sabha", "141% Lok Sabha and 119% Rajya Sabha", "100% Lok Sabha and 95% Rajya Sabha", "110% Lok Sabha and 88% Rajya Sabha"],
    correct: 1,
    explanation: "Driven by extended late-night sittings, Lok Sabha recorded ~141% productivity (~52 hrs) and Rajya Sabha ~119% (~42 hrs) across 7 sittings.",
    topicId: "ca-schemes"
  },
  {
    question: "At the 2026 FIDE World Blitz Chess Championships in Istanbul (Dec 29–30, 2026 — immediately after India's GM Pranav V won Rapid Gold), who won the Open and Women's Blitz titles respectively?",
    options: ["D. Gukesh and Lei Tingjie", "GM Magnus Carlsen (record 10th title, def. Ediz Gurel) and GM Zhu Jiner (def. 11-year-old IM Bodhana Sivanandan)", "Javokhir Sindarov and Koneru Humpy", "Pranav V and Kateryna Lagno"],
    correct: 1,
    explanation: "Norway's Magnus Carlsen won his record 10th World Blitz title (5th straight) defeating Türkiye's Ediz Gurel, while China's Zhu Jiner won Women's Blitz Gold defeating 11-year-old IM Bodhana Sivanandan.",
    topicId: "ca-sports"
  }
];

// Curated 65-Q Current Cycle Master Test (Aug 2026–Jan 1, 2027: Military Exercises, Defence Tests, Awards, Visits, FTAs, G20, EU & Sports)
const CURRENT_CYCLE_MASTER_QUESTIONS = [
  // Military Exercises & Defence Tests (12 Qs)
  {
    question: "Where was the 22nd edition of the India–US joint military exercise 'Yudh Abhyas 2026' conducted in September 2026, featuring the US MLIDS counter-drone system and high-altitude/multi-domain drills?",
    options: ["Bakloh, Himachal Pradesh", "Auli (Uttarakhand) and Mahajan Field Firing Range (Rajasthan)", "Joint Base Lewis-McChord, Washington", "Umroi, Meghalaya"],
    correct: 1,
    explanation: "The 22nd edition of Exercise Yudh Abhyas (Sept 2026) took place at Auli Foreign Training Node (Uttarakhand) and Mahajan Field Firing Range (Rajasthan), integrating counter-UAS (MLIDS) and SkyStriker loitering munitions.",
    topicId: "bilateral-exercises"
  },
  {
    question: "The joint military exercise 'Mountain Guardian 2026' (October 5–18, 2026) at Chaubattia, Uttarakhand was conducted between the Indian Army and which partner nation?",
    options: ["Saudi Arabia", "Oman", "United Arab Emirates (UAE)", "Egypt"],
    correct: 2,
    explanation: "Exercise Mountain Guardian 2026 between India and the UAE was held at Chaubattia, Uttarakhand (Oct 5–18, 2026), focusing on high-altitude mountain warfare and drone surveillance.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Which Republic of Singapore Navy stealth frigate participated in the 33rd edition of 'SIMBEX-2026' (October 21–26, 2026) at Visakhapatnam and the Bay of Bengal?",
    options: ["RSS Tenacious", "RSS Supreme", "RSS Formidable", "RSS Intrepid"],
    correct: 1,
    explanation: "RSN Formidable-class stealth frigate RSS Supreme participated in the 33rd edition of SIMBEX-2026 (Oct 21–26, 2026) at Visakhapatnam.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Which Indian Navy indigenous guided-missile stealth frigate represented India at Exercise MALABAR 2026 hosted in Yokosuka, Japan in November 2026?",
    options: ["INS Shivalik", "INS Sahyadri", "INS Satpura", "INS Talwar"],
    correct: 1,
    explanation: "Indigenous Project 17 stealth frigate INS Sahyadri represented the Indian Navy at Exercise Malabar 2026 in Yokosuka, Japan (Nov 2026).",
    topicId: "bilateral-exercises"
  },
  {
    question: "On November 5, 2026, DRDO conducted a successful user-evaluation flight test of which indigenous solid-fueled quasi-ballistic missile from Dr. APJ Abdul Kalam Island, Odisha?",
    options: ["Agni-Prime", "Pralay", "Nirbhay", "RudraM-II"],
    correct: 1,
    explanation: "On November 5, 2026, DRDO successfully flight-tested the indigenous quasi-ballistic missile 'Pralay' (150–500 km range, developed by RCI and produced by BDL) off Odisha.",
    topicId: "missiles-systems"
  },
  {
    question: "Where was the 9th edition of the India–Kazakhstan joint military exercise 'KAZIND-2026' conducted from September 28 to October 11, 2026?",
    options: ["Atyrau, Kazakhstan", "Oskemen, Kazakhstan", "Pithoragarh, Uttarakhand", "Almaty, Kazakhstan"],
    correct: 1,
    explanation: "The 9th edition of Exercise KAZIND-2026 was held in Oskemen, Kazakhstan (Sept 28 – Oct 11, 2026), focusing on counter-terrorism, air mobility, and UAS integration.",
    topicId: "bilateral-exercises"
  },
  {
    question: "In November 2026, the Indian Navy coordinated the 5th edition of Exercise 'Sea Vigil-26' across India's entire coastline and EEZ. What are its two operational phases?",
    options: ["Harbour Phase and Amphibious Phase", "Coastal Defence and Security Readiness Evaluation (CDSRE) Phase and Sea Phase", "Anti-Submarine Phase and Air Defence Phase", "Table-Top Phase and Live Fire Phase"],
    correct: 1,
    explanation: "Sea Vigil-26 (Nov 11–19, 2026) was conducted in two phases: CDSRE (Nov 11–17) and a tactical Sea Phase (Nov 18–19) as a precursor to TROPEX.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Match the following November 2026 military exercises with their locations:\n1. 12th Mitra Shakti (India–Sri Lanka) — Maduru Oya\n2. 6th Harimau Shakti (India–Malaysia) — Ipoh\n3. Inaugural Rahat Mitra (India–Myanmar HADR) — Chennai\nWhich of the above pairs are correctly matched?",
    options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
    correct: 3,
    explanation: "All three are correctly matched: Mitra Shakti (Maduru Oya, Sri Lanka), Harimau Shakti (Ipoh, Malaysia), and inaugural India–Myanmar Tri-Services HADR Exercise Rahat Mitra (Chennai).",
    topicId: "bilateral-exercises"
  },
  {
    question: "In November 2026, the Ministry of Defence signed contracts worth ₹53,866.50 crore for eight indigenous Next-Generation Corvettes (NGCs) and ₹1,976.40 crore (Nov 18) for Barak upgrades. Which yards will build the 8 NGCs?",
    options: ["MDL (5) and CSL (3)", "GRSE Kolkata (5) and GSL Goa (3)", "HSL Visakhapatnam (5) and GRSE (3)", "L&T Kattupalli (5) and MDL (3)"],
    correct: 1,
    explanation: "GRSE Kolkata will build 5 NGCs and Goa Shipyard Limited (GSL) 3 NGCs, while Israel Aerospace Industries (IAI) won the ₹1,976.40 crore Barak Point Defence Missile System upgrade contract.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which institution hosted India's 1st Tri-Service Military Space Exercise 'Antariksha Abhyas – 2026' (Nov 11–13, New Delhi), and which Command spearheaded Tri-Service Exercise 'Poorvi Prahar' (Nov 10–18, Arunachal Pradesh)?",
    options: ["ISRO; Northern Command", "Defence Space Agency (HQ IDS); Eastern Command", "DRDO; Southern Command", "Army Training Command; Western Command"],
    correct: 1,
    explanation: "Antariksha Abhyas – 2026 was conducted by the Defence Space Agency (DSA, HQ IDS), while Exercise Poorvi Prahar was spearheaded by the Eastern Command in Arunachal Pradesh.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Where did President Droupadi Murmu review the Autumn Term 2026 Passing Out Parade (427 trainees, including 69 women) on November 28, 2026, and where did RM Rajnath Singh address the 15th Convocation on November 29?",
    options: ["OTA Chennai; CME Pune", "INA Ezhimala (Kerala); DIAT Pune", "AFA Dundigal; IMA Dehradun", "INS Chilka; NDC New Delhi"],
    correct: 1,
    explanation: "President Murmu reviewed the Autumn Term POP at INA Ezhimala (Nov 28), while RM Rajnath Singh reviewed the 151st NDA Khadakwasla POP and addressed the 15th Convocation of DIAT Pune (Nov 29).",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "During August–November 2026, which two air/bi-service exercises featured India–Malaysia Sukhoi cooperation (Kuantan) and India–Vietnam's first Bi-Service Army+IAF peacekeeping drill (Ambala)?",
    options: ["Garuda & Indra", "Udara Shakti 2026 & VINBAX 2026", "Pitch Black & Dharma Guardian", "Desert Knight & Cope India"],
    correct: 1,
    explanation: "Udara Shakti 2026 (Aug 2026, Kuantan, Malaysia) paired IAF Su-30MKI with RMAF Su-30MKM, while 5th VINBAX 2026 (Nov 4–23, Ambala) marked the first Bi-Service India–Vietnam Army+IAF format.",
    topicId: "bilateral-exercises"
  },

  // Awards (7 Qs)
  {
    question: "Which scientist won the 2026 Nobel Prize in Physics for decisive contributions to the IceCube Neutrino Observatory and the discovery of high-energy astrophysical neutrinos?",
    options: ["John J. Hopfield", "Francis Halzen", "Geoffrey E. Hinton", "Alain Aspect"],
    correct: 1,
    explanation: "Francis Halzen (University of Wisconsin–Madison) won the 2026 Nobel Prize in Physics for the IceCube Neutrino Observatory and astrophysical neutrinos.",
    topicId: "ca-awards"
  },
  {
    question: "Who were awarded the 2026 Nobel Prize in Physiology or Medicine for their discoveries concerning light-gated ion channels and optogenetics?",
    options: ["Victor Ambros and Gary Ruvkun", "Karl Deisseroth, Peter Hegemann, and Georg Nagel", "Katalin Karikó and Drew Weissman", "David Baker and Demis Hassabis"],
    correct: 1,
    explanation: "Karl Deisseroth, Peter Hegemann, and Georg Nagel won the 2026 Nobel Prize in Physiology or Medicine for light-gated ion channels and optogenetics.",
    topicId: "ca-awards"
  },
  {
    question: "Who won the 2026 Nobel Peace Prize, and who won the 2026 Nobel Prize in Literature respectively?",
    options: ["Nihon Hidankyo (Peace); Han Kang (Literature)", "Navanethem 'Navi' Pillay (Peace); Anne Carson (Literature)", "Graça Machel (Peace); M. John Harrison (Literature)", "María Corina Machado (Peace); Jon Fosse (Literature)"],
    correct: 1,
    explanation: "South African jurist Navanethem 'Navi' Pillay won the 2026 Nobel Peace Prize, and Canadian author Anne Carson won the 2026 Nobel Prize in Literature.",
    topicId: "ca-awards"
  },
  {
    question: "Henri B. Kagan and Kenso Soai won the 2026 Nobel Prize in Chemistry, while Robert E. Hall and Michael Woodford won the 2026 Economics Nobel. What were their respective fields of breakthrough?",
    options: ["AlphaFold2 protein structure; institutional economics", "Asymmetric organic synthesis (non-linear effects & autocatalysis); microeconomic foundations of macroeconomic stabilisation", "Click chemistry; banking crisis models", "Quantum dots; auction theory"],
    correct: 1,
    explanation: "Kagan & Soai won Chemistry for non-linear effects and autocatalysis in asymmetric organic synthesis; Hall & Woodford won Economics for microeconomic foundations of macroeconomic stabilisation.",
    topicId: "ca-awards"
  },
  {
    question: "Which 81-year-old British author won the 2026 Booker Prize for 'The End of Everything', becoming both the oldest winner and the first science-fiction writer to win?",
    options: ["Samantha Harvey", "M. John Harrison", "Paul Lynch", "Ian McEwan"],
    correct: 1,
    explanation: "M. John Harrison won the 2026 Booker Prize for his dystopian satirical novel 'The End of Everything'.",
    topicId: "ca-awards"
  },
  {
    question: "Which Portuguese-French film directed by Tiago Guedes won the Golden Peacock at the 57th IFFI Goa (Nov 20–28, 2026), and which veteran Kannada actor was named for the Dadasaheb Phalke Award?",
    options: ["Adishakti; Mithun Chakraborty", "Aquí; Anant Nag", "Ramayana; Rajinikanth", "Orbital; Kamal Haasan"],
    correct: 1,
    explanation: "Tiago Guedes' 'Aquí' won the Golden Peacock at the 57th IFFI Goa, while veteran Kannada actor Anant Nag was named for the Dadasaheb Phalke Award.",
    topicId: "ca-awards"
  },
  {
    question: "Which Mozambican stateswoman was selected for the Indira Gandhi Prize for Peace, Disarmament and Development in November 2026, and who won the 75th Miss Universe 2026 title?",
    options: ["Graça Machel; Jennifer Barreto (Puerto Rico)", "Ellen Johnson Sirleaf; Victoria Kjær Theilvig", "Navi Pillay; Jennifer Barreto", "Amina J. Mohammed; Sheynnis Palacios"],
    correct: 0,
    explanation: "Graça Machel was selected for the Indira Gandhi Prize for Peace, Disarmament and Development, while Jennifer Barreto of Puerto Rico won the 75th Miss Universe 2026.",
    topicId: "ca-awards"
  },

  // Bilateral Visits & Summits (6 Qs)
  {
    question: "During Nepalese Prime Minister Balendra Shah's state visit to India on November 22–23, 2026, India unveiled a 10-pillar 'Joint Vision' and announced a development assistance package of what total value?",
    options: ["₹5,000 crore", "₹10,000 crore", "₹15,000 crore (₹3,500 Cr grants + ₹11,500 Cr Rupee LoC)", "₹25,000 crore"],
    correct: 2,
    explanation: "During Nepal PM Balendra Shah's first overseas visit to India (Nov 22–23, 2026), India announced a ₹15,000 crore package (₹3,500 Cr grants + ₹11,500 Cr Rupee Line of Credit) and 8 MoUs.",
    topicId: "ca-relations"
  },
  {
    question: "At the 23rd ASEAN–India Summit and 21st East Asia Summit in Manila (November 16–17, 2026), what major connectivity proposal did PM Narendra Modi announce for all 11 ASEAN member states?",
    options: ["Visa-on-arrival only for business travellers", "Waiving tourist e-Visa fees for citizens of all 11 ASEAN member states", "A unified ASEAN-India currency", "Suspension of AITIGA review"],
    correct: 1,
    explanation: "At the 23rd ASEAN–India Summit in Manila (Nov 16–17, 2026), PM Modi proposed waiving tourist e-Visa fees for citizens of all 11 ASEAN member states.",
    topicId: "ca-summits"
  },
  {
    question: "Which Central Asian country did PM Narendra Modi visit on August 29–30, 2026, elevating bilateral ties to a Comprehensive Strategic Partnership with President Shavkat Mirziyoyev?",
    options: ["Kazakhstan", "Uzbekistan (Tashkent)", "Turkmenistan", "Kyrgyzstan"],
    correct: 1,
    explanation: "PM Modi visited Tashkent, Uzbekistan on August 29–30, 2026 at the invitation of President Shavkat Mirziyoyev, elevating ties to a Comprehensive Strategic Partnership.",
    topicId: "ca-relations"
  },
  {
    question: "Which European Prime Minister paid an official visit to India from October 21 to 23, 2026, strengthening the 2024–2028 Strategic Partnership Action Plan and post-FTA EU engagement?",
    options: ["Olaf Scholz (Germany)", "Donald Tusk (Poland)", "Pedro Sánchez (Spain)", "Giorgia Meloni (Italy)"],
    correct: 1,
    explanation: "Polish Prime Minister Donald Tusk visited India from October 21 to 23, 2026 with a major business delegation.",
    topicId: "ca-relations"
  },
  {
    question: "At UNFCCC COP31 in Antalya, Türkiye (Nov 9–22, 2026), India partnered with Sweden (with Brazil joining) to launch which industrial decarbonisation initiative?",
    options: ["International Solar Alliance 2.0", "LeadIT 3.0 (Leadership Group for Industry Transition)", "Global Biofuels Alliance II", "Green Grids Initiative"],
    correct: 1,
    explanation: "India and Sweden launched LeadIT 3.0 at COP31 in Antalya (with Brazil joining) to accelerate low-carbon industrial transition; COP31 ended without an overarching cover consensus.",
    topicId: "ca-summits"
  },
  {
    question: "Which regional maritime grouping's 25th Council of Ministers Meeting was hosted by India in New Delhi in late November 2026 to advance the MAHASAGAR vision?",
    options: ["BIMSTEC", "Indian Ocean Rim Association (IORA)", "QUAD", "SCO"],
    correct: 1,
    explanation: "India hosted the 25th Meeting of the Indian Ocean Rim Association (IORA) Council of Ministers in New Delhi in late November 2026.",
    topicId: "ca-summits"
  },

  // Trade Deals & FTAs (5 Qs)
  {
    question: "When did the landmark India–United Kingdom Comprehensive Economic and Trade Agreement (CETA) officially enter into force, eliminating/reducing tariffs on ~99% of Indian goods entering the UK?",
    options: ["January 27, 2026", "June 1, 2026", "July 15, 2026", "October 20, 2026"],
    correct: 2,
    explanation: "The India–UK Comprehensive Economic and Trade Agreement (CETA) entered into force on July 15, 2026 alongside a Double Contribution Convention.",
    topicId: "ca-relations"
  },
  {
    question: "Which West Asian partner's Comprehensive Economic Partnership Agreement (CEPA) with India entered into force on June 1, 2026, granting zero-duty access across 98–99% of tariff lines?",
    options: ["Saudi Arabia", "Qatar", "Oman", "Kuwait"],
    correct: 2,
    explanation: "The India–Oman CEPA (signed Dec 2025) officially entered into force on June 1, 2026 with a fully digitalized Certificate of Origin framework.",
    topicId: "ca-relations"
  },
  {
    question: "What is the status of the India–European Union Free Trade Agreement (FTA) as of November 2026?",
    options: ["Negotiations abandoned due to CBAM", "Negotiations concluded (Jan 27, 2026); undergoing legal scrubbing and translation ahead of signing", "In force since 2025", "Only at initial feasibility study stage"],
    correct: 1,
    explanation: "Formal conclusion of negotiations for the India–EU FTA was announced on January 27, 2026, and as of November 2026 the text is undergoing final legal scrubbing and translation.",
    topicId: "ca-relations"
  },
  {
    question: "Which European trade bloc signed the TEPA with India (in force since October 1, 2025) featuring a $100 billion FDI target over 15 years?",
    options: ["European Union (EU)", "EFTA (Switzerland, Norway, Iceland, Liechtenstein)", "Mercosur", "Visegrád Group"],
    correct: 1,
    explanation: "The India–EFTA Trade and Economic Partnership Agreement (TEPA) with Switzerland, Norway, Iceland, and Liechtenstein entered into force on October 1, 2025.",
    topicId: "ca-relations"
  },
  {
    question: "Which Latin American partner is actively negotiating with India in 2026 to upgrade an existing Preferential Trade Agreement (PTA) into a full-fledged CEPA, alongside India's trade talks with Peru?",
    options: ["Argentina", "Brazil", "Chile", "Mexico"],
    correct: 2,
    explanation: "India and Chile are actively negotiating to upgrade their existing Preferential Trade Agreement (PTA) into a comprehensive CEPA.",
    topicId: "ca-relations"
  },

  // Sports (5 Qs)
  {
    question: "Who won the Men's and Women's 2026 Ballon d'Or awards respectively?",
    options: ["Rodri and Aitana Bonmatí", "Harry Kane (Bayern Munich/England) and Alexia Putellas (Barcelona/Spain)", "Kylian Mbappé and Aitana Bonmatí", "Vinícius Júnior and Sam Kerr"],
    correct: 1,
    explanation: "Harry Kane became the first Englishman in 25 years to win the Men's Ballon d'Or in 2026, while Alexia Putellas claimed her 3rd Women's Ballon d'Or.",
    topicId: "ca-sports"
  },
  {
    question: "At the 46th FIDE Chess Olympiad held in Samarkand, Uzbekistan (Sept 16–27, 2026), how did India perform?",
    options: ["Gold in both Open and Women's sections", "Silver in Open, Bronze in Women's, and won the Nona Gaprindashvili Cup", "Bronze in Open and Silver in Women's", "4th in both sections"],
    correct: 1,
    explanation: "At the 46th Chess Olympiad in Samarkand (Sept 2026), Uzbekistan won Open Gold (India Silver), China won Women's Gold (India Bronze), and India won the Nona Gaprindashvili Cup for best overall combined performance.",
    topicId: "ca-sports"
  },
  {
    question: "Who won the Men's and Women's Singles titles at the US Open 2026 Tennis Grand Slam?",
    options: ["Jannik Sinner and Aryna Sabalenka", "Alexander Zverev (def. Ben Shelton) and Elena Rybakina (def. Aryna Sabalenka)", "Carlos Alcaraz and Coco Gauff", "Novak Djokovic and Iga Świątek"],
    correct: 1,
    explanation: "Alexander Zverev defeated Ben Shelton in Men's Singles, while Elena Rybakina defeated Aryna Sabalenka in Women's Singles at the US Open 2026.",
    topicId: "ca-sports"
  },
  {
    question: "What was India's final rank and medal tally at the 20th Asian Games 2026 in Aichi-Nagoya, Japan?",
    options: ["3rd overall — 92 medals", "4th overall — 85 medals (21 Gold, 27 Silver, 37 Bronze)", "5th overall — 70 medals", "2nd overall — 107 medals"],
    correct: 1,
    explanation: "India finished 4th in the overall medal tally at the 2026 Asian Games in Aichi-Nagoya, Japan with 85 medals (21 Gold, 27 Silver, 37 Bronze).",
    topicId: "ca-sports"
  },
  {
    question: "At the Syed Modi India International 2026 (BWF Super 300, Lucknow, Nov 24–29), which Indian players reached the Women's Singles and Women's Doubles finals respectively?",
    options: ["P.V. Sindhu and Ashwini Ponnappa/Tanisha Crasto", "Tanvi Sharma (WS runner-up) and Treesa Jolly & Gayatri Gopichand (WD runners-up)", "Saina Nehwal and Jwala Gutta", "Unnati Hooda and Rutaparna Panda"],
    correct: 1,
    explanation: "At Syed Modi 2026 in Lucknow, India's Tanvi Sharma finished runner-up in Women's Singles (to Supanida Katethong) and Treesa Jolly & Gayatri Gopichand finished runners-up in Women's Doubles.",
    topicId: "ca-sports"
  },

  // December 1–12, 2026 Cycle Additions (5 Qs -> Total 40 Qs)
  {
    question: "The 20th edition of the bilateral military exercise 'Surya Kiran' (Nov 25–Dec 8, 2026) was held in Saljhandi, Nepal between India and Nepal, while which Tri-Service Theatre Command executed 'Ex Dweep Shakti 2026' on Dec 2?",
    options: ["Strategic Forces Command (SFC)", "Andaman and Nicobar Command (ANC)", "Integrated Defence Staff (IDS)", "Eastern Naval Command (ENC)"],
    correct: 1,
    explanation: "Exercise Surya Kiran XX concluded at Saljhandi, Nepal (Dec 8, 2026), while India's only operational Tri-Service Theatre Command, the Andaman and Nicobar Command (ANC), executed Ex Dweep Shakti 2026.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Marking the 55th Indian Navy Day (Dec 4, 2026) under the theme 'Surakshit Sagar, Samriddh Bharat', MoD also signed a ₹650 crore Buy (Indian) contract with HAL on Dec 9 to install upgraded EO/IR systems on 32 Dornier aircraft of which force?",
    options: ["Indian Navy", "Indian Coast Guard (ICG)", "Indian Air Force", "National Security Guard"],
    correct: 1,
    explanation: "MoD signed a ₹650 crore Buy (Indian) contract with HAL on Dec 9, 2026 for EO/IR upgrades across 32 Indian Coast Guard (ICG) Dornier aircraft, complementing DAC's ₹1.10L Cr AoN (98% domestic).",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Who was named TIME magazine's '2026 Person of the Year' in December 2026, and who assumed charge as Chairman of DRDO on December 2, 2026?",
    options: ["Jensen Huang; Dr. Samir V. Kamat", "Dario Amodei (Anthropic CEO); Dr. Jagannath Nayak", "Demis Hassabis; Dr. G. Satheesh Reddy", "Sam Altman; Dr. Tessy Thomas"],
    correct: 1,
    explanation: "TIME named Anthropic CEO Dario Amodei the 2026 Person of the Year, while Dr. Jagannath Nayak assumed charge as Chairman of DRDO on December 2, 2026.",
    topicId: "ca-awards"
  },
  {
    question: "On December 10, 2026, PM Narendra Modi visited Prague to elevate ties to a Strategic Partnership (7 bilateral pacts) with the Czech Republic, while India handed over the 2027 Kimberley Process Chair to which country?",
    options: ["Nigeria", "Ghana", "Kenya", "Botswana"],
    correct: 1,
    explanation: "PM Modi elevated India–Czech Republic relations to a Strategic Partnership in Prague (Dec 10), while India handed over the 2027 Kimberley Process Chairmanship to Ghana at Bharat Mandapam, New Delhi.",
    topicId: "ca-relations"
  },
  {
    question: "In December 2026 chess and sports governance developments, who defeated D. Gukesh (7.5–5.5) in Geneva to win the 2026 FIDE World Chess Championship, and who was elected unopposed as IOA President on Dec 5?",
    options: ["Nodirbek Abdusattorov; Abhinav Bindra", "Javokhir Sindarov (Uzbekistan); Gagan Narang", "Alireza Firouzja; Rajyavardhan Singh Rathore", "Arjun Erigaisi; P.T. Usha"],
    correct: 1,
    explanation: "Uzbekistan's Javokhir Sindarov defeated D. Gukesh 7.5–5.5 to become the 19th World Chess Champion, while Olympic medallist Gagan Narang was elected unopposed as IOA President on December 5, 2026.",
    topicId: "ca-sports"
  },

  // December 12–16, 2026 Cycle Additions (5 Qs -> Total 45 Qs)
  {
    question: "On December 12–13, 2026, Defence Minister Rajnath Singh received the first 100% indigenous AK-203 assault rifles — named 'Sher' — at Korwa (Amethi) and launched a ₹500 crore National Military Drone Technology Hub (NMDTH) at which IIT?",
    options: ["IIT Delhi", "IIT Kanpur", "IIT Madras", "IIT Roorkee"],
    correct: 1,
    explanation: "IRRPL Korwa (Amethi) delivered the first 100% indigenous AK-203 'Sher' rifles (Dec 12) before the launch of the ₹500 crore National Military Drone Technology Hub at IIT Kanpur (Dec 13).",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which indigenous rotorcraft completed intensive high-altitude trials above 19,600 feet in Leh in mid-December 2026 alongside DRDO–IAF's Joint SOP (Dec 14) and Admiral Saito Akira's JMSDF visit to India?",
    options: ["LCH Prachand", "HAL Light Utility Helicopter (LUH)", "ALH Dhruv Mk-IV Rudra", "IMRH"],
    correct: 1,
    explanation: "HAL's Light Utility Helicopter (LUH) successfully completed high-altitude trials above 19,600 feet in Leh validating payload and power-off autorotation safety.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Before attending the 21st G20 Summit in Miami (Doral Declaration, Dec 14–15) and hosting the 1st ACITI Summit, PM Narendra Modi visited Ottawa (Dec 11–12, 2026) with Canadian PM Mark Carney to conclude a CEPA framework targeting how much bilateral trade?",
    options: ["$25 billion", "$50 billion", "$75 billion", "$100 billion"],
    correct: 1,
    explanation: "During PM Modi's Ottawa visit (Dec 11–12, 2026), India and Canada unveiled a CEPA framework targeting $50 billion in bilateral trade alongside 21 agreements.",
    topicId: "ca-relations"
  },
  {
    question: "At the 2026 National Energy Conservation Awards (Dec 14) and 7th National Water Awards (Dec 14), which state won First Prize in NECA State Group 1, and which state won First Place for Jal Jeevan Mission respectively?",
    options: ["Maharashtra; Karnataka", "Odisha (NECA Group 1); Tamil Nadu (JJM, alongside UP in WRM & AP in JSJB)", "Gujarat; Rajasthan", "Kerala; Haryana"],
    correct: 1,
    explanation: "Odisha won 1st Prize in NECA 2026 State Group 1, while Tamil Nadu won 1st in Jal Jeevan Mission, Uttar Pradesh in Water Resource Management, and Andhra Pradesh in Jal Sanchay Jan Bhagidari.",
    topicId: "ca-awards"
  },
  {
    question: "Which state is hosting the 8th Khelo India Youth Games (Dec 11–22, 2026) across six cities featuring the traditional martial art 'Karra Samu', while Sanchar Lekha Diwas (Dec 15) marked the 52nd Foundation Year of IP&TAFS?",
    options: ["Odisha", "Telangana", "Gujarat", "Bihar"],
    correct: 1,
    explanation: "Telangana is hosting the 8th Khelo India Youth Games across Hyderabad, Khammam, Karimnagar, Hanumakonda, Mahabubnagar, and Nizamabad (Dec 11–22, 2026).",
    topicId: "ca-sports"
  },

  // G20 Miami Summit, India–US Trade Pact & DFPM-2026 Additions (5 Qs -> Total 50 Qs)
  {
    question: "At the 21st G20 Leaders' Summit in Miami, USA (Dec 14–16, 2026 — 'Doral Declaration', sans Brazil's endorsement), which country formally received the 2027 G20 Presidency?",
    options: ["France", "United Kingdom", "Japan", "Germany"],
    correct: 1,
    explanation: "At the conclusion of the 21st G20 Miami Summit, the 2027 G20 Presidency was handed over to the United Kingdom (completing the 2026 Troika: South Africa–USA–UK).",
    topicId: "ca-summits"
  },
  {
    question: "Along with redefining GDP as 'Growth that Delivers for People' at G20 Miami, PM Modi proposed three Global South frameworks — G20 DEEP, G20 FAIR, and G20 FAST — plus an AI Compute Access Partnership. Which partner trio participated in the 1st ACITI Leaders' Summit on the sidelines?",
    options: ["Australia, Canada, and India", "Australia, China, and Indonesia", "Argentina, Chile, and India", "Austria, Cyprus, and Israel"],
    correct: 0,
    explanation: "PM Modi hosted the inaugural Australia–Canada–India Technology and Innovation (ACITI) Partnership Leaders' Summit on the G20 Miami sidelines, focusing on AI and semiconductors.",
    topicId: "ca-summits"
  },
  {
    question: "Signed on the G20 Miami sidelines by Piyush Goyal and USTR Jamieson Greer toward a $500B trade target by 2030, the Interim India–US Trade Agreement sets a 17% reciprocal US tariff on eligible Indian goods while protecting which domestic Indian sectors from concessions?",
    options: ["Textiles, gems, and leather", "Dairy, poultry, GM foods, core cereals, and millets", "Software and semiconductor design", "Spices, tea, and basmati rice"],
    correct: 1,
    explanation: "The Interim India–US Trade Agreement shields sensitive Indian dairy, meat, poultry, GM foods, core cereals, millets, fuel ethanol, and tobacco while exempting 1,850+ export categories (~$16B).",
    topicId: "ca-relations"
  },
  {
    question: "Under DFPM-2026 released by RM Rajnath Singh on December 17, 2026 (effective Dec 21, streamlining >₹1.25L Cr revenue procurement), Secretary (DMA) financial powers were enhanced up to what limit alongside bringing DGQA and DGNCC under its fold?",
    options: ["₹500 crore", "₹1,000 crore", "₹1,500 crore", "₹250 crore"],
    correct: 1,
    explanation: "DFPM-2026 enhances Secretary (DMA) financial powers up to ₹1,000 crore for ammunition, fuel, naval & aviation stores, includes DGQA & DGNCC, and adds an ECHS schedule.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "In the 2nd ODI against Sri Lanka at Bengaluru (December 16, 2026), India scored 397/8 and won by 96 runs behind whose 179 off 122 balls?",
    options: ["Virat Kohli", "Rohit Sharma", "KL Rahul", "Rishabh Pant"],
    correct: 1,
    explanation: "Captain Rohit Sharma struck 179 off 122 balls as India beat Sri Lanka by 96 runs in the 2nd ODI at Bengaluru on Dec 16, 2026.",
    topicId: "ca-sports"
  },

  // Dec 18–25, 2026 Cycle Additions (5 Qs -> Total 55 Qs)
  {
    question: "In December 2026, BEL secured a ₹440 crore Indian Navy contract to supply two indigenous 'Shakti' Electronic Warfare (EW) suites, while President Murmu launched which offline sovereign 10B-parameter military LLM for the Indian Army?",
    options: ["SHAKTI-GPT", "PRATHAM", "TRINETRA-AI", "SAMARTH"],
    correct: 1,
    explanation: "BEL won the ₹440 Cr Navy 'Shakti' EW contract on Dec 23, while 'PRATHAM' (developed under ADITI/iDEX) is the Indian Army's sovereign offline air-gapped military LLM.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Which state won its fourth consecutive championship at the 8th Khelo India Youth Games (Dec 11–22, 2026, Telangana) with 143 medals (58 Gold), finishing ahead of Haryana (49 Gold) and Rajasthan (22 Gold)?",
    options: ["Telangana", "Maharashtra", "Karnataka", "Tamil Nadu"],
    correct: 1,
    explanation: "Maharashtra finished 1st in the 8th KIYG 2026 final tally with 143 medals (58G, 35S, 50B).",
    topicId: "ca-sports"
  },
  {
    question: "In the 3rd ODI series decider against Sri Lanka at Ahmedabad (Dec 19, 2026), India won by 9 wickets to seal the series 2–1 via an unbroken 273-run stand between:",
    options: ["Rohit Sharma & Yashasvi Jaiswal", "Shubman Gill (172*) & Virat Kohli (107*)", "KL Rahul & Shreyas Iyer", "Suryakumar Yadav & Hardik Pandya"],
    correct: 1,
    explanation: "Shubman Gill (172*) and Virat Kohli (107*) chased 311/5 in Ahmedabad to give India a 9-wicket win and a 2–1 ODI series victory over Sri Lanka.",
    topicId: "ca-sports"
  },
  {
    question: "Who won the Men's and Women's Singles titles respectively at the 88th Senior National Badminton Championships 2026 held at Kalinga Stadium, Bhubaneswar?",
    options: ["Lakshya Sen and P.V. Sindhu", "Dhruv Negi and Anmol Kharb", "Priyanshu Rajawat and Unnati Hooda", "Pranay Shettigar and Ashmita Chaliha"],
    correct: 1,
    explanation: "Dhruv Negi defeated Tankara Gnana Dattu Talasila in Men's Singles and Anmol Kharb defeated Ashmita Chaliha in Women's Singles at the 88th Senior National Badminton Championships in Bhubaneswar.",
    topicId: "ca-sports"
  },
  {
    question: "When was Operation Vijay launched in 1961 to liberate Goa, Daman & Diu (commemorated on Goa Liberation Day), and what revised schedule was confirmed in Parliament for Gaganyaan's first uncrewed G-1 flight ('Vyommitra')?",
    options: ["Dec 16, 1961; Q3 2026", "Dec 19, 1961; Q1 2027 (with maiden crewed flight by 2028)", "Aug 15, 1961; Q4 2027", "Dec 25, 1961; Q2 2026"],
    correct: 1,
    explanation: "Goa Liberation Day (Dec 19) marks Operation Vijay (1961), while Parliament confirmed Gaganyaan's uncrewed G-1 orbital test (with Vyommitra) for Q1 2027 and maiden crewed flight by 2028.",
    topicId: "ca-schemes"
  },

  // Dec 26–30, 2026 Closing-Week Additions (5 Qs -> Total 60 Qs)
  {
    question: "Which guided rocket system did DRDO flight-test from an in-service launcher at ITR Chandipur on December 29, 2026, alongside deep-sea Arabian Sea trials of the HEAUV built with Cochin Shipyard Ltd.?",
    options: ["Pinaka Long Range Guided Rocket (LRGR)", "Smerch-M", "BrahMos-NG", "RudraM-III"],
    correct: 0,
    explanation: "DRDO flight-tested the Pinaka Long Range Guided Rocket (LRGR) on Dec 29, 2026 at ITR Chandipur, alongside HEAUV deep-sea trials.",
    topicId: "ca-defense-acquisitions"
  },
  {
    question: "Where did the Indian Army and IAF conduct their joint operational conclave 'Samanvay 2026' on December 25, 2026 alongside the release of 'Defence Forces Vision 2047'?",
    options: ["Western Air Command HQ, New Delhi", "Central Air Command HQ, Prayagraj", "Southern Air Command HQ, Thiruvananthapuram", "Eastern Air Command HQ, Shillong"],
    correct: 1,
    explanation: "Army–IAF joint conclave 'Samanvay 2026' was hosted at Central Air Command HQ, Prayagraj on Dec 25, 2026.",
    topicId: "bilateral-exercises"
  },
  {
    question: "Who won the Open and Women's titles respectively at the 2026 FIDE World Rapid Chess Championship held in Istanbul, Türkiye (December 26–28, 2026)?",
    options: ["D. Gukesh and Koneru Humpy", "GM Pranav V (India, 10/13 undefeated) and GM Lei Tingjie (China, 9/11)", "Magnus Carlsen and Ju Wenjun", "R. Praggnanandhaa and R. Vaishali"],
    correct: 1,
    explanation: "India's 20-year-old GM Pranav V won Open Gold (10/13 undefeated, ahead of Magnus Carlsen) and China's Lei Tingjie won Women's Gold (9/11) at the 2026 World Rapid Chess Championship in Istanbul.",
    topicId: "ca-sports"
  },
  {
    question: "Which state received First Place in the Best State (Water Resource Management) category when President Murmu conferred the 7th National Water Awards on December 28, 2026 urging 'Water Discipline'?",
    options: ["Gujarat", "Uttar Pradesh", "Maharashtra", "Madhya Pradesh"],
    correct: 1,
    explanation: "Uttar Pradesh received First Place in Best State (WRM), followed by Haryana and Gujarat, while Tamil Nadu (JJM) and Andhra Pradesh (JSJB) topped their respective sub-categories.",
    topicId: "ca-awards"
  },
  {
    question: "What does 'Veer Baal Diwas' (observed December 26 at Bharat Mandapam, New Delhi, alongside PM Rashtriya Bal Puraskar) commemorate?",
    options: ["Martyrdom of Bhagat Singh, Rajguru, and Sukhdev", "Martyrdom of Chhote Sahibzadas Sahibzada Zorawar Singh Ji & Sahibzada Fateh Singh Ji", "Founding of the National Cadet Corps (NCC)", "1971 Battle of Longewala"],
    correct: 1,
    explanation: "Veer Baal Diwas (Dec 26) honours the martyrdom and unmatched courage of Guru Gobind Singh Ji's younger sons, Sahibzada Zorawar Singh Ji and Sahibzada Fateh Singh Ji.",
    topicId: "ca-dates"
  },

  // Dec 31, 2026 – Jan 1, 2027 Transition Additions (5 Qs -> Total 65 Qs)
  {
    question: "Who assumed charge on December 31, 2026 as Chairperson of India's 2-year Delimitation Commission under the Delimitation Act, 2026 (with CEC Gyanesh Kumar ex-officio) to redraw constituencies and operationalize 1/3rd Women's Reservation?",
    options: ["Justice Sanjiv Khanna (Retd.)", "Justice Satish Chandra Sharma (Retd.)", "Justice Ravi Ranjan (Retd.)", "Justice Shalinder Kaur (Retd.)"],
    correct: 1,
    explanation: "Retired Supreme Court Judge Justice Satish Chandra Sharma took charge as Delimitation Commission Chairperson on Dec 31, 2026 at Nirvachan Sadan (while Justice Shalinder Kaur chairs the Mediation Council of India).",
    topicId: "ca-schemes"
  },
  {
    question: "Effective January 1, 2027, India became the 25th non-EU associated nation in which €93.5 billion European Union R&D framework (Pillar II), signed in Brussels alongside a €500M EU clean energy package?",
    options: ["Copernicus", "Horizon Europe", "EuroHPC", "Galileo Core"],
    correct: 1,
    explanation: "India's association with Horizon Europe (Pillar II — Global Challenges & European Industrial Competitiveness) took effect on Jan 1, 2027 following the Dec 16, 2026 Brussels signing.",
    topicId: "ca-relations"
  },
  {
    question: "On January 1, 2027, DRDO marked its 69th Foundation Day (est. Jan 1, 1958), while which five nations began 2-year UNSC non-permanent terms replacing Denmark, Greece, Pakistan, Panama, and Somalia?",
    options: ["Bahrain, Colombia, DRC, Latvia, and Liberia", "Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe", "India, Brazil, Japan, Kenya, and Poland", "Australia, Chile, Egypt, Norway, and Vietnam"],
    correct: 1,
    explanation: "Austria, Kyrgyzstan, Portugal, Trinidad & Tobago, and Zimbabwe began 2-year UNSC terms on Jan 1, 2027, the same day China assumed 2027 BRICS Chair and Lithuania assumed the H1 2027 EU Council Presidency.",
    topicId: "ca-summits"
  },
  {
    question: "In the RBI's December 2026 Financial Stability Report, Scheduled Commercial Banks' GNPA ratio dropped to a multi-decadal low of 1.6% (CRAR 17.6%). Under RBI's new Jan 1, 2027 digital fraud rule (for gross losses ≤₹50,000), victims can claim up to:",
    options: ["50% of net loss or ₹10,000", "85% of net loss or ₹25,000 (whichever is lower, if reported within 5 days via helpline 1930)", "100% up to ₹1 lakh", "60% of net loss or ₹20,000"],
    correct: 1,
    explanation: "Effective Jan 1, 2027, RBI compensates eligible victims up to 85% of net loss or ₹25,000 (once-in-a-lifetime) when reported within 5 calendar days to the bank and national cyber helpline 1930.",
    topicId: "ca-schemes"
  },
  {
    question: "At the 2026 FIDE World Blitz Chess Championships in Istanbul (Dec 29–30, 2026), who won the Open Blitz (record 10th title) and Women's Blitz crowns respectively?",
    options: ["Pranav V and Lei Tingjie", "GM Magnus Carlsen (Norway) and GM Zhu Jiner (China)", "Javokhir Sindarov and Koneru Humpy", "D. Gukesh and Mariya Muzychuk"],
    correct: 1,
    explanation: "Magnus Carlsen defeated Ediz Gurel for his 10th World Blitz title, and China's Zhu Jiner defeated 11-year-old IM Bodhana Sivanandan for Women's Blitz Gold.",
    topicId: "ca-sports"
  }
];

cbtDb.push(
  {
    id: 'cds-ca-jan2027',
    exam: 'CDS',
    subject: 'Current Affairs',
    title: 'CDS High-Yield Current Affairs (Jan 2027 Sitrep — DRDO 69th, Horizon Europe, UNSC & RBI)',
    duration: 15,
    rules: { correctMarks: 0.83, incorrectMarks: -0.27 },
    questions: JAN_2027_QUESTIONS.map(q => ({ ...q, exam: 'CDS' }))
  },
  {
    id: 'nda-ca-jan2027',
    exam: 'NDA',
    subject: 'Current Affairs',
    title: 'NDA High-Yield Current Affairs (Jan 2027 Sitrep — DRDO 69th, Horizon Europe, UNSC & RBI)',
    duration: 15,
    rules: { correctMarks: 4.0, incorrectMarks: -1.33 },
    questions: JAN_2027_QUESTIONS.map(q => ({ ...q, exam: 'NDA' }))
  },
  {
    id: 'afcat-ca-jan2027',
    exam: 'AFCAT',
    subject: 'Current Affairs',
    title: 'AFCAT High-Yield Current Affairs (Jan 2027 Sitrep — DRDO 69th, Horizon Europe, UNSC & RBI)',
    duration: 15,
    rules: { correctMarks: 3.0, incorrectMarks: -1.0 },
    questions: JAN_2027_QUESTIONS.map(q => ({ ...q, exam: 'AFCAT' }))
  },
  {
    id: 'cds-ca-dec2026',
    exam: 'CDS',
    subject: 'Current Affairs',
    title: 'CDS High-Yield Current Affairs (Dec 1–31, 2026 Complete Sitrep & G20)',
    duration: 45,
    rules: { correctMarks: 0.83, incorrectMarks: -0.27 },
    questions: DEC_2026_QUESTIONS.map(q => ({ ...q, exam: 'CDS' }))
  },
  {
    id: 'nda-ca-dec2026',
    exam: 'NDA',
    subject: 'Current Affairs',
    title: 'NDA High-Yield Current Affairs (Dec 1–31, 2026 Complete Sitrep & G20)',
    duration: 45,
    rules: { correctMarks: 4.0, incorrectMarks: -1.33 },
    questions: DEC_2026_QUESTIONS.map(q => ({ ...q, exam: 'NDA' }))
  },
  {
    id: 'afcat-ca-dec2026',
    exam: 'AFCAT',
    subject: 'Current Affairs',
    title: 'AFCAT High-Yield Current Affairs (Dec 1–31, 2026 Complete Sitrep & G20)',
    duration: 45,
    rules: { correctMarks: 3.0, incorrectMarks: -1.0 },
    questions: DEC_2026_QUESTIONS.map(q => ({ ...q, exam: 'AFCAT' }))
  },
  {
    id: 'cds-ca-nov2026',
    exam: 'CDS',
    subject: 'Current Affairs',
    title: 'CDS High-Yield Current Affairs (Nov 2026 & Strategic Sitrep)',
    duration: 45,
    rules: { correctMarks: 0.83, incorrectMarks: -0.27 },
    questions: NOV_SITREP_QUESTIONS.map(q => ({ ...q, exam: 'CDS' }))
  },
  {
    id: 'nda-ca-nov2026',
    exam: 'NDA',
    subject: 'Current Affairs',
    title: 'NDA High-Yield Current Affairs (Nov 2026 & Strategic Sitrep)',
    duration: 45,
    rules: { correctMarks: 4.0, incorrectMarks: -1.33 },
    questions: NOV_SITREP_QUESTIONS.map(q => ({ ...q, exam: 'NDA' }))
  },
  {
    id: 'afcat-ca-nov2026',
    exam: 'AFCAT',
    subject: 'Current Affairs',
    title: 'AFCAT High-Yield Current Affairs (Nov 2026 & Strategic Sitrep)',
    duration: 45,
    rules: { correctMarks: 3.0, incorrectMarks: -1.0 },
    questions: NOV_SITREP_QUESTIONS.map(q => ({ ...q, exam: 'AFCAT' }))
  },
  {
    id: 'cds-ca-cycle-master-2026',
    exam: 'CDS',
    subject: 'Current Affairs',
    title: 'CDS Current Cycle Master Test: Exercises, Tests, Awards, Visits, FTAs, G20 & Sports (Aug 2026–Jan 1, 2027)',
    duration: 65,
    rules: { correctMarks: 0.83, incorrectMarks: -0.27 },
    questions: CURRENT_CYCLE_MASTER_QUESTIONS.map(q => ({ ...q, exam: 'CDS' }))
  },
  {
    id: 'nda-ca-cycle-master-2026',
    exam: 'NDA',
    subject: 'Current Affairs',
    title: 'NDA Current Cycle Master Test: Exercises, Tests, Awards, Visits, FTAs, G20 & Sports (Aug 2026–Jan 1, 2027)',
    duration: 65,
    rules: { correctMarks: 4.0, incorrectMarks: -1.33 },
    questions: CURRENT_CYCLE_MASTER_QUESTIONS.map(q => ({ ...q, exam: 'NDA' }))
  },
  {
    id: 'afcat-ca-cycle-master-2026',
    exam: 'AFCAT',
    subject: 'Current Affairs',
    title: 'AFCAT Current Cycle Master Test: Exercises, Tests, Awards, Visits, FTAs, G20 & Sports (Aug 2026–Jan 1, 2027)',
    duration: 65,
    rules: { correctMarks: 3.0, incorrectMarks: -1.0 },
    questions: CURRENT_CYCLE_MASTER_QUESTIONS.map(q => ({ ...q, exam: 'AFCAT' }))
  }
);

const qOut = `const CBT_EXAMS_DATABASE = ${JSON.stringify(cbtDb, null, 2)};\n`;
fs.writeFileSync('questions_data.js', qOut, 'utf8');
console.log(`Updated questions_data.js with ${JAN_2027_QUESTIONS.length}-Q Jan 2027 tests, ${DEC_2026_QUESTIONS.length}-Q Dec 2026 tests, ${NOV_SITREP_QUESTIONS.length}-Q Nov 2026 tests, and ${CURRENT_CYCLE_MASTER_QUESTIONS.length}-Q Aug–Jan Cycle Master Tests`);

// 7. Also synchronize data.js and ca_db_extracted.json
const meLive = require('./military_exercises_db.js');
const dMod = require('./data.js');
const dataJsOut =
  `let MILITARY_EXERCISES_LIVE = ${JSON.stringify(meLive, null, 2)};\n\n` +
  `let MILITARY_EXERCISES_ARCHIVE = {};\n\n` +
  `let CURRENT_AFFAIRS_LIVE = ${JSON.stringify(caDb, null, 2)};\n\n` +
  `let CURRENT_AFFAIRS_ARCHIVE = ${JSON.stringify(dMod.CURRENT_AFFAIRS_ARCHIVE || {}, null, 2)};\n\n` +
  `const CBT_EXAMS_DATABASE = ${JSON.stringify(cbtDb, null, 2)};\n\n` +
  `const NOTES_DATABASE = ${JSON.stringify(notesDb, null, 2)};\n\n` +
  `let CURRENT_AFFAIRS_DB = {};\n` +
  `if (typeof CURRENT_AFFAIRS_LIVE !== 'undefined') { Object.assign(CURRENT_AFFAIRS_DB, CURRENT_AFFAIRS_LIVE); }\n` +
  `if (typeof CURRENT_AFFAIRS_ARCHIVE !== 'undefined') { Object.assign(CURRENT_AFFAIRS_DB, CURRENT_AFFAIRS_ARCHIVE); }\n` +
  `if (typeof window !== 'undefined') { window.CURRENT_AFFAIRS_DB = CURRENT_AFFAIRS_DB; }\n\n` +
  `if (typeof module !== 'undefined') module.exports = { CBT_EXAMS_DATABASE, NOTES_DATABASE, CURRENT_AFFAIRS_LIVE, CURRENT_AFFAIRS_ARCHIVE };\n`;
fs.writeFileSync('data.js', dataJsOut, 'utf8');
console.log('Updated data.js with synced MILITARY_EXERCISES_LIVE, CURRENT_AFFAIRS_LIVE, CBT_EXAMS_DATABASE, and NOTES_DATABASE');

fs.writeFileSync('ca_db_extracted.json', JSON.stringify(caDb, null, 2), 'utf8');
console.log('Updated ca_db_extracted.json');

// 8. Sync all modified data files to public/ and www/
const filesToSync = [
  'ca_data.js',
  'military_exercises_db.js',
  'current_affairs_db.js',
  'notes_extra_current-affairs.js',
  'notes_data.js',
  'syllabus_data.js',
  'ai_generated_notes.js',
  'questions_data.js',
  'data.js',
  'ca_db_extracted.json'
];

['public', 'www'].forEach(dir => {
  if (fs.existsSync(dir)) {
    filesToSync.forEach(f => {
      if (fs.existsSync(f)) {
        fs.copyFileSync(f, path.join(dir, f));
      }
    });
    console.log(`Synced all ${filesToSync.length} data files to ${dir}/`);
  }
});
