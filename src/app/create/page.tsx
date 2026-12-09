"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import QRCodeStyling, { type Options } from "qr-code-styling";
import JsBarcode from "jsbarcode";
import { Barcode, Download, QrCode, Save } from "lucide-react";
import { toast } from "sonner";
import { makePayload, type QRType } from "@/lib/qr";
import {
  BARCODE_FORMATS,
  barcodeFormatInfo,
  validateBarcode,
} from "@/lib/barcode";
import { saveStatic } from "@/lib/store";
import { typeLogo } from "@/lib/type-icons";

const labels: Record<QRType, string> = {
  url: "Website URL",
  text: "Plain text",
  email: "Email",
  phone: "Phone",
  sms: "SMS",
  wifi: "Wi-Fi",
  vcard: "Contact card",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  location: "Location",
};
const fields: Record<
  QRType,
  { key: string; label: string; placeholder: string; type?: string }[]
> = {
  url: [
    { key: "url", label: "Website URL", placeholder: "https://example.com" },
  ],
  text: [
    { key: "text", label: "Your text", placeholder: "Write something..." },
  ],
  email: [
    { key: "email", label: "Email address", placeholder: "hello@example.com" },
    { key: "subject", label: "Subject", placeholder: "Hello" },
  ],
  phone: [{ key: "phone", label: "Phone number", placeholder: "+8801..." }],
  sms: [
    { key: "phone", label: "Phone number", placeholder: "+8801..." },
    { key: "message", label: "Message", placeholder: "Your message" },
  ],
  wifi: [
    { key: "ssid", label: "Network name (SSID)", placeholder: "Wi-Fi name" },
    {
      key: "password",
      label: "Password",
      placeholder: "Password",
      type: "password",
    },
    { key: "encryption", label: "Security", placeholder: "WPA" },
  ],
  vcard: [
    { key: "name", label: "Full name", placeholder: "Jane Doe" },
    { key: "phone", label: "Phone", placeholder: "+8801..." },
    { key: "email", label: "Email", placeholder: "jane@example.com" },
    { key: "organization", label: "Organization", placeholder: "Company" },
  ],
  whatsapp: [
    { key: "phone", label: "Number with country code", placeholder: "8801..." },
    { key: "message", label: "Prefilled message", placeholder: "Hello!" },
  ],
  telegram: [
    {
      key: "username",
      label: "Telegram username or phone",
      placeholder: "@username or +8801...",
    },
  ],
  location: [
    { key: "latitude", label: "Latitude", placeholder: "23.8103" },
    { key: "longitude", label: "Longitude", placeholder: "90.4125" },
  ],
};

type Mode = "qr" | "barcode";

export default function CreatePage() {
  const [mode, setMode] = useState<Mode>("qr");
  // ---- QR state (আগের মতোই) ----
  const [type, setType] = useState<QRType>("url");
  const [data, setData] = useState<Record<string, string>>({
    url: "https://example.com",
    text: "",
    email: "",
    subject: "",
    phone: "",
    message: "",
    ssid: "",
    password: "",
    encryption: "WPA",
    name: "",
    organization: "",
    latitude: "",
    longitude: "",
  });
  const [color, setColor] = useState("#171923");
  const [bg, setBg] = useState("#ffffff");
  const [dot, setDot] = useState("rounded");
  const [size, setSize] = useState("320");
  const [level, setLevel] = useState("H");
  const [logo, setLogo] = useState("");
  const [autoIcon, setAutoIcon] = useState(true);
  const effectiveLogo = logo || (autoIcon ? typeLogo(type) : undefined);
  const [name, setName] = useState("My QR Code");
  const target = useRef<HTMLDivElement>(null);
  const qr = useRef<QRCodeStyling | null>(null);
  const lastSavedSig = useRef<string>("");
  const payload = useMemo(() => {
    try {
      return makePayload(type, data);
    } catch {
      return "";
    }
  }, [type, data]);

  useEffect(() => {
    if (mode !== "qr" || !target.current) return;
    qr.current = new QRCodeStyling({
      width: Number(size),
      height: Number(size),
      type: "canvas",
      data: payload || "Enter valid data to preview",
      margin: 12,
      qrOptions: { errorCorrectionLevel: level as "L" | "M" | "Q" | "H" },
      dotsOptions: {
        color,
        type: dot as
          | "rounded"
          | "dots"
          | "classy"
          | "classy-rounded"
          | "square",
      },
      backgroundOptions: { color: bg },
      image: effectiveLogo,
      imageOptions: {
        crossOrigin: "anonymous",
        margin: 5,
        hideBackgroundDots: true,
        imageSize: 0.25,
      },
      cornersSquareOptions: { color, type: "extra-rounded" },
      cornersDotOptions: { color, type: "dot" },
    } as Options);
    const targetElement = target.current;
    targetElement.innerHTML = "";
    qr.current.append(targetElement);
    return () => {
      targetElement.innerHTML = "";
    };
  }, [mode, payload, color, bg, dot, size, level, effectiveLogo]);

  // ---- Barcode state ----
  const [bcFormat, setBcFormat] = useState<string>("CODE128");
  const [bcValue, setBcValue] = useState("QR-STUDIO-2026");
  const [bcColor, setBcColor] = useState("#171923");
  const [bcBg, setBcBg] = useState("#ffffff");
  const [bcWidth, setBcWidth] = useState(2);
  const [bcHeight, setBcHeight] = useState(90);
  const [bcShowValue, setBcShowValue] = useState(true);
  const bcCanvas = useRef<HTMLCanvasElement>(null);
  const bcSvg = useRef<SVGSVGElement>(null);
  const bcError = useMemo(
    () => validateBarcode(bcFormat, bcValue),
    [bcFormat, bcValue],
  );
  const bcInfo = barcodeFormatInfo(bcFormat);

  useEffect(() => {
    if (mode !== "barcode" || bcError) return;
    const opts = {
      format: bcFormat,
      lineColor: bcColor,
      background: bcBg,
      width: bcWidth,
      height: bcHeight,
      displayValue: bcShowValue,
      fontSize: 17,
      margin: 12,
    } as const;
    try {
      if (bcCanvas.current) JsBarcode(bcCanvas.current, bcValue.trim(), opts);
    } catch {
      /* validation আগেই ধরেছে */
    }
    try {
      if (bcSvg.current) JsBarcode(bcSvg.current, bcValue.trim(), opts);
    } catch {
      /* ignore */
    }
  }, [
    mode,
    bcFormat,
    bcValue,
    bcColor,
    bcBg,
    bcWidth,
    bcHeight,
    bcShowValue,
    bcError,
  ]);

  function update(k: string, v: string) {
    setData((old) => ({ ...old, [k]: v }));
  }
  function fileSlug() {
    return (
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "code"
    );
  }

  function currentSig() {
    return mode === "barcode"
      ? `b|${bcFormat}|${bcValue}|${bcColor}|${bcBg}|${bcWidth}|${bcHeight}|${bcShowValue}|${name}`
      : `q|${type}|${payload}|${color}|${bg}|${dot}|${size}|${level}|${name}`;
  }

  /** Download হলেই History-তে auto-save; একই content আবার হলে duplicate নয়। */
  async function autoSaveHistory() {
    const sig = currentSig();
    if (sig === lastSavedSig.current) return;
    if (mode === "barcode") {
      if (bcError) return;
      await saveStatic({
        id: crypto.randomUUID(),
        name,
        type: "barcode",
        kind: "barcode",
        format: bcFormat,
        content: { value: bcValue.trim(), format: bcFormat },
        payload: bcValue.trim(),
        design: {
          color: bcColor,
          bg: bcBg,
          width: String(bcWidth),
          height: String(bcHeight),
          showValue: String(bcShowValue),
        },
        createdAt: new Date().toISOString(),
      });
    } else {
      if (!payload) return;
      await saveStatic({
        id: crypto.randomUUID(),
        name,
        type,
        kind: "qr",
        content: data,
        payload,
        design: { color, bg, dot, size, level },
        createdAt: new Date().toISOString(),
      });
    }
    lastSavedSig.current = sig;
  }

  async function downloadQr(extension: "png" | "jpeg" | "svg") {
    if (!payload) return toast.error("Enter valid QR information first");
    try {
      await qr.current?.download({ name: fileSlug(), extension });
      void autoSaveHistory();
      toast.success("QR downloaded");
    } catch {
      toast.error("Download failed");
    }
  }

  function downloadBarcode(kind: "png" | "jpeg" | "svg") {
    if (bcError) return toast.error(bcError);
    try {
      if (kind === "svg") {
        if (!bcSvg.current) return;
        const blob = new Blob(
          [new XMLSerializer().serializeToString(bcSvg.current)],
          { type: "image/svg+xml" },
        );
        triggerDownload(URL.createObjectURL(blob), `${fileSlug()}.svg`);
        void autoSaveHistory();
      } else {
        if (!bcCanvas.current) return;
        bcCanvas.current.toBlob(
          (blob) => {
            if (!blob) return toast.error("Download failed");
            triggerDownload(
              URL.createObjectURL(blob),
              `${fileSlug()}.${kind === "png" ? "png" : "jpg"}`,
            );
            void autoSaveHistory();
          },
          kind === "png" ? "image/png" : "image/jpeg",
          0.95,
        );
      }
      toast.success("Barcode downloaded");
    } catch {
      toast.error("Download failed");
    }
  }

  function triggerDownload(href: string, filename: string) {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 4000);
  }

  async function save() {
    if (mode === "barcode") {
      if (bcError) return toast.error(bcError);
      await saveStatic({
        id: crypto.randomUUID(),
        name,
        type: "barcode",
        kind: "barcode",
        format: bcFormat,
        content: { value: bcValue.trim(), format: bcFormat },
        payload: bcValue.trim(),
        design: {
          color: bcColor,
          bg: bcBg,
          width: String(bcWidth),
          height: String(bcHeight),
          showValue: String(bcShowValue),
        },
        createdAt: new Date().toISOString(),
      });
      lastSavedSig.current = currentSig();
      return toast.success("Barcode saved to this browser");
    }
    if (!payload) return toast.error("Enter valid QR information first");
    await saveStatic({
      id: crypto.randomUUID(),
      name,
      type,
      kind: "qr",
      content: data,
      payload,
      design: { color, bg, dot, size, level },
      createdAt: new Date().toISOString(),
    });
    lastSavedSig.current = currentSig();
    toast.success("Saved to this browser");
  }

  const isQr = mode === "qr";

  return (
    <main className="container" style={{ padding: "42px 0 70px" }}>
      <div className="eyebrow">QR &amp; Barcode studio</div>
      <h1 style={{ fontSize: 38, letterSpacing: "-.04em", margin: "8px 0" }}>
        Create your code
      </h1>
      <p className="muted" style={{ marginTop: 0 }}>
        QR code নাকি barcode — বেছে নাও, content দাও, design নিজের মতো সাজাও।
      </p>

      <div className="mode-tabs" role="tablist" aria-label="Code type">
        <button
          type="button"
          role="tab"
          aria-selected={isQr}
          className={`mode-tab ${isQr ? "active" : ""}`}
          onClick={() => {
            setMode("qr");
            if (name === "My Barcode") setName("My QR Code");
          }}
        >
          <QrCode size={18} /> QR Code
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isQr}
          className={`mode-tab ${!isQr ? "active" : ""}`}
          onClick={() => {
            setMode("barcode");
            if (name === "My QR Code") setName("My Barcode");
          }}
        >
          <Barcode size={18} /> Barcode
        </button>
      </div>

      <div className="create-grid" style={{ marginTop: 6 }}>
        <section key={mode} className="panel" style={{ padding: 24 }}>
          {isQr ? (
            <>
              <h2 style={{ fontSize: 19, marginTop: 0 }}>1. QR content</h2>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 22,
                }}
              >
                {(Object.keys(labels) as QRType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={`btn ${type === t ? "" : "ghost"}`}
                    style={{ padding: "8px 12px", fontSize: 13 }}
                  >
                    {labels[t]}
                  </button>
                ))}
              </div>
              <label
                className="muted"
                style={{ fontSize: 13, fontWeight: 700 }}
              >
                QR name
              </label>
              <input
                className="field"
                style={{ margin: "7px 0 16px" }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
              />
              {fields[type].map((f) => (
                <div key={`${type}-${f.key}`} style={{ marginBottom: 14 }}>
                  <label
                    className="muted"
                    style={{ fontSize: 13, fontWeight: 700 }}
                  >
                    {f.label}
                  </label>
                  {f.key === "encryption" ? (
                    <select
                      className="field"
                      style={{ marginTop: 7 }}
                      value={data[f.key] || "WPA"}
                      onChange={(e) => update(f.key, e.target.value)}
                    >
                      <option>WPA</option>
                      <option>WEP</option>
                      <option>nopass</option>
                    </select>
                  ) : (
                    <input
                      className="field"
                      style={{ marginTop: 7 }}
                      type={f.type || "text"}
                      placeholder={f.placeholder}
                      value={data[f.key] ?? ""}
                      onChange={(e) => update(f.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
              <div
                style={{
                  height: 1,
                  background: "var(--line)",
                  margin: "24px 0",
                }}
              />
              <h2 style={{ fontSize: 19 }}>2. Customize design</h2>
              <div
                className="grid-auto"
                style={{ gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}
              >
                <div>
                  <label className="muted" style={{ fontSize: 13 }}>
                    QR color
                  </label>
                  <input
                    className="field"
                    style={{ height: 44, padding: 4 }}
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </div>
                <div>
                  <label className="muted" style={{ fontSize: 13 }}>
                    Background
                  </label>
                  <input
                    className="field"
                    style={{ height: 44, padding: 4 }}
                    type="color"
                    value={bg}
                    onChange={(e) => setBg(e.target.value)}
                  />
                </div>
                <div>
                  <label className="muted" style={{ fontSize: 13 }}>
                    Dot style
                  </label>
                  <select
                    className="field"
                    value={dot}
                    onChange={(e) => setDot(e.target.value)}
                  >
                    <option value="rounded">Rounded</option>
                    <option value="dots">Dots</option>
                    <option value="square">Square</option>
                    <option value="classy">Classy</option>
                    <option value="classy-rounded">Classy rounded</option>
                  </select>
                </div>
                <div>
                  <label className="muted" style={{ fontSize: 13 }}>
                    Error correction
                  </label>
                  <select
                    className="field"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    {["L", "M", "Q", "H"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <label className="muted" style={{ fontSize: 13 }}>
                  QR size: {size}px
                </label>
                <input
                  style={{ width: "100%" }}
                  type="range"
                  min="180"
                  max="600"
                  step="20"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                />
              </div>
              <div style={{ marginTop: 14 }}>
                <label className="muted" style={{ fontSize: 13 }}>
                  Logo (optional)
                </label>
                <input
                  className="field"
                  style={{ marginTop: 7 }}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    if (f.size > 1024 * 1024)
                      return toast.error("Logo must be 1MB or smaller");
                    const r = new FileReader();
                    r.onload = () => setLogo(String(r.result));
                    r.readAsDataURL(f);
                  }}
                />
                <p className="muted" style={{ fontSize: 11 }}>
                  PNG, JPG or WebP · Maximum 1MB. Test scanning after adding a
                  logo.
                </p>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    marginTop: 12,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={autoIcon}
                    disabled={!!logo}
                    onChange={(e) => setAutoIcon(e.target.checked)}
                  />{" "}
                  Auto icon in the center (Wi-Fi, WhatsApp, Telegram...)
                </label>
                {logo ? (
                  <p className="muted" style={{ fontSize: 11 }}>
                    Custom logo uploaded — auto icon is off.
                  </p>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: 19, marginTop: 0 }}>1. Barcode content</h2>
              <label
                className="muted"
                style={{ fontSize: 13, fontWeight: 700 }}
              >
                Barcode name
              </label>
              <input
                className="field"
                style={{ margin: "7px 0 16px" }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
              />
              <div style={{ marginBottom: 14 }}>
                <label
                  className="muted"
                  style={{ fontSize: 13, fontWeight: 700 }}
                >
                  Barcode format
                </label>
                <select
                  className="field"
                  style={{ marginTop: 7 }}
                  value={bcFormat}
                  onChange={(e) => setBcFormat(e.target.value)}
                >
                  {BARCODE_FORMATS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
                <p
                  className="muted"
                  style={{ fontSize: 12, margin: "7px 0 0" }}
                >
                  {bcInfo.hint}
                </p>
              </div>
              <div style={{ marginBottom: 14 }}>
                <label
                  className="muted"
                  style={{ fontSize: 13, fontWeight: 700 }}
                >
                  Content
                </label>
                <input
                  className="field"
                  style={{ marginTop: 7 }}
                  placeholder={bcInfo.placeholder}
                  value={bcValue ?? ""}
                  onChange={(e) => setBcValue(e.target.value)}
                  maxLength={80}
                />
                {bcError ? (
                  <p
                    style={{
                      color: "#d64545",
                      fontSize: 12,
                      margin: "7px 0 0",
                    }}
                  >
                    {bcError}
                  </p>
                ) : (
                  <p
                    className="muted"
                    style={{ fontSize: 12, margin: "7px 0 0" }}
                  >
                    ✓ এই format-এ content ঠিক আছে
                  </p>
                )}
              </div>
              <div
                style={{
                  height: 1,
                  background: "var(--line)",
                  margin: "24px 0",
                }}
              />
              <h2 style={{ fontSize: 19 }}>2. Customize design</h2>
              <div
                className="grid-auto"
                style={{ gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}
              >
                <div>
                  <label className="muted" style={{ fontSize: 13 }}>
                    Bar color
                  </label>
                  <input
                    className="field"
                    style={{ height: 44, padding: 4 }}
                    type="color"
                    value={bcColor}
                    onChange={(e) => setBcColor(e.target.value)}
                  />
                </div>
                <div>
                  <label className="muted" style={{ fontSize: 13 }}>
                    Background
                  </label>
                  <input
                    className="field"
                    style={{ height: 44, padding: 4 }}
                    type="color"
                    value={bcBg}
                    onChange={(e) => setBcBg(e.target.value)}
                  />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <label className="muted" style={{ fontSize: 13 }}>
                  Bar width: {bcWidth}
                </label>
                <input
                  style={{ width: "100%" }}
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={bcWidth}
                  onChange={(e) => setBcWidth(Number(e.target.value))}
                />
              </div>
              <div style={{ marginTop: 14 }}>
                <label className="muted" style={{ fontSize: 13 }}>
                  Height: {bcHeight}px
                </label>
                <input
                  style={{ width: "100%" }}
                  type="range"
                  min="50"
                  max="160"
                  step="10"
                  value={bcHeight}
                  onChange={(e) => setBcHeight(Number(e.target.value))}
                />
              </div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  marginTop: 16,
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                <input
                  type="checkbox"
                  checked={bcShowValue}
                  onChange={(e) => setBcShowValue(e.target.checked)}
                />{" "}
                নিচে নম্বর/লেখা দেখাও (human-readable)
              </label>
            </>
          )}

          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginTop: 22,
            }}
          >
            {isQr ? (
              <>
                <button className="btn" onClick={() => downloadQr("png")}>
                  <Download size={16} /> PNG
                </button>
                <button
                  className="btn secondary"
                  onClick={() => downloadQr("jpeg")}
                >
                  JPG
                </button>
                <button className="btn ghost" onClick={() => downloadQr("svg")}>
                  SVG
                </button>
              </>
            ) : (
              <>
                <button className="btn" onClick={() => downloadBarcode("png")}>
                  <Download size={16} /> PNG
                </button>
                <button
                  className="btn secondary"
                  onClick={() => downloadBarcode("jpeg")}
                >
                  JPG
                </button>
                <button
                  className="btn ghost"
                  onClick={() => downloadBarcode("svg")}
                >
                  SVG
                </button>
              </>
            )}
            <button className="btn ghost" onClick={save}>
              <Save size={16} /> Save
            </button>
          </div>
        </section>

        <aside
          className="panel preview-aside"
          style={{ padding: 24, textAlign: "center" }}
        >
          <div className="eyebrow">Live preview</div>
          <h2 style={{ fontSize: 20, margin: "8px 0 20px" }}>
            {isQr ? "Your QR code" : "Your barcode"}
          </h2>
          {isQr ? (
            <>
              <div className="preview-well">
                <div
                  ref={target}
                  className="qr-rounded"
                  style={{ maxWidth: "100%" }}
                />
              </div>
              <div style={{ fontWeight: 700, marginTop: 16 }}>
                {name || "Untitled QR"}
              </div>
              <p
                className="muted"
                style={{ fontSize: 12, overflowWrap: "anywhere" }}
              >
                {payload || "Complete the form to generate your QR code"}
              </p>
              {!payload && (
                <p style={{ color: "#bd6a20", fontSize: 12 }}>
                  Please check your input fields.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="preview-well" style={{ minHeight: 220 }}>
                {bcError ? (
                  <p style={{ color: "#d64545", fontSize: 13, padding: 12 }}>
                    {bcError}
                  </p>
                ) : (
                  <canvas ref={bcCanvas} style={{ maxWidth: "100%" }} />
                )}
              </div>
              {/* SVG download-এর জন্য লুকানো render */}
              <svg ref={bcSvg} style={{ display: "none" }} aria-hidden="true" />
              <div style={{ fontWeight: 700, marginTop: 16 }}>
                {name || "Untitled Barcode"}
              </div>
              <p className="muted" style={{ fontSize: 12 }}>
                {bcInfo.label} · {bcValue.trim() || "—"}
              </p>
              <p className="muted" style={{ fontSize: 11 }}>
                প্রিন্টের আগে আসল scanner/phone দিয়ে একবার scan করে যাচাই করে
                নাও।
              </p>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
