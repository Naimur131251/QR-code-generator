"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { listStatic, deleteStatic, type StaticQR } from "@/lib/store";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";
export default function HistoryPage() {
  const [items, setItems] = useState<StaticQR[]>([]),
    [q, setQ] = useState("");
  async function load() {
    setItems(await listStatic());
  }
  useEffect(() => {
    let active = true;
    void listStatic().then((savedItems) => {
      if (active) setItems(savedItems);
    });
    return () => {
      active = false;
    };
  }, []);
  const filtered = items.filter(
    (x) =>
      x.name.toLowerCase().includes(q.toLowerCase()) ||
      x.type.includes(q.toLowerCase()),
  );
  return (
    <main className="container" style={{ padding: "44px 0 70px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 15,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div>
          <div className="eyebrow">Your browser storage</div>
          <h1 style={{ fontSize: 36, margin: "8px 0" }}>Code history</h1>
          <p className="muted">
            Static QR codes and barcodes saved on this device.
          </p>
        </div>
        <Link className="btn" href="/create">
          <Plus size={17} /> Create QR
        </Link>
      </div>
      <input
        className="field"
        style={{ maxWidth: 400, margin: "20px 0" }}
        placeholder="Search saved codes..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {filtered.length === 0 ? (
        <div className="panel" style={{ padding: 40, textAlign: "center" }}>
          <h3>No saved codes yet</h3>
          <p className="muted">
            Create a QR code or barcode and choose Save to see it here.
          </p>
          <Link className="btn" href="/create">
            Create your first QR
          </Link>
        </div>
      ) : (
        <div className="grid-auto">
          {filtered.map((x) => (
            <article className="panel" key={x.id} style={{ padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <b>{x.name}</b>
                <button
                  aria-label="Delete"
                  onClick={async () => {
                    await deleteStatic(x.id);
                    await load();
                    toast.success("Deleted");
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <p className="muted" style={{ fontSize: 12 }}>
                {x.kind === "barcode"
                  ? "BARCODE · " + (x.format || "")
                  : "QR · " + x.type.toUpperCase()}{" "}
                · {new Date(x.createdAt).toLocaleDateString()}
              </p>
              <p style={{ fontSize: 13, overflowWrap: "anywhere" }}>
                {x.payload}
              </p>
              <button
                className="btn secondary"
                onClick={() => {
                  navigator.clipboard.writeText(x.payload);
                  toast.success("Content copied");
                }}
              >
                Copy content
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
