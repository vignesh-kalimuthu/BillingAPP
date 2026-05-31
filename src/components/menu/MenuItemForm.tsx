"use client";

import { useState, useEffect } from "react";
import type { MenuItem } from "@/generated/prisma/client";

type SessionKey = "BREAKFAST" | "LUNCH" | "DINNER";
type CategoryKey = "VEG" | "EGG";

interface Props {
  item: MenuItem | null;
  defaultSession: SessionKey;
  onSave: (data: Partial<MenuItem>) => Promise<void>;
  onClose: () => void;
}

const SESSIONS: { key: SessionKey; label: string; sub: string; active: string }[] = [
  { key: "BREAKFAST", label: "Breakfast", sub: "காலை",  active: "border-amber-400 bg-amber-50 text-amber-700" },
  { key: "LUNCH",     label: "Lunch",     sub: "மதியம்", active: "border-emerald-400 bg-emerald-50 text-emerald-700" },
  { key: "DINNER",    label: "Dinner",    sub: "இரவு",  active: "border-indigo-400 bg-indigo-50 text-indigo-700" },
];

export default function MenuItemForm({ item, defaultSession, onSave, onClose }: Props) {
  const [nameEn, setNameEn] = useState("");
  const [nameTa, setNameTa] = useState("");
  const [price, setPrice] = useState("");
  const [session, setSession] = useState<SessionKey>(defaultSession);
  const [category, setCategory] = useState<CategoryKey>("VEG");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (item) {
      setNameEn(item.nameEn);
      setNameTa(item.nameTa);
      setPrice(String(Number(item.price)));
      setSession(item.session as SessionKey);
      setCategory(item.category as CategoryKey);
    }
  }, [item]);

  function validate() {
    const errs: Record<string, string> = {};
    if (!nameEn.trim()) errs.nameEn = "English name is required";
    if (!nameTa.trim()) errs.nameTa = "Tamil name is required";
    const p = parseFloat(price);
    if (isNaN(p) || p <= 0) errs.price = "Enter a valid price";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    await onSave({ nameEn, nameTa, price: parseFloat(price) as unknown as MenuItem["price"], session, category });
    setSaving(false);
  }

  const inputClass = (err?: string) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 ${
      err ? "border-red-300 bg-red-50" : "border-gray-200 hover:border-gray-300"
    }`;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {item ? "Edit Item" : "Add New Item"}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {item ? `Editing "${item.nameEn}"` : "Add a new menu item"}
            </p>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {/* English Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              English Name <span className="text-red-500">*</span>
            </label>
            <input type="text" value={nameEn} placeholder="e.g. Idli"
              onChange={e => { setNameEn(e.target.value); setErrors(p => ({ ...p, nameEn: "" })); }}
              className={inputClass(errors.nameEn)} />
            {errors.nameEn && <p className="text-red-500 text-xs mt-1">{errors.nameEn}</p>}
          </div>

          {/* Tamil Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tamil Name <span className="text-red-500">*</span>
            </label>
            <input type="text" value={nameTa} placeholder="e.g. இட்லி"
              onChange={e => { setNameTa(e.target.value); setErrors(p => ({ ...p, nameTa: "" })); }}
              className={inputClass(errors.nameTa)} />
            {errors.nameTa && <p className="text-red-500 text-xs mt-1">{errors.nameTa}</p>}
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Price <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">₹</span>
              <input type="number" min="0" step="0.50" value={price} placeholder="0.00"
                onChange={e => { setPrice(e.target.value); setErrors(p => ({ ...p, price: "" })); }}
                className={`pl-8 ${inputClass(errors.price)}`} />
            </div>
            {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
          </div>

          {/* Session */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session</label>
            <div className="grid grid-cols-3 gap-2">
              {SESSIONS.map(s => (
                <button key={s.key} type="button" onClick={() => setSession(s.key)}
                  className={`py-2.5 rounded-xl text-xs font-semibold border-2 transition-all ${
                    session === s.key ? s.active : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}>
                  <p>{s.label}</p>
                  <p className="font-normal opacity-60 text-xs">{s.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setCategory("VEG")}
                className={`py-2.5 rounded-xl text-sm font-semibold border-2 transition-all flex items-center justify-center gap-2 ${
                  category === "VEG" ? "border-green-400 bg-green-50 text-green-700" : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}>
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Veg
              </button>
              <button type="button" onClick={() => setCategory("EGG")}
                className={`py-2.5 rounded-xl text-sm font-semibold border-2 transition-all flex items-center justify-center gap-2 ${
                  category === "EGG" ? "border-amber-400 bg-amber-50 text-amber-700" : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}>
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Egg
              </button>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex gap-3">
          <button type="button" onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving}
            className="flex-1 py-2.5 rounded-xl border-2 border-indigo-500 text-indigo-600 font-semibold text-sm hover:bg-indigo-500 hover:text-white transition-all disabled:opacity-50">
            {saving ? "Saving..." : item ? "Save Changes" : "Add Item"}
          </button>
        </div>
      </div>
    </>
  );
}
