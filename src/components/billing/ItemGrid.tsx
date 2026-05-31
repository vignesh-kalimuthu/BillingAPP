"use client";

import type { MenuItem } from "@/generated/prisma/client";
import type { OrderItem } from "./types";

interface Props {
  items: MenuItem[];
  order: OrderItem[];
  onTap: (item: MenuItem) => void;
  session: "BREAKFAST" | "LUNCH" | "DINNER" | null;
}

const THEME = {
  BREAKFAST: { badge: "bg-amber-500",   border: "border-amber-400",   price: "text-amber-600",   bar: "bg-amber-500"   },
  LUNCH:     { badge: "bg-emerald-500", border: "border-emerald-400", price: "text-emerald-600", bar: "bg-emerald-500" },
  DINNER:    { badge: "bg-indigo-500",  border: "border-indigo-400",  price: "text-indigo-600",  bar: "bg-indigo-500"  },
};

export default function ItemGrid({ items, order, onTap, session }: Props) {
  const orderMap = new Map(order.map(o => [o.menuItemId, o.qty]));
  const th = session ? THEME[session] : THEME.BREAKFAST;

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-sm text-gray-400">No items for this session</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
      {items.map(item => {
        const qty   = orderMap.get(item.id) ?? 0;
        const sel   = qty > 0;
        const isEgg = item.category === "EGG";

        return (
          <button
            key={item.id}
            onClick={() => !sel && onTap(item)}
            disabled={sel}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-all ${
              sel
                ? `bg-white ${th.border} border-2 cursor-default`
                : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm active:scale-[0.98] cursor-pointer border"
            }`}
          >
            {/* Veg / Egg color dot */}
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isEgg ? "bg-amber-400" : "bg-green-500"}`} />

            {/* Names — English + Tamil stacked */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-base leading-tight truncate">{item.nameEn}</p>
              <p className="text-sm text-gray-600 leading-tight truncate mt-0.5">{item.nameTa}</p>
            </div>

            {/* Price — subtle */}
            <span className={`text-xs shrink-0 ${sel ? th.price : "text-gray-400"}`}>
              ₹{Number(item.price).toFixed(0)}
            </span>

            {/* Qty badge or + button */}
            {sel ? (
              <span className={`w-6 h-6 ${th.badge} text-white text-xs font-black rounded-full flex items-center justify-center shrink-0`}>
                {qty}
              </span>
            ) : (
              <span className="w-6 h-6 border border-gray-200 rounded-full flex items-center justify-center shrink-0 group-hover:border-gray-300">
                <svg className="w-3 h-3 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
