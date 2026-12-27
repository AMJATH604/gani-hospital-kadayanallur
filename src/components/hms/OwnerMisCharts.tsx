"use client";

interface TrendPoint {
  label: string;
  income: number;
  expense: number;
}

interface SourcePoint {
  category: string;
  amount: number;
}

interface DoctorPoint {
  name: string;
  visits: number;
  grossFee: number;
}

export default function OwnerMisCharts({
  trend,
  sources,
  doctors,
}: {
  trend: TrendPoint[];
  sources: SourcePoint[];
  doctors: DoctorPoint[];
}) {
  const maxTrend = Math.max(
    1,
    ...trend.flatMap((t) => [t.income, t.expense])
  );
  const maxSource = Math.max(1, ...sources.map((s) => s.amount));
  const maxVisits = Math.max(1, ...doctors.map((d) => d.visits));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Chart 1: Income vs Expenses */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#102654]">
            Income vs. Expenses
          </h3>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-[#1B3B7B]">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#1B3B7B]" /> Received
            </span>
            <span className="inline-flex items-center gap-1 text-[#E04F5F]">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#E04F5F]" /> Spent
            </span>
          </div>
        </div>

        {trend.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">
            No transactions in this period yet.
          </p>
        ) : (
          <div className="flex items-end gap-2 h-44 pt-4 border-b border-slate-200 overflow-x-auto">
            {trend.map((pt) => (
              <div
                key={pt.label}
                className="flex-1 min-w-[36px] flex flex-col items-center gap-1 h-full justify-end"
              >
                <div className="w-full flex items-end justify-center gap-1 h-32">
                  <div
                    className="w-3 sm:w-3.5 rounded-t bg-[#1B3B7B] transition-all"
                    style={{
                      height: `${Math.max(4, Math.round((pt.income / maxTrend) * 100))}%`,
                    }}
                    title={`Received: ₹${pt.income.toLocaleString("en-IN")}`}
                  />
                  <div
                    className="w-3 sm:w-3.5 rounded-t bg-[#E04F5F] transition-all"
                    style={{
                      height: `${
                        pt.expense > 0
                          ? Math.max(4, Math.round((pt.expense / maxTrend) * 100))
                          : 0
                      }%`,
                    }}
                    title={`Spent: ₹${pt.expense.toLocaleString("en-IN")}`}
                  />
                </div>
                <span className="text-[10px] text-slate-500 truncate max-w-full pb-1">
                  {pt.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chart 2: Revenue by Department / Pharmacy */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#102654]">
          Revenue by Source (incl. Pharmacy)
        </h3>
        <div className="space-y-3">
          {sources.map((s) => (
            <div key={s.category} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">{s.category}</span>
                <span className="font-bold text-[#102654] tabular-nums">
                  ₹{s.amount.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    s.category === "Pharmacy" ? "bg-emerald-600" : "bg-[#1B3B7B]"
                  }`}
                  style={{
                    width: `${
                      s.amount > 0
                        ? Math.max(6, Math.round((s.amount / maxSource) * 100))
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart 3: Doctor-Wise OPD Visits */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#102654]">
          Patient Visits by Doctor
        </h3>
        <div className="space-y-3">
          {doctors.slice(0, 6).map((d) => (
            <div key={d.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 truncate pr-2">
                  {d.name}
                </span>
                <span className="font-bold text-[#E04F5F] tabular-nums shrink-0">
                  {d.visits} pts
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E04F5F]"
                  style={{
                    width: `${
                      d.visits > 0
                        ? Math.max(8, Math.round((d.visits / maxVisits) * 100))
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
