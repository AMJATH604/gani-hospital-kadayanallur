import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getMaternityAndOtData } from "@/app/hms/phase2-actions";
import HmsShell from "@/components/hms/HmsShell";
import MaternityClient from "@/components/hms/MaternityClient";

export const dynamic = "force-dynamic";

export default async function HmsMaternityPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const data = await getMaternityAndOtData();
  return (
    <HmsShell user={user}>
      <MaternityClient initialCases={data.cases} initialOt={data.otCases} />
    </HmsShell>
  );
}
