import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getDischargeSummaries } from "@/app/hms/discharge-actions";
import HmsShell from "@/components/hms/HmsShell";
import DischargeClient from "@/components/hms/DischargeClient";

export const dynamic = "force-dynamic";

export default async function HmsDischargePage({
  searchParams,
}: {
  searchParams: Promise<{
    name?: string;
    phone?: string;
    wardBed?: string;
    doctor?: string;
    admissionDate?: string;
  }>;
}) {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const [summaries, sp] = await Promise.all([
    getDischargeSummaries(),
    searchParams,
  ]);

  const prefill =
    sp.name || sp.phone || sp.wardBed
      ? {
          patientName: sp.name || "",
          phone: sp.phone || "",
          wardBed: sp.wardBed || "",
          admittingDoctor: sp.doctor || "",
          admissionDate: sp.admissionDate || "",
        }
      : undefined;

  return (
    <HmsShell user={user}>
      <DischargeClient
        initialSummaries={summaries}
        canEdit={user.role === "admin" || user.role === "doctor"}
        isAdmin={user.role === "admin"}
        prefill={prefill}
      />
    </HmsShell>
  );
}
