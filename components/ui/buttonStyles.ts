export const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-not-allowed disabled:opacity-55";

export const primaryButton = `${buttonBase} bg-gold px-6 py-3.5 text-ink hover:bg-gold-soft hover:shadow-[0_0_40px_-10px_rgba(245,213,71,0.7)]`;

export const secondaryButton = `${buttonBase} border border-line bg-white/[0.02] px-6 py-3.5 text-fg hover:border-gold/50 hover:bg-white/[0.04]`;

export const smallGhostButton = `${buttonBase} border border-line px-4 py-2 text-[10px] text-muted hover:border-gold/40 hover:text-fg`;
