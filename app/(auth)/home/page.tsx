"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, BookOpenIcon, CheckCircleIcon, PlusIcon, ProhibitIcon, StackIcon } from "@phosphor-icons/react/dist/ssr";
import AppNav from "@/components/AppNav";
import { useAppData } from "@/components/AppData";
import { Avatar, Greeting, LoadError, TopRow } from "@/components/Brand";
import Frame, { SheetPanel } from "@/components/Frame";
import PersonaPanel from "@/components/PersonaPanel";
import Scanner, { INGREDIENTS_FIELD } from "@/components/Scanner";
import ScanTimeline from "@/components/ScanTimeline";
import { LinkTiles, NumberTiles } from "@/components/Tiles";
import Tip from "@/components/Tip";
import WaveCard from "@/components/WaveCard";
import { clock, dayKey, greeting, lastDays, longDay } from "@/lib/dates";
import { DAILY_SCAN_LIMIT } from "@/lib/scan";
import { tipFor } from "@/lib/tips";

const SHORTCUTS = [
  { href: "/history?show=match", label: "Matches", icon: CheckCircleIcon },
  { href: "/history?show=conflict", label: "Not for me", icon: ProhibitIcon },
  { href: "/history?show=routine", label: "Routine", icon: StackIcon },
  { href: "/about#compatibility", label: "Guide", icon: BookOpenIcon },
];

function startCheck() {
  const field = document.getElementById(INGREDIENTS_FIELD);
  field?.scrollIntoView({ block: "center", behavior: "smooth" });
  field?.focus({ preventScroll: true });
}

export default function HomePage() {
  const { profile, profileError, reload } = useAppData();

  return (
    <Frame
      nav={<AppNav />}
      first={
        profile ? (
          <>
            <TopRow href="/home">
              <Avatar name={profile.name} />
            </TopRow>
            <Greeting line={greeting()} name={profile.name} text="Read the label before your skin does." />
            <div className="space-y-4 px-4 pb-5 pt-1">
              <WaveCard
                title={
                  <>
                    New bottle?
                    <br />
                    Check it first.
                  </>
                }
              >
                <button type="button" onClick={startCheck} className="btn-dark">
                  Check a product <ArrowRightIcon size={18} aria-hidden />
                </button>
              </WaveCard>
              <LinkTiles label="Shortcuts" items={SHORTCUTS} />
              <PersonaPanel profile={profile} editable />
            </div>
          </>
        ) : (
          <>
            <TopRow href="/home" />
            <div className="space-y-4 p-4">
              {profileError ? (
                <LoadError what="persona" message={profileError} onRetry={reload} />
              ) : (
                <div role="status" aria-label="Loading your persona" className="space-y-4">
                  <div className="skeleton mx-2 h-20 w-56" />
                  <div className="skeleton h-56 !rounded-card" />
                  <div className="skeleton h-44 !rounded-card" />
                </div>
              )}
            </div>
          </>
        )
      }
      photo={<Scanner />}
      sheet={<Week />}
    />
  );
}

/** The last five days, today's allowance, and what was checked on the chosen day. */
function Week() {
  const router = useRouter();
  const { profile, scans, scansError, reload, usedToday } = useAppData();
  const [chosen, setChosen] = useState<string | null>(null);

  const days = lastDays(5);
  const today = dayKey(days[4]);
  const on = (key: string) => (scans ?? []).filter((scan) => dayKey(scan.scanned_at) === key);
  // Open on the latest day that has something to show.
  const day = chosen ?? days.map(dayKey).findLast((key) => on(key).length > 0) ?? today;
  const shown = on(day);
  const percent = Math.round((usedToday / DAILY_SCAN_LIMIT) * 100);

  return (
    <SheetPanel
      kicker={day === today ? "Today" : "Earlier this week"}
      title={
        <>
          What you put
          <br />
          on your skin.
        </>
      }
      text={longDay(`${day}T12:00:00`)}
      tiles={
        <NumberTiles
          label="Choose a day"
          value={day}
          onChange={setChosen}
          items={days.map((date) => ({
            id: dayKey(date),
            label: date.toLocaleDateString("en-GB", { weekday: "short" }),
            number: String(date.getDate()).padStart(2, "0"),
            hint: `${longDay(date)}, ${on(dayKey(date)).length} checked`,
          }))}
        />
      }
    >
      <section aria-label="Daily checks" className="-mx-1 rounded-card border border-taupe bg-clay/60 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="display text-[22px]">Today&apos;s checks</h3>
            <p className="mt-1 text-sm text-chocolate">
              {usedToday} of {DAILY_SCAN_LIMIT} used
            </p>
          </div>
          <button type="button" onClick={startCheck} aria-label="Check a product" className="btn-round bg-taupe hover:bg-mocha">
            <PlusIcon size={20} aria-hidden />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <span className="h-3 flex-1 overflow-hidden rounded-full bg-taupe" aria-hidden>
            <span className="block h-full rounded-full bg-chocolate transition-[width] duration-300 ease-out" style={{ width: `${percent}%` }} />
          </span>
          <span className="text-[15px] tabular-nums">{percent}%</span>
        </div>
      </section>

      <div className="-mx-2 mt-5">
        {scansError ? (
          <LoadError what="scans" message={scansError} onRetry={reload} />
        ) : !scans ? (
          <div role="status" aria-label="Loading your scans" className="space-y-3 px-2">
            {[1, 2, 3].map((row) => (
              <div key={row} className="skeleton h-12" />
            ))}
          </div>
        ) : shown.length > 0 ? (
          <div key={day} className="swap">
            <ScanTimeline scans={shown} when={clock} onSelect={(id) => router.push(`/history/${id}`)} />
          </div>
        ) : (
          <div className="swap px-3 py-2">
            <p className="font-semibold">{day === today ? "Nothing checked today" : "Nothing checked that day"}</p>
            <p className="mt-1 text-[15px] text-chocolate">
              {scans.length === 0 ? "Paste a list or press Example to see your first result." : "Pick another day, or open your history."}
            </p>
          </div>
        )}
      </div>

      {profile && (
        <div className="-mx-1 mt-6">
          <Tip>{tipFor(profile)}</Tip>
        </div>
      )}
    </SheetPanel>
  );
}
