"use client";

interface DeptStat {
  department: string;
  count: number;
}

export function RevenueTrendChart() {
  // Representative 14-point revenue curve (₹ thousands)
  const points = [18, 24, 21, 29, 34, 28, 42, 37, 31, 45, 39, 48, 44, 52];
  const max = 60;
  const w = 480;
  const h = 150;
  const coords = points.map((v, i) => {
    const x = Math.round((i / (points.length - 1)) * (w - 20) + 10);
    const y = Math.round(h - 15 - (v / max) * (h - 30));
    return { x, y };
  });

  const linePath = coords.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x},${h - 15} L${coords[0].x},${h - 15} Z`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-heading font-semibold text-sm text-slate-900">
            OPD &amp; IPD Collection — Last 14 Days
          </h3>
          <p className="text-xs text-slate-500">
            Cash, UPI &amp; Card collections overview (sample trend until Phase 2 Billing)
          </p>
        </div>
        <span className="text-xs font-semibold text-[#1B3B7B] bg-[#1B3B7B]/10 px-2.5 py-1 rounded-full">
          ₹4.85L / mo
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40 overflow-visible">
        <defs>
          <linearGradient id="navyArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B3B7B" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1B3B7B" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((r) => (
          <line
            key={r}
            x1="10"
            y1={Math.round(h - 15 - r * (h - 30))}
            x2={w - 10}
            y2={Math.round(h - 15 - r * (h - 30))}
            stroke="#E2E8F0"
            strokeDasharray="3 3"
          />
        ))}
        <path d={areaPath} fill="url(#navyArea)" />
        <path d={linePath} fill="none" stroke="#1B3B7B" strokeWidth="2.5" strokeLinecap="round" />
        {coords.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="3" fill="#E04F5F" stroke="#fff" strokeWidth="1.5" />
        ))}
      </svg>
    </div>
  );
}

export function DepartmentBarsChart({ data }: { data: DeptStat[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-heading font-semibold text-sm text-slate-900">
            Today&apos;s OPD by Department
          </h3>
          <p className="text-xs text-slate-500">Live token distribution across specialties</p>
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 items-end h-36 pt-4">
        {data.map((d) => {
          const pct = Math.max(12, Math.round((d.count / max) * 100));
          return (
            <div key={d.department} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                {d.count}
              </span>
              <div className="w-full max-w-[34px] bg-slate-100 rounded-t-lg h-24 flex items-end overflow-hidden">
                <div
                  className="w-full bg-gradient-to-t from-[#1B3B7B] to-[#E04F5F] rounded-t-lg transition-all"
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500 text-center line-clamp-1">
                {d.department.split(" ")[0]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
