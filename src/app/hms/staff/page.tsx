import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getHmsHomePath } from "@/lib/hms-roles";
import { getHmsStaffList } from "@/app/hms/staff-actions";
import HmsShell from "@/components/hms/HmsShell";
import StaffManagementClient from "@/components/hms/StaffManagementClient";

export const dynamic = "force-dynamic";

export default async function HmsStaffPage() {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");
  if (user.role !== "admin") redirect(getHmsHomePath(user.role));

  const staff = await getHmsStaffList();
  return (
    <HmsShell user={user}>
      <StaffManagementClient
        initialStaff={staff}
        currentStaffId={user.staffId}
      />
    </HmsShell>
  );
}
