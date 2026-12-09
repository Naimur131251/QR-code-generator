"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Html5Qrcode } from "html5-qrcode";
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  Flashlight,
  FlashlightOff,
  ImageUp,
  RefreshCw,
  SwitchCamera,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { saveStatic } from "@/lib/store";

type ScanResult = { text: string; format: string };
type ZoomCaps = { min: number; max: number; step: number; value: number };

const READER_ID = "qr-scan-reader";

export default function ScanPage() {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const runningRef = useRef(false);
  const startingRef = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [torchOn, setTorchOn] = useState(false);
  const [zoom, setZoom] = useState<ZoomCaps | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const lastScanRef = useRef<{ sig: string; at: number }>({ sig: "", at: 0 });

  async function stopScanner() {
    const s = scannerRef.current;
    if (s && runningRef.current) {
      runningRef.current = false;
      try {
        await s.stop();
      } catch {
        /* already stopped */
      }
      try {
        s.clear();
      } catch {
        /* ignore */
      }
    }
    setScanning(false);
    setTorchOn(false);
    setZoom(null);
  }

  /** Scan সফল হলেই History-তে auto-save; একই code পরপর দুবার হলে একবারই। */
  async function autoSaveScan(text: string, format: string) {
    const sig = `${format}|${text}`;
    const now = Date.now();
    if (
      lastScanRef.current.sig === sig &&
      now - lastScanRef.current.at < 30000
    ) {
      setAutoSaved(true);
      return;
    }
    lastScanRef.current = { sig, at: now };
    const barcode = format !== "QR_CODE";
    try {
      await saveStatic({
        id: `scan-${now}`,
        name: text.slice(0, 40),
        type: "scan",
        content: { value: text },
        payload: text,
        design: {},
        createdAt: new Date(now).toISOString(),
        kind: barcode ? "barcode" : "qr",
        format,
      });
      setAutoSaved(true);
    } catch {
      /* storage unavailable — scan result তবু দেখা যাবে */
    }
  }

  async function startScanner(mode: "environment" | "user") {
    if (startingRef.current) return;
    startingRef.current = true;
    setError(null);
    setResult(null);
    setAutoSaved(false);
    setCopied(false);
    try {
      const { Html5Qrcode: H5 } = await import("html5-qrcode");
      if (!scannerRef.current) scannerRef.current = new H5(READER_ID);
      const scanner = scannerRef.current;
      if (runningRef.current) await stopScanner();
      // qrbox দিলে library নিজে সাদা বাক্স আঁকে — তাই qrbox ছাড়াই
      // full-frame decode; gold frame শুধু visual guide হিসেবে থাকে।
      await scanner.start(
        { facingMode: mode },
        { fps: 10 },
        (decodedText, decodedResult) => {
          const fmt = decodedResult?.result?.format?.formatName ?? "QR_CODE";
          void stopScanner();
          setResult({ text: decodedText, format: fmt });
          void autoSaveScan(decodedText, fmt);
          try {
            navigator.vibrate?.(150);
          } catch {
            /* ignore */
          }
        },
        () => {
          /* frame miss — ignore */
        },
      );
      runningRef.current = true;
      setScanning(true);
      // zoom capability থাকলে slider দেখাও
      try {
        const caps = scanner.getRunningTrackCapabilities() as unknown as {
          zoom?: { min: number; max: number; step: number };
        };
        if (caps?.zoom && caps.zoom.max > caps.zoom.min) {
          setZoom({
            min: caps.zoom.min,
            max: caps.zoom.max,
            step: caps.zoom.step || 0.1,
            value: caps.zoom.min,
          });
        }
      } catch {
        /* zoom unsupported */
      }
    } catch {
      setError(
        "Camera চালু করা যায়নি। Browser-কে camera permission দাও, অথবা ছবি থেকে scan করো।",
      );
    } finally {
      startingRef.current = false;
    }
  }

  async function toggleTorch() {
    const scanner = scannerRef.current;
    if (!scanner || !runningRef.current) return;
    const next = !torchOn;
    try {
      await scanner.applyVideoConstraints({
        advanced: [{ torch: next }],
      } as unknown as MediaTrackConstraints);
      setTorchOn(next);
    } catch {
      toast.error("এই device-এ flash চালু করা যাচ্ছে না");
    }
  }

  async function applyZoom(value: number) {
    const scanner = scannerRef.current;
    if (!scanner || !runningRef.current) return;
    setZoom((z) => (z ? { ...z, value } : z));
    try {
      await scanner.applyVideoConstraints({
        advanced: [{ zoom: value }],
      } as unknown as MediaTrackConstraints);
    } catch {
      /* ignore */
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
      const res = await tmp.scanFileV2(file, false);
      const fmt = res?.result?.format?.formatName ?? "QR_CODE";
      await stopScanner();
      setResult({ text: res.decodedText, format: fmt });
      void autoSaveScan(res.decodedText, fmt);
      setAutoSaved(false);
      setCopied(false);
      try {
        navigator.vibrate?.(150);
      } catch {
        /* ignore */
      }
    } catch {
      setError(
        "এই ছবিতে কোনো QR / barcode পাওয়া যায়নি। আরেকটা পরিষ্কার ছবি দিয়ে চেষ্টা করো।",
      );
    }
  }

  useEffect(() => {
    const t = setTimeout(() => {
      void startScanner("environment");
    }, 0);
    return () => {
      clearTimeout(t);
      void stopScanner();
    };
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

  const ctrlBtn: CSSProperties = {
    display: "grid",
    justifyItems: "center",
    gap: 6,
    background: "transparent",
    border: 0,
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    minWidth: 76,
    cursor: "pointer",
  };
  const ctrlIcon: CSSProperties = {
    width: 46,
    height: 46,
    borderRadius: 999,
    display: "grid",
    placeItems: "center",
    background: "rgba(255,255,255,.12)",
    border: "1px solid rgba(255,255,255,.25)",
  };

  return (
    <main className="scan-stage">
      <div id={READER_ID} className="scan-video" />
      <div id="qr-scan-file-reader" style={{ display: "none" }} />

      {/* ওপরের controls: Light / Scan image / Flip */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 8,
          zIndex: 5,
        }}
      >
        <button
          type="button"
          style={ctrlBtn}
          onClick={toggleTorch}
          disabled={!scanning}
        >
          <span
            style={{
              ...ctrlIcon,
              background: torchOn ? "#f59e0b" : "rgba(255,255,255,.12)",
              color: torchOn ? "#111" : "#fff",
            }}
          >
            {torchOn ? <Flashlight size={21} /> : <FlashlightOff size={21} />}
          </span>
          Light
        </button>
        <button
          type="button"
          style={ctrlBtn}
          onClick={() => fileRef.current?.click()}
        >
          <span style={ctrlIcon}>
            <ImageUp size={21} />
          </span>
          Scan image
        </button>
        <button
          type="button"
          style={ctrlBtn}
          onClick={flipCamera}
          disabled={!scanning}
        >
          <span style={ctrlIcon}>
            <SwitchCamera size={21} />
          </span>
          Flip
        </button>
      </div>

      {/* viewfinder */}
      {scanning && !result && (
        <div className="scan-frame" aria-hidden>
          <span className="scan-corner tl" />
          <span className="scan-corner tr" />
          <span className="scan-corner bl" />
          <span className="scan-corner br" />
          <span className="scan-line" />
        </div>
      )}

      {/* নিচের অংশ: hint / zoom / error / start */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "18px 20px 22px",
          zIndex: 5,
          background: "linear-gradient(transparent, rgba(0,0,0,.55))",
        }}
      >
        {scanning && !result && (
          <>
            <p
              style={{
                color: "#e5e7eb",
                textAlign: "center",
                fontSize: 14,
                margin: "0 0 10px",
              }}
            >
              QR / barcode-টা বাক্সের ভেতরে ধরো
            </p>
            {zoom && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  maxWidth: 420,
                  margin: "0 auto",
                }}
              >
                <span style={{ color: "#fff", fontSize: 18 }}>−</span>
                <input
                  type="range"
                  min={zoom.min}
                  max={zoom.max}
                  step={zoom.step}
                  value={zoom.value}
                  onChange={(e) => void applyZoom(Number(e.target.value))}
                  style={{ flex: 1, accentColor: "#f59e0b" }}
                  aria-label="Zoom"
                />
                <span style={{ color: "#fff", fontSize: 18 }}>+</span>
              </div>
            )}
          </>
        )}
        {!scanning && !result && (
          <div style={{ textAlign: "center" }}>
            {error && (
              <p
                style={{
                  color: "#fca5a5",
                  fontWeight: 600,
                  fontSize: 14,
                  margin: "0 0 12px",
                }}
              >
                {error}
              </p>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => startScanner(facing)}
              style={{ padding: "13px 22px" }}
            >
              <Camera size={18} /> Camera চালু করো
            </button>
          </div>
        )}
      </div>

      {/* result sheet */}
      {result && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 6,
            background: "var(--panel)",
            borderTop: "1px solid var(--line)",
            borderRadius: "20px 20px 0 0",
            padding: "18px 20px 22px",
            maxHeight: "62%",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              className="muted"
              style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.5 }}
            >
              {isBarcode ? `BARCODE · ${result.format}` : "QR CODE"} — পাওয়া
              গেছে ✓
            </span>
            <button
              type="button"
              aria-label="বন্ধ করো"
              onClick={() => {
                setResult(null);
                void startScanner(facing);
              }}
              style={{
                background: "transparent",
                border: 0,
                color: "var(--ink)",
                cursor: "pointer",
              }}
            >
              <X size={19} />
            </button>
          </div>
          <div
            style={{ fontWeight: 650, marginTop: 8, wordBreak: "break-all" }}
          >
            {result.text}
          </div>
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginTop: 16,
            }}
          >
            {isUrl && (
              <a
                className="btn"
                href={result.text.trim()}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={17} /> Link খোলো
              </a>
            )}
            <button type="button" className="btn ghost" onClick={copyResult}>
              {copied ? <Check size={17} /> : <Copy size={17} />}{" "}
              {copied ? "Copied" : "Copy"}
            </button>
            {autoSaved && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontWeight: 650,
                  color: "#16a34a",
                  padding: "11px 4px",
                }}
              >
                <Check size={17} /> History-তে auto-saved
              </span>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => {
                setResult(null);
                void startScanner(facing);
              }}
            >
              <RefreshCw size={17} /> আবার scan
            </button>
          </div>
        </div>
      )}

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
    </main>
  );
}
