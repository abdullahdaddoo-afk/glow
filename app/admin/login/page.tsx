import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line/70 px-5 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" aria-label="GLOWRATIO home">
            <Logo />
          </Link>
          <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-muted">
            Private area
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <LoginForm />
      </main>

      <footer className="py-6 text-center text-[9px] text-muted/50">
        Authorised administrators only.
      </footer>
    </div>
  );
}
