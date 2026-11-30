import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SOCIAL_ICONS } from "@/components/marketing/SocialIcons";
import { Year } from "@/components/marketing/Year";
import type { SiteSettingsView } from "@/lib/settings/service";
import type { SocialLinks } from "@/lib/types";

const SOCIAL_PLATFORMS: Array<{
  key: keyof SocialLinks;
  label: string;
  base: string;
}> = [
  { key: "tiktok", label: "TikTok", base: "https://www.tiktok.com/@" },
  { key: "instagram", label: "Instagram", base: "https://www.instagram.com/" },
  { key: "youtube", label: "YouTube", base: "https://www.youtube.com/@" },
  { key: "x", label: "X", base: "https://x.com/" },
  { key: "facebook", label: "Facebook", base: "https://www.facebook.com/" },
  { key: "whatsapp", label: "WhatsApp", base: "https://wa.me/" },
];

function safeSocialUrl(value: string, base: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("@")) return `${base}${trimmed.slice(1)}`;
  return `${base}${trimmed.replace(/^\/+/, "")}`;
}

export function SiteFooter({ settings }: { settings: SiteSettingsView }) {
  const { content, socialLinks } = settings;
  const footerLinks = content.footerLinks.filter(
    (link) => link.label.trim() && link.href.trim(),
  );

  return (
    <footer className="border-t border-line/80 bg-[#0a0a0c]">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.7fr_0.7fr_0.9fr]">
          <div>
            <Logo logoUrl={settings.logoUrl} brandName={settings.brandName} />
            <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.16em] text-gold/80">
              {settings.tagline}
            </p>
            <p className="mt-4 max-w-sm text-[12px] leading-6 text-muted">
              {content.footerAbout}
            </p>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-muted transition hover:text-gold"
            >
              {settings.contactEmail}
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <div>
            <h2 className="text-[9px] font-semibold uppercase tracking-[0.18em] text-fg">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {footerLinks.slice(0, 6).map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <Link
                    href={link.href}
                    className="text-[11px] text-muted transition hover:text-fg"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[9px] font-semibold uppercase tracking-[0.18em] text-fg">
              Legal
            </h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/privacy" className="text-[11px] text-muted transition hover:text-fg">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-[11px] text-muted transition hover:text-fg">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-[11px] text-muted transition hover:text-fg"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[9px] font-semibold uppercase tracking-[0.18em] text-fg">
              Follow
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {SOCIAL_PLATFORMS.map((platform) => {
                const url = safeSocialUrl(socialLinks[platform.key], platform.base);
                if (!url) return null;
                const Icon = SOCIAL_ICONS[platform.key];
                return (
                  <a
                    key={platform.key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`GLOWRATIO on ${platform.label}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition hover:border-gold/40 hover:text-gold"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
            <p className="mt-4 text-[10px] leading-5 text-muted/70">
              GLOWRATIO is currently in pre-launch development. The mobile app is not yet
              available.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line/70 pt-6 text-[10px] text-muted/60 sm:flex-row sm:items-center">
          <p>
            © <Year /> {settings.brandName}. All rights reserved.
          </p>
          <p>Your Features. Your Potential.</p>
        </div>
      </div>
    </footer>
  );
}
