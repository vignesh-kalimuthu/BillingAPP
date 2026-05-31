"use client";

import { useState } from "react";

interface User {
  id: string; name: string; nameTa: string;
  username: string; role: "ADMIN" | "MANAGER" | "CASHIER"; isActive: boolean;
}

interface Props {
  users: User[];
  currentUserId: string;
  onAdd: (data: { name: string; nameTa: string; username: string; pin: string; role: User["role"] }) => Promise<void>;
  onToggle: (user: User) => Promise<void>;
  onResetPin: (user: User, pin: string) => Promise<void>;
}

const ROLE_STYLE: Record<User["role"], { label: string; pill: string; avatar: string }> = {
  ADMIN:   { label: "Admin",   pill: "bg-violet-50 text-violet-700 border-violet-200", avatar: "bg-violet-600" },
  MANAGER: { label: "Manager", pill: "bg-sky-50 text-sky-700 border-sky-200",          avatar: "bg-sky-500" },
  CASHIER: { label: "Cashier", pill: "bg-teal-50 text-teal-700 border-teal-200",       avatar: "bg-teal-500" },
};

const inputClass = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 hover:border-gray-300 transition-colors";

export default function UserManager({ users, currentUserId, onAdd, onToggle, onResetPin }: Props) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ name: "", nameTa: "", username: "", pin: "", confirmPin: "", role: "CASHIER" as User["role"] });
  const [pinError, setPinError] = useState("");
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState("");
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [newPin, setNewPin] = useState("");
  const [resetError, setResetError] = useState("");

  function setField(key: keyof typeof form, val: string) {
    setForm(p => ({ ...p, [key]: val })); setPinError(""); setAddError("");
  }

  async function handleAdd() {
    if (form.pin !== form.confirmPin) { setPinError("PINs do not match"); return; }
    if (!/^\d{4}$/.test(form.pin)) { setPinError("PIN must be exactly 4 digits"); return; }
    if (!form.name || !form.nameTa || !form.username) { setAddError("All fields are required"); return; }
    setSaving(true);
    try {
      await onAdd({ name: form.name, nameTa: form.nameTa, username: form.username, pin: form.pin, role: form.role });
      setForm({ name: "", nameTa: "", username: "", pin: "", confirmPin: "", role: "CASHIER" });
      setShowAddForm(false);
    } catch (e: unknown) {
      setAddError(e instanceof Error ? e.message : "Error adding user");
    } finally { setSaving(false); }
  }

  async function handleResetPin() {
    if (!resetTarget || !/^\d{4}$/.test(newPin)) { setResetError("PIN must be exactly 4 digits"); return; }
    setSaving(true);
    await onResetPin(resetTarget, newPin);
    setSaving(false); setResetTarget(null); setNewPin("");
  }

  return (
    <div className="space-y-4">

      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{users.length} staff members</p>
        <button onClick={() => setShowAddForm(v => !v)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-sm border-2 transition-all ${
            showAddForm
              ? "border-gray-300 text-gray-600 hover:bg-gray-50"
              : "border-indigo-500 text-indigo-600 hover:bg-indigo-500 hover:text-white"
          }`}>
          {showAddForm ? (
            <><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Cancel</>
          ) : (
            <><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Add User</>
          )}
        </button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">New Staff Member</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Full Name (English)</label>
              <input value={form.name} onChange={e => setField("name", e.target.value)} placeholder="Kumaran" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Name in Tamil</label>
              <input value={form.nameTa} onChange={e => setField("nameTa", e.target.value)} placeholder="குமரன்" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Username</label>
              <input value={form.username} onChange={e => setField("username", e.target.value.toLowerCase())}
                placeholder="kumaran" className={`${inputClass} font-mono`} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Role</label>
              <select value={form.role} onChange={e => setField("role", e.target.value)} className={inputClass}>
                <option value="CASHIER">Cashier</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">PIN (4 digits)</label>
              <input type="password" inputMode="numeric" maxLength={4} value={form.pin}
                onChange={e => setField("pin", e.target.value)} placeholder="••••" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Confirm PIN</label>
              <input type="password" inputMode="numeric" maxLength={4} value={form.confirmPin}
                onChange={e => setField("confirmPin", e.target.value)} placeholder="••••" className={inputClass} />
            </div>
          </div>
          {(pinError || addError) && <p className="text-red-500 text-xs font-medium">{pinError || addError}</p>}
          <button onClick={handleAdd} disabled={saving}
            className="w-full py-2.5 rounded-xl border-2 border-indigo-500 text-indigo-600 hover:bg-indigo-500 hover:text-white font-semibold text-sm transition-all disabled:opacity-50">
            {saving ? "Adding..." : "Add Staff Member"}
          </button>
        </div>
      )}

      {/* User list */}
      <div className="space-y-2">
        {users.map(user => {
          const rs = ROLE_STYLE[user.role];
          const isSelf = user.id === currentUserId;
          return (
            <div key={user.id} className={`bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 shadow-sm ${!user.isActive ? "opacity-50" : ""}`}>
              <div className={`w-9 h-9 ${rs.avatar} rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                {user.name.slice(0, 1)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900 text-sm">{user.name}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${rs.pill}`}>{rs.label}</span>
                  {isSelf && <span className="text-xs text-gray-400 font-medium">(You)</span>}
                  {!user.isActive && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Inactive</span>}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">@{user.username} · {user.nameTa}</p>
              </div>
              {!isSelf && (
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => { setResetTarget(user); setNewPin(""); setResetError(""); }}
                    className="text-xs font-medium text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 px-2.5 py-1.5 rounded-lg transition-colors border border-gray-200 hover:border-indigo-200">
                    Reset PIN
                  </button>
                  <button onClick={() => onToggle(user)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${user.isActive ? "bg-emerald-500" : "bg-gray-300"}`}>
                    <span className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
                      style={{ transform: user.isActive ? "translateX(18px)" : "translateX(2px)" }} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Reset PIN modal */}
      {resetTarget && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm" onClick={() => setResetTarget(null)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs p-6 space-y-4">
              <div>
                <h3 className="font-bold text-gray-900">Reset PIN</h3>
                <p className="text-sm text-gray-400 mt-0.5">{resetTarget.name} · @{resetTarget.username}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New 4-digit PIN</label>
                <input type="password" inputMode="numeric" maxLength={4} value={newPin}
                  onChange={e => { setNewPin(e.target.value); setResetError(""); }}
                  placeholder="••••"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-center text-2xl tracking-widest focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20" />
              </div>
              {resetError && <p className="text-red-500 text-xs">{resetError}</p>}
              <div className="flex gap-2 pt-1">
                <button onClick={() => setResetTarget(null)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50">
                  Cancel
                </button>
                <button onClick={handleResetPin} disabled={saving}
                  className="flex-1 py-2.5 rounded-xl border-2 border-indigo-500 text-indigo-600 hover:bg-indigo-500 hover:text-white font-semibold text-sm transition-all disabled:opacity-50">
                  {saving ? "Saving..." : "Reset PIN"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
