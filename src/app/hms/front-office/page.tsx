import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayOpdTokens, getUpcomingWebsiteAppointments } from "@/app/hms/actions";
import HmsShell from "@/components/hms/HmsShell";
import FrontOfficeClient from "@/components/hms/FrontOfficeClient";

export const dynamic = "force-dynamic";

export default async function HmsFrontOfficePage({
  searchParams,
}: {
  searchParams: Promise<{
    patientId?: string;
    name?: string;
    phone?: string;
    age?: string;
    gender?: string;
  }>;
}) {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const [tokens, appointments, sp] = await Promise.all([
    getTodayOpdTokens(),
    getUpcomingWebsiteAppointments(),
    searchParams,
  ]);

  const prefill = sp.name || sp.phone
    ? {
        patientId: sp.patientId ? Number(sp.patientId) : undefined,
        name: sp.name || "",
        phone: sp.phone || "",
        age: sp.age || "",
        gender: sp.gender || "female",
      }
    : undefined;

  return (
    <HmsShell user={user}>
      <FrontOfficeClient
        initialTokens={tokens}
        websiteAppointments={appointments}
        prefill={prefill}
      />
    </HmsShell>
  );
}
