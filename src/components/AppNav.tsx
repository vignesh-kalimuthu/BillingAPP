"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@/generated/prisma/client";
import SyncIndicator from "./SyncIndicator";

interface Props {
  user: { name?: string | null; nameTa: string; role: Role };
}

const roleLabel: Record<Role, string> = { ADMIN: "Admin", MANAGER: "Manager", CASHIER: "Cashier" };
const roleColor: Record<Role, string> = { ADMIN: "bg-violet-600", MANAGER: "bg-sky-500", CASHIER: "bg-teal-500" };

const navItems = [
  {
    href: "/billing", label: "Billing", roles: ["ADMIN","MANAGER","CASHIER"],
    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>,
  },
  {
    href: "/reports", label: "Reports", roles: ["ADMIN","MANAGER"],
    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  },
  {
    href: "/menu", label: "Menu", roles: ["ADMIN","MANAGER"],
    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/></svg>,
  },
  {
    href: "/settings", label: "Settings", roles: ["ADMIN"],
    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  },
];

export default function AppNav({ user }: Props) {
  const pathname = usePathname();
  const visible = navItems.filter(i => i.roles.includes(user.role));
  const displayName = user.name ?? user.nameTa;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-screen-xl mx-auto px-5 h-14 flex items-center gap-6">

        {/* Brand */}
        <div className="flex items-center gap-2.5 shrink-0 mr-4">
          <div className="w-7 h-7 border-2 border-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-sm font-black text-indigo-600 leading-none">M</span>
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900 leading-tight">Murugan Unnavagam</p>
            <p className="text-xs text-gray-400 leading-tight">முருகன் உண்ணவகம்</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-0.5 flex-1">
          {visible.map(item => {
            const active = pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  active ? "bg-indigo-50 text-indigo-700" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}>
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right */}
        <div className="flex items-center gap-3 ml-auto">
          <SyncIndicator />
          <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-gray-200">
            <div className={`w-7 h-7 ${roleColor[user.role]} rounded-full flex items-center justify-center text-xs font-bold text-white`}>
              {displayName.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800 leading-tight">{displayName}</p>
              <p className="text-xs text-gray-400 leading-tight">{roleLabel[user.role]}</p>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-sm text-gray-500 border border-gray-200 hover:border-gray-300 hover:text-gray-800 px-3 py-1.5 rounded-lg transition-all font-medium">
            Sign Out
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden flex border-t border-gray-100">
        {visible.map(item => {
          const active = pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}
              className={`flex-1 flex flex-col items-center py-2.5 text-xs font-medium gap-1 ${
                active ? "text-indigo-600 border-t-2 border-indigo-600 -mt-px" : "text-gray-400 hover:text-gray-600"
              }`}>
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
