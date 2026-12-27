"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Stethoscope,
  HeartPulse,
  Tv,
  BedDouble,
  Baby,
  FlaskConical,
  Pill,
  Receipt,
  BarChart3,
  UserCircle2,
  Users,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  FileText,
  type LucideIcon,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import LiveClock from "@/components/hms/LiveClock";
import {
  canAccessHmsPath,
  getHmsHomePath,
  type HmsSessionUser,
} from "@/lib/hms-roles";

interface HmsShellProps {
  user: HmsSessionUser;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
  badge?: string;
}

const navGroups: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/hms", icon: LayoutDashboard },
    ],
  },
  {
    title: "Front Office",
    items: [
      { label: "OPD Queue & Check-In", href: "/hms/front-office", icon: ClipboardList },
      { label: "Patients & UHID", href: "/hms/patients", icon: Users },
      { label: "Token Board (TV)", href: "/token-board", icon: Tv, external: true },
    ],
  },
  {
    title: "Clinical",
    items: [
      { label: "Doctor Desk & Rx", href: "/hms/doctor", icon: Stethoscope },
      { label: "Nurse Vitals", href: "/hms/nurse", icon: HeartPulse },
      { label: "IPD & 30-Bed Wards", href: "/hms/ipd", icon: BedDouble },
      { label: "Maternity, NICU & OT", href: "/hms/maternity", icon: Baby },
      { label: "Discharge Summary", href: "/hms/discharge", icon: FileText },
    ],
  },
  {
    title: "Diagnostics & Pharmacy",
    items: [
      { label: "Laboratory & Scans", href: "/hms/lab", icon: FlaskConical },
      { label: "Pharmacy", href: "/hms/pharmacy", icon: Pill },
    ],
  },
  {
    title: "Finance & Portals",
    items: [
      { label: "Billing & Receipts", href: "/hms/billing", icon: Receipt },
      { label: "Reports & MIS", href: "/hms/reports", icon: BarChart3 },
      { label: "Staff & Access", href: "/hms/staff", icon: ShieldCheck },
      { label: "Patient Portal", href: "/portal", icon: UserCircle2, external: true },
    ],
  },
];

export default function HmsShell({ user, children }: HmsShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const homePath = getHmsHomePath(user.role);
  const isAuthorized = canAccessHmsPath(user.role, pathname);

  useEffect(() => {
    if (!isAuthorized) {
      router.replace(homePath);
    }
  }, [isAuthorized, homePath, router]);

  const visibleGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessHmsPath(user.role, item.href)),
    }))
    .filter((group) => group.items.length > 0);

  const handleLogout = async () => {
    const { logoutHms } = await import("@/app/hms/actions");
    await logoutHms();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <Link href={homePath} className="flex items-center gap-2.5">
          <HospitalLogo className="w-9 h-9 shrink-0" />
          <div>
            <p className="font-heading font-bold text-sm text-[#102654] leading-tight">
              GANI HMS
            </p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">
              Kadayanallur
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-slate-700"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {visibleGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/hms"
                    ? pathname === "/hms"
                    : !item.href.includes("?") && pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-[#FFF0F2] text-[#E04F5F] font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#102654]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                        {item.badge}
                      </span>
                    )}
                    {item.external && (
                      <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Active User Footer */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/70">
        <div className="flex items-center gap-2.5 mb-2.5 px-1">
          <div className="w-8 h-8 rounded-full bg-[#1B3B7B] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {user.name.replace("Dr. ", "").charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{user.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/hms/login"
            className="flex-1 text-center text-[11px] font-semibold text-[#1B3B7B] bg-white border border-slate-200 hover:border-[#1B3B7B] py-1.5 rounded-lg transition-colors"
          >
            Switch Role
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#E04F5F] hover:border-[#E04F5F] transition-colors"
            title="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex print:block print:bg-white">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen print:hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-slate-500">
              Gani Hospital · <span className="text-[#102654]">Management System</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <LiveClock />
            <Link
              href="/token-board"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#102654] text-white px-3 py-1.5 rounded-lg hover:bg-[#1B3B7B] transition-colors"
            >
              <Tv className="w-3.5 h-3.5 text-[#E04F5F]" />
              TV Board
            </Link>
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#1B3B7B] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
              >
                Website CMS
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
          {isAuthorized ? (
            children
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-md mx-auto mt-10">
              <p className="text-sm font-semibold text-[#102654]">
                Redirecting to your {user.subtitle} workspace...
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
