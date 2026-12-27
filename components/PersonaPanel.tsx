"use client";

import { useState } from "react";
import Link from "next/link";
import { CloudSunIcon, DropIcon, PencilSimpleIcon, ProhibitIcon, ShieldCheckIcon, TargetIcon } from "@phosphor-icons/react/dist/ssr";
import { BARRIER_HEALTH, CLIMATES, SKIN_SHADES, SKIN_TYPES, midSentence, sentenceCase, type SkinProfile } from "@/lib/skinProfile";

const joined = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

function facts(profile: SkinProfile) {
  const type = SKIN_TYPES.find((item) => item.id === profile.skin_type)?.title;
  const shade = SKIN_SHADES.find((item) => item.id === profile.skin_shade)?.title.split(" / ")[0].toLowerCase();
  const barrier = BARRIER_HEALTH.find((item) => item.id === profile.barrier_health)?.title;
  const climate = CLIMATES.find((item) => item.id === profile.climate)?.title;
  const { skin_goals: goals, allergies } = profile;
  return [
    { name: "Skin type", icon: DropIcon, step: 1, text: `${type} skin, ${shade} shade` },
    { name: "Goals", icon: TargetIcon, step: 3, text: goals.length ? sentenceCase(joined(goals.map(midSentence))).replace(/^./, (c) => c.toUpperCase()) : "No goals set" },
    { name: "Skin barrier", icon: ShieldCheckIcon, step: 4, text: `Barrier: ${barrier?.toLowerCase()}` },
    { name: "Climate", icon: CloudSunIcon, step: 5, text: `${climate} climate`.replace("air climate", "air") },
    { name: "Avoid list", icon: ProhibitIcon, step: 6, text: allergies.length ? `Avoids ${joined(allergies.map(midSentence))}` : "Avoids nothing" },
  ];
}

/** The answers behind every result, one circle each. */
export default function PersonaPanel({ profile, title = "Your skin persona", editable = false }: { profile: SkinProfile; title?: string; editable?: boolean }) {
  const [open, setOpen] = useState(0);
  const items = facts(profile);
  return (
    <section aria-label={title} className="on-dark rounded-card bg-gradient-to-b from-chocolate to-[#4a3324] px-6 pb-5 pt-5 text-cream">
      <div className="flex min-h-10 items-center justify-between gap-3">
        <h2 className="display text-[20px]">{title}</h2>
        {editable && (
          <Link href={`/wizard?step=${items[open].step}`} aria-label={`Change ${items[open].name.toLowerCase()}`} className="btn-round !size-10 bg-clay text-espresso hover:bg-cream">
            <PencilSimpleIcon size={18} weight="bold" aria-hidden />
          </Link>
        )}
      </div>
      <div role="group" aria-label="Persona answers" className="mt-3 flex h-14 items-center justify-between">
        {items.map(({ name, icon: IconShape }, index) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={index === open}
            onClick={() => setOpen(index)}
            className={`grid place-items-center rounded-full transition-all duration-200 ease-out active:scale-95 ${
              index === open ? "size-[52px] bg-cream text-espresso" : "size-[44px] bg-espresso/45 text-beige hover:bg-espresso/70"
            }`}
          >
            <IconShape size={index === open ? 25 : 21} weight="duotone" aria-hidden />
          </button>
        ))}
      </div>
      <p key={open} className="swap mt-2.5 min-h-5 text-center text-sm leading-5 text-beige" aria-live="polite">
        {items[open].text}
      </p>
    </section>
  );
}
