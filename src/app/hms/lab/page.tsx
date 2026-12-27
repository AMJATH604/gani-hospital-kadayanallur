import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getHmsLabReports } from "@/app/hms/phase3-actions";
import HmsShell from "@/components/hms/HmsShell";
import LabRadiologyClient from "@/components/hms/LabRadiologyClient";

export const dynamic = "force-dynamic";

export default async function HmsLabPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const reports = await getHmsLabReports();
  return (
    <HmsShell user={user}>
      <LabRadiologyClient initialReports={reports} />
    </HmsShell>
  );
}
