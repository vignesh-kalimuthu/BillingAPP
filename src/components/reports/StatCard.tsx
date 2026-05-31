"use client";

interface Props {
  label: string;
  value: string;
  sub?: string;
  color?: "indigo" | "green" | "amber" | "gray";
  icon: React.ReactNode;
}

const colors = {
  indigo: { card: "bg-indigo-50 border-indigo-100", text: "text-indigo-700", val: "text-indigo-700" },
  green:  { card: "bg-emerald-50 border-emerald-100", text: "text-emerald-700", val: "text-emerald-700" },
  amber:  { card: "bg-amber-50 border-amber-100",   text: "text-amber-700",   val: "text-amber-700" },
  gray:   { card: "bg-gray-50 border-gray-200",     text: "text-gray-500",    val: "text-gray-900" },
};

export default function StatCard({ label, value, sub, color = "gray", icon }: Props) {
  const c = colors[color];
  return (
    <div className={`rounded-xl border p-5 ${c.card}`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
        <div className={`w-8 h-8 rounded-lg bg-white/70 flex items-center justify-center ${c.text}`}>
          {icon}
        </div>
      </div>
      <p className={`text-2xl font-black tracking-tight ${c.val}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1 font-medium">{sub}</p>}
    </div>
  );
}
