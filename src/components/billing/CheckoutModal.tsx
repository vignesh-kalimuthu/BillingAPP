"use client";

import { useState } from "react";
import type { OrderItem } from "./types";
import { useLang } from "@/lib/lang";

interface Props {
  order: OrderItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  total: number;
  cgstPercent: number;
  sgstPercent: number;
  session: string;
  onConfirm: (cashPaid: number) => Promise<void>;
  onClose: () => void;
}

const QUICK_CASH = [50, 100, 200, 500];

export default function CheckoutModal({
  order, subtotal, cgst, sgst, total, cgstPercent, sgstPercent, onConfirm, onClose,
}: Props) {
  const { t } = useLang();
  const [cashInput, setCashInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const cashPaid = parseFloat(cashInput) || 0;
  const change = cashPaid - total;
  const isEnough = cashPaid >= total;

  function handleKey(key: string) {
    setError("");
    if (key === "." && cashInput.includes(".")) return;
    if (cashInput.length >= 8) return;
    setCashInput((prev) => prev + key);
  }

  function handleDelete() {
    setCashInput((prev) => prev.slice(0, -1));
    setError("");
  }

  async function handleConfirm() {
    if (!isEnough) { setError(t("போதுமான பணம் இல்லை", "Insufficient amount")); return; }
    setSaving(true);
    try {
      await onConfirm(cashPaid);
    } catch {
      setError(t("Bill save ஆகவில்லை. மீண்டும் முயற்சிக்கவும்.", "Failed to save. Please try again."));
      setSaving(false);
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-br from-emerald-800 to-emerald-600 px-6 py-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-emerald-200 text-xs font-semibold uppercase tracking-wider mb-1">
                  {t("செலுத்த வேண்டியது", "Amount Due")}
                </p>
                <p className="text-white text-5xl font-black tracking-tight">
                  ₹{total.toFixed(2)}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-lg font-bold transition-colors"
              >
                ×
              </button>
            </div>
            <div className="flex gap-3 mt-4 text-xs text-emerald-100 bg-emerald-900/30 rounded-xl px-3 py-2">
              <span>{order.reduce((s, i) => s + i.qty, 0)} items</span>
              <span>·</span>
              <span>Sub ₹{subtotal.toFixed(2)}</span>
              {cgst > 0 && <><span>·</span><span>GST ₹{(cgst + sgst).toFixed(2)}</span></>}
            </div>
          </div>

          <div className="p-5">
            {/* Cash label */}
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              {t("கொடுத்த பணம்", "Cash Received")}
            </p>

            {/* Cash display */}
            <div className={`flex items-center gap-2 border-2 rounded-2xl px-4 py-3 mb-3 transition-colors ${
              cashPaid > 0 && !isEnough ? "border-red-300 bg-red-50"
              : cashPaid >= total ? "border-emerald-400 bg-emerald-50"
              : "border-gray-200 bg-gray-50"
            }`}>
              <span className="text-gray-400 font-black text-2xl">₹</span>
              <span className={`text-3xl font-black flex-1 ${cashPaid > 0 && !isEnough ? "text-red-600" : "text-gray-900"}`}>
                {cashInput || "0"}
              </span>
              {cashPaid > 0 && (
                <span className={`text-lg font-black ${isEnough ? "text-emerald-600" : "text-red-500"}`}>
                  {isEnough ? "✓" : "✗"}
                </span>
              )}
            </div>

            {/* Quick cash */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {QUICK_CASH.map((amt) => (
                <button
                  key={amt}
                  onClick={() => { setCashInput(String(amt)); setError(""); }}
                  className={`py-2.5 rounded-xl text-sm font-black border-2 transition-all ${
                    cashPaid === amt
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                      : "border-gray-200 text-gray-700 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {["1","2","3","4","5","6","7","8","9",".","0","⌫"].map((k) => (
                <button
                  key={k}
                  onClick={() => k === "⌫" ? handleDelete() : handleKey(k)}
                  className={`h-12 rounded-xl font-bold text-lg transition-all active:scale-95 ${
                    k === "⌫"
                      ? "bg-red-50 border-2 border-red-100 text-red-500 hover:bg-red-100"
                      : "bg-gray-50 border-2 border-gray-100 text-gray-800 hover:bg-emerald-50 hover:border-emerald-200"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Change */}
            {isEnough && cashPaid > 0 && (
              <div className="flex justify-between items-center bg-emerald-50 border-2 border-emerald-200 rounded-2xl px-4 py-3 mb-4">
                <p className="text-sm font-semibold text-emerald-700">
                  {t("திரும்ப கொடுக்கவும்", "Change to Return")}
                </p>
                <span className="text-2xl font-black text-emerald-700">₹{change.toFixed(2)}</span>
              </div>
            )}

            {error && <p className="text-red-500 text-sm text-center font-semibold mb-3">{error}</p>}

            {/* Confirm */}
            <button
              onClick={handleConfirm}
              disabled={!isEnough || saving}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-black text-base shadow-lg shadow-green-200 transition-all disabled:opacity-40 disabled:shadow-none active:scale-[0.98]"
            >
              {saving ? t("சேமிக்கிறோம்...", "Saving...") : "🖨️ Print & Save Bill"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
