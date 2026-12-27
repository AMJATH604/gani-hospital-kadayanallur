"use client";

import { Download } from "lucide-react";

export default function ExportMisCsvButton({
  filename,
  rows,
}: {
  filename: string;
  rows: Array<Array<string | number>>;
}) {
  function handleExport() {
    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      className="print:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#1B3B7B] text-[#102654] text-sm font-semibold transition-colors"
    >
      <Download className="w-4 h-4 text-[#E04F5F]" />
      Export CSV
    </button>
  );
}
