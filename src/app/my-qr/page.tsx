"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, ExternalLink, Trash2, ChartNoAxesCombined } from "lucide-react";
type Item = {
  _id: string;
  name: string;
  code: string;
  type: string;
  destinationUrl: string;
  createdAt: string;
};
export default function MyQR() {
  const [items, setItems] = useState<Item[]>([]),
    [loading, setLoading] = useState(true),
    [name, setName] = useState("My dynamic QR"),
    [url, setUrl] = useState("https://example.com");
  async function load() {
    try {
      const r = await fetch("/api/qr");
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setItems(j.items || []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load QR codes");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    fetch("/api/qr")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        return j.items || [];
      })
      .then((loadedItems) => {
        if (active) setItems(loadedItems);
      })
      .catch((e) => {
        if (active)
          toast.error(
            e instanceof Error ? e.message : "Could not load QR codes",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function create() {
    try {
      const r = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, destinationUrl: url, type: "url" }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      const token = prompt(
        "Copy and securely save this one-time management token. It will not be shown again:",
        j.managementToken,
      );
      if (token) sessionStorage.setItem(`qr-token-${j.item._id}`, token);
      toast.success("Dynamic QR created");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Create failed");
    }
  }
  async function edit(x: Item) {
    const token =
      sessionStorage.getItem(`qr-token-${x._id}`) ||
      prompt("Enter this QR's management token:");
    if (!token) return;
    const next = prompt("New destination URL:", x.destinationUrl);
    if (!next) return;
    const r = await fetch(`/api/qr/${x._id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-management-token": token,
      },
      body: JSON.stringify({ destinationUrl: next }),
    });
    const j = await r.json();
    if (!r.ok) return toast.error(j.error);
    toast.success("Destination updated");
    load();
  }
  async function remove(id: string) {
    const token =
      sessionStorage.getItem(`qr-token-${id}`) ||
      prompt("Enter this QR's management token:");
    if (!token) return;
    const r = await fetch(`/api/qr/${id}`, {
      method: "DELETE",
      headers: { "x-management-token": token },
    });
    const j = await r.json();
    if (!r.ok) return toast.error(j.error);
    sessionStorage.removeItem(`qr-token-${id}`);
    toast.success("Deleted");
    load();
  }
  return (
    <main className="container" style={{ padding: "44px 0 70px" }}>
      <div className="eyebrow">Dynamic QR management</div>
      <h1 style={{ fontSize: 36, margin: "8px 0" }}>My QR codes</h1>
      <p className="muted">
        Create redirect-based QR codes. No account is used; management requires
        your private token.
      </p>
      <section className="panel" style={{ padding: 22, margin: "24px 0" }}>
        <h2 style={{ marginTop: 0, fontSize: 19 }}>Create a dynamic QR</h2>
        <div className="dyn-form">
          <input
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="QR name"
          />
          <input
            className="field"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://destination.com"
          />
          <button className="btn" onClick={create}>
            <Plus size={16} /> Create
          </button>
        </div>
        <p className="muted" style={{ fontSize: 12 }}>
          Keep your management token safe. This demo stores it in session
          storage only if you choose to copy it from the prompt.
        </p>
      </section>
      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <div className="panel" style={{ padding: 30, textAlign: "center" }}>
          No dynamic QR codes yet.
        </div>
      ) : (
        <div className="grid-auto">
          {items.map((x) => (
            <article className="panel" key={x._id} style={{ padding: 20 }}>
              <b>{x.name}</b>
              <p className="muted" style={{ fontSize: 12 }}>
                Created {new Date(x.createdAt).toLocaleDateString()}
              </p>
              <p style={{ fontSize: 13, overflowWrap: "anywhere" }}>
                {x.destinationUrl}
              </p>
              <p style={{ fontSize: 13 }}>
                Redirect:{" "}
                <a
                  style={{ color: "#5556ce" }}
                  href={`/r/${x.code}`}
                  target="_blank"
                >
                  /r/{x.code} <ExternalLink size={12} />
                </a>
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn ghost" onClick={() => edit(x)}>
                  Edit destination
                </button>
                <Link
                  className="btn secondary"
                  href={`/my-qr/${x._id}/analytics`}
                >
                  <ChartNoAxesCombined size={15} /> Analytics
                </Link>
                <button className="btn ghost" onClick={() => remove(x._id)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
