import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getHmsPatients } from "@/app/hms/phase2-actions";
import HmsShell from "@/components/hms/HmsShell";
import PatientsClient from "@/components/hms/PatientsClient";

export const dynamic = "force-dynamic";

export default async function HmsPatientsPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const patients = await getHmsPatients();
  return (
    <HmsShell user={user}>
      <PatientsClient
        initialPatients={patients}
        isAdmin={user.role === "admin"}
      />
    </HmsShell>
  );
}
