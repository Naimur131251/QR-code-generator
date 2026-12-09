import Link from "next/link";
import { Plus } from "lucide-react";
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
              // background: "var(--brand-soft)",
              color: "var(--brand-strong)",
              // padding: 9,
              borderRadius: 12,
              display: "grid",
              placeItems: "center",
            }}
          >
            <svg
              width="35"
              height="35"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* নীল রঙের বাইরের ব্যাকগ্রাউন্ড */}
              <rect width="200" height="200" rx="40" fill="#5B67E8" />

              {/* সাদা রাউন্ডেড ব্যাকগ্রাউন্ড বক্স */}
              <rect
                x="28"
                y="28"
                width="136"
                height="136"
                rx="30"
                fill="#FFFFFF"
              />

              {/* উপরের বাম পাশের QR স্কয়ার */}
              <rect
                x="46"
                y="46"
                width="52"
                height="52"
                rx="11"
                stroke="#181924"
                strokeWidth="10"
              />
              <rect
                x="63"
                y="63"
                width="18"
                height="18"
                rx="4"
                fill="#181924"
              />

              {/* উপরের ডান পাশের QR স্কয়ার */}
              <rect
                x="110"
                y="46"
                width="52"
                height="52"
                rx="11"
                stroke="#181924"
                strokeWidth="10"
              />
              <rect
                x="127"
                y="63"
                width="18"
                height="18"
                rx="4"
                fill="#181924"
              />

              {/* নিচের বাম পাশের QR স্কয়ার */}
              <rect
                x="46"
                y="110"
                width="52"
                height="52"
                rx="11"
                stroke="#181924"
                strokeWidth="10"
              />
              <rect
                x="63"
                y="127"
                width="18"
                height="18"
                rx="4"
                fill="#181924"
              />

              {/* নিচের ডান পাশের ৫টি ছোট ডট */}
              <rect
                x="112"
                y="112"
                width="16"
                height="16"
                rx="4"
                fill="#181924"
              />
              <rect
                x="146"
                y="112"
                width="16"
                height="16"
                rx="4"
                fill="#181924"
              />
              <rect
                x="134"
                y="132"
                width="16"
                height="16"
                rx="4"
                fill="#181924"
              />
              <rect
                x="112"
                y="152"
                width="16"
                height="16"
                rx="4"
                fill="#181924"
              />
              <rect
                x="148"
                y="152"
                width="16"
                height="16"
                rx="4"
                fill="#181924"
              />
            </svg>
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
