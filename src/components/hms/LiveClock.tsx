"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

export default function LiveClock() {
  const [nowStr, setNowStr] = useState("");

  useEffect(() => {
    const format = () =>
      new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });

    setNowStr(format());
    const id = setInterval(() => setNowStr(format()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!nowStr) return null;

  return (
    <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg tabular-nums">
      <Clock className="w-3 h-3 text-[#E04F5F]" />
      {nowStr}
    </span>
  );
}
