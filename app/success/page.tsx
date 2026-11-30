import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { SuccessView } from "@/components/success/SuccessView";

export const metadata: Metadata = {
  title: "You're on the list",
  robots: { index: false, follow: false },
  alternates: { canonical: "/success" },
};

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-ink">
      <header className="border-b border-line/70">
        <div className="mx-auto flex h-[72px] w-full max-w-5xl items-center justify-between px-5 lg:px-8">
          <Link href="/" aria-label="GLOWRATIO home">
            <Logo />
          </Link>
          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
            Early access confirmed
          </span>
        </div>
      </header>

      <main className="px-5 py-12 sm:py-16">
        <SuccessView />
      </main>

      <footer className="border-t border-line/60 py-8 text-center text-[10px] text-muted/60">
        GLOWRATIO · Your Features. Your Potential.
      </footer>
    </div>
  );
}
