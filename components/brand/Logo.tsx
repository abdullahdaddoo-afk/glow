import { cn } from "@/lib/utils/cn";

export function Logo({
  className,
  logoUrl,
  brandName = "GLOWRATIO",
}: {
  className?: string;
  logoUrl?: string;
  brandName?: string;
}) {
  if (logoUrl) {
    return (
      // Admin-provided logo can point at any host, so next/image's static
      // remote allowlist would block it. The URL is rendered as an image only.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt={brandName}
        className={cn("h-6 w-auto max-w-[180px] object-contain", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "font-display text-[17px] font-extrabold tracking-[0.2em] text-fg",
        className,
      )}
    >
      GLOW<span className="text-gold">RATIO</span>
    </span>
  );
}
