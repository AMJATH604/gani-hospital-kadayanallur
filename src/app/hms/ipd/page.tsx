import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getHmsBeds } from "@/app/hms/phase2-actions";
import HmsShell from "@/components/hms/HmsShell";
import IpdWardsClient from "@/components/hms/IpdWardsClient";

export const dynamic = "force-dynamic";

export default async function HmsIpdPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const beds = await getHmsBeds();
  return (
    <HmsShell user={user}>
      <IpdWardsClient initialBeds={beds} />
    </HmsShell>
  );
}
