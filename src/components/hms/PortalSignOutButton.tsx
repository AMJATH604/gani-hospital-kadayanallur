"use client";

import { LogOut } from "lucide-react";

export default function PortalSignOutButton() {
  async function handleSignOut() {
    const { logoutHms } = await import("@/app/hms/actions");
    await logoutHms();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-rose-50 hover:text-[#E04F5F] text-xs font-medium transition-colors text-left"
    >
      <LogOut className="w-4 h-4" /> Sign Out
    </button>
  );
}
