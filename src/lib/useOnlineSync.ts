"use client";

import { useState, useEffect, useCallback } from "react";
import { syncPendingBills } from "./syncBills";
import { getPendingBills } from "./offlineDb";

export function useOnlineSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refreshPendingCount = useCallback(async () => {
    const bills = await getPendingBills();
    setPendingCount(bills.length);
  }, []);

  const runSync = useCallback(async () => {
    if (!navigator.onLine) return;
    setSyncing(true);
    await syncPendingBills();
    await refreshPendingCount();
    setSyncing(false);
  }, [refreshPendingCount]);

  useEffect(() => {
    // Set initial online state
    setIsOnline(navigator.onLine);
    refreshPendingCount();

    function handleOnline() {
      setIsOnline(true);
      runSync();
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Poll pending count every 30s
    const interval = setInterval(refreshPendingCount, 30_000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, [runSync, refreshPendingCount]);

  return { isOnline, pendingCount, syncing, runSync };
}
