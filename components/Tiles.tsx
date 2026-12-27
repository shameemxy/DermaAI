import type { ReactNode } from "react";
import Link from "next/link";
import type { Icon } from "@phosphor-icons/react";

/** Soft squares with an icon above a label. One of them can be chosen. */
export function IconTiles<T extends string>({
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  label: string;
  items: readonly { id: T; label: string; icon: Icon }[];
  value: T | null;
  onChange: (id: T) => void;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-4 gap-2">
      {items.map(({ id, label: text, icon: IconShape }) => {
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-tile text-[13px] transition duration-200 ease-out active:scale-[0.97] disabled:opacity-50 ${
              on ? "bg-clay font-medium text-espresso shadow-lift ring-1 ring-taupe" : "text-chocolate hover:bg-clay/60 hover:text-espresso"
            }`}
          >
            <IconShape size={24} weight="duotone" aria-hidden />
            {text}
          </button>
        );
      })}
    </div>
  );
}

/** The same squares as plain links. */
export function LinkTiles({ label, items }: { label: string; items: readonly { href: string; label: string; icon: Icon }[] }) {
  return (
    <nav aria-label={label} className="grid grid-cols-4 gap-2.5">
      {items.map(({ href, label: text, icon: IconShape }) => (
        <Link
          key={href}
          href={href}
          className="flex min-h-[80px] flex-col items-center justify-center gap-1.5 rounded-tile bg-clay text-[13px] text-chocolate transition duration-200 ease-out hover:bg-taupe hover:text-espresso active:scale-[0.97]"
        >
          <IconShape size={26} weight="duotone" aria-hidden />
          {text}
        </Link>
      ))}
    </nav>
  );
}

/** A small label over a serif number, like a calendar day. The row overlaps the sheet below it. */
export function NumberTiles<T extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: readonly { id: T; label: ReactNode; number: ReactNode; hint?: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-1.5">
      {items.map(({ id, label: text, number, hint }) => {
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            aria-label={hint}
            onClick={() => onChange(id)}
            className={`on-dark flex h-[66px] min-w-0 flex-1 flex-col items-center justify-center rounded-tile border-4 border-sand transition duration-200 ease-out active:scale-[0.97] ${
              on ? "-translate-y-0.5 bg-gradient-to-b from-[#443327] to-[#291d15] text-cream" : "bg-sand text-espresso hover:bg-clay"
            }`}
          >
            <span className={`max-w-full truncate px-0.5 text-[13px] leading-tight ${on ? "" : "text-chocolate"}`}>{text}</span>
            <span className="display text-[21px] leading-tight">{number}</span>
          </button>
        );
      })}
    </div>
  );
}
