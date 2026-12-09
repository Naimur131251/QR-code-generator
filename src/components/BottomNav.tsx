"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, PenLine, ScanLine, Settings } from "lucide-react";

const tabs = [
  { href: "/scan", label: "Scan", icon: ScanLine },
  { href: "/create", label: "Create", icon: PenLine },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNavView({ active }: { active: string | null }) {
  return (
    <nav className="bottom-nav" aria-label="App">
      {tabs.map((t) => {
        const on = active === t.href || (t.href !== "/scan" && !!active && active.startsWith(t.href));
        return (
          <Link key={t.href} href={t.href} className={on ? "bottom-tab active" : "bottom-tab"}>
            <t.icon size={21} />
            <span>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return <BottomNavView active={pathname} />;
}
