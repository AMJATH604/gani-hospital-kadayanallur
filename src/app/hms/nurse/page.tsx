import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayOpdTokens } from "@/app/hms/actions";
import HmsShell from "@/components/hms/HmsShell";
import NurseVitalsClient from "@/components/hms/NurseVitalsClient";

export const dynamic = "force-dynamic";

export default async function HmsNursePage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const tokens = await getTodayOpdTokens();
  return (
    <HmsShell user={user}>
      <NurseVitalsClient initialTokens={tokens} />
    </HmsShell>
  );
}
