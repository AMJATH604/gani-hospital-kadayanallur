import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayOpdTokens, getUpcomingWebsiteAppointments } from "@/app/hms/actions";
import HmsShell from "@/components/hms/HmsShell";
import FrontOfficeClient from "@/components/hms/FrontOfficeClient";

export const dynamic = "force-dynamic";

export default async function HmsFrontOfficePage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const [tokens, appointments] = await Promise.all([
    getTodayOpdTokens(),
    getUpcomingWebsiteAppointments(),
  ]);

  return (
    <HmsShell user={user}>
      <FrontOfficeClient
        initialTokens={tokens}
        websiteAppointments={appointments}
      />
    </HmsShell>
  );
}
