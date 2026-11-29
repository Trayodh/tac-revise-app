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
        <li>Restores coordinated patrolling rights up to traditional Patrolling Points (PP-10 to PP-13 in Depsang Bulge near Daulat Beg Oldie/Sub-Sector North, and Charding Ninglung Nallah junction in Demchok) to pre-April 2020 status.</li>
        <li>Paved the way for the formal bilateral summit between PM Modi and Chinese President Xi Jinping on the sidelines of the <strong>16th BRICS Summit in Kazan, Russia</strong>.</li>
      </ul>
    </li>
    <li><strong>7th India-Germany Intergovernmental Consultations (IGC):</strong> Co-chaired by PM Modi and German Chancellor Olaf Scholz in New Delhi alongside the 18th Asia-Pacific Conference of German Business (APK 2026). Germany released its <em>'Focus on India'</em> strategic policy document and raised the skilled visa quota for Indians from 20,000 to <strong>90,000 per year</strong>.</li>
    <li><strong>23rd SCO Council of Heads of Government (Islamabad):</strong> EAM Dr. S. Jaishankar represented India, emphasizing territorial integrity and the 'Three Evils' counter-terror framework.</li>
    <li><strong>New Global Leadership Transitions:</strong> Former Defence Minister <strong>Prabowo Subianto</strong> sworn in as the 8th President of Indonesia; General <strong>Lương Cường</strong> elected President of Vietnam by the National Assembly.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">4. Joint Military Exercises Tracker (October 2026)</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>Exercise MALABAR 2026:</strong> QUAD multilateral naval drill (India, USA, Japan, Australia) hosted in Visakhapatnam / Bay of Bengal.</li>
    <li><strong>Exercise SIMBEX 2026 (31st Edition):</strong> Singapore-India Maritime Bilateral Exercise (Eastern Fleet, Visakhapatnam). Longest uninterrupted bilateral naval exercise of the Indian Navy.</li>
    <li><strong>Exercise Naseem Al Bahr (14th Edition):</strong> Bilateral naval exercise between Indian Navy (<em>INS Trikand</em>, Dornier MPA) and Royal Navy of Oman (<em>RNOV Al Seeb</em>) off Goa.</li>
    <li><strong>Indo-German Maritime Partnership Exercise:</strong> Indian Navy destroyer <em>INS Delhi</em> conducted joint drills in the Indian Ocean with German Navy frigate <em>FGS Baden-Württemberg</em> and combat support ship <em>FGS Frankfurt am Main</em>.</li>
    <li><strong>Exercise IBSAMAR VIII:</strong> Trilateral exercise between India (<em>INS Talwar</em>), Brazil, and South Africa at Simon's Town, South Africa.</li>
    <li><strong>Exercise KAZIND-2026 (8th Edition):</strong> India-Kazakhstan joint counter-terrorism drill; <strong>Exercise Al Najah V:</strong> India-Oman army exercise at Rabkoot.</li>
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
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Medicine</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Victor Ambros &amp; Gary Ruvkun (USA)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Discovery of <em>microRNA</em> and its role in post-transcriptional gene regulation.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Physics</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">John J. Hopfield &amp; Geoffrey E. Hinton</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Foundational discoveries enabling machine learning with artificial neural networks.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Chemistry</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">David Baker (1/2) &amp; Demis Hassabis / John M. Jumper (1/2)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Computational protein design (Baker) and protein structure prediction via <em>AlphaFold2</em> (Hassabis &amp; Jumper).</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Literature</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Han Kang (South Korea)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">First South Korean and first Asian female laureate; intense poetic prose confronting historical trauma.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Peace</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Nihon Hidankyo (Japan)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Grassroots movement of atomic bomb survivors (<em>Hibakusha</em>) working for a nuclear-free world.</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>Nobel Economics</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Daron Acemoglu, Simon Johnson &amp; James A. Robinson</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Studies on how societal institutions are formed and affect national prosperity (inclusive vs extractive).</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.02);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>54th Dadasaheb Phalke Award</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Mithun Chakraborty (India)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">India's highest cinema honour conferred at the 70th National Film Awards (Debut: <em>Mrigayaa</em>, 1976).</td>
      </tr>
      <tr style="background:rgba(255,255,255,0.04);">
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);"><strong>IAF World Space Award</strong></td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">ISRO (Chandrayaan-3 Team)</td>
        <td style="padding:10px; border:1px solid rgba(255,255,255,0.1);">Presented at 75th International Astronautical Congress (Milan) for historic lunar south pole landing.</td>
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

const CAPSULE_NOV_2026 = `
<div class="revision-card" style="background: rgba(20,20,30,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 20px; margin-bottom: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
    <h3 style="color: #4ade80; margin:0; font-weight: 700; font-size:1.3rem;">Tactical Sitrep: November 2026 Master Current Affairs Capsule</h3>
    <span style="background:rgba(34,197,94,0.15); color:#4ade80; border:1px solid #4ade80; border-radius:4px; padding:3px 8px; font-size:0.75rem; font-weight:600;">LATEST SITREP — NOV 29, 2026</span>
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
    <li><strong>Early-November Bilateral Exercises &amp; Indigenisation:</strong> <strong>15th Vajra Prahar</strong> (Idaho, USA), <strong>9th Garud Shakti</strong> (Jakarta, Indonesia), <strong>5th VINBAX</strong> (first Bi-Service Army+IAF format at Ambala), <strong>3rd AUSTRAHIND</strong> (Aundh, Pune — DOGRA Regt), <strong>3rd MAHASAGAR</strong> (10 IOR nations), <strong>550 'ASMI' 9&times;19mm</strong> pistols (Northern Command), <strong>Air Marshal Inderpal Singh Walia</strong> as <strong>52nd VCAS</strong>, and <strong>AFCAT 01/2027 Notification</strong>.</li>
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
    <li><strong>PM Modi Visits Manila (Nov 16–17) &amp; Hosts Nepal PM Balendra Shah (Nov 22–23):</strong> Reaffirmed ASEAN centrality at the ASEAN–India &amp; East Asia Summits in Manila; hosted Nepal PM Balendra Shah in New Delhi under Neighbourhood First (energy, UPI, 1,751 km SSB-guarded border).</li>
    <li><strong>India–New Zealand FTA &amp; 26th RBI Governor Sanjay Malhotra:</strong> India–NZ FTA (in force Oct 20) cleared NZ Parliament and activated expanded post-study work rights (Nov 16). Speaking on Nov 27, <strong>26th RBI Governor Sanjay Malhotra</strong> projected <strong>$685B AI value</strong> for MSMEs; <strong>Q2 FY27 GDP</strong> estimated at <strong>7.8%</strong> and Forex reserves at ~$705.34B.</li>
    <li><strong>77th Constitution Day / Samvidhan Diwas (Nov 26) &amp; 53rd CJI Justice Surya Kant:</strong> Celebrated under theme <em>"The Constitution @77: Dr. B.R. Ambedkar's Constitutional Vision and the Future of Indian Democracy"</em> with Preamble readings in <strong>23 languages</strong>; <strong>53rd CJI Justice Surya Kant</strong> highlighted Supreme Court tech upgrades and broader access to justice.</li>
    <li><strong>Major Nov 2026 SC Verdicts &amp; Schemes:</strong> 9-Judge Bench on <strong>Article 39(b)</strong> (8:1, <em>Property Owners Association</em>); 7-Judge Bench on <strong>AMU Article 30(1)</strong> (4:3, overruling <em>Azeez Basha</em>); <strong>Article 142</strong> pan-India anti-bulldozer guidelines (15-day notice); <strong>LMV licence</strong> up to 7,500 kg; <strong>PM-Vidyalaxmi Scheme</strong> (₹3,600 Cr, 75% guarantee up to ₹7.5L).</li>
    <li><strong>Key Appointments:</strong> <strong>Karthik Muralidharan</strong> appointed Chief Economist of the <strong>Asian Development Bank (ADB, Manila)</strong>; <strong>Dr. Sharan Kumar Limbale</strong> elected President of the <strong>100th Marathi Sahitya Sammelan</strong>.</li>
  </ul>

  <h4 style="color:#4ade80; margin-top:24px; margin-bottom:12px; font-size:1.1rem;">4. Awards, Sports, Culture &amp; Complete November Important Days</h4>
  <ul style="color:#e2e8f0; line-height:1.7;">
    <li><strong>57th IFFI Goa (Nov 20–28), Miss Universe 2026 &amp; Indira Gandhi Peace Prize:</strong> Portuguese-French film <em><strong>Aquí</strong></em> (dir. <strong>Tiago Guedes</strong>) won the <strong>Golden Peacock</strong> at 57th IFFI (Theme: <em>"Stories Without Borders"</em>; Spain Country of Honour; Russia Partner Country); <strong>Jennifer Barreto</strong> (Puerto Rico) won <strong>75th Miss Universe 2026</strong>; <strong>Graça Machel</strong> selected for the <strong>Indira Gandhi Prize for Peace, Disarmament and Development</strong>; Assamese film <em>Adishakti</em> won Las Vegas Indie Best Film; <strong>Dr. Colleen Begg</strong> won the Prince William Conservation Award 2026.</li>
    <li><strong>Sports Highlights:</strong> Defending World Champion <strong>D. Gukesh</strong> tied after 4 games vs Uzbekistan's <strong>Javokhir Sindarov</strong> in the <strong>FIDE World Chess Championship 2026 (Geneva)</strong>; <strong>Syed Modi Super 300 (Lucknow, Nov 24–29)</strong> won by Arnaud Merklé (MS) &amp; Supanida Katethong (WS, def. Tanvi Sharma); <strong>100th Fit India Sundays on Cycle (Nov 29)</strong>; <strong>Telangana</strong> confirmed for <strong>KIYG 2026</strong>; <strong>Pankaj Advani</strong> won 28th World Billiards title (Doha); <strong>Arjun Erigaisi</strong> crossed 2800 FIDE ELO.</li>
    <li><strong>Important Days (Nov 1–29):</strong> <strong>Nov 5</strong> World Tsunami Day; <strong>Nov 7</strong> National Cancer Awareness Day (<em>NexCAR19</em>) &amp; Sir C.V. Raman Jayanti; <strong>Nov 9</strong> National Legal Services Day &amp; Uttarakhand Day; <strong>Nov 11</strong> National Education Day (Maulana Azad); <strong>Nov 12</strong> Public Service Broadcasting Day; <strong>Nov 14</strong> Children's Day &amp; World Diabetes Day; <strong>Nov 15</strong> <strong>Janjatiya Gaurav Divas</strong> (151st Birsa Munda Jayanti, PM-JANMAN/DAJGUA) &amp; Jharkhand Day; <strong>Nov 16</strong> <strong>National Press Day</strong> (PCI: <em>"Journalism: Populist or Responsible"</em>); <strong>Nov 19</strong> <strong>World Toilet Day</strong> (<em>"Safe toilets. Equal futures."</em> / India <strong>SSGB</strong> campaign); <strong>Nov 26</strong> <strong>77th Constitution Day</strong> &amp; <strong>National Milk Day</strong> (Dr. Verghese Kurien / <strong>National Gopal Ratna Awards 2026</strong> in Patna); <strong>Nov 29</strong> Bhupen Hazarika Birth Centenary Closing (New Delhi) &amp; 100th Fit India Cycle.</li>
  </ul>
</div>
`.trim();

// 2. Write clean notes_extra_current-affairs.js
const notesExtraContent = `// =============================================================================
// EXPANDED_NOTES_DATA — STRATEGIC CURRENT AFFAIRS CAPSULES (AUG–NOV 2026)
// =============================================================================
window.EXPANDED_NOTES_DATA = window.EXPANDED_NOTES_DATA || {};
var EXPANDED_NOTES_DATA = window.EXPANDED_NOTES_DATA;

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
  ch => !['ca-november-2026-capsule', 'ca-october-2026-capsule', 'ca-september-2026-capsule', 'ca-august-2026-capsule'].includes(ch.id)
);
notesDb['current-affairs'].chapters = [...capsuleChapters, ...existingCaChapters];

const notesDataOut = `let CURRENT_AFFAIRS_DB = ${JSON.stringify(caDb, null, 2)};\n\nconst NOTES_DATABASE = ${JSON.stringify(notesDb, null, 2)};\n\nif (typeof window !== 'undefined') {\n  window.NOTES_DATABASE = NOTES_DATABASE;\n}\nif (typeof module !== 'undefined') {\n  module.exports = { NOTES_DATABASE, CURRENT_AFFAIRS_DB };\n}\n`;
fs.writeFileSync('notes_data.js', notesDataOut, 'utf8');
console.log('Updated notes_data.js with synced CURRENT_AFFAIRS_DB (20 Nov items) & 4 Monthly Master Capsules');

// 5. Update ai_generated_notes.js
const aiCtx = {};
vm.createContext(aiCtx);
vm.runInContext(fs.readFileSync('ai_generated_notes.js', 'utf8').replace('const AI_GENERATED_NOTES', 'var AI_GENERATED_NOTES'), aiCtx);
let aiNotes = aiCtx.AI_GENERATED_NOTES;

// Remove any existing monthly capsule entries if re-running
aiNotes = aiNotes.filter(x => !['ca-november-2026-capsule', 'ca-october-2026-capsule', 'ca-september-2026-capsule', 'ca-august-2026-capsule'].includes(x.id));

// Add the 4 monthly capsules to AI_GENERATED_NOTES
aiNotes.push(
  { id: 'ca-november-2026-capsule', title: 'November 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_NOV_2026 },
  { id: 'ca-october-2026-capsule', title: 'October 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_OCT_2026 },
  { id: 'ca-september-2026-capsule', title: 'September 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_SEP_2026 },
  { id: 'ca-august-2026-capsule', title: 'August 2026 Master Current Affairs Capsule', subject: 'current-affairs', notes: CAPSULE_AUG_2026 }
);

// Update thematic ca-* chapters in AI_GENERATED_NOTES with Nov 29, 2026 sitrep callouts
const THEMATIC_UPDATES = {
  'ca-schemes': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT–NOV 2026 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>Janjatiya Gaurav Pakhwada (Nov 1–15, 2026) &amp; SSGB Campaign (Nov 19–Dec 10):</strong> Accelerated last-mile saturation under <strong>PM-JANMAN</strong> (75 PVTGs) and <strong>DAJGUA</strong> on Bhagwan Birsa Munda's 151st birth anniversary; Ministry of Jal Shakti launched <em>Swachh Shauchalay – Garimamay Bhavishya</em> on World Toilet Day (Nov 19).</li><li><strong>PM-Vidyalaxmi Scheme (Nov 6, 2026 — ₹3,600 Cr):</strong> Collateral-free higher education loans for top <strong>860 QHEIs</strong>, with <strong>75% credit guarantee</strong> (up to ₹7.5L) and <strong>3% interest subvention</strong> (up to ₹10L loan for family income &le; ₹8L).</li><li><strong>Ayushman Vay Vandana Card &amp; 1 Cr HPV Doses:</strong> Universal ₹5 lakh/year free health cover for <strong>70+ senior citizens</strong> under AB PM-JAY; India crossed <strong>1 crore HPV vaccination doses</strong> in Nov 2026.</li></ul></div>`,
  'ca-relations': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT–NOV 2026 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>PM Modi Visits Manila (Nov 16–17) &amp; Hosts Nepal PM Balendra Shah (Nov 22–23, 2026):</strong> Reaffirmed ASEAN centrality at ASEAN–India &amp; East Asia Summits in Manila; deepened hydropower, UPI &amp; connectivity ties with Nepal under Neighbourhood First.</li><li><strong>India–New Zealand FTA Operational (Oct–Nov 2026):</strong> Entered into force Oct 20; NZ Parliament cleared implementation &amp; expanded post-study work rights rolled out Nov 16.</li><li><strong>3rd MAHASAGAR Naval Interaction (Nov 5) &amp; Rahat Mitra (Chennai):</strong> CNS Admiral Dinesh K. Tripathi hosted Maritime Heads of <strong>10 IOR littoral nations</strong>; inaugural India-Myanmar Tri-Services HADR exercise <em>Rahat Mitra</em> concluded in Chennai.</li><li><strong>India–China LAC Patrolling Pact &amp; 7th India–Germany IGC:</strong> Pre-April 2020 patrolling restored at <strong>Depsang Plains &amp; Demchok</strong>; Germany raised skilled Indian visa cap from 20,000 to 90,000/year.</li></ul></div>`,
  'ca-summits': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT–NOV 2026 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>UNFCCC COP31 in Antalya, Türkiye (Nov 9–22, 2026):</strong> Concluded without an overarching cover consensus over fossil-fuel phase-out disputes while advancing Just Transition tracks; India championed <strong>Big Cat Conservation</strong> and ranked <strong>28th in CCPI 2027</strong>.</li><li><strong>7th International Solar Alliance (ISA) Assembly (Nov 3–6, New Delhi):</strong> Hosted under India's Presidency and France's Co-Presidency; <strong>Ashish Khanna</strong> elected 3rd Director General of ISA (HQ: Gurugram).</li><li><strong>1st Asian Buddhist Summit (Nov 5–6, New Delhi) &amp; ASEAN/EAS Manila (Nov 16–17):</strong> Hosted by Ministry of Culture &amp; IBC on <em>'Role of Buddha Dhamma in Strengthening Asia'</em>; PM Modi attended ASEAN-India &amp; East Asia Summits in Manila.</li></ul></div>`,
  'ca-awards': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT–NOV 2026 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>57th IFFI Goa (Nov 20–28), Miss Universe 2026 &amp; Indira Gandhi Peace Prize:</strong> Portuguese-French drama <em><strong>Aquí</strong></em> (dir. Tiago Guedes) won the Golden Peacock; <strong>Jennifer Barreto</strong> (Puerto Rico) won 75th Miss Universe 2026; <strong>Graça Machel</strong> selected for Indira Gandhi Prize for Peace, Disarmament and Development.</li><li><strong>National Gopal Ratna Awards 2026 (Nov 26, Patna) &amp; Culture Honours:</strong> Conferred on National Milk Day; <strong>Dr. Sharan Kumar Limbale</strong> elected President of 100th Marathi Sahitya Sammelan; Assamese film <em>Adishakti</em> won Las Vegas Indie Best Film; <strong>Dr. Colleen Begg</strong> won Prince William Conservation Award 2026.</li><li><strong>Nobel Prizes 2026 &amp; 54th Dadasaheb Phalke Award:</strong> Peace — <em>Nihon Hidankyo</em>; Literature — <em>Han Kang</em>; Medicine — <em>Ambros &amp; Ruvkun</em>; Physics — <em>Hopfield &amp; Hinton</em>; Chemistry — <em>Baker, Hassabis &amp; Jumper</em>; Economics — <em>Acemoglu, Johnson &amp; Robinson</em>; Mithun Chakraborty (Dadasaheb Phalke).</li></ul></div>`,
  'ca-science-tech-space': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT–NOV 2026 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>ISRO GSLV-F18 / NVS-03, Hab-1 Analog Mission &amp; 4 Launch Pads by 2029:</strong> GSLV-F18 placed NavIC satellite NVS-03; India's 1st analog interplanetary habitat mission (<em>Hab-1</em>) launched in Leh, Ladakh; DIAT Pune (15th Convocation, Nov 29) tasked with AI, quantum, autonomous &amp; cyber R&amp;D.</li><li><strong>ESA 'Proba-3' at Sriharikota &amp; Japan's 'LignoSat':</strong> Proba-3 twin formation-flying solar coronagraph satellites arrived for PSLV launch; Kyoto University launched the world's 1st wooden satellite (<em>LignoSat</em>).</li><li><strong>DRDO LRLACM (1,000+ km), Pralay &amp; Biotech Milestones:</strong> Maiden LRLACM flight-test from ITR Chandipur (Nov 12) &amp; Pralay test (Nov 5); India crossed 1 Cr HPV vaccine doses &amp; developed indigenous H5N1 bird flu vaccine.</li></ul></div>`,
  'ca-defense-acquisitions': `<div class="msc-checkpoint" style="margin-top:16px; margin-bottom:16px; border-left:4px solid #4ade80; background:rgba(74,222,128,0.08); padding:14px 16px; border-radius:0 8px 8px 0;"><strong style="color:#4ade80;">📡 OCT–NOV 2026 TACTICAL UPDATE:</strong><ul style="margin-top:8px; color:var(--text-secondary); padding-left:20px;"><li><strong>8 Next-Generation Corvettes (₹53,866.50 Cr) &amp; Barak Upgrade (₹1,976.40 Cr, Nov 18):</strong> Contracts signed with <strong>GRSE (5 NGCs)</strong> &amp; <strong>GSL (3 NGCs)</strong>; <strong>IAI (Israel)</strong> contracted for Barak Point Defence Missile System upgrades; <strong>Draft DAP 2026</strong> raises <em>Buy (Indian-IDDM)</em> content to <strong>60%</strong>.</li><li><strong>DRDO LRLACM Maiden Flight-Test (Nov 12) &amp; 550 'ASMI' Pistols:</strong> 1,000+ km subsonic cruise missile tested at ITR Chandipur (ADE + BDL + BEL); Northern Command inducted 550 indigenous 9&times;19mm <em>Asmi</em> machine pistols.</li><li><strong>4th SSBN S4*, Project 77 &amp; 31 MQ-9B Predators:</strong> S4* launched at SBC Visakhapatnam; CCS cleared ₹40,000+ Cr for 2 SSNs under Project 77; $3.99B LoA for 31 MQ-9B drones.</li></ul></div>`
};

aiNotes.forEach(item => {
  if (THEMATIC_UPDATES[item.id]) {
    // Strip any old tactical update banner before prepending the refreshed Nov 29 banner
    item.notes = item.notes.replace(/<div class="msc-checkpoint"[\s\S]*?OCT–NOV 2026 TACTICAL UPDATE:[\s\S]*?<\/div>\s*/g, '');
    item.notes = THEMATIC_UPDATES[item.id] + '\n' + item.notes;
  }
});

const aiOut = `// AI_GENERATED_NOTES — Master Synthesized Compendium for Jayastra\n// Canonical Knowledge Base for Defence Examinations Revision\n// Updated through November 29, 2026\n\nconst AI_GENERATED_NOTES = ${JSON.stringify(aiNotes, null, 2)};\n`;
fs.writeFileSync('ai_generated_notes.js', aiOut, 'utf8');
console.log('Updated ai_generated_notes.js with 4 Monthly Capsules & Nov 29, 2026 tactical banners');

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
    question: "Where was the 3rd edition of the India–Australia Joint Military Exercise 'AUSTRAHIND' conducted in November 2026?",
    options: ["Mahajan Field Firing Ranges, Rajasthan", "Foreign Training Node, Aundh (Pune), Maharashtra", "Perth, Western Australia", "Chaubattia, Uttarakhand"],
    correct: 1,
    explanation: "The 3rd edition of Exercise AUSTRAHIND was conducted at the Foreign Training Node in Aundh (Pune), Maharashtra, involving the Indian Army's DOGRA Regiment, IAF, and the Australian Army.",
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
    question: "By winning election as the 47th President of the United States in November 2026, Donald J. Trump became only the second President in US history to serve two non-consecutive terms. Who was the first US President to do so?",
    options: ["Theodore Roosevelt", "Grover Cleveland (22nd and 24th President)", "Woodrow Wilson", "William Howard Taft"],
    correct: 1,
    explanation: "Grover Cleveland served as the 22nd (1885–1889) and 24th (1893–1897) President of the United States before Donald Trump (45th and 47th President).",
    topicId: "ca-relations"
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
    question: "Where was the 29th Conference of the Parties to the UN Framework Convention on Climate Change (UNFCCC COP29 — 'Finance COP') held from November 11 to 22, 2026?",
    options: ["Cali, Colombia", "Baku, Azerbaijan", "Riyadh, Saudi Arabia", "Belém, Brazil"],
    correct: 1,
    explanation: "UNFCCC COP29 was hosted in Baku, Azerbaijan (on the Caspian Sea). Note that CBD COP16 was held in Cali (Colombia), UNCCD COP16 in Riyadh (Saudi Arabia), and UNFCCC COP30 is scheduled for Belém (Brazil).",
    topicId: "ca-summits"
  },
  {
    question: "Who won the 2026 Booker Prize (announced in November 2026) for the novel 'Orbital', which follows six astronauts aboard the International Space Station over a single 24-hour period?",
    options: ["Paul Lynch", "Samantha Harvey", "Shehan Karunatilaka", "Jenny Erpenbeck"],
    correct: 1,
    explanation: "British author Samantha Harvey won the Booker Prize for 'Orbital'—the first book set in outer space to win the prestigious literary prize.",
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

// Remove any prior nov2026 tests if re-running
cbtDb = cbtDb.filter(t => !['cds-ca-nov2026', 'nda-ca-nov2026', 'afcat-ca-nov2026'].includes(t.id));

cbtDb.push(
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
  }
);

const qOut = `const CBT_EXAMS_DATABASE = ${JSON.stringify(cbtDb, null, 2)};\n`;
fs.writeFileSync('questions_data.js', qOut, 'utf8');
console.log(`Updated questions_data.js with expanded Oct 2026 tests and ${NOV_SITREP_QUESTIONS.length}-Q Nov 2026 tests`);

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
