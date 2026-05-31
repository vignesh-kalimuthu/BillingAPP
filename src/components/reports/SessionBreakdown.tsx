"use client";

interface SessionData {
  session: string;
  billCount: number;
  total: number;
  subtotal: number;
  gst: number;
}

interface Props { data: SessionData[] }

const META: Record<string, { label: string; sub: string; accent: string; bar: string; bg: string; border: string }> = {
  BREAKFAST: { label: "Breakfast", sub: "காலை", accent: "text-amber-700",   bar: "bg-amber-500",   bg: "bg-amber-50",   border: "border-amber-100" },
  LUNCH:     { label: "Lunch",     sub: "மதியம்", accent: "text-emerald-700", bar: "bg-emerald-500", bg: "bg-emerald-50", border: "border-emerald-100" },
  DINNER:    { label: "Dinner",    sub: "இரவு",  accent: "text-indigo-700",  bar: "bg-indigo-500",  bg: "bg-indigo-50",  border: "border-indigo-100" },
};

const SESSION_ICONS: Record<string, React.ReactNode> = {
  BREAKFAST: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>,
  LUNCH:     <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  DINNER:    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
};

export default function SessionBreakdown({ data }: Props) {
  const maxTotal = Math.max(...data.map(d => d.total), 1);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900 text-sm">Session Breakdown</h3>
        <p className="text-xs text-gray-400 mt-0.5">Revenue by session today</p>
      </div>
      <div className="space-y-3">
        {data.map(s => {
          const m = META[s.session];
          if (!m) return null;
          const pct = (s.total / maxTotal) * 100;
          return (
            <div key={s.session} className={`rounded-lg border p-4 ${m.bg} ${m.border}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 bg-white/80 rounded-lg flex items-center justify-center ${m.accent}`}>
                    {SESSION_ICONS[s.session]}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${m.accent}`}>{m.label}</p>
                    <p className="text-xs text-gray-400">{m.sub}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-base font-bold ${m.accent}`}>₹{s.total.toFixed(2)}</p>
                  <p className="text-xs text-gray-400">{s.billCount} {s.billCount === 1 ? "bill" : "bills"}</p>
                </div>
              </div>
              <div className="h-1 bg-white/70 rounded-full overflow-hidden">
                <div className={`h-full ${m.bar} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
              </div>
              {s.gst > 0 && (
                <p className="text-xs text-gray-400 mt-2">Subtotal ₹{s.subtotal.toFixed(2)} · GST ₹{s.gst.toFixed(2)}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
