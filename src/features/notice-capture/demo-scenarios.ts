export interface DemoScenario {
  readonly id: string;
  readonly badge: string;
  readonly label: string;
  readonly citizenText: string;
  readonly locationContext: string;
}

function daysAgoIso(daysAgo: number): string {
  const date = new Date(Date.now() - daysAgo * 86_400_000);
  return date.toISOString().slice(0, 10);
}

export function getDemoScenarios(): readonly DemoScenario[] {
  return [
    {
      id: "snap-termination",
      badge: "Synthetic Demo",
      label: "SNAP/Medicaid Termination (10 Business Days)",
      citizenText: `From: State Department of Human Services. Notice dated ${daysAgoIso(2)} under 7 C.F.R. 273.15. Your SNAP and Medicaid benefits will terminate for missed recertification. You have 10 business days to request a fair hearing. Attached: written notice letter and photo ID; missing household income proof.`,
      locationContext: "100 Congress Ave, Austin, TX 78701",
    },
    {
      id: "utility-shutoff",
      badge: "Synthetic Demo",
      label: "48-Hour Utility Shutoff + Home Oxygen",
      citizenText: `From: Municipal Electric Utility. Notice dated ${daysAgoIso(1)}. 48-hour winter utility shutoff scheduled for unpaid balance. Household includes an elderly resident on home oxygen life-support equipment. Appeal within 2 business days.`,
      locationContext: "350 S 5th St, Minneapolis, MN 55415",
    },
    {
      id: "disability-good-cause",
      badge: "Synthetic Demo",
      label: "Disability Denial (Expired 12 Days Ago — Good Cause)",
      citizenText: `From: Social Security Disability Determination Services. Notice dated ${daysAgoIso(22)} under 20 C.F.R. 404.909. Your SSDI disability claim was denied. Appeal window was 10 calendar days and expired 12 days ago while applicant was hospitalized.`,
      locationContext: "121 N LaSalle St, Chicago, IL 60602",
    },
  ];
}
