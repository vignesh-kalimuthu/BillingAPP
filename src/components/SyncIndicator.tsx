"use client";

import { useOnlineSync } from "@/lib/useOnlineSync";

export default function SyncIndicator() {
  const { isOnline, pendingCount, syncing, runSync } = useOnlineSync();

  if (isOnline && pendingCount === 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium text-green-200">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        Online
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium text-red-200">
        <span className="w-2 h-2 rounded-full bg-red-400" />
        Offline {pendingCount > 0 && `· ${pendingCount} pending`}
      </div>
    );
  }

  // Online but has pending bills to sync
  return (
    <button
      onClick={runSync}
      className="flex items-center gap-1.5 text-xs font-medium text-amber-200 hover:text-white transition-colors"
    >
      <span className={`w-2 h-2 rounded-full bg-amber-400 ${syncing ? "animate-spin" : "animate-pulse"}`} />
      {syncing ? "Syncing..." : `${pendingCount} pending — tap to sync`}
    </button>
  );
}
