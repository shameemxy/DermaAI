import type { ReactNode } from "react";

const RADIUS = 97;
const LENGTH = 2 * Math.PI * RADIUS;

/** Progress ring. With `draw` it fills once when it first appears. */
export default function Ring({
  value,
  color = "#33261D",
  draw = false,
  seconds,
  className = "w-[208px]",
  children,
}: {
  /** 0 to 100. */
  value: number;
  color?: string;
  draw?: boolean;
  /** How long a change of value takes. */
  seconds?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative aspect-square ${className}`}>
      <svg viewBox="0 0 208 208" className="size-full -rotate-90" aria-hidden focusable="false">
        <circle cx="104" cy="104" r={RADIUS} fill="#F2E9DC" stroke="#D6C4AE" strokeWidth="14" />
        {value > 0 && (
          <circle
            cx="104"
            cy="104"
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - Math.min(value, 100) / 100)}
            className={draw ? "ring-draw" : "ring-fill"}
            style={{ "--length": LENGTH, ...(seconds && { transitionDuration: `${seconds}s` }) } as React.CSSProperties}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-espresso">{children}</div>
    </div>
  );
}
