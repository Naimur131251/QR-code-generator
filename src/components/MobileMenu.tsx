"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, Home, LayoutGrid, Menu, Plus, X } from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/create", label: "Create", icon: Plus },
  { href: "/my-qr", label: "My QR Codes", icon: LayoutGrid },
  { href: "/history", label: "History", icon: History },
];

/** মোবাইলে hamburger menu — CSS .mobile-menu দিয়েই শুধু ছোট স্ক্রিনে দেখা যায়। */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div ref={boxRef} className="mobile-menu" style={{ position: "relative" }}>
      <button
        type="button"
        aria-label="Menu খোলো"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "grid",
          placeItems: "center",
          width: 40,
          height: 40,
          borderRadius: 12,
          border: "1px solid var(--line)",
          background: "var(--panel)",
          color: "var(--ink)",
        }}
      >
        {open ? <X size={19} /> : <Menu size={19} />}
      </button>
      {open && (
        <nav
          style={{
            position: "absolute",
            right: 0,
            top: 48,
            minWidth: 210,
            padding: 8,
            zIndex: 50,
            background: "var(--panel)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            boxShadow: "0 18px 44px rgba(10,14,40,.22)",
            display: "grid",
            gap: 2,
          }}
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "11px 12px",
                borderRadius: 11,
                fontWeight: 650,
                fontSize: 15,
                background:
                  pathname === l.href ? "var(--brand-soft)" : "transparent",
                color:
                  pathname === l.href ? "var(--brand-strong)" : "var(--ink)",
              }}
            >
              <l.icon size={18} /> {l.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
