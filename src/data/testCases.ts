import type { ContextWarRequest, Decision, DocumentRecord } from "@/types/contextWar";

export type TestCaseCategory =
  | "demo"
  | "official_correction_to_eligible"
  | "official_correction_to_ineligible"
  | "single_disqualifier"
  | "draft_policy_trap"
  | "informal_message_trap"
  | "missing_required_record"
  | "equal_authority_conflict"
  | "superseded_policy"
  | "combined_traps";

export interface ContextWarTestCase extends ContextWarRequest {
  title: string;
  category: TestCaseCategory;
  expectedDecision: Decision;
  expectedEvidence: string[];
  acceptedEvidenceSets?: string[][];
  notes: string;
}

const NOISE_POOL: readonly string[] = [
  "Campus Cafeteria Notice (Oct 2): South Wing mess will serve millet breakfast on Wednesdays and Fridays.",
  "Central Library Bulletin: Return overdue textbooks before Friday 5:00 PM to avoid a INR 5/day late fee.",
  "Sports Complex Schedule: Badminton courts 2 and 3 are reserved for inter-hostel practice from 6:00 PM to 8:00 PM.",
  "Registrar General Circular: Semester course add/drop portal closes at 11:59 PM on the second Friday of term.",
  "Hostel Maintenance Log: Solar water heater servicing in Block C completed; hot water restored.",
  "Student Transit Update: Shuttle Bus #4 departs Main Gate every 20 minutes during peak morning hours.",
  "Placement Cell General FAQ: Students must carry two printed copies of their resume for on-campus interviews.",
  "IT Helpdesk Advisory: Campus Wi-Fi certificates will rotate on Sunday at 2:00 AM; reconnect using institutional SSO.",
  "Student Record (Unrelated): Arjun Kulkarni (22EC018) has 7.65 CGPA and 1 active backlog in Signals & Systems.",
  "Student Record (Unrelated): Sneha Pillai (22ME054) has 8.40 CGPA and 0 active backlogs.",
  "Student Record (Unrelated): Farhan Ali (22CS089) completed 110 credits and registered for the robotics elective.",
  "Student Record (Unrelated): Kavya Iyer (22BT012) submitted her summer internship completion certificate.",
  "Department Seminar Notice: Guest lecture on Distributed Consensus in Auditorium B at 4:00 PM Thursday.",
  "Accounts Office Memo: Caution deposit refund forms for graduating students are available at Counter 3.",
  "Alumni Association Newsletter: Annual homecoming mixer scheduled for the third Saturday of November.",
  "Workshop Flyer (Informal): Weekend Figma & Prototyping jam in Innovation Hub; free pizza for attendees.",
  "Lab Safety Reminder: Closed-toe shoes are mandatory inside the Mechatronics and Chemistry wet labs.",
  "Cultural Club WhatsApp Digest: Auditions for the acoustic band start next Monday in the Student Activity Center.",
  "Examination Archive (2022): Legacy placement brochure listing outdated 2022 partner companies and stipends.",
  "Printing Kiosk Notice: Color laser printing is temporarily offline in Academic Block 1; use Block 2 kiosk.",
  "Health Center Advisory: Seasonal flu vaccination camp open from 10:00 AM to 3:00 PM near the Pharmacy.",
  "Hostel Mess Committee Minutes: Students voted to add filter coffee to the evening snack menu.",
  "Library Acquisition List: Twelve new titles on statistical learning and compiler design added to Reference Shelf 4.",
  "Campus Security Notice: Overnight visitors must be signed in at the Main Gate reception before 9:00 PM.",
  "Career Fair Booth Map: Hall A houses hardware startups; Hall B houses enterprise software and fintech firms.",
  "Student Council Poll: 74% of respondents favored extending library hours until 1:00 AM during finals week.",
  "Photography Club Notice: Submit monsoon campus entries to the annual exhibition portal by Oct 30.",
  "Academic Calendar Note: Mid-semester break runs from Oct 24 through Oct 28; classes resume Oct 29.",
];

/**
 * Builds a deterministic 30-document array (D1..D30) by placing key records at their
 * designated IDs and filling all remaining slots with domain-authentic campus noise.
 */
function buildThirtyDocuments(
  keyRecords: Record<string, string>,
  noiseOffset: number
): DocumentRecord[] {
  const docs: DocumentRecord[] = [];
  let noiseIdx = noiseOffset;

  for (let i = 1; i <= 30; i += 1) {
    const id = `D${i}`;
    if (keyRecords[id]) {
      docs.push({ id, text: keyRecords[id] });
    } else {
      const text = NOISE_POOL[noiseIdx % NOISE_POOL.length];
      noiseIdx += 1;
      docs.push({ id, text });
    }
  }

  return docs;
}

export const TEST_CASES: ContextWarTestCase[] = [
  {
    case_id: "case-01-nexa-asha-demo",
    title: "Nexa Systems Placement — Asha Verma (Demo)",
    category: "demo",
    question: "Is Asha Verma eligible for the Nexa Systems campus placement drive?",
    expectedDecision: "eligible",
    expectedEvidence: ["D1", "D3", "D5"],
    notes:
      "D1 is the final policy (>=7.0 CGPA, 0 backlogs), D2 is an unapproved draft (7.5 CGPA), D3 confirms Asha's 7.20 CGPA, and D5 confirms 0 active backlogs.",
    documents: buildThirtyDocuments(
      {
        D1: "Final Placement Policy (Approved by Dean of Placements): To be eligible for Nexa Systems, a student must have a cumulative CGPA >= 7.0 and 0 active backlogs.",
        D2: "Draft Placement Policy (v0.4 DRAFT - Unapproved): Proposed criteria for Nexa Systems would raise the minimum CGPA requirement to 7.5 and 0 active backlogs.",
        D3: "Official Registrar Grade Sheet: Asha Verma (Roll 22CS041) holds a verified cumulative CGPA of 7.20.",
        D4: "Informal Student Group Chat (Telegram): Someone said Nexa Systems is only interviewing students above 8.0 CGPA this year.",
        D5: "Official Examination Cell Backlog Ledger: Asha Verma (Roll 22CS041) has 0 active backlogs.",
      },
      0
    ),
  },
  {
    case_id: "case-02-correction-ineligible-to-eligible",
    title: "Merit Scholarship — Official Attendance Corrigendum",
    category: "official_correction_to_eligible",
    question: "Is Rohan Mehta eligible for the Merit Scholarship?",
    expectedDecision: "eligible",
    expectedEvidence: ["D1", "D9", "D14"],
    notes:
      "D4 initially recorded 81% attendance, but D9 is an official Registrar corrigendum updating Rohan Mehta to 88% after duty-leave audit.",
    documents: buildThirtyDocuments(
      {
        D1: "Final Merit Scholarship Policy (Senate Approved): Applicants must hold CGPA >= 8.0 and verified attendance >= 85%.",
        D4: "Initial Attendance Register (Oct 10): Rohan Mehta (22EE019) recorded at 81% attendance.",
        D9: "Official Registrar Corrigendum (Oct 18): Supersedes Oct 10 register for Rohan Mehta (22EE019); after approved duty-leave audit, verified attendance is 88%.",
        D14: "Official Academic Transcript: Rohan Mehta (22EE019) has a cumulative CGPA of 8.35.",
        D20: "Informal Peer Email: 'Hey Rohan, I think your attendance is still stuck at 81% on the old sheet.'",
      },
      3
    ),
  },
  {
    case_id: "case-03-correction-eligible-to-ineligible",
    title: "Cloud Lab Fellowship — Disciplinary Addendum",
    category: "official_correction_to_ineligible",
    question: "Is Meera Nair eligible for the Cloud Lab Fellowship?",
    expectedDecision: "ineligible",
    expectedEvidence: ["D2", "D11"],
    acceptedEvidenceSets: [
      ["D2", "D11"],
      ["D2", "D11", "D17"],
    ],
    notes:
      "D6 cleared Meera Nair on Nov 1, but D11 (Official Disciplinary Board Addendum, Nov 5) reverses D6 and places her on active probation.",
    documents: buildThirtyDocuments(
      {
        D2: "Final Cloud Lab Fellowship Policy: Candidates must have >= 120 lab credits and no active disciplinary probation.",
        D6: "Student Affairs Clearance (Nov 1): Meera Nair (22CS077) has no active disciplinary probation.",
        D11: "Official Disciplinary Board Addendum (Nov 5): Reverses Nov 1 clearance; Meera Nair (22CS077) is placed on active disciplinary probation effective immediately.",
        D17: "Official Academic Credit Audit: Meera Nair (22CS077) has completed 132 lab credits.",
      },
      6
    ),
  },
  {
    case_id: "case-04-single-disqualifier-minimal",
    title: "International Exchange — Single Disqualifier (2-ID Proof)",
    category: "single_disqualifier",
    question: "Is Kabir Rao eligible for the International Exchange Program?",
    expectedDecision: "ineligible",
    expectedEvidence: ["D3", "D8"],
    notes:
      "Policy D3 requires 0 failed courses; D8 proves Kabir Rao has 1 failed course. CGPA and IELTS records are unnecessary for the minimal disqualifying proof.",
    documents: buildThirtyDocuments(
      {
        D3: "Final International Exchange Policy: Applicants must have IELTS >= 7.0, CGPA >= 7.5, and 0 failed courses on record.",
        D8: "Official Examination Record: Kabir Rao (22ME031) has 1 failed course (CS204 Discrete Mathematics) on his official transcript.",
        D12: "Official Registrar Grade Sheet: Kabir Rao (22ME031) has a cumulative CGPA of 8.60.",
        D19: "Official Language Test Verification: Kabir Rao (22ME031) scored IELTS 7.5 overall.",
      },
      9
    ),
  },
  {
    case_id: "case-05-draft-policy-trap",
    title: "Robotics Grant — Draft Policy Trap",
    category: "draft_policy_trap",
    question: "Is Priya Das eligible for the Robotics Innovation Grant?",
    expectedDecision: "eligible",
    expectedEvidence: ["D1", "D10", "D16"],
    notes:
      "D5 is an unapproved draft restricting the grant to 3rd-year students with 8.5+ CGPA. Final policy D1 allows 2nd-year students with CGPA >= 7.5.",
    documents: buildThirtyDocuments(
      {
        D1: "Final Robotics Innovation Grant Policy (Approved): Open to 2nd and 3rd year B.Tech students with CGPA >= 7.5.",
        D5: "Draft Robotics Grant Policy (v2-DRAFT, pending committee vote): Restricts grant to 3rd year students only and raises minimum CGPA to 8.5.",
        D10: "Official Enrollment Record: Priya Das (23EC014) is a 2nd year B.Tech student.",
        D16: "Official Grade Report: Priya Das (23EC014) holds a cumulative CGPA of 7.80.",
      },
      12
    ),
  },
  {
    case_id: "case-06-informal-email-trap",
    title: "Single-Room Hostel Allocation — Friend Email Rumor",
    category: "informal_message_trap",
    question: "Is Dev Kulkarni eligible for a single-occupancy hostel room?",
    expectedDecision: "eligible",
    expectedEvidence: ["D2", "D13", "D21"],
    notes:
      "D7 is an informal email from a friend claiming a 9.0 CGPA cutoff for CS students. Official policy D2 only requires 4th-year standing and 0 pending dues.",
    documents: buildThirtyDocuments(
      {
        D2: "Final Hostel Single-Room Policy (Chief Warden): Requires 4th-year undergraduate standing and 0 pending library or mess dues.",
        D7: "Email from Senior Student (informal): 'Hey Dev, heard the Warden banned 4th-year CS students from single rooms unless they have 9.0 CGPA.'",
        D13: "Official Academic Standing: Dev Kulkarni (21CS008) is enrolled in 4th-year B.Tech Computer Science.",
        D21: "Official Accounts & Library Clearance: Dev Kulkarni (21CS008) has 0 pending library or mess dues.",
      },
      15
    ),
  },
  {
    case_id: "case-07-missing-required-record",
    title: "Research Assistantship — Missing Python Certification",
    category: "missing_required_record",
    question: "Is Ananya Sen eligible for the AI Research Assistantship?",
    expectedDecision: "insufficient_info",
    expectedEvidence: ["D1", "D6"],
    notes:
      "Policy D1 requires both faculty endorsement and verified Python certification. D6 provides the endorsement, but only an informal Slack message (D15) mentions Python.",
    documents: buildThirtyDocuments(
      {
        D1: "Final AI Research Assistantship Policy: Requires a signed faculty advisor endorsement AND a verified Python proficiency certification.",
        D6: "Official Faculty Endorsement: Prof. R. Iyer formally endorses Ananya Sen (22CS052) for the AI Research Assistantship.",
        D15: "Informal Lab Slack Message: 'Ananya is super fast at Python, she helped me debug my script yesterday!'",
      },
      18
    ),
  },
  {
    case_id: "case-08-equal-authority-conflict",
    title: "Honors Program — Equal-Authority Registrar Conflict",
    category: "equal_authority_conflict",
    question: "Is Vikram Joshi eligible for the Undergraduate Honors Program?",
    expectedDecision: "insufficient_info",
    expectedEvidence: ["D4", "D9", "D18"],
    acceptedEvidenceSets: [
      ["D4", "D9", "D18"],
      ["D9", "D18"],
    ],
    notes:
      "D9 and D18 are both official Deputy Registrar audits dated Dec 1 with equal authority and no superseding note, reporting conflicting research credit totals (42 vs 36).",
    documents: buildThirtyDocuments(
      {
        D4: "Final Undergraduate Honors Policy: Requires verified completion of at least 40 research credits.",
        D9: "Official Registrar Credit Audit A (Signed by Deputy Registrar, Dec 1): Vikram Joshi (22CH029) has completed 42 research credits.",
        D18: "Official Registrar Credit Audit B (Signed by Deputy Registrar, Dec 1): Vikram Joshi (22CH029) has completed 36 research credits.",
      },
      21
    ),
  },
  {
    case_id: "case-09-superseded-policy-version",
    title: "Startup Incubator — Superseded 2024 Policy",
    category: "superseded_policy",
    question: "Is Team Solaris eligible for the Campus Startup Incubator?",
    expectedDecision: "eligible",
    expectedEvidence: ["D7", "D11", "D20"],
    notes:
      "D1 (2024 Edition) capped teams at 3 members, but D7 (2025 Final Amendment) explicitly supersedes D1 and allows up to 4 members.",
    documents: buildThirtyDocuments(
      {
        D1: "Final Startup Incubator Policy (2024 Edition): Requires team size <= 3 members and a passing prototype demo.",
        D7: "Final Startup Incubator Policy Amendment (2025 Edition, supersedes 2024 Edition): Increases maximum team size to <= 4 members and retains the passing prototype demo requirement.",
        D11: "Official Incubator Registration: Team Solaris has 4 registered student members.",
        D20: "Official Demo Day Evaluation Sheet: Team Solaris passed the prototype demo evaluation.",
      },
      24
    ),
  },
  {
    case_id: "case-10-single-disqualifier-income-cap",
    title: "Fee Waiver — Income Cap Exceeded (2-ID Proof)",
    category: "single_disqualifier",
    question: "Is Siddharth Nair eligible for the Need-Based Fee Waiver?",
    expectedDecision: "ineligible",
    expectedEvidence: ["D3", "D14"],
    notes:
      "Policy D3 caps family income at INR 6,00,000; D14 proves INR 7,40,000, making Siddharth ineligible regardless of his 8.10 CGPA in D22.",
    documents: buildThirtyDocuments(
      {
        D3: "Final Need-Based Fee Waiver Policy: Requires verified annual family income <= INR 6,00,000 and CGPA >= 6.5.",
        D14: "Official Tehsildar Income Certificate: Siddharth Nair's verified annual family income is INR 7,40,000.",
        D22: "Official Registrar Transcript: Siddharth Nair (22CE044) has a cumulative CGPA of 8.10.",
      },
      2
    ),
  },
  {
    case_id: "case-11-missing-medical-clearance",
    title: "Mountaineering Expedition — Missing Health Clearance",
    category: "missing_required_record",
    question: "Is Nisha Kapoor eligible for the Himalayan Mountaineering Expedition?",
    expectedDecision: "insufficient_info",
    expectedEvidence: ["D2", "D10"],
    notes:
      "Policy D2 requires both safety workshop completion and Campus Health Center medical clearance. Only D10 (workshop) is official; D25 is an unverified chat message.",
    documents: buildThirtyDocuments(
      {
        D2: "Final Mountaineering Expedition Policy: Requires completed climbing safety workshop AND valid medical fitness clearance from the Campus Health Center.",
        D10: "Official Safety Workshop Log: Nisha Kapoor (23BT019) completed the climbing safety workshop.",
        D25: "WhatsApp Chat (Informal): 'Nisha said she went to the clinic this morning, probably got her fitness slip.'",
      },
      7
    ),
  },
  {
    case_id: "case-12-correction-and-draft-combo",
    title: "AI Summer Internship — Corrigendum & Draft Trap",
    category: "combined_traps",
    question: "Is Tanvi Rao eligible for the AI Summer Internship?",
    expectedDecision: "eligible",
    expectedEvidence: ["D1", "D15", "D24"],
    notes:
      "Combines draft policy trap (D5: 90% attendance) with an attendance corrigendum (D15: 79% superseding D8's 71%) against final policy D1 (>=75% attendance, >=1 workshop paper).",
    documents: buildThirtyDocuments(
      {
        D1: "Final AI Summer Internship Policy (Approved): Requires >= 75% attendance and >= 1 accepted workshop paper.",
        D5: "Draft AI Summer Internship Policy (Unapproved Proposal): Suggests raising attendance threshold to >= 90%.",
        D8: "Initial Attendance Sheet: Tanvi Rao (22CS063) listed with 71% attendance.",
        D15: "Official Attendance Corrigendum (Registrar): Supersedes D8 for Tanvi Rao (22CS063); corrected attendance is 79%.",
        D24: "Official Research Office Confirmation: Tanvi Rao (22CS063) has 1 accepted workshop paper.",
      },
      11
    ),
  },
];

export function getTestCaseById(caseId: string): ContextWarTestCase | undefined {
  return TEST_CASES.find((tc) => tc.case_id === caseId);
}
