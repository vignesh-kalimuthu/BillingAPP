"use client";

import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import StatCard from "@/components/reports/StatCard";
import WeeklyChart from "@/components/reports/WeeklyChart";
import SessionBreakdown from "@/components/reports/SessionBreakdown";
import TopItems from "@/components/reports/TopItems";

interface ReportData {
  date: string;
  dayTotal: number;
  dayBillCount: number;
  dayGst: number;
  sessionBreakdown: { session: string; billCount: number; total: number; subtotal: number; gst: number }[];
  dailyTotals: { date: string; total: number }[];
  topItems: { nameTa: string; nameEn: string; qty: number; revenue: number }[];
}

function toDateInput(d: Date) { return d.toISOString().split("T")[0]; }

const ICONS = {
  revenue: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  bills:   <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/></svg>,
  morning: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2"/></svg>,
  noon:    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>,
};

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(toDateInput(new Date()));
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = useCallback(async (date: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports?date=${date}&range=week`);
      setData(await res.json());
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchReport(selectedDate); }, [selectedDate, fetchReport]);

  function goDay(delta: number) {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(toDateInput(d));
  }

  const isToday = selectedDate === toDateInput(new Date());
  const breakfast = data?.sessionBreakdown.find(s => s.session === "BREAKFAST");
  const lunch = data?.sessionBreakdown.find(s => s.session === "LUNCH");

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-400 mt-0.5">Daily sales summary and trends</p>
        </div>

        {/* Date nav */}
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button onClick={() => goDay(-1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <input type="date" value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            max={toDateInput(new Date())}
            className="text-sm font-semibold text-gray-900 bg-transparent focus:outline-none px-2 cursor-pointer" />
          <button onClick={() => goDay(1)} disabled={isToday}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors disabled:opacity-30">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          </button>
          {!isToday && (
            <button onClick={() => setSelectedDate(toDateInput(new Date()))}
              className="text-xs font-semibold text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors border-l border-gray-200 ml-1">
              Today
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 h-24 animate-pulse" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Day Revenue" value={`₹${data.dayTotal.toFixed(2)}`} color="indigo" icon={ICONS.revenue} />
            <StatCard label="Total Bills"
              value={String(data.dayBillCount)}
              sub={data.dayBillCount > 0 ? `Avg ₹${(data.dayTotal / data.dayBillCount).toFixed(2)}` : undefined}
              color="gray" icon={ICONS.bills} />
            <StatCard label="Breakfast Revenue"
              value={`₹${(breakfast?.total ?? 0).toFixed(2)}`}
              sub={`${breakfast?.billCount ?? 0} bills`}
              color="amber" icon={ICONS.morning} />
            <StatCard label="Lunch Revenue"
              value={`₹${(lunch?.total ?? 0).toFixed(2)}`}
              sub={`${lunch?.billCount ?? 0} bills`}
              color="green" icon={ICONS.noon} />
          </div>

          {/* GST summary */}
          {data.dayGst > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">GST Collected Today</p>
                <p className="text-xs text-slate-500">Total CGST + SGST</p>
              </div>
              <p className="text-xl font-bold text-slate-800">₹{data.dayGst.toFixed(2)}</p>
            </div>
          )}

          {/* Chart + Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <WeeklyChart data={data.dailyTotals} />
            <SessionBreakdown data={data.sessionBreakdown} />
          </div>

          {/* Top items */}
          <TopItems items={data.topItems} />

          {/* No data */}
          {data.dayBillCount === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
                  <rect x="9" y="3" width="6" height="4" rx="1"/>
                </svg>
              </div>
              <p className="font-semibold text-gray-600">No bills on {format(new Date(selectedDate + "T00:00:00"), "dd MMM yyyy")}</p>
              <p className="text-sm text-gray-400 mt-1">No transactions were recorded for this date</p>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
