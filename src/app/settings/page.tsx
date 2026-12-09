import Link from "next/link";
import type { CSSProperties } from "react";
import { History, Info, LayoutGrid, Moon, ScanLine } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InstallButton } from "@/components/InstallButton";

export default function SettingsPage() {
  const row: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    padding: "16px 4px",
    borderBottom: "1px solid var(--line)",
  };
  const label: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    fontWeight: 650,
  };
  return (
    <main
      className="container"
      style={{ padding: "44px 0 70px", maxWidth: 640 }}
    >
      <div className="eyebrow">Settings</div>
      <h1>Settings</h1>
      <div className="panel" style={{ padding: "8px 20px", marginTop: 20 }}>
        <div style={row}>
          <span style={label}>
            <Moon size={19} /> Theme (Dark / Light)
          </span>
          <ThemeToggle />
        </div>
        <div style={row}>
          <span style={label}>
            <ScanLine size={19} /> App install করো
          </span>
          <InstallButton />
        </div>
        <div style={row}>
          <span style={label}>
            <LayoutGrid size={19} /> My QR Codes
          </span>
          <Link
            className="btn ghost"
            href="/my-qr"
            style={{ padding: "8px 14px" }}
          >
            খোলো
          </Link>
        </div>
        <div style={{ ...row, borderBottom: 0 }}>
          <span style={label}>
            <History size={19} /> Scan ও creation history
          </span>
          <Link
            className="btn ghost"
            href="/history"
            style={{ padding: "8px 14px" }}
          >
            খোলো
          </Link>
        </div>
      </div>
      <div className="panel" style={{ padding: 20, marginTop: 18 }}>
        <div style={{ ...label, marginBottom: 8 }}>
          <Info size={19} /> NScan সম্পর্কে
        </div>
        <p className="muted" style={{ fontSize: 14, lineHeight: 1.65 }}>
          QR code ও barcode তৈরি, scan আর manage করার app। Static QR আর scan
          history তোমার device-এই থাকে (browser storage); Dynamic QR-এর জন্য
          account-এর দরকার নেই — management link/token দিয়েই চালানো যায়।
        </p>
      </div>
    </main>
  );
}
