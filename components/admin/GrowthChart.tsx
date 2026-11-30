import type { GrowthPoint } from "@/lib/admin/dashboard";

export function GrowthChart({ data }: { data: GrowthPoint[] }) {
  const width = 680;
  const height = 190;
  const paddingX = 8;
  const paddingY = 18;
  const max = Math.max(1, ...data.map((point) => point.count));
  const step = data.length > 1 ? (width - paddingX * 2) / (data.length - 1) : 0;

  const coordinates = data.map((point, index) => {
    const x = paddingX + index * step;
    const y = height - paddingY - (point.count / max) * (height - paddingY * 2);
    return [x, y] as const;
  });

  const line = coordinates.map(([x, y]) => `${x},${y}`).join(" ");
  const area = `M ${coordinates[0]?.[0] ?? 0},${height - paddingY} L ${coordinates
    .map(([x, y]) => `${x},${y}`)
    .join(" L ")} L ${coordinates[coordinates.length - 1]?.[0] ?? width},${height - paddingY} Z`;

  const total = data.reduce((sum, point) => sum + point.count, 0);

  return (
    <div>
      <div className="mb-3 flex items-end justify-between">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
            Last 30 days
          </p>
          <p className="mt-1 font-display text-xl font-extrabold text-fg">
            +{total} registrations
          </p>
        </div>
        <p className="text-[9px] text-muted">Daily</p>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Registration growth chart for the last 30 days, ${total} total registrations`}
      >
        <defs>
          <linearGradient id="growth-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5D547" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F5D547" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((fraction) => (
          <line
            key={fraction}
            x1={0}
            x2={width}
            y1={height - paddingY - fraction * (height - paddingY * 2)}
            y2={height - paddingY - fraction * (height - paddingY * 2)}
            stroke="#303034"
            strokeWidth="0.6"
          />
        ))}
        <path d={area} fill="url(#growth-fill)" />
        <polyline
          points={line}
          fill="none"
          stroke="#F5D547"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {coordinates.length > 0 ? (
          <circle
            cx={coordinates[coordinates.length - 1][0]}
            cy={coordinates[coordinates.length - 1][1]}
            r="3.5"
            fill="#F5D547"
          />
        ) : null}
      </svg>

      <div className="mt-1 flex justify-between text-[8px] uppercase tracking-[0.08em] text-muted/50">
        <span>{data[0]?.date ?? ""}</span>
        <span>{data[data.length - 1]?.date ?? ""}</span>
      </div>
    </div>
  );
}
