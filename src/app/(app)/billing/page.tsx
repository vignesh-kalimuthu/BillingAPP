"use client";

import { useState, useEffect, useCallback } from "react";
import type { MenuItem } from "@/generated/prisma/client";
import type { OrderItem } from "@/components/billing/types";
import ItemGrid from "@/components/billing/ItemGrid";
import OrderPanel from "@/components/billing/OrderPanel";
import BillPreview from "@/components/billing/BillPreview";
import BillSuccess from "@/components/billing/BillSuccess";
import { queueBill } from "@/lib/offlineDb";
import { syncPendingBills } from "@/lib/syncBills";

type SK = "BREAKFAST" | "LUNCH" | "DINNER";

const SESSIONS = [
  {
    key: "BREAKFAST" as SK, label: "Breakfast", sub: "காலை", time: "6:00 AM – 11:00 AM",
    color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200",
    activeBg: "bg-amber-600", activeText: "text-white",
    dot: "bg-amber-500",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        <circle cx="12" cy="12" r="4"/>
      </svg>
    ),
  },
  {
    key: "LUNCH" as SK, label: "Lunch", sub: "மதியம்", time: "11:00 AM – 4:00 PM",
    color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200",
    activeBg: "bg-emerald-600", activeText: "text-white",
    dot: "bg-emerald-500",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="5"/>
        <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
        <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
      </svg>
    ),
  },
  {
    key: "DINNER" as SK, label: "Dinner", sub: "இரவு", time: "7:00 PM – 10:00 PM",
    color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200",
    activeBg: "bg-indigo-600", activeText: "text-white",
    dot: "bg-indigo-500",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
      </svg>
    ),
  },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

type BillType = "PARCEL" | "DINING";

interface Settings { cgstPercent: number; sgstPercent: number }
interface SuccessData { billId: string; billNumber: number; total: number; billType: BillType; tokenNumber?: number }

export default function BillingPage() {
  const [selected, setSelected] = useState<SK | null>(null);
  const [billType, setBillType] = useState<BillType>("DINING");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [order, setOrder] = useState<OrderItem[]>([]);
  const [settings, setSettings] = useState<Settings>({ cgstPercent: 2.5, sgstPercent: 2.5 });
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [success, setSuccess] = useState<SuccessData | null>(null);

  useEffect(() => {
    fetch("/api/settings").then(r => r.json())
      .then(s => { if (s) setSettings({ cgstPercent: Number(s.cgstPercent), sgstPercent: Number(s.sgstPercent) }); })
      .catch(() => {});
  }, []);

  const loadMenu = useCallback(async (session: SK) => {
    setLoading(true);
    const res = await fetch(`/api/menu?session=${session}`);
    const data: MenuItem[] = await res.json();
    setItems(data.filter(i => i.isActive));
    setLoading(false);
  }, []);

  function selectSession(s: SK) { setSelected(s); setOrder([]); loadMenu(s); }

  function handleTap(item: MenuItem) {
    setOrder(prev => {
      if (prev.find(o => o.menuItemId === item.id)) return prev;
      return [...prev, { menuItemId: item.id, nameTa: item.nameTa, nameEn: item.nameEn, price: Number(item.price), qty: 1, category: item.category as "VEG" | "EGG" }];
    });
  }

  function handleQty(id: string, d: number) {
    setOrder(prev => prev.map(o => o.menuItemId === id ? { ...o, qty: o.qty + d } : o).filter(o => o.qty > 0));
  }

  function handleQtySet(id: string, qty: number) {
    if (qty === 0) setOrder(prev => prev.filter(o => o.menuItemId !== id));
    else setOrder(prev => prev.map(o => o.menuItemId === id ? { ...o, qty } : o));
  }

  const subtotal = order.reduce((s, i) => s + i.price * i.qty, 0);
  const cgst = subtotal * (settings.cgstPercent / 100);
  const sgst = subtotal * (settings.sgstPercent / 100);
  const total = subtotal + cgst + sgst;

  async function confirmBill() {
    const payload = {
      session: selected!, cashPaid: total, changeGiven: 0,
      subtotal, cgst, sgst, total, billType,
      items: order.map(o => ({ menuItemId: o.menuItemId, itemNameEn: o.nameEn, itemNameTa: o.nameTa, quantity: o.qty, priceAtTime: o.price, lineTotal: o.price * o.qty })),
    };

    let billId: string, billNumber: number, tokenNumber: number | undefined;

    if (navigator.onLine) {
      const res = await fetch("/api/bills", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error();
      const bill = await res.json();
      billId = bill.id;
      billNumber = bill.billNumber;
      tokenNumber = bill.tokenNumber ?? undefined;
      fetch("/api/print", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ billId }) }).catch(() => {});
      window.print();
    } else {
      const tempId = `offline-${Date.now()}`;
      await queueBill({ tempId, payload, createdAt: Date.now() });
      billId = tempId;
      billNumber = 0;
      tokenNumber = undefined;
    }

    syncPendingBills().catch(() => {});
    setShowPreview(false);
    setSuccess({ billId, billNumber, total, billType, tokenNumber });
  }

  const activeSession = SESSIONS.find(s => s.key === selected);

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col bg-gray-50">

      {!selected ? (
        /* ── Session picker ── */
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="mb-10 text-center">
            <h1 className="text-2xl font-bold text-gray-900">{getGreeting()}</h1>
            <p className="text-sm text-gray-400 mt-1">Select a session to start billing</p>
          </div>

          <div className="w-full max-w-lg space-y-3">
            {SESSIONS.map(s => (
              <button key={s.key} onClick={() => selectSession(s.key)}
                className="group w-full flex items-center gap-4 bg-white border border-gray-200 hover:border-gray-300 hover:shadow-md rounded-xl px-5 py-4 text-left transition-all shadow-sm">
                <div className={`w-10 h-10 rounded-xl ${s.bg} ${s.border} border flex items-center justify-center ${s.color} shrink-0`}>
                  {s.icon}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-base">{s.label}
                    <span className="text-gray-400 font-normal text-sm ml-2">{s.sub}</span>
                  </p>
                  <p className="text-sm text-gray-400">{s.time}</p>
                </div>
                <svg className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* ── Billing view ── */
        <div className="flex-1 flex flex-col min-h-0">

          {/* Top bar */}
          <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-2">
            <button onClick={() => { setSelected(null); setOrder([]); }}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 pr-3 border-r border-gray-200 transition-colors mr-1">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
              Sessions
            </button>

            {SESSIONS.map(s => {
              const active = selected === s.key;
              return (
                <button key={s.key} onClick={() => selectSession(s.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    active ? `${s.activeBg} ${s.activeText}` : `text-gray-500 hover:bg-gray-100`
                  }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white/80" : s.dot}`} />
                  {s.label}
                </button>
              );
            })}

            {/* Parcel / Dining toggle */}
            <div className="ml-auto flex items-center bg-gray-100 rounded-lg p-0.5 gap-0.5">
              <button
                onClick={() => setBillType("DINING")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  billType === "DINING"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 17l4-8 4 4 4-6 4 10"/>
                </svg>
                Dining
              </button>
              <button
                onClick={() => setBillType("PARCEL")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  billType === "PARCEL"
                    ? "bg-white text-orange-700 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                </svg>
                Parcel
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 flex min-h-0 overflow-hidden">

            {/* Menu grid */}
            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-white rounded-xl h-32 animate-pulse border border-gray-100" />
                  ))}
                </div>
              ) : (
                <ItemGrid items={items} order={order} onTap={handleTap} session={selected} />
              )}
            </div>

            {/* Order panel */}
            <div className="w-72 xl:w-80 bg-white border-l border-gray-200 flex flex-col min-h-0 shrink-0">
              <OrderPanel items={order} cgstPercent={settings.cgstPercent} sgstPercent={settings.sgstPercent}
                onQtyChange={handleQty} onQtySet={handleQtySet} onClear={() => setOrder([])} onCheckout={() => setShowPreview(true)} />
            </div>
          </div>
        </div>
      )}

      {showPreview && selected && (
        <BillPreview order={order} subtotal={subtotal} cgst={cgst} sgst={sgst} total={total}
          cgstPercent={settings.cgstPercent} sgstPercent={settings.sgstPercent}
          session={selected} billType={billType}
          onConfirm={confirmBill} onClose={() => setShowPreview(false)} />
      )}

      {success && (
        <BillSuccess
          billNumber={success.billNumber}
          total={success.total}
          change={0}
          billType={success.billType}
          tokenNumber={success.tokenNumber}
          onNewBill={() => { setSuccess(null); setOrder([]); setSelected(null); setBillType("DINING"); }}
        />
      )}
    </div>
  );
}
