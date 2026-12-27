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
