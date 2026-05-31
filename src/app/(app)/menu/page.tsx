"use client";

import { useState, useEffect, useCallback } from "react";
import type { MenuItem } from "@/generated/prisma/client";
import MenuItemCard from "@/components/menu/MenuItemCard";
import MenuItemForm from "@/components/menu/MenuItemForm";

type SessionTab = "BREAKFAST" | "LUNCH" | "DINNER";

const SESSIONS: { key: SessionTab; label: string; sub: string; dot: string; active: string }[] = [
  { key: "BREAKFAST", label: "Breakfast", sub: "காலை", dot: "bg-amber-500",   active: "border-amber-400 bg-amber-50 text-amber-700" },
  { key: "LUNCH",     label: "Lunch",     sub: "மதியம்", dot: "bg-emerald-500", active: "border-emerald-400 bg-emerald-50 text-emerald-700" },
  { key: "DINNER",    label: "Dinner",    sub: "இரவு",  dot: "bg-indigo-500",  active: "border-indigo-400 bg-indigo-50 text-indigo-700" },
];

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState<SessionTab>("BREAKFAST");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/menu");
    setItems(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  function showToast(msg: string, type: "success" | "error" = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleToggle(item: MenuItem) {
    const res = await fetch(`/api/menu/${item.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, isActive: !i.isActive } : i));
      showToast(item.isActive ? "Item deactivated" : "Item activated");
    }
  }

  async function handleDelete(item: MenuItem) {
    if (!confirm(`Delete "${item.nameEn}"?`)) return;
    const res = await fetch(`/api/menu/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems(prev => prev.filter(i => i.id !== item.id));
      showToast("Item deleted");
    } else {
      const err = await res.json();
      showToast(err.error ?? "Delete failed", "error");
    }
  }

  async function handleFormSave(data: Partial<MenuItem>) {
    if (editItem) {
      const res = await fetch(`/api/menu/${editItem.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      });
      if (res.ok) { await fetchItems(); showToast("Item updated"); setShowForm(false); setEditItem(null); }
      else showToast("Update failed", "error");
    } else {
      const res = await fetch("/api/menu", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, session: activeTab }),
      });
      if (res.ok) { await fetchItems(); showToast("Item added"); setShowForm(false); }
      else showToast("Failed to add item", "error");
    }
  }

  const tabItems    = items.filter(i => i.session === activeTab);
  const vegCount    = tabItems.filter(i => i.category === "VEG").length;
  const eggCount    = tabItems.filter(i => i.category === "EGG").length;
  const activeCount = tabItems.filter(i => i.isActive).length;

  return (
    <div className="w-full max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage your restaurant menu items</p>
        </div>
        <button
          onClick={() => { setEditItem(null); setShowForm(true); }}
          className="flex items-center gap-2 border-2 border-indigo-500 text-indigo-600 hover:bg-indigo-500 hover:text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-all">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Item
        </button>
      </div>

      {/* Session tabs */}
      <div className="flex gap-2 mb-5">
        {SESSIONS.map(s => {
          const count = items.filter(i => i.session === s.key).length;
          const isActive = activeTab === s.key;
          return (
            <button key={s.key} onClick={() => setActiveTab(s.key)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-semibold text-sm border-2 transition-all ${
                isActive ? s.active : "border-gray-200 text-gray-500 bg-white hover:border-gray-300"
              }`}>
              <span className={`w-2 h-2 rounded-full ${isActive ? s.dot : "bg-gray-300"}`} />
              <span>{s.label}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${isActive ? "bg-white/60" : "bg-gray-100"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-4 mb-4 px-1 text-sm text-gray-500">
        <span><span className="font-semibold text-gray-800">{tabItems.length}</span> items</span>
        <span className="w-px h-4 bg-gray-200" />
        <span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" />{vegCount} Veg</span>
          {eggCount > 0 && <span className="ml-2 inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />{eggCount} Egg</span>}
        </span>
        <span className="w-px h-4 bg-gray-200" />
        <span><span className="font-semibold text-emerald-600">{activeCount}</span> active</span>
      </div>

      {/* List */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse bg-gray-50 first:rounded-t-xl last:rounded-b-xl" />
          ))}
        </div>
      ) : tabItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/>
            </svg>
          </div>
          <p className="font-semibold text-gray-600">No items yet</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Item" to add menu items for this session</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Column headers */}
          <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            <span className="w-2.5 shrink-0" />
            <span className="flex-1">Item</span>
            <span className="w-14 text-right">Price</span>
            <span className="w-9 text-center">On</span>
            <span className="w-7" />
            <span className="w-7" />
          </div>
          {/* Rows */}
          <div className="divide-y divide-gray-100">
            {tabItems.map(item => (
              <MenuItemCard key={item.id} item={item} onToggle={handleToggle} onEdit={i => { setEditItem(i); setShowForm(true); }} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      )}

      {showForm && (
        <MenuItemForm item={editItem} defaultSession={activeTab} onSave={handleFormSave}
          onClose={() => { setShowForm(false); setEditItem(null); }} />
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white transition-all ${
          toast.type === "success" ? "bg-emerald-600" : "bg-red-500"
        }`}>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            {toast.type === "success" ? <polyline points="20 6 9 17 4 12"/> : <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
          </svg>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
