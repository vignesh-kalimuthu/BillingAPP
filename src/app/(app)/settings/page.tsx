"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import RestaurantForm from "@/components/settings/RestaurantForm";
import UserManager from "@/components/settings/UserManager";

type Tab = "restaurant" | "users";

interface Settings {
  restaurantNameTa: string; restaurantNameEn: string;
  address: string; city: string; gstin: string;
  cgstPercent: number; sgstPercent: number;
  thankYouMsgTa: string; thankYouMsgEn: string;
}

interface User {
  id: string; name: string; nameTa: string;
  username: string; role: "ADMIN" | "MANAGER" | "CASHIER"; isActive: boolean;
}

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  {
    key: "restaurant", label: "Restaurant",
    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  },
  {
    key: "users", label: "Staff & Users",
    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<Tab>("restaurant");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    fetch("/api/settings").then(r => r.json()).then(s => {
      if (s) setSettings({ ...s, cgstPercent: Number(s.cgstPercent), sgstPercent: Number(s.sgstPercent) });
    });
  }, []);

  const fetchUsers = useCallback(() => {
    fetch("/api/users").then(r => r.json()).then(setUsers).catch(() => {});
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  async function handleSaveSettings(data: Partial<Settings>) {
    const res = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (!res.ok) throw new Error("Save failed");
    const updated = await res.json();
    setSettings({ ...updated, cgstPercent: Number(updated.cgstPercent), sgstPercent: Number(updated.sgstPercent) });
    showToast("Settings saved successfully");
  }

  async function handleAddUser(data: { name: string; nameTa: string; username: string; pin: string; role: User["role"] }) {
    const res = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (!res.ok) { const err = await res.json(); throw new Error(err.error ?? "Failed to add user"); }
    fetchUsers(); showToast("User added successfully");
  }

  async function handleToggleUser(user: User) {
    const res = await fetch(`/api/users/${user.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !user.isActive }) });
    if (res.ok) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, isActive: !u.isActive } : u));
      showToast(user.isActive ? "User deactivated" : "User activated");
    }
  }

  async function handleResetPin(user: User, pin: string) {
    const res = await fetch(`/api/users/${user.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
    if (res.ok) showToast("PIN reset successfully");
    else showToast("PIN reset failed", "error");
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Restaurant configuration and staff management</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm border-2 transition-all ${
              activeTab === tab.key
                ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
            }`}>
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === "restaurant" && settings && (
        <RestaurantForm initial={settings} onSave={handleSaveSettings} />
      )}

      {activeTab === "users" && session && (
        <UserManager users={users} currentUserId={session.user.id}
          onAdd={handleAddUser} onToggle={handleToggleUser} onResetPin={handleResetPin} />
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white z-50 ${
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
