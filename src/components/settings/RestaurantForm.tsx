"use client";

import { useState } from "react";

interface Props {
  initial: {
    restaurantNameTa: string;
    restaurantNameEn: string;
    address: string;
    city: string;
    gstin: string;
    cgstPercent: number;
    sgstPercent: number;
    thankYouMsgTa: string;
    thankYouMsgEn: string;
  };
  onSave: (data: Partial<Props["initial"]>) => Promise<void>;
}

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 hover:border-gray-300 transition-colors";
const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

export default function RestaurantForm({ initial, onSave }: Props) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function set(key: keyof typeof form, value: string | number) {
    setForm(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    await onSave(form);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const totalGst = (form.cgstPercent + form.sgstPercent).toFixed(1);

  return (
    <div className="space-y-4 max-w-2xl">

      {/* Restaurant Details */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Restaurant Details</h3>
          <p className="text-xs text-gray-400 mt-0.5">Basic information shown on bills</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>English Name</label>
            <input value={form.restaurantNameEn} onChange={e => set("restaurantNameEn", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Tamil Name <span className="text-gray-400 font-normal">(தமிழ் பெயர்)</span></label>
            <input value={form.restaurantNameTa} onChange={e => set("restaurantNameTa", e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Address</label>
            <input value={form.address} onChange={e => set("address", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>City</label>
            <input value={form.city} onChange={e => set("city", e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>GSTIN</label>
          <input value={form.gstin} onChange={e => set("gstin", e.target.value.toUpperCase())}
            placeholder="22AAAAA0000A1Z5" maxLength={15}
            className={`${inputClass} font-mono tracking-wider`} />
        </div>
      </div>

      {/* GST Rates */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">GST Rates</h3>
          <p className="text-xs text-gray-400 mt-0.5">Set to 0% to hide GST on bills</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>CGST %</label>
            <input type="number" min={0} max={28} step={0.5} value={form.cgstPercent}
              onChange={e => set("cgstPercent", parseFloat(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>SGST %</label>
            <input type="number" min={0} max={28} step={0.5} value={form.sgstPercent}
              onChange={e => set("sgstPercent", parseFloat(e.target.value))} className={inputClass} />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 flex justify-between items-center">
          <span className="text-sm text-slate-600">Total GST</span>
          <span className="text-sm font-bold text-slate-800">{totalGst}%</span>
        </div>
      </div>

      {/* Bill Footer */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Bill Footer Message</h3>
          <p className="text-xs text-gray-400 mt-0.5">Printed at the bottom of every receipt</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>English</label>
            <input value={form.thankYouMsgEn} onChange={e => set("thankYouMsgEn", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Tamil</label>
            <input value={form.thankYouMsgTa} onChange={e => set("thankYouMsgTa", e.target.value)} className={inputClass} />
          </div>
        </div>
      </div>

      {/* Save */}
      <button onClick={handleSave} disabled={saving}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 border-2 ${
          saved
            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
            : "border-indigo-500 text-indigo-600 hover:bg-indigo-500 hover:text-white disabled:opacity-50"
        }`}>
        {saving ? (
          <><div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> Saving...</>
        ) : saved ? (
          <><svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Changes Saved</>
        ) : "Save Changes"}
      </button>
    </div>
  );
}
