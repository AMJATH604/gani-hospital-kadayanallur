import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayOpdTokens } from "@/app/hms/actions";
import HmsShell from "@/components/hms/HmsShell";
import DoctorDeskClient from "@/components/hms/DoctorDeskClient";

export const dynamic = "force-dynamic";

export default async function HmsDoctorPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const tokens = await getTodayOpdTokens();
  const defaultDoc = user.doctorSlug || "dr-baseera-banu";

  return (
    <HmsShell user={user}>
      <DoctorDeskClient initialTokens={tokens} defaultDoctorSlug={defaultDoc} />
    </HmsShell>
  );
}
