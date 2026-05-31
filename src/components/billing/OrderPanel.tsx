"use client";

import type { OrderItem } from "./types";

interface Props {
  items: OrderItem[];
  cgstPercent: number;
  sgstPercent: number;
  onQtyChange: (id: string, delta: number) => void;
  onQtySet: (id: string, qty: number) => void;
  onClear: () => void;
  onCheckout: () => void;
}

const QTY_OPTIONS = Array.from({ length: 20 }, (_, i) => i + 1);

export default function OrderPanel({ items, cgstPercent, sgstPercent, onQtyChange, onQtySet, onClear, onCheckout }: Props) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const cgst     = subtotal * (cgstPercent / 100);
  const sgst     = subtotal * (sgstPercent / 100);
  const total    = subtotal + cgst + sgst;
  const totalQty = items.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-800">Order</span>
          {totalQty > 0 && (
            <span className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-1.5 py-0.5 rounded-full">
              {totalQty}
            </span>
          )}
        </div>
        {items.length > 0 && (
          <button onClick={onClear} className="text-xs text-gray-400 hover:text-red-500 transition-colors font-medium">
            Clear all
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto min-h-0 px-3 py-2">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
                <rect x="9" y="3" width="6" height="4" rx="1"/>
                <line x1="9" y1="12" x2="15" y2="12"/>
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-400">No items added</p>
            <p className="text-xs text-gray-300 mt-1">Tap items to add to order</p>
          </div>
        ) : (
          <div className="space-y-1">
            {items.map(item => (
              <div key={item.menuItemId} className="flex items-center gap-2 py-2 border-b border-gray-50 last:border-0">
                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate leading-tight">{item.nameEn}</p>
                  <p className="text-xs text-gray-400">₹{item.price.toFixed(0)} each</p>
                </div>

                {/* Qty dropdown */}
                <select
                  value={item.qty}
                  onChange={e => onQtySet(item.menuItemId, parseInt(e.target.value))}
                  className="w-14 text-sm font-semibold text-center bg-gray-50 border border-gray-200 rounded-lg py-1 focus:outline-none focus:border-indigo-400 cursor-pointer appearance-none"
                >
                  {QTY_OPTIONS.map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>

                {/* Line total */}
                <p className="w-10 text-right text-sm font-semibold text-gray-800 shrink-0">
                  ₹{(item.price * item.qty).toFixed(0)}
                </p>

                {/* Remove */}
                <button
                  onClick={() => onQtySet(item.menuItemId, 0)}
                  className="w-6 h-6 flex items-center justify-center rounded-md text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Totals + CTA */}
      <div className="border-t border-gray-100 px-4 py-3">
        {items.length > 0 && (
          <div className="space-y-1.5 mb-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium text-gray-700">₹{subtotal.toFixed(2)}</span>
            </div>
            {cgst > 0 && (
              <>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>CGST {cgstPercent}%</span><span>₹{cgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>SGST {sgstPercent}%</span><span>₹{sgst.toFixed(2)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between pt-1.5 border-t border-gray-100">
              <span className="font-semibold text-gray-900 text-sm">Total</span>
              <span className="font-bold text-indigo-600 text-base">₹{total.toFixed(2)}</span>
            </div>
          </div>
        )}

        <button
          onClick={onCheckout}
          disabled={items.length === 0}
          className="w-full py-3 rounded-xl border-2 border-indigo-500 text-indigo-600 font-semibold text-sm hover:bg-indigo-500 hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="6 9 6 2 18 2 18 9"/>
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
            <rect x="6" y="14" width="12" height="8"/>
          </svg>
          Preview & Print Bill
        </button>
      </div>
    </div>
  );
}
