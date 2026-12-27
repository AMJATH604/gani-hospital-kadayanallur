import type { Metadata } from "next";
import "../globals.css";
import HmsRootDocument from "@/components/hms/HmsRootDocument";

export const metadata: Metadata = {
  title: "OPD Token Board | Gani Hospital",
  description: "Live OPD Waiting Room Token Display — Gani Hospital",
};

export default function TokenBoardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <HmsRootDocument>{children}</HmsRootDocument>;
}
