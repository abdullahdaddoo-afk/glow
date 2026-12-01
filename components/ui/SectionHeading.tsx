import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
  titleAs: Title = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
  titleAs?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow ? (
        <div
          className={cn(
            "mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold",
            align === "center" && "justify-center",
          )}
        >
          <span className="h-px w-6 bg-gold/60" />
          {eyebrow}
          <span className="h-px w-6 bg-gold/60" />
        </div>
      ) : null}
      <Title className="font-display text-3xl font-extrabold tracking-tight text-fg sm:text-4xl lg:text-[2.9rem] lg:leading-[1.08]">
        {title}
      </Title>
      {description ? (
        <p className="mt-4 text-[15px] leading-7 text-muted sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
