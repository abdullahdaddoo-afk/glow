"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Share2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { apiFetch } from "@/lib/client/api";
import { cn } from "@/lib/utils/cn";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/waitlist", label: "Waitlist", icon: Users },
  { href: "/admin/campaigns", label: "Campaigns", icon: Gift },
  { href: "/admin/referrals", label: "Referrals", icon: Share2 },
  { href: "/admin/content", label: "Website content", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

type Admin = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "SUPERADMIN";
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    void apiFetch<{ admin: Admin }>("/api/v1/admin/auth/me")
      .then((data) => setAdmin(data.admin))
      .catch(() => {
        window.location.href = "/admin/login";
      });
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const logout = async () => {
    try {
      await fetch("/api/v1/admin/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/admin/login";
    }
  };

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-medium transition",
              active
                ? "bg-gold/[0.1] text-gold"
                : "text-muted hover:bg-white/[0.03] hover:text-fg",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#08080a] lg:flex">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line/80 bg-card/50 p-5 lg:flex lg:sticky lg:top-0 lg:h-screen">
        <Link href="/admin" aria-label="GLOWRATIO admin">
          <Logo className="text-[15px]" />
        </Link>
        <p className="mt-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-muted/60">
          Admin dashboard
        </p>

        <div className="mt-7 flex-1">
          {nav}
          <div className="mt-5 border-t border-line/70 pt-4">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-[10px] text-muted transition hover:text-fg"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View website
            </Link>
          </div>
        </div>

        <div className="border-t border-line/70 pt-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/20 bg-gold/[0.08] text-[11px] font-bold text-gold">
              {(admin?.name || "A").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-fg">
                {admin?.name || "Admin"}
              </p>
              <p className="truncate text-[9px] text-muted">{admin?.email || ""}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-gold/70">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            {admin?.role === "SUPERADMIN" ? "Super admin" : "Admin"}
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="mt-3 flex w-full items-center gap-2 rounded-xl border border-line px-3 py-2 text-[10px] text-muted transition hover:border-warn/30 hover:text-warn"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line/80 bg-[#08080a]/90 px-4 backdrop-blur lg:hidden">
          <Link href="/admin">
            <Logo className="text-[13px]" />
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
            onClick={() => setMenuOpen((value) => !value)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </header>

        {menuOpen ? (
          <div className="border-b border-line bg-card p-4 lg:hidden">
            {nav}
            <button
              type="button"
              onClick={() => void logout()}
              className="mt-3 flex w-full items-center gap-2 rounded-xl border border-line px-3 py-2 text-[10px] text-muted"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        ) : null}

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
