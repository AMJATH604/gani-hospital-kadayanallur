"use client";

import { useState } from "react";
import {
  Printer,
  FileText,
  FlaskConical,
  Receipt,
  ClipboardList,
  Phone,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import type {
  HmsDischargeSummary,
  HmsInvoice,
  HmsLabReport,
  HmsOpdToken,
} from "@/lib/hms-db";

type PrintPayload =
  | { type: "rx"; data: HmsOpdToken }
  | { type: "lab"; data: HmsLabReport }
  | { type: "bill"; data: HmsInvoice }
  | { type: "discharge"; data: HmsDischargeSummary };

function parseLabLines(summary: string) {
  const lines = summary
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const rows: Array<{ param: string; val: string; ref: string; flag: string }> = [];
  const regex = /^(.+?):\s*(.+?)\s*\[Ref:\s*(.*?)\]\s*\((Normal|High|Low)\)$/i;
  for (const line of lines) {
    const m = line.match(regex);
    if (!m) return null;
    rows.push({ param: m[1].trim(), val: m[2].trim(), ref: m[3].trim(), flag: m[4] });
  }
  return rows.length > 0 ? rows : null;
}

export default function PortalClient({
  consultations,
  labReports,
  invoices,
  dischargeSummaries,
  patientPhone,
}: {
  consultations: HmsOpdToken[];
  labReports: HmsLabReport[];
  invoices: HmsInvoice[];
  dischargeSummaries: HmsDischargeSummary[];
  patientPhone: string;
}) {
  const [tab, setTab] = useState<"lab" | "rx" | "bills" | "discharge">("lab");
  const [printDoc, setPrintDoc] = useState<PrintPayload | null>(null);

  const rxList = consultations.filter(
    (c) => c.diagnosis || c.prescription || c.labOrders
  );

  function triggerPrint(payload: PrintPayload) {
    setPrintDoc(payload);
    setTimeout(() => window.print(), 120);
  }

  const tabs = [
    { id: "lab" as const, label: `Lab & Scans (${labReports.length})`, icon: FlaskConical },
    { id: "rx" as const, label: `Prescriptions (${rxList.length})`, icon: ClipboardList },
    { id: "bills" as const, label: `Bills & Receipts (${invoices.length})`, icon: Receipt },
    { id: "discharge" as const, label: `Discharge Summaries (${dischargeSummaries.length})`, icon: FileText },
  ];

  return (
    <div id="reports" className="space-y-5">
      {/* Screen View */}
      <div className="print:hidden bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-semibold text-base text-slate-900">
              My Medical Records, Bills &amp; Downloads
            </h2>
            <p className="text-xs text-slate-500">
              Click <strong>Print / Save PDF</strong> on any report, prescription, bill, or summary to download a copy.
            </p>
          </div>
          <a
            href="tel:7695858677"
            className="text-xs font-semibold text-[#1B3B7B] inline-flex items-center gap-1 hover:underline"
          >
            <Phone className="w-3.5 h-3.5" /> 24/7 Helpline: 7695858677
          </a>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#1B3B7B] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Lab & Scans */}
        {tab === "lab" && (
          <div className="divide-y divide-slate-100 text-sm">
            {labReports.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">
                No lab or scan reports recorded for {patientPhone} yet.
              </p>
            ) : (
              labReports.map((rep) => (
                <div
                  key={rep.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {rep.testName}{" "}
                      <span className="text-[11px] uppercase tracking-wider text-slate-400">
                        · {rep.category}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ordered by {rep.orderedBy}
                      {rep.createdAt
                        ? ` · ${new Date(rep.createdAt).toLocaleDateString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}`
                        : ""}
                    </p>
                    {rep.resultSummary && (
                      <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">
                        {rep.resultSummary}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        rep.status === "ready"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {rep.status === "ready" ? "Ready" : "Pending"}
                    </span>
                    {rep.attachmentUrl && (
                      <a
                        href={rep.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B3B7B] hover:bg-[#102654] text-white text-xs font-semibold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View File
                      </a>
                    )}
                    {rep.status === "ready" && (
                      <button
                        type="button"
                        onClick={() => triggerPrint({ type: "lab", data: rep })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print / PDF
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Prescriptions */}
        {tab === "rx" && (
          <div className="divide-y divide-slate-100 text-sm">
            {rxList.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">
                No doctor prescriptions recorded for {patientPhone} yet.
              </p>
            ) : (
              rxList.map((c) => (
                <div key={c.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#102654]">
                        {c.tokenCode} · {c.doctorName} ({c.departmentName})
                      </p>
                      <p className="text-xs text-slate-500">
                        Date: {c.queueDate}
                        {c.followUpDate ? ` · Follow-Up: ${c.followUpDate}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerPrint({ type: "rx", data: c })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B3B7B] hover:bg-[#102654] text-white text-xs font-semibold"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print / PDF
                    </button>
                  </div>
                  {c.diagnosis && (
                    <p className="text-xs text-slate-700">
                      <strong>Diagnosis:</strong> {c.diagnosis}
                    </p>
                  )}
                  {c.prescription && (
                    <pre className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-sans leading-relaxed text-slate-800 whitespace-pre-wrap">
                      {c.prescription}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Bills & Receipts */}
        {tab === "bills" && (
          <div className="divide-y divide-slate-100 text-sm">
            {invoices.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">
                No bills or receipts found for {patientPhone} yet.
              </p>
            ) : (
              invoices.map((inv) => {
                const balance = Math.max(0, inv.totalAmount - inv.advancePaid);
                return (
                  <div
                    key={inv.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        <span className="font-mono text-[#1B3B7B] mr-2">
                          {inv.invoiceNo}
                        </span>
                        {inv.category} Bill
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Total: ₹{inv.totalAmount.toLocaleString("en-IN")} · Paid: ₹
                        {inv.advancePaid.toLocaleString("en-IN")} ({inv.paymentMode.toUpperCase()})
                        {balance > 0 ? ` · Balance: ₹${balance.toLocaleString("en-IN")}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase ${
                          inv.status === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {inv.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerPrint({ type: "bill", data: inv })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B3B7B] hover:bg-[#102654] text-white text-xs font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print / PDF
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 4: Discharge Summaries */}
        {tab === "discharge" && (
          <div className="divide-y divide-slate-100 text-sm">
            {dischargeSummaries.length === 0 ? (
              <p className="py-6 text-xs text-slate-500">
                No finalized discharge summaries recorded for {patientPhone} yet.
              </p>
            ) : (
              dischargeSummaries.map((ds) => (
                <div
                  key={ds.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-[#102654]">
                      {ds.summaryNo} · {ds.finalDiagnosis || ds.dischargeType}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Doctor: {ds.admittingDoctor} · Discharged:{" "}
                      {ds.dischargeDate || "—"}
                      {ds.followUpDate ? ` · Follow-up: ${ds.followUpDate}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerPrint({ type: "discharge", data: ds })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold self-start sm:self-center"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / PDF
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Official A4 Print Sheet (Only Visible During Print / Save as PDF) */}
      {printDoc && (
        <div className="hidden print:block bg-white text-slate-900 font-sans space-y-5">
          {/* Official Gani Hospital Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-[#1B3B7B] pb-4 gap-4">
            <div className="flex items-center gap-3.5">
              <HospitalLogo className="w-12 h-12 shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-[#1B3B7B]">GANI HOSPITAL</h2>
                <p className="text-xs font-semibold text-slate-700">
                  Maternity, Child Care &amp; Multi-Specialty Hospital · 24/7 Emergency
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  314-A, Main Bazaar Road, Kadayanallur · Cell: 7695858677 / 9787381234 · Ph: 04633 - 299300
                </p>
              </div>
            </div>
            <div className="text-right text-xs font-bold uppercase text-[#102654]">
              {printDoc.type === "lab" && "Diagnostics & Lab Report"}
              {printDoc.type === "rx" && "OP Consultation & Rx"}
              {printDoc.type === "bill" && `Receipt · ${printDoc.data.invoiceNo}`}
              {printDoc.type === "discharge" && `Discharge Summary · ${printDoc.data.summaryNo}`}
            </div>
          </div>

          {printDoc.type === "lab" && (
            <>
              <div className="grid grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
                <div><strong>Patient:</strong> {printDoc.data.patientName}</div>
                <div><strong>Mobile:</strong> {printDoc.data.phone}</div>
                <div><strong>Test / Scan:</strong> {printDoc.data.testName}</div>
                <div><strong>Referred By:</strong> {printDoc.data.orderedBy}</div>
              </div>
              {(() => {
                const rows = parseLabLines(printDoc.data.resultSummary);
                if (rows) {
                  return (
                    <table className="w-full text-sm border border-slate-200">
                      <thead className="bg-slate-100 text-xs uppercase">
                        <tr>
                          <th className="py-2 px-3 text-left border-b">Parameter</th>
                          <th className="py-2 px-3 text-left border-b">Observed Value</th>
                          <th className="py-2 px-3 text-left border-b">Reference Range</th>
                          <th className="py-2 px-3 text-left border-b">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r, i) => (
                          <tr key={i} className="border-b last:border-0">
                            <td className="py-2 px-3 font-semibold">{r.param}</td>
                            <td className="py-2 px-3 font-bold">{r.val}</td>
                            <td className="py-2 px-3">{r.ref}</td>
                            <td className="py-2 px-3 font-bold">{r.flag}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  );
                }
                return (
                  <p className="text-base leading-relaxed whitespace-pre-wrap border border-slate-200 rounded-xl p-4">
                    {printDoc.data.resultSummary}
                  </p>
                );
              })()}
            </>
          )}

          {printDoc.type === "rx" && (
            <>
              <div className="grid grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
                <div><strong>Patient:</strong> {printDoc.data.patientName}</div>
                <div><strong>Token:</strong> {printDoc.data.tokenCode}</div>
                <div><strong>Doctor:</strong> {printDoc.data.doctorName}</div>
                <div><strong>Date:</strong> {printDoc.data.queueDate}</div>
              </div>
              {printDoc.data.diagnosis && (
                <p className="text-sm"><strong>Diagnosis:</strong> {printDoc.data.diagnosis}</p>
              )}
              {printDoc.data.prescription && (
                <div className="border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-bold uppercase text-[#1B3B7B] mb-2">Rx — Prescription</p>
                  <p className="text-base leading-relaxed whitespace-pre-wrap">
                    {printDoc.data.prescription}
                  </p>
                </div>
              )}
              {printDoc.data.followUpDate && (
                <p className="text-sm"><strong>Next Follow-Up:</strong> {printDoc.data.followUpDate}</p>
              )}
            </>
          )}

          {printDoc.type === "bill" && (
            <>
              <div className="grid grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
                <div><strong>Patient:</strong> {printDoc.data.patientName}</div>
                <div><strong>Mobile:</strong> {printDoc.data.phone}</div>
                <div><strong>Category:</strong> {printDoc.data.category}</div>
                <div><strong>Payment Mode:</strong> {printDoc.data.paymentMode.toUpperCase()}</div>
              </div>
              <table className="w-full text-sm border border-slate-200">
                <thead className="bg-slate-100 text-xs uppercase">
                  <tr>
                    <th className="py-2 px-3 text-left border-b">Particulars</th>
                    <th className="py-2 px-3 text-right border-b">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {printDoc.data.items.map((it, idx) => (
                    <tr key={idx} className="border-b last:border-0">
                      <td className="py-2 px-3">{it.label}</td>
                      <td className="py-2 px-3 text-right font-semibold">
                        ₹{it.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between text-base font-bold pt-2 border-t">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" /> Paid: ₹{printDoc.data.advancePaid.toLocaleString("en-IN")}
                </span>
                <span>Total: ₹{printDoc.data.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </>
          )}

          {printDoc.type === "discharge" && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
                <div><strong>Patient:</strong> {printDoc.data.patientName}</div>
                <div><strong>UHID:</strong> {printDoc.data.uhid || "—"}</div>
                <div><strong>Ward/Bed:</strong> {printDoc.data.wardBed || "—"}</div>
                <div><strong>Doctor:</strong> {printDoc.data.admittingDoctor}</div>
                <div><strong>Admitted:</strong> {printDoc.data.admissionDate || "—"}</div>
                <div><strong>Discharged:</strong> {printDoc.data.dischargeDate || "—"}</div>
              </div>
              {printDoc.data.finalDiagnosis && (
                <p className="text-sm"><strong>Final Diagnosis:</strong> {printDoc.data.finalDiagnosis}</p>
              )}
              {printDoc.data.proceduresOrDelivery && (
                <p className="text-sm"><strong>Procedures / Delivery:</strong> {printDoc.data.proceduresOrDelivery}</p>
              )}
              {printDoc.data.hospitalCourse && (
                <p className="text-sm whitespace-pre-wrap"><strong>Hospital Course:</strong> {printDoc.data.hospitalCourse}</p>
              )}
              {printDoc.data.medications.length > 0 && (
                <table className="w-full text-sm border border-slate-200">
                  <thead className="bg-slate-100 text-xs uppercase">
                    <tr>
                      <th className="py-2 px-3 text-left border-b">Medicine</th>
                      <th className="py-2 px-3 text-left border-b">Dosage</th>
                      <th className="py-2 px-3 text-left border-b">Timing</th>
                      <th className="py-2 px-3 text-left border-b">Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printDoc.data.medications.map((m, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-1.5 px-3 font-medium">{m.medicine}</td>
                        <td className="py-1.5 px-3">{m.dosage}</td>
                        <td className="py-1.5 px-3">{m.timing}</td>
                        <td className="py-1.5 px-3">{m.days}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {printDoc.data.adviceAndDiet && (
                <p className="text-sm"><strong>Advice &amp; Diet:</strong> {printDoc.data.adviceAndDiet}</p>
              )}
              {printDoc.data.warningSigns && (
                <p className="text-sm text-[#E04F5F]"><strong>Warning Signs:</strong> {printDoc.data.warningSigns}</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
