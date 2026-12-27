export type HmsRole =
  | "admin"
  | "doctor"
  | "nurse"
  | "front_office"
  | "lab"
  | "pharmacist"
  | "billing"
  | "patient";

export interface HmsSessionUser {
  staffId?: number;
  role: HmsRole;
  name: string;
  subtitle: string;
  doctorSlug?: string;
  phone?: string;
  uhid?: string;
}

export const HMS_ROLE_PRESETS: Array<HmsSessionUser & { description: string }> = [
  {
    role: "admin",
    name: "Dr. A. Usman",
    subtitle: "Medical Director · Administrator",
    description: "Full hospital overview, analytics & management",
  },
  {
    role: "doctor",
    name: "Dr. Baseera Banu",
    subtitle: "OB-GYN · Room OP-1",
    doctorSlug: "dr-baseera-banu",
    description: "OPD queue, vitals, digital Rx & consultations",
  },
  {
    role: "front_office",
    name: "Ayesha S.",
    subtitle: "Front Office & Reception",
    description: "Registration, token issue & appointment check-in",
  },
  {
    role: "nurse",
    name: "Sister Kavitha",
    subtitle: "Nursing & Vitals Station",
    description: "Record BP, Temp, SpO₂, Weight & LMP triage",
  },
  {
    role: "lab",
    name: "Muthu K.",
    subtitle: "Laboratory & Radiology",
    description: "Sample worklist, scans & report verification",
  },
  {
    role: "pharmacist",
    name: "Karthik R.",
    subtitle: "Hospital Pharmacy",
    description: "Rx dispensing, stock & expiry tracking",
  },
  {
    role: "billing",
    name: "Priya M.",
    subtitle: "Billing & Accounts",
    description: "OPD/IPD receipts, UPI/Cash & shift closing",
  },
  {
    role: "patient",
    name: "Kamala Devi",
    subtitle: "Patient Portal · UHID GH-2026-0001",
    phone: "9876543210",
    uhid: "GH-2026-0001",
    description: "View appointments, prescriptions & lab reports",
  },
];

export const HMS_ROLE_HOME: Record<HmsRole, string> = {
  admin: "/hms",
  doctor: "/hms/doctor",
  front_office: "/hms/front-office",
  nurse: "/hms/nurse",
  lab: "/hms/lab",
  pharmacist: "/hms/pharmacy",
  billing: "/hms/billing",
  patient: "/portal",
};

export const HMS_ROLE_ALLOWED_PATHS: Record<HmsRole, string[]> = {
  admin: ["*"],
  front_office: [
    "/hms/front-office",
    "/hms/patients",
    "/hms/ipd",
    "/hms/discharge",
    "/hms/billing",
    "/token-board",
  ],
  doctor: [
    "/hms/doctor",
    "/hms/patients",
    "/hms/ipd",
    "/hms/maternity",
    "/hms/discharge",
    "/hms/lab",
    "/token-board",
  ],
  nurse: [
    "/hms/nurse",
    "/hms/ipd",
    "/hms/maternity",
    "/hms/discharge",
    "/hms/patients",
    "/token-board",
  ],
  lab: ["/hms/lab", "/hms/patients"],
  pharmacist: ["/hms/pharmacy", "/hms/patients"],
  billing: ["/hms/billing", "/hms/patients", "/hms/ipd", "/hms/discharge"],
  patient: ["/portal", "/token-board"],
};

export function getHmsHomePath(role: HmsRole): string {
  return HMS_ROLE_HOME[role] || "/hms";
}

export function canAccessHmsPath(role: HmsRole, path: string): boolean {
  const allowed = HMS_ROLE_ALLOWED_PATHS[role] || [];
  if (allowed.includes("*")) return true;
  return allowed.some((p) => path === p || path.startsWith(`${p}/`));
}
