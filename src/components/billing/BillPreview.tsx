"use client";

import { useState } from "react";
import type { OrderItem } from "./types";

interface Props {
  order: OrderItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  total: number;
  cgstPercent: number;
  sgstPercent: number;
  session: string;
  billType: "PARCEL" | "DINING";
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

type BillLang = "en" | "ta";

const SESSION: Record<string, { en: string; ta: string }> = {
  BREAKFAST: { en: "Breakfast", ta: "காலை" },
  LUNCH:     { en: "Lunch",     ta: "மதியம்" },
  DINNER:    { en: "Dinner",    ta: "இரவு" },
};

const L = {
  restaurantEn: "MURUGAN UNNAVAGAM",
  restaurantTa: "முருகன் உண்ணவகம்",
  addressEn: "Palani, Tamil Nadu",
  addressTa: "பழனி, தமிழ்நாடு",
  subtotal:  { en: "Subtotal",  ta: "உப மொத்தம்" },
  cgst:      { en: "CGST",      ta: "CGST" },
  sgst:      { en: "SGST",      ta: "SGST" },
  total:     { en: "TOTAL",     ta: "மொத்தம்" },
  each:      { en: "each",      ta: "ஒவ்வொன்றும்" },
  thanks:    { en: "Thank you! Visit again 🙏", ta: "நன்றி! மீண்டும் வாருங்கள் 🙏" },
  billNo:    { en: "Bill No",   ta: "பில் எண்" },
};

const DIVIDER = "·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·  ·";

export default function BillPreview({
  order, subtotal, cgst, sgst, total, cgstPercent, sgstPercent, session, billType, onConfirm, onClose,
}: Props) {
  const [billLang, setBillLang] = useState<BillLang>("en");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const sessionLabel = SESSION[session] ?? { en: session, ta: session };
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  const totalQty = order.reduce((s, i) => s + i.qty, 0);
  const l = (obj: { en: string; ta: string }) => billLang === "en" ? obj.en : obj.ta;

  async function handleConfirm() {
    setSaving(true);
    try {
      await onConfirm();
    } catch {
      setError("Failed to save bill. Please try again.");
      setSaving(false);
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm flex flex-col overflow-hidden max-h-[92vh]">

          {/* Modal header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h2 className="font-black text-slate-800">Bill Preview</h2>
              <p className="text-xs text-slate-400 mt-0.5">{totalQty} items · ₹{total.toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Bill language toggle */}
              <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
                <button
                  onClick={() => setBillLang("en")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                    billLang === "en"
                      ? "bg-white text-violet-700 shadow"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setBillLang("ta")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                    billLang === "ta"
                      ? "bg-white text-violet-700 shadow"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  தமிழ்
                </button>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full border border-slate-200 hover:border-slate-300 flex items-center justify-center text-slate-500 font-bold transition-all"
              >
                ×
              </button>
            </div>
          </div>

          {/* Receipt */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-5">

              {/* Restaurant header */}
              <div className="text-center space-y-0.5 mb-4">
                {billLang === "en" ? (
                  <>
                    <p className="font-black text-slate-900 text-base tracking-wide">{L.restaurantEn}</p>
                    <p className="text-xs text-slate-500">{L.restaurantTa}</p>
                  </>
                ) : (
                  <>
                    <p className="font-black text-slate-900 text-base">{L.restaurantTa}</p>
                    <p className="text-xs text-slate-500">{L.restaurantEn}</p>
                  </>
                )}
                <p className="text-xs text-slate-400">
                  {billLang === "en" ? L.addressEn : L.addressTa}
                </p>
              </div>

              <p className="text-slate-300 text-xs text-center mb-3">{DIVIDER}</p>

              {/* Bill info */}
              <div className="flex justify-between text-xs text-slate-500 mb-0.5">
                <span>{dateStr} · {timeStr}</span>
                <span className="font-semibold">{l(sessionLabel)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400 mb-3 font-mono">
                <span>{l(L.billNo)}: #PREVIEW</span>
                <span className={`font-bold px-1.5 py-0.5 rounded text-xs ${
                  billType === "PARCEL"
                    ? "bg-orange-100 text-orange-700"
                    : "bg-indigo-100 text-indigo-700"
                }`}>
                  {billType === "PARCEL" ? "📦 PARCEL" : "🍽️ DINING"}
                </span>
              </div>

              <p className="text-slate-300 text-xs text-center mb-3">{DIVIDER}</p>

              {/* Column headers */}
              <div className="flex text-xs text-slate-400 font-semibold mb-2">
                <span className="flex-1">Item</span>
                <span className="w-8 text-center">Qty</span>
                <span className="w-16 text-right">Amt</span>
              </div>

              {/* Items */}
              <div className="space-y-2.5 mb-3">
                {order.map((item) => (
                  <div key={item.menuItemId} className="flex items-start text-sm">
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="font-semibold text-slate-900 leading-tight">
                        {billLang === "en" ? item.nameEn : item.nameTa}
                      </p>
                      <p className="text-xs text-slate-400">
                        ₹{item.price.toFixed(2)} {l(L.each)}
                      </p>
                    </div>
                    <span className="w-8 text-center text-slate-600 font-bold text-sm">{item.qty}</span>
                    <span className="w-16 text-right font-bold text-slate-900 text-sm">
                      ₹{(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-slate-300 text-xs text-center mb-3">{DIVIDER}</p>

              {/* Totals */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>{l(L.subtotal)}</span>
                  <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                </div>
                {cgst > 0 && (
                  <>
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>{l(L.cgst)} @ {cgstPercent}%</span>
                      <span>₹{cgst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>{l(L.sgst)} @ {sgstPercent}%</span>
                      <span>₹{sgst.toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>

              <div className="border-t-2 border-slate-800 mt-3 pt-3 flex justify-between items-baseline">
                <span className="font-black text-slate-900 text-base">{l(L.total)}</span>
                <span className="font-black text-violet-700 text-2xl">₹{total.toFixed(2)}</span>
              </div>

              <p className="text-slate-300 text-xs text-center mt-4 mb-3">{DIVIDER}</p>

              <p className="text-center text-xs text-slate-500">{l(L.thanks)}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="p-4 border-t border-slate-100">
            {error && <p className="text-red-500 text-sm text-center font-semibold mb-3">{error}</p>}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3.5 rounded-2xl border-2 border-slate-200 text-slate-600 font-bold text-sm hover:border-slate-300 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={saving}
                className="flex-[2] py-3.5 rounded-2xl border-2 border-violet-500 text-violet-700 font-black text-sm hover:bg-violet-500 hover:text-white transition-all disabled:opacity-50 active:scale-[0.98]"
              >
                {saving ? "Saving..." : "🖨️ Save & Print"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
