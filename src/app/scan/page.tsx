"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Html5Qrcode } from "html5-qrcode";
import {
  Camera,
  Copy,
  Check,
  ExternalLink,
  ImageUp,
  RefreshCw,
  ScanLine,
  SwitchCamera,
} from "lucide-react";
import { toast } from "sonner";
import { saveStatic } from "@/lib/store";

type ScanResult = { text: string; format: string };

const READER_ID = "qr-scan-reader";

export default function ScanPage() {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const runningRef = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function stopScanner() {
    const s = scannerRef.current;
    if (s && runningRef.current) {
      runningRef.current = false;
      try { await s.stop(); } catch { /* already stopped */ }
      try { s.clear(); } catch { /* ignore */ }
    }
    setScanning(false);
  }

  async function startScanner(mode: "environment" | "user") {
    setError(null);
    setResult(null);
    setSaved(false);
    setCopied(false);
    try {
      const { Html5Qrcode: H5 } = await import("html5-qrcode");
      if (!scannerRef.current) scannerRef.current = new H5(READER_ID);
      const scanner = scannerRef.current;
      if (runningRef.current) await stopScanner();
      await scanner.start(
        { facingMode: mode },
        {
          fps: 10,
          qrbox: (w: number, h: number) => ({
            width: Math.min(Math.floor(w * 0.88), 340),
            height: Math.min(Math.floor(h * 0.62), 240),
          }),
        },
        (decodedText, decodedResult) => {
          const fmt = decodedResult?.result?.format?.formatName ?? "QR_CODE";
          void stopScanner();
          setResult({ text: decodedText, format: fmt });
          try { navigator.vibrate?.(150); } catch { /* ignore */ }
        },
        () => { /* প্রতি frame-এর ব্যর্থতা উপেক্ষা */ }
      );
      runningRef.current = true;
      setScanning(true);
    } catch {
      setError(
        "Camera চালু করা যায়নি। Browser-কে camera permission দাও (address bar-এর পাশের lock/camera icon থেকে), অথবা নিচে ছবি থেকে scan করো।"
      );
    }
  }

  async function flipCamera() {
    const next = facing === "environment" ? "user" : "environment";
    setFacing(next);
    await startScanner(next);
  }

  async function scanFromFile(file: File) {
    setError(null);
    try {
      const { Html5Qrcode: H5 } = await import("html5-qrcode");
      const tmp = new H5("qr-scan-file-reader");
      const res = await tmp.scanFile(file, false);
      const fmt = res?.result?.format?.formatName ?? "QR_CODE";
      setResult({ text: res.text, format: fmt });
      setSaved(false);
      setCopied(false);
      try { navigator.vibrate?.(150); } catch { /* ignore */ }
    } catch {
      setError("এই ছবিতে কোনো QR / barcode পাওয়া যায়নি। আরেকটা পরিষ্কার ছবি দিয়ে চেষ্টা করো।");
    }
  }

  useEffect(() => {
    return () => { void stopScanner(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isUrl = result ? /^https?:\/\/\S+$/i.test(result.text.trim()) : false;
  const isBarcode = result ? result.format !== "QR_CODE" : false;

  async function copyResult() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      toast.success("Copy হয়েছে");
    } catch {
      toast.error("Copy করা যায়নি");
    }
  }

  async function saveToHistory() {
    if (!result) return;
    await saveStatic({
      id: `scan-${Date.now()}`,
      name: result.text.slice(0, 40),
      type: "scan",
      content: { value: result.text },
      payload: result.text,
      design: {},
      createdAt: new Date().toISOString(),
      kind: isBarcode ? "barcode" : "qr",
      format: result.format,
    });
    setSaved(true);
    toast.success("History-তে save হয়েছে");
  }

  const btnRow: CSSProperties = { display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 };

  return (
    <main className="container" style={{ padding: "44px 0 70px", maxWidth: 640 }}>
      <div className="eyebrow">Scanner</div>
      <h1 style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <ScanLine size={30} /> QR / Barcode Scan
      </h1>
      <p className="muted" style={{ marginTop: 6 }}>
        Camera দিয়ে যেকোনো QR code বা barcode scan করো — অথবা গ্যালারির ছবি থেকেও scan করা যাবে।
      </p>

      <div
        className="panel"
        style={{ padding: 18, marginTop: 22 }}
      >
        <div
          id={READER_ID}
          style={{
            width: "100%",
            minHeight: scanning ? 280 : 0,
            borderRadius: 14,
            overflow: "hidden",
            background: scanning ? "#000" : "transparent",
          }}
        />
        <div id="qr-scan-file-reader" style={{ display: "none" }} />

        {!scanning && !result && (
          <div style={{ textAlign: "center", padding: "26px 10px" }}>
            <Camera size={44} style={{ opacity: 0.5 }} />
            <div style={btnRow}>
              <button type="button" className="btn" style={{ flex: 1, justifyContent: "center" }} onClick={() => startScanner(facing)}>
                <Camera size={18} /> Camera দিয়ে scan করো
              </button>
              <button type="button" className="btn ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => fileRef.current?.click()}>
                <ImageUp size={18} /> ছবি থেকে scan
              </button>
            </div>
          </div>
        )}

        {scanning && (
          <div style={btnRow}>
            <button type="button" className="btn ghost" style={{ flex: 1, justifyContent: "center" }} onClick={flipCamera}>
              <SwitchCamera size={18} /> Camera বদলাও
            </button>
            <button type="button" className="btn" style={{ flex: 1, justifyContent: "center", background: "#dc2626" }} onClick={() => void stopScanner()}>
              বন্ধ করো
            </button>
          </div>
        )}

        {error && (
          <p style={{ marginTop: 14, color: "#dc2626", fontWeight: 600, fontSize: 14 }}>{error}</p>
        )}

        {result && (
          <div style={{ marginTop: 6 }}>
            <div
              style={{
                border: "1px solid var(--line)",
                borderRadius: 14,
                padding: "14px 16px",
                background: "var(--panel-2, rgba(127,127,180,.07))",
                wordBreak: "break-all",
              }}
            >
              <div className="muted" style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.4 }}>
                {isBarcode ? `BARCODE · ${result.format}` : "QR CODE"}
              </div>
              <div style={{ fontWeight: 650, marginTop: 5 }}>{result.text}</div>
            </div>
            <div style={btnRow}>
              {isUrl && (
                <a className="btn" href={result.text.trim()} target="_blank" rel="noreferrer" style={{ justifyContent: "center" }}>
                  <ExternalLink size={17} /> Link খোলো
                </a>
              )}
              <button type="button" className="btn ghost" onClick={copyResult} style={{ justifyContent: "center" }}>
                {copied ? <Check size={17} /> : <Copy size={17} />} {copied ? "Copied" : "Copy"}
              </button>
              <button type="button" className="btn ghost" onClick={saveToHistory} disabled={saved} style={{ justifyContent: "center" }}>
                {saved ? <Check size={17} /> : null} {saved ? "Saved" : "History-তে রাখো"}
              </button>
              <button type="button" className="btn" onClick={() => startScanner(facing)} style={{ justifyContent: "center" }}>
                <RefreshCw size={17} /> আবার scan
              </button>
            </div>
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void scanFromFile(f);
        }}
      />
      <p className="muted" style={{ fontSize: 13, marginTop: 16 }}>
        টিপস: আলো ভালো থাকলে scan দ্রুত হয়। Barcode-এর ক্ষেত্রে code-টা বাক্সের মাঝখানে ধরো।
      </p>
    </main>
  );
}
