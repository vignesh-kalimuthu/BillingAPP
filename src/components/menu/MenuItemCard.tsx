"use client";

import type { MenuItem } from "@/generated/prisma/client";

interface Props {
  item: MenuItem;
  onToggle: (item: MenuItem) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
}

export default function MenuItemCard({ item, onToggle, onEdit, onDelete }: Props) {
  const isVeg = item.category === "VEG";

  return (
    <div className={`flex items-center gap-3 px-4 py-3 transition-all ${
      !item.isActive ? "opacity-40" : ""
    }`}>
      {/* Category dot */}
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isVeg ? "bg-green-500" : "bg-amber-400"}`} />

      {/* Names */}
      <div className="flex-1 min-w-0">
        <span className="font-semibold text-gray-900 text-sm">{item.nameEn}</span>
        <span className="text-gray-400 text-xs ml-2">{item.nameTa}</span>
      </div>

      {/* Price */}
      <span className="text-sm font-semibold text-gray-500 shrink-0 w-14 text-right">
        ₹{Number(item.price).toFixed(2)}
      </span>

      {/* Toggle */}
      <button
        onClick={() => onToggle(item)}
        title={item.isActive ? "Deactivate" : "Activate"}
        className={`flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-150 ${
          item.isActive
            ? "bg-emerald-500 border-emerald-500"
            : "bg-white border-gray-300 hover:border-gray-400"
        }`}
      >
        {item.isActive && (
          <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </button>

      {/* Edit */}
      <button
        onClick={() => onEdit(item)}
        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors shrink-0"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </button>

      {/* Delete */}
      <button
        onClick={() => onDelete(item)}
        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
          <path d="M10 11v6M14 11v6"/>
        </svg>
      </button>
    </div>
  );
}
