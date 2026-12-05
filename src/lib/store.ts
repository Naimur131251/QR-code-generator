import Dexie, { type EntityTable } from "dexie";
export type StaticQR = {
  id: string;
  name: string;
  type: string;
  content: Record<string, string>;
  payload: string;
  design: Record<string, string>;
  createdAt: string;
  kind?: "qr" | "barcode";
  format?: string;
};
class QRLocalDB extends Dexie {
  staticQRs!: EntityTable<StaticQR, "id">;
  constructor() {
    super("qr-studio");
    this.version(1).stores({ staticQRs: "id,name,type,createdAt" });
    this.version(2).stores({ staticQRs: "id,name,type,kind,createdAt" });
  }
}
const db = typeof window !== "undefined" ? new QRLocalDB() : null;
export async function saveStatic(item: StaticQR) {
  if (!db) throw new Error("Browser storage unavailable");
  await db.staticQRs.put(item);
}
export async function listStatic() {
  return db ? db.staticQRs.orderBy("createdAt").reverse().toArray() : [];
}
export async function deleteStatic(id: string) {
  if (db) await db.staticQRs.delete(id);
}
