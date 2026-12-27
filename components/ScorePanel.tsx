"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { StaticImageData } from "next/image";
import { CheckIcon, ChatTextIcon, PlusIcon, ProhibitIcon, StackIcon, TargetIcon } from "@phosphor-icons/react/dist/ssr";
import { PhotoPanel } from "@/components/Frame";
import Ring from "@/components/Ring";
import { IconTiles } from "@/components/Tiles";
import stones from "@/public/images/stones.webp";
import type { RoutineConflict } from "@/lib/routine";
import { scoreOf, type Fit, type Reading } from "@/lib/verdict";

const HEADINGS: Record<Fit, string> = { match: "This one suits you", care: "Go gently with this", conflict: "Best to skip this" };
const RING: Record<Fit, string> = { match: "#55614A", care: "#6F4E37", conflict: "#9A4B36" };

const TABS = [
  { id: "why", label: "Why", icon: ChatTextIcon },
  { id: "goals", label: "Goals", icon: TargetIcon },
  { id: "avoid", label: "Avoid", icon: ProhibitIcon },
  { id: "routine", label: "Routine", icon: StackIcon },
] as const;

type Tab = (typeof TABS)[number]["id"];

const names = (items: Reading[]) => {
  const words = items.map((item) => item.name);
  if (words.length <= 1) return words.join("");
  const shown = words.slice(0, 5);
  const rest = words.length - shown.length;
  return rest > 0 ? `${shown.join(", ")} and ${rest} more` : `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`;
};

/** The score, the reasons behind it, and the routine button. */
export default function ScorePanel({
  readings,
  fit,
  reasoning,
  conflicts,
  inRoutine,
  onRoutine,
  routineOwner = "my",
  image = stones,
  text,
  corner,
}: {
  readings: Reading[];
  fit: Fit;
  reasoning: string;
  conflicts: RoutineConflict[];
  inRoutine: boolean;
  /** Leave out when the result has no saved scan behind it. */
  onRoutine?: () => void;
  routineOwner?: string;
  image?: StaticImageData;
  text?: string;
  corner?: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>(conflicts.length ? "routine" : "why");
  const score = scoreOf(readings, fit);
  const avoided = readings.filter((item) => item.concern === "avoid");
  const watched = readings.filter((item) => item.concern === "watch");
  const helpful = readings.filter((item) => item.helps && item.concern === "fine");

  const body: Record<Tab, string> = {
    why: reasoning,
    goals: helpful.length ? `${names(helpful)} ${helpful.length === 1 ? "is" : "are"} often used for your goals.` : "Nothing in this list is known for your goals.",
    avoid: avoided.length
      ? `${names(avoided)} ${avoided.length === 1 ? "is" : "are"} on your avoid list.`
      : watched.length
        ? `Nothing on your avoid list. Keep an eye on ${names(watched)}.`
        : "Nothing on your avoid list, and nothing to watch.",
    routine: conflicts.length ? `${conflicts[0].pair} ${conflicts[0].advice}` : "It does not clash with anything in your routine.",
  };

  return (
    <PhotoPanel image={image} title={HEADINGS[fit]} text={text} corner={corner}>
      <div className="flex justify-center pb-5">
        <Ring value={score ?? 0} color={RING[fit]} draw>
          <span className="display text-[56px] leading-none">{score ?? "–"}</span>
          <span className="mt-1.5 text-sm">
            <Link href="/about#compatibility" className="link decoration-chocolate">
              Compatibility score
            </Link>
          </span>
        </Ring>
      </div>

      <div className="rounded-card bg-beige p-2.5">
        <div className="min-h-[116px] px-3.5 pb-3 pt-3">
          {tab === "routine" && conflicts.length > 0 && (
            <p className="mb-1.5 inline-block rounded-full border border-terracotta bg-terracotta-tint px-3 py-0.5 text-[13px] font-medium text-terracotta">Routine conflict</p>
          )}
          <p key={tab} className="swap text-[15px] leading-relaxed" aria-live="polite">
            {body[tab]}
          </p>
        </div>
        <IconTiles label="About this result" items={TABS} value={tab} onChange={setTab} />
        {onRoutine && (
          <button type="button" aria-pressed={inRoutine} onClick={onRoutine} className="btn-dark btn-block mt-2.5">
            {inRoutine ? <CheckIcon key="in" className="tick" size={20} weight="bold" aria-hidden /> : <PlusIcon size={20} weight="bold" aria-hidden />}
            {inRoutine ? `In ${routineOwner} routine` : `Add to ${routineOwner} routine`}
          </button>
        )}
      </div>
    </PhotoPanel>
  );
}
