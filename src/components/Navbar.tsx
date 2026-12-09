import Link from "next/link";
import { QrCode, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InstallButton } from "@/components/InstallButton";
import { MobileMenu } from "@/components/MobileMenu";
export function Navbar() {
  return (
    <header
      style={{
        background: "var(--nav-bg)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid var(--line)",
        position: "sticky",
        top: 0,
        zIndex: 20,
      }}
    >
      <div
        className="container"
        style={{
          height: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontWeight: 850,
            fontSize: 20,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              background: "var(--brand-soft)",
              color: "var(--brand-strong)",
              padding: 9,
              borderRadius: 12,
              display: "grid",
              placeItems: "center",
            }}
          >
            <QrCode size={22} />
          </span>
          <span>
            <span style={{ color: "var(--brand-strong)" }}>N</span>Scan
          </span>
        </Link>
        <nav className="desktop-nav">
          <Link className="navlink" href="/">
            Home
          </Link>
          <Link className="navlink" href="/create">
            Create
          </Link>
          <Link className="navlink" href="/scan">
            Scan
          </Link>
          <Link className="navlink" href="/my-qr">
            My QR Codes
          </Link>
          <Link className="navlink" href="/history">
            History
          </Link>
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span className="nav-install">
            <InstallButton />
          </span>
          <ThemeToggle />
          <Link
            href="/create"
            className="btn nav-create"
            style={{ fontSize: 14 }}
          >
            <Plus size={17} /> Create
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
