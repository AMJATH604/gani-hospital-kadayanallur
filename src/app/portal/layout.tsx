import type { Metadata } from "next";
import "../globals.css";
import HmsRootDocument from "@/components/hms/HmsRootDocument";

export const metadata: Metadata = {
  title: "My Health Portal | Gani Hospital",
  description: "Patient Health Portal — Appointments, Prescriptions & Lab Reports",
};

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <HmsRootDocument>{children}</HmsRootDocument>;
}
