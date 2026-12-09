import Link from "next/link";
import { OpenScanRedirect } from "@/components/OpenScanRedirect";
import {
  ArrowUpRight,
  Barcode,
  MoonStar,
  Download,
  Palette,
  ChartNoAxesCombined,
  ShieldCheck,
  Wifi,
  Globe,
  Contact,
  Mail,
  MessageCircle,
  ScanLine,
} from "lucide-react";
const features = [
  {
    icon: Palette,
    title: "Advanced customization",
    desc: "Personalize colors, gradients, dots, corner styles and your own logo.",
  },
  {
    icon: Download,
    title: "Flexible downloads",
    desc: "Export your QR design as PNG, JPG or SVG.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Dynamic QR analytics",
    desc: "Track scan activity and update destinations without reprinting.",
  },
  {
    icon: Barcode,
    title: "Barcodes too",
    desc: "CODE128, EAN-13, UPC, CODE39 and more — with print-ready PNG, JPG and SVG exports.",
  },
  {
    icon: MoonStar,
    title: "Dark mode + installable",
    desc: "Light/dark theme toggle, and install it as an app that works offline.",
  },
  {
    icon: ShieldCheck,
    title: "No account required",
    desc: "Create static QR codes instantly, with no sign-up.",
  },
];
const types = [
  [Globe, "Website URL"],
  [Wifi, "Wi-Fi"],
  [Contact, "Contact card"],
  [Mail, "Email"],
  [MessageCircle, "WhatsApp"],
] as const;
export default function Home() {
  return (
    <main>
      <OpenScanRedirect />
      <section className="hero-section" style={{ padding: "82px 0 64px" }}>
        <div
          className="container hero-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr .8fr",
            gap: 50,
            alignItems: "center",
          }}
        >
          <div>
            <div className="eyebrow">A smarter way to connect</div>
            <h1
              style={{
                fontSize: "clamp(42px,6vw,68px)",
                lineHeight: 1.04,
                letterSpacing: "-.055em",
                margin: "18px 0",
                fontWeight: 850,
              }}
            >
              Create QR codes & barcodes
              <br />
              <span style={{ color: "#5b5ce2" }}>that stand out.</span>
            </h1>
            <p
              className="muted"
              style={{ fontSize: 18, lineHeight: 1.7, maxWidth: 570 }}
            >
              Generate, customize and manage beautiful QR codes and barcodes in
              one simple workspace. Start for free, no account required.
            </p>
            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                marginTop: 28,
              }}
            >
              <Link className="btn" href="/create">
                Start creating <ArrowUpRight size={18} />
              </Link>
              <Link
                className="btn"
                href="/scan"
                style={{ background: "#0ea5e9" }}
              >
                Scan QR / Barcode <ScanLine size={18} />
              </Link>
              <Link className="btn ghost" href="/my-qr">
                Explore QR manager
              </Link>
            </div>
            <div className="muted" style={{ fontSize: 13, marginTop: 22 }}>
              ✓ Camera scan · ✓ Static QR codes · ✓ 8 barcode formats · ✓
              Dynamic QR links · ✓ PNG, JPG & SVG
            </div>
          </div>
          <div
            className="panel"
            style={{
              padding: 28,
              textAlign: "center",
              maxWidth: 390,
              justifySelf: "center",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "inline-grid",
                placeItems: "center",
                background: "var(--brand-soft)",
                padding: 24,
                borderRadius: 24,
              }}
            >
              <QrCodeArt />
            </div>
            <h3 style={{ fontSize: 20, margin: "20px 0 6px" }}>
              Your next QR code starts here
            </h3>
            <p className="muted" style={{ fontSize: 14 }}>
              Make it useful. Make it yours.
            </p>
            <Link
              href="/create"
              className="btn"
              style={{ width: "100%", marginTop: 14 }}
            >
              Create your QR code
            </Link>
          </div>
        </div>
      </section>
      <section className="container" style={{ padding: "60px 0" }}>
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div className="eyebrow">Everything you need</div>
          <h2
            style={{ fontSize: 34, letterSpacing: "-.04em", margin: "10px 0" }}
          >
            One workspace. More possibilities.
          </h2>
        </div>
        <div className="grid-auto">
          {features.map((f) => (
            <article className="panel" key={f.title} style={{ padding: 24 }}>
              <div
                style={{
                  color: "var(--brand-strong)",
                  background: "var(--brand-soft)",
                  width: 44,
                  height: 44,
                  borderRadius: 13,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <f.icon size={22} />
              </div>
              <h3 style={{ fontSize: 18, margin: "18px 0 8px" }}>{f.title}</h3>
              <p
                className="muted"
                style={{ lineHeight: 1.6, fontSize: 14, margin: 0 }}
              >
                {f.desc}
              </p>
            </article>
          ))}
        </div>
      </section>
      <section className="soft-section" style={{ padding: "56px 0" }}>
        <div className="container">
          <div className="eyebrow">Ready for every use case</div>
          <h2 style={{ fontSize: 32, margin: "10px 0 24px" }}>
            What can you create?
          </h2>
          <div className="grid-auto">
            {types.map(([Icon, label]) => (
              <Link
                href="/create"
                className="panel"
                key={label}
                style={{
                  padding: 18,
                  display: "flex",
                  alignItems: "center",
                  gap: 13,
                }}
              >
                <Icon color="var(--brand-strong)" />
                <b>{label}</b>
                <ArrowUpRight size={16} style={{ marginLeft: "auto" }} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <footer
        className="container muted"
        style={{
          padding: "28px 0",
          fontSize: 13,
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          justifyContent: "space-between",
        }}
      >
        <span>© 2026 NScan</span>
        <span>Made for simple, useful connections.</span>
      </footer>
    </main>
  );
}
function QrCodeArt() {
  return (
    <div
      style={{
        width: 170,
        height: 170,
        background: "white",
        borderRadius: 12,
        padding: 12,
        display: "grid",
        gridTemplateColumns: "repeat(13,1fr)",
        gap: 3,
      }}
    >
      {Array.from({ length: 169 }, (_, i) => (
        <span
          key={i}
          style={{
            borderRadius: 2,
            background:
              [
                0, 1, 2, 3, 4, 5, 6, 13, 19, 26, 32, 39, 45, 52, 58, 65, 66, 67,
                68, 69, 70, 71, 78, 84, 91, 97, 104, 110, 117, 118, 119, 120,
                121, 122, 123, 130, 136, 143, 149, 156, 162, 163, 164, 165, 166,
                167, 168,
              ].includes(i) || (i * 17 + (i % 5) * 11) % 7 < 3
                ? "#282a39"
                : "transparent",
          }}
        />
      ))}
    </div>
  );
}
