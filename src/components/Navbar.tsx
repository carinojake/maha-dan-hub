"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Sword, BookOpen, ScrollText, Lock, Menu, X, Layers, Map as MapIcon, Gamepad2, Users } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "จักรวาล & ตัวละคร", icon: Sword },
  { href: "/character-library", label: "คลังตัวละคร", icon: Users },
  { href: "/act1-slice", label: "ทดลองเล่นบท 1–10", icon: Gamepad2, matchPrefix: "/act" },
  { href: "/maps", label: "แผนที่", icon: MapIcon },
  { href: "/arsenal", label: "คลังอาวุธ & สกิล", icon: Shield },
  { href: "/bestiary", label: "แผ่นออกแบบ & มอนสเตอร์", icon: Layers },
  { href: "/story", label: "อ่านเนื้อเรื่อง", icon: BookOpen },
  { href: "/control-hub", label: "กฎสวรรค์ C-001–C-023", icon: ScrollText },
  { href: "/admin", label: "Admin & Sync", icon: Lock },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B0B0E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#962D2D]/60 bg-[#962D2D]/20 font-serif text-lg font-bold text-[#D4AF37] group-hover:bg-[#962D2D]/40 transition">
            逆
          </span>
          <div>
            <div className="font-serif text-base font-bold tracking-wide text-white">
              มหาแดนพันภพ
            </div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#962D2D]">
              WORLD BIBLE v1.3 · MASTER HUB
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.matchPrefix
                ? pathname.startsWith(item.matchPrefix)
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#962D2D]/25 text-white border border-[#962D2D]/60"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 text-[#D4AF37]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden rounded-lg border border-white/10 p-2 text-zinc-300 hover:bg-white/5"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <nav className="md:hidden border-t border-white/10 bg-[#141419] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.matchPrefix
                ? pathname.startsWith(item.matchPrefix)
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active
                    ? "bg-[#962D2D]/30 text-white border border-[#962D2D]/60"
                    : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                <Icon className="h-4 w-4 text-[#D4AF37]" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
