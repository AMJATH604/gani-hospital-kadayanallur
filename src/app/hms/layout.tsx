import type { Metadata } from "next";
import "../globals.css";
import HmsRootDocument from "@/components/hms/HmsRootDocument";

export const metadata: Metadata = {
  title: "Gani Hospital HMS",
  description: "Hospital Management System — Gani Hospital, Kadayanallur",
};

export default function HmsRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <HmsRootDocument>{children}</HmsRootDocument>;
}
