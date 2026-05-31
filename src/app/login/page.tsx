"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

interface User { id: string; name: string; nameTa: string; username: string; role: string }

const ROLE: Record<string, { label: string; color: string }> = {
  ADMIN:   { label: "Admin",   color: "text-violet-600 bg-violet-50" },
  MANAGER: { label: "Manager", color: "text-sky-600 bg-sky-50" },
  CASHIER: { label: "Cashier", color: "text-teal-600 bg-teal-50" },
};

const AVATAR: Record<string, string> = {
  ADMIN: "bg-violet-600", MANAGER: "bg-sky-500", CASHIER: "bg-teal-500",
};

const PIN_LENGTH = 4;

export default function LoginPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/users").then(r => r.json()).then(d => Array.isArray(d) ? setUsers(d) : []).catch(() => {});
  }, []);

  function select(u: User) { setSelectedUser(u); setPin(""); setError(""); }
  function del() { setPin(p => p.slice(0, -1)); setError(""); }

  function key(k: string) {
    if (pin.length >= PIN_LENGTH) return;
    const n = pin + k; setPin(n); setError("");
    if (n.length === PIN_LENGTH) submit(n);
  }

  async function submit(p: string) {
    if (!selectedUser) return;
    setLoading(true);
    const r = await signIn("credentials", { username: selectedUser.username, pin: p, redirect: false });
    setLoading(false);
    if (r?.ok) { router.push("/billing"); return; }
    setPin(""); setError("Incorrect PIN. Please try again.");
    setShake(true); setTimeout(() => setShake(false), 600);
  }

  const av = selectedUser ? (AVATAR[selectedUser.role] ?? AVATAR.CASHIER) : "";

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Left — branding panel */}
      <div className="hidden lg:flex flex-col justify-between w-80 xl:w-96 bg-white border-r border-gray-200 p-10 shrink-0">
        <div>
          <div className="flex items-center gap-2.5 mb-10">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
            </div>
            <span className="font-bold text-gray-900 text-sm">Murugan Unnavagam</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 leading-tight">Restaurant<br/>Billing System</h2>
          <p className="text-gray-400 text-sm mt-3 leading-relaxed">
            Secure, fast billing for your restaurant. Manage orders, print receipts, and track sales — all in one place.
          </p>
        </div>

        <div className="space-y-3">
          {[
            { label: "Offline support", sub: "Works without internet" },
            { label: "GST billing", sub: "CGST & SGST included" },
            { label: "Instant receipts", sub: "Print on 80mm thermal" },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <svg className="w-3 h-3 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">{f.label}</p>
                <p className="text-xs text-gray-400">{f.sub}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-300">Palani, Tamil Nadu · முருகன் உண்ணவகம்</p>
      </div>

      {/* Right — login panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
            </div>
            <span className="font-bold text-gray-900">Murugan Unnavagam</span>
          </div>

          {!selectedUser ? (
            <>
              <h1 className="text-xl font-bold text-gray-900">Sign in</h1>
              <p className="text-sm text-gray-400 mt-1 mb-6">Select your profile to continue</p>

              {users.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <div className="w-8 h-8 border-2 border-gray-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm">Loading...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {users.map(u => {
                    const r = ROLE[u.role] ?? ROLE.CASHIER;
                    return (
                      <button key={u.id} onClick={() => select(u)}
                        className="w-full flex items-center gap-3.5 bg-white border border-gray-200 hover:border-indigo-300 hover:shadow-sm rounded-xl px-4 py-3.5 text-left transition-all group">
                        <div className={`w-9 h-9 ${AVATAR[u.role] ?? AVATAR.CASHIER} rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                          {u.name.slice(0, 1)}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                          <p className="text-xs text-gray-400">{u.nameTa}</p>
                        </div>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${r.color}`}>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <>
              <button onClick={() => { setSelectedUser(null); setPin(""); setError(""); }}
                className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-6 transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
                Back
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className={`w-10 h-10 ${av} rounded-xl flex items-center justify-center text-white font-bold`}>
                  {selectedUser.name.slice(0, 1)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selectedUser.name}</p>
                  <p className="text-xs text-gray-400">{ROLE[selectedUser.role]?.label}</p>
                </div>
              </div>

              <h1 className="text-xl font-bold text-gray-900">Enter PIN</h1>
              <p className="text-sm text-gray-400 mt-1 mb-6">Your 4-digit security PIN</p>

              {/* PIN dots */}
              <div className={`flex gap-3 mb-2 ${shake ? "animate-shake" : ""}`}>
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full border-2 transition-all ${
                    i < pin.length ? `${av} border-transparent` : "bg-white border-gray-300"
                  }`} />
                ))}
              </div>
              {error
                ? <p className="text-red-500 text-xs font-medium mb-5">{error}</p>
                : <div className="h-5 mb-2" />
              }

              {/* Numpad */}
              <div className="grid grid-cols-3 gap-2.5">
                {["1","2","3","4","5","6","7","8","9"].map(k => (
                  <button key={k} onClick={() => key(k)} disabled={loading}
                    className="h-14 text-xl font-semibold bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 text-gray-700 disabled:opacity-40 transition-all shadow-sm">
                    {k}
                  </button>
                ))}
                <div />
                <button onClick={() => key("0")} disabled={loading}
                  className="h-14 text-xl font-semibold bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 text-gray-700 disabled:opacity-40 transition-all shadow-sm">
                  0
                </button>
                <button onClick={del} disabled={loading || pin.length === 0}
                  className="h-14 bg-white border border-gray-200 rounded-xl hover:border-red-200 hover:bg-red-50 hover:text-red-500 active:scale-95 text-gray-400 disabled:opacity-30 transition-all shadow-sm flex items-center justify-center">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/>
                  </svg>
                </button>
              </div>

              {loading && (
                <div className="flex items-center justify-center gap-2 mt-5">
                  <div className="w-4 h-4 border-2 border-gray-200 border-t-indigo-500 rounded-full animate-spin" />
                  <p className="text-sm text-gray-400">Signing in...</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
