import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getHmsInvoices } from "@/app/hms/phase2-actions";
import HmsShell from "@/components/hms/HmsShell";
import BillingClient from "@/components/hms/BillingClient";

export const dynamic = "force-dynamic";

export default async function HmsBillingPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const invoices = await getHmsInvoices();
  return (
    <HmsShell user={user}>
      <BillingClient
        initialInvoices={invoices}
        isAdmin={user.role === "admin"}
      />
    </HmsShell>
  );
}
