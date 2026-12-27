import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getHmsPharmacyItems } from "@/app/hms/phase3-actions";
import { getTodayOpdTokens } from "@/app/hms/actions";
import HmsShell from "@/components/hms/HmsShell";
import PharmacyClient from "@/components/hms/PharmacyClient";

export const dynamic = "force-dynamic";

export default async function HmsPharmacyPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const [items, tokens] = await Promise.all([
    getHmsPharmacyItems(),
    getTodayOpdTokens(),
  ]);
  const rxTokens = tokens.filter((t) => t.prescription.trim() !== "");

  return (
    <HmsShell user={user}>
      <PharmacyClient initialItems={items} rxTokens={rxTokens} />
    </HmsShell>
  );
}
