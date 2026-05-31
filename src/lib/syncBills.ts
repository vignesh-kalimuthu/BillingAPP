import { getPendingBills, markSynced } from "./offlineDb";

let isSyncing = false;

/**
 * Attempt to sync all pending offline bills to the server.
 * Safe to call multiple times — skips if already running.
 */
export async function syncPendingBills(): Promise<{ synced: number; failed: number }> {
  if (isSyncing || !navigator.onLine) return { synced: 0, failed: 0 };
  isSyncing = true;

  const pending = await getPendingBills();
  let synced = 0;
  let failed = 0;

  for (const bill of pending) {
    try {
      const res = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...bill.payload, offlineTempId: bill.tempId }),
      });

      if (res.ok) {
        const saved = await res.json();
        await markSynced(bill.localId!, saved.id);
        synced++;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
  }

  isSyncing = false;
  return { synced, failed };
}
