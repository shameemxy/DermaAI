"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { Wordmark } from "@/components/Brand";
import Ring from "@/components/Ring";
import { toast } from "@/components/Toast";
import stones from "@/public/images/stones.webp";
import { api, errorMessage } from "@/lib/api";
import {
  ALLERGY_OPTIONS,
  BARRIER_HEALTH,
  CLIMATES,
  MAX_NAME_CHARS,
  SKIN_GOALS,
  SKIN_SHADES,
  SKIN_TYPES,
  sentenceCase,
  type SkinProfile,
} from "@/lib/skinProfile";

const STEPS = [
  { title: "What is your skin type?", help: "Think about how your face feels an hour after washing, with nothing on it." },
  { title: "Which shade is closest to yours?", help: "Some ingredients are more likely to leave dark marks on deeper skin." },
  { title: "What would you like to improve?", help: "Choose as many as you like, or none." },
  { title: "How is your skin barrier right now?", help: "A sore barrier needs gentler products, so harsh ingredients are flagged." },
  { title: "What is the weather like where you live?", help: "Rich creams suit cold, dry air. Lighter ones suit heat and humidity." },
  { title: "What do you avoid?", help: "Any product that contains one of these is marked as not a match." },
] as const;

const START: SkinProfile = {
  name: "",
  skin_type: "Combo",
  skin_shade: "Medium",
  skin_goals: [],
  barrier_health: "Normal",
  climate: "Moderate",
  allergies: [],
};

const OPTION =
  "group flex cursor-pointer items-center gap-4 rounded-tile border border-taupe bg-sand px-5 py-4 md:min-h-[96px] md:px-6 transition duration-200 ease-out hover:border-chocolate active:scale-[0.98] has-[:checked]:border-chocolate has-[:checked]:bg-chocolate has-[:checked]:text-cream has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-espresso";

function Tick() {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] border-chocolate/65 text-espresso transition duration-200 group-has-[:checked]:border-cream group-has-[:checked]:bg-cream" aria-hidden>
      <CheckIcon size={13} weight="bold" className="scale-50 opacity-0 transition duration-200 group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100" />
    </span>
  );
}

function Choices<T extends string>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly { id: T; title: string; desc?: string; color?: string; border?: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
      {options.map((option) => (
        <label key={option.id} className={OPTION}>
          <input type="radio" name={name} checked={value === option.id} onChange={() => onChange(option.id)} className="sr-only" />
          <Tick />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{option.title}</span>
            {option.desc && <span className="mt-0.5 block text-sm leading-snug text-chocolate transition duration-200 group-has-[:checked]:text-beige">{option.desc}</span>}
          </span>
          {option.color && <span className="size-10 shrink-0 rounded-[14px] border" style={{ backgroundColor: option.color, borderColor: option.border }} aria-hidden />}
        </label>
      ))}
    </div>
  );
}

function Ticks<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T[]; onChange: (next: T[]) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
      {options.map((option) => (
        <label key={option} className={OPTION}>
          <input
            type="checkbox"
            checked={value.includes(option)}
            onChange={() => onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option])}
            className="sr-only"
          />
          <Tick />
          <span className="font-medium">{sentenceCase(option)}</span>
        </label>
      ))}
    </div>
  );
}

function Wizard() {
  const router = useRouter();
  const requested = Number(useSearchParams().get("step"));
  const [step, setStep] = useState(requested >= 1 && requested <= STEPS.length ? Math.floor(requested) : 1);
  const [answers, setAnswers] = useState(START);
  const [ready, setReady] = useState(false);
  /** True when a saved persona is being edited, so each step can be saved on its own. */
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Start from the saved persona so editing one answer does not reset the rest.
  useEffect(() => {
    api<{ profile: SkinProfile | null; accountName: string }>("/api/profile")
      .then(({ profile, accountName }) => {
        setAnswers(profile ?? { ...START, name: accountName });
        setEditing(profile !== null);
        setReady(true);
      })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const answer = (change: Partial<SkinProfile>) => setAnswers((current) => ({ ...current, ...change }));

  const goTo = (next: number) => {
    setStep(next);
    // Screen readers and keyboard users land on the new question.
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await api("/api/profile", "PUT", { ...answers, name: answers.name.trim() || "Derma User" });
      toast("Persona saved");
      router.push(editing ? "/profile" : "/home");
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  const last = step === STEPS.length;
  const { title, help } = STEPS[step - 1];

  return (
    <main className="frame xl:!grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:!pb-5">
      <section className="panel md:sticky md:top-5 md:h-[calc(100dvh-2.5rem)] md:min-h-[620px] xl:relative xl:top-0 xl:h-auto xl:min-h-0">
        <Image src={stones} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" placeholder="blur" className="object-cover max-md:object-[50%_30%]" />
        <div className="absolute inset-0 bg-gradient-to-br from-espresso/80 via-espresso/45 to-transparent max-md:to-espresso/30" aria-hidden />
        <div className="on-dark relative flex h-full flex-col p-6 text-cream">
          <div className="flex items-center justify-between">
            <Wordmark href={editing ? "/home" : "/"} light />
            {editing && (
              <Link href="/profile" className="link inline-flex min-h-11 items-center text-[15px]">
                Cancel
              </Link>
            )}
          </div>
          <div key={step} className="swap mt-6 md:mt-10">
            <h1 ref={headingRef} tabIndex={-1} className="display max-w-[20rem] text-[34px] focus:outline-none md:text-[42px]">
              {title}
            </h1>
            <p className="mt-3 max-w-[19rem] text-[17px] leading-snug">{help}</p>
          </div>
          <p className="mt-5 text-[15px] md:hidden">
            Question {step} of {STEPS.length}
          </p>
          <div className="mt-auto hidden justify-center pb-8 text-espresso md:flex">
            <Ring value={(step / STEPS.length) * 100}>
              <span className="display text-[56px] leading-none">{step}</span>
              <span className="mt-1 text-sm">of {STEPS.length} questions</span>
            </Ring>
          </div>
        </div>
      </section>

      <section className="panel max-md:-mt-7 max-md:rounded-t-sheet">
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            if (last) save();
            else goTo(step + 1);
          }}
        >
          <div className="scroll flex flex-col p-5 pt-7 md:p-8 xl:p-12">
            {!ready ? (
              !error && (
                <div role="status" aria-label="Loading your answers" className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2 xl:my-auto">
                  {[1, 2, 3, 4].map((box) => (
                    <div key={box} className="skeleton h-24 !rounded-tile" />
                  ))}
                </div>
              )
            ) : (
              <fieldset key={step} className="swap xl:my-auto">
                <legend className="sr-only">{title}</legend>
                {step === 1 && (
                  <>
                    <Choices name="type" options={SKIN_TYPES} value={answers.skin_type} onChange={(skin_type) => answer({ skin_type })} />
                    <label htmlFor="name" className="label mt-8">
                      What should we call you?
                    </label>
                    <input
                      id="name"
                      type="text"
                      autoComplete="given-name"
                      value={answers.name}
                      onChange={(event) => answer({ name: event.target.value })}
                      maxLength={MAX_NAME_CHARS}
                      className="field sm:max-w-sm"
                    />
                  </>
                )}
                {step === 2 && <Choices name="shade" options={SKIN_SHADES} value={answers.skin_shade} onChange={(skin_shade) => answer({ skin_shade })} />}
                {step === 3 && <Ticks options={SKIN_GOALS} value={answers.skin_goals} onChange={(skin_goals) => answer({ skin_goals })} />}
                {step === 4 && (
                  <Choices name="barrier" options={BARRIER_HEALTH} value={answers.barrier_health} onChange={(barrier_health) => answer({ barrier_health })} />
                )}
                {step === 5 && <Choices name="climate" options={CLIMATES} value={answers.climate} onChange={(climate) => answer({ climate })} />}
                {step === 6 && <Ticks options={ALLERGY_OPTIONS} value={answers.allergies} onChange={(allergies) => answer({ allergies })} />}
              </fieldset>
            )}
            {error && (
              <p role="alert" className="alert mt-6">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-taupe/70 p-5 md:px-8 xl:px-12">
            {step > 1 && (
              <button type="button" onClick={() => goTo(step - 1)} className="btn-soft min-h-14 rounded-tile px-7">
                Back
              </button>
            )}
            {editing && !last && (
              <button type="button" onClick={save} disabled={!ready || saving} className="btn-soft min-h-14 rounded-tile px-7">
                {saving ? "Saving…" : "Save and close"}
              </button>
            )}
            <button type="submit" disabled={!ready || saving} className="btn-dark min-h-14 flex-1 rounded-tile text-[17px]">
              {last ? (saving ? "Saving…" : "Save persona") : "Next question"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default function WizardPage() {
  return (
    <Suspense>
      <Wizard />
    </Suspense>
  );
}
