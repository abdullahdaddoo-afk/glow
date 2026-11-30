import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { VerifyClient } from "@/components/success/VerifyClient";

export const metadata: Metadata = {
  title: "Verify your registration",
  robots: { index: false, follow: false },
  alternates: { canonical: "/verify" },
};

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-ink">
      <header className="border-b border-line/70">
        <div className="mx-auto flex h-[72px] w-full max-w-5xl items-center justify-between px-5 lg:px-8">
          <Link href="/" aria-label="GLOWRATIO home">
            <Logo />
          </Link>
          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
            Secure verification
          </span>
        </div>
      </header>

      <main className="px-5 py-12 sm:py-16">
        <VerifyClient />
      </main>
    </div>
  );
}
