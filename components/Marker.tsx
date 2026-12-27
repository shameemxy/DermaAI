import { CheckIcon, ExclamationMarkIcon, MinusIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import type { Concern } from "@/lib/ingredients";
import type { Fit } from "@/lib/verdict";

const STYLES = {
  clear: { icon: CheckIcon, className: "bg-sage text-cream" },
  watch: { icon: ExclamationMarkIcon, className: "border-[1.5px] border-terracotta bg-terracotta-tint text-terracotta" },
  avoid: { icon: XIcon, className: "bg-terracotta text-cream" },
  unknown: { icon: MinusIcon, className: "border-[1.5px] border-mocha text-chocolate" },
};

export type Mark = keyof typeof STYLES;

export const markOf: Record<Concern | Fit, Mark> = {
  fine: "clear",
  match: "clear",
  watch: "watch",
  care: "watch",
  avoid: "avoid",
  conflict: "avoid",
  unknown: "unknown",
};

export const MARK_TEXT: Record<Mark, string> = { clear: "text-sage", watch: "text-terracotta", avoid: "text-terracotta", unknown: "text-chocolate" };

/** The small circle that says how something suits this person. Always shown next to words. */
export default function Marker({ mark, className = "size-[22px]" }: { mark: Mark; className?: string }) {
  const { icon: IconShape, className: style } = STYLES[mark];
  return (
    <span className={`grid shrink-0 place-items-center rounded-full ${style} ${className}`} aria-hidden>
      <IconShape size="58%" weight="bold" />
    </span>
  );
}
