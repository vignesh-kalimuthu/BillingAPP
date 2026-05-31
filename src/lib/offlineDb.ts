import Dexie, { type Table } from "dexie";

export interface PendingBill {
  localId?: number;         // auto-incremented local key
  tempId: string;           // client-generated UUID for dedup
  payload: {
    session: string;
    items: {
      menuItemId: string;
      itemNameEn: string;
      itemNameTa: string;
      quantity: number;
      priceAtTime: number;
      lineTotal: number;
    }[];
    subtotal: number;
    cgst: number;
    sgst: number;
    total: number;
    cashPaid: number;
    changeGiven: number;
  };
  createdAt: number;        // Date.now() at creation time
  synced: boolean;
  serverId?: string;        // filled after successful sync
}

class MuruganDB extends Dexie {
  pendingBills!: Table<PendingBill, number>;

  constructor() {
    super("murugan_offline");
    this.version(1).stores({
      pendingBills: "++localId, tempId, synced, createdAt",
    });
  }
}

export const offlineDb = new MuruganDB();

/** Save a bill to IndexedDB to be synced later */
export async function queueBill(bill: Omit<PendingBill, "localId" | "synced">): Promise<number> {
  return offlineDb.pendingBills.add({ ...bill, synced: false });
}

/** Return all bills not yet synced to the server */
export async function getPendingBills(): Promise<PendingBill[]> {
  return offlineDb.pendingBills.where("synced").equals(0).toArray();
}

/** Mark a bill as synced */
export async function markSynced(localId: number, serverId: string) {
  return offlineDb.pendingBills.update(localId, { synced: true, serverId });
}
