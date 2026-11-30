"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { primaryButton } from "@/components/ui/buttonStyles";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { label: "Home", href: "/#top" },
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "FAQ", href: "/#faq" },
];

export function Header({
  announcement,
  logoUrl,
  brandName,
}: {
  announcement?: string;
  logoUrl?: string;
  brandName?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-line/80 bg-ink/88 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      {announcement ? (
        <div className="border-b border-gold/15 bg-gold/[0.06] px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-gold">
          {announcement}
        </div>
      ) : null}

      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
        <Link
          href="/#top"
          aria-label="GLOWRATIO home"
          className="shrink-0"
          onClick={() => setOpen(false)}
        >
          <Logo logoUrl={logoUrl} brandName={brandName} />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[12px] font-medium tracking-wide text-muted transition-colors hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/#join"
            className={cn(primaryButton, "whitespace-nowrap px-4 py-2.5 sm:px-5")}
          >
            <span className="sm:hidden">Join</span>
            <span className="hidden sm:inline">Join Waitlist</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-fg md:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-navigation"
          className="border-t border-line bg-ink px-5 pb-6 pt-3 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center justify-between border-b border-line/70 py-4 text-sm text-fg"
                onClick={() => setOpen(false)}
              >
                {link.label}
                <ArrowRight className="h-4 w-4 text-gold/70" aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <Link
            href="/#join"
            className={cn(primaryButton, "mt-5 w-full")}
            onClick={() => setOpen(false)}
          >
            Claim Early Access
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="mt-3 text-center text-[10px] uppercase tracking-[0.14em] text-muted">
            No payment required
          </p>
        </div>
      ) : null}
    </header>
  );
}
