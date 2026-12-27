"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRightIcon, MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import AppNav from "@/components/AppNav";
import { useAppData } from "@/components/AppData";
import { Avatar, Greeting, LoadError, TopRow } from "@/components/Brand";
import Frame, { SheetPanel } from "@/components/Frame";
import ScanTimeline from "@/components/ScanTimeline";
import ScorePanel from "@/components/ScorePanel";
import { NumberTiles } from "@/components/Tiles";
import { toast } from "@/components/Toast";
import WaveCard from "@/components/WaveCard";
import bottle from "@/public/images/bottle.webp";
import { errorMessage } from "@/lib/api";
import { shortDay } from "@/lib/dates";
import { findConflicts } from "@/lib/routine";
import type { ScanRecord } from "@/lib/scan";
import { fitOf, readAll, scoreOf } from "@/lib/verdict";
import type { SkinProfile } from "@/lib/skinProfile";

const FILTERS = ["all", "match", "conflict", "routine"] as const;
type Filter = (typeof FILTERS)[number];

export default function HistoryPage() {
  return (
    <Suspense>
      <History />
    </Suspense>
  );
}

function History() {
  const router = useRouter();
  const show = useSearchParams().get("show");
  const { profile, profileError, scans, scansError, reload, clearScans, routine } = useAppData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>(FILTERS.find((id) => id === show) ?? "all");
  const [picked, setPicked] = useState<string | null>(null);

  const all = scans ?? [];
  const inGroup: Record<Filter, ScanRecord[]> = {
    all,
    match: all.filter((scan) => fitOf(scan) === "match"),
    conflict: all.filter((scan) => fitOf(scan) === "conflict"),
    routine: all.filter((scan) => routine.ids.includes(scan.id)),
  };
  const words = query.trim().toLowerCase();
  const shown = inGroup[filter].filter(
    (scan) => !words || [scan.product_name, ...scan.ingredients.map((item) => item.name)].some((text) => text.toLowerCase().includes(words)),
  );
  const current = shown.find((scan) => scan.id === picked) ?? shown[0];
  const failure = scansError ?? profileError;

  // With room for it, a scan opens beside the list. Otherwise it opens as a page.
  const open = (id: string) => {
    if (window.matchMedia("(min-width: 1280px)").matches) setPicked(id);
    else router.push(`/history/${id}`);
  };

  return (
    <Frame
      wideOnly
      nav={<AppNav />}
      first={
        <>
          <TopRow href="/home">{profile && <Avatar name={profile.name} />}</TopRow>
          <Greeting
            line="Your shelf,"
            name="so far"
            text={
              scans
                ? all.length === 0
                  ? "Nothing checked yet."
                  : `${all.length} ${all.length === 1 ? "product" : "products"} checked since ${shortDay(all[all.length - 1].scanned_at)}.`
                : "Loading your scans…"
            }
          />
          <div className="space-y-4 px-4 pb-5 pt-1">
            {profile && all.length > 0 && <BestMatch scans={all} profile={profile} />}
            <div className="relative">
              <MagnifyingGlassIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-chocolate" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search scans"
                placeholder="Product or ingredient"
                className="field pl-11"
              />
            </div>
            {profile && all.length > 0 && <Flagged scans={all} profile={profile} />}
            {all.length > 0 && <DeleteHistory count={all.length} onDelete={clearScans} />}
          </div>
        </>
      }
      sheet={
        <SheetPanel
          kicker="Scan history"
          title={
            <>
              Everything
              <br />
              you&apos;ve checked.
            </>
          }
          text="Newest first"
          tiles={
            <NumberTiles
              label="Filter scans"
              value={filter}
              onChange={setFilter}
              items={[
                { id: "all", label: "All", number: all.length },
                { id: "match", label: "Matches", number: inGroup.match.length },
                { id: "conflict", label: "Not for me", number: inGroup.conflict.length },
                { id: "routine", label: "Routine", number: inGroup.routine.length },
              ]}
            />
          }
        >
          <div className="-mx-2">
            {failure ? (
              <LoadError what="history" message={failure} onRetry={reload} />
            ) : !scans ? (
              <div role="status" aria-label="Loading your scans" className="space-y-3 px-2">
                {[1, 2, 3, 4, 5].map((row) => (
                  <div key={row} className="skeleton h-12" />
                ))}
              </div>
            ) : shown.length > 0 ? (
              <div key={filter} className="swap">
                <ScanTimeline scans={shown} when={shortDay} selected={current?.id} onSelect={open} />
              </div>
            ) : (
              <div className="swap px-3">
                <p className="font-semibold">
                  {all.length === 0 ? "No scans yet" : filter === "routine" && !words ? "Nothing in your routine yet" : "No scans match"}
                </p>
                <p className="mt-1 text-[15px] text-chocolate">
                  {all.length === 0
                    ? "Check your first product and it will be kept here."
                    : filter === "routine" && !words
                      ? "Pick a product and press Add to my routine."
                      : "Try another word, or show all scans."}
                </p>
                {all.length === 0 ? (
                  <Link href="/home" className="btn-dark mt-5">
                    Check a product
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn-soft mt-5"
                    onClick={() => {
                      setQuery("");
                      setFilter("all");
                    }}
                  >
                    Show all scans
                  </button>
                )}
              </div>
            )}
          </div>
        </SheetPanel>
      }
      photo={profile && current ? <Preview key={current.id} scan={current} profile={profile} /> : <div className="min-h-40 flex-1 bg-beige max-md:hidden" />}
    />
  );
}

function BestMatch({ scans, profile }: { scans: ScanRecord[]; profile: SkinProfile }) {
  const ranked = scans
    .filter((scan) => fitOf(scan) === "match")
    .map((scan) => ({ scan, score: scoreOf(readAll(scan.ingredients, profile), "match") ?? 0 }))
    .sort((a, b) => b.score - a.score);
  if (!ranked[0]) return null;
  const { scan, score } = ranked[0];
  return (
    <WaveCard className="h-[222px]" title={<span className="line-clamp-2 block max-w-[17rem] text-[25px]">{scan.product_name}</span>}>
      <Link href={`/history/${scan.id}`} className="btn-dark">
        Best match, {score} <ArrowRightIcon size={18} aria-hidden />
      </Link>
    </WaveCard>
  );
}

/** Ingredients this person's results have warned about most often. */
function Flagged({ scans, profile }: { scans: ScanRecord[]; profile: SkinProfile }) {
  const counts = new Map<string, number>();
  for (const scan of scans) {
    for (const item of readAll(scan.ingredients, profile)) {
      if (item.concern === "avoid" || item.concern === "watch") counts.set(item.name, (counts.get(item.name) ?? 0) + 1);
    }
  }
  const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3);
  return (
    <section aria-labelledby="flagged" className="rounded-card bg-gradient-to-b from-[#433328] to-espresso px-6 py-5 text-cream">
      <h2 id="flagged" className="display text-[20px]">
        Flagged for you most
      </h2>
      {top.length > 0 ? (
        <ul className="mt-2">
          {top.map(([name, count]) => (
            <li key={name} className="flex justify-between gap-4 border-b border-chocolate py-2 text-[15px] last:border-0">
              <span className="min-w-0 truncate">{name}</span>
              <span className="shrink-0 text-taupe">
                {count} {count === 1 ? "product" : "products"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[15px] text-taupe">Nothing has been flagged so far.</p>
      )}
    </section>
  );
}

function Preview({ scan, profile }: { scan: ScanRecord; profile: SkinProfile }) {
  const { scans, routine } = useAppData();
  const inRoutine = routine.ids.includes(scan.id);
  const others = (scans ?? []).filter((item) => routine.ids.includes(item.id) && item.id !== scan.id);
  return (
    <div className="swap relative flex min-h-0 flex-1 flex-col">
      <ScorePanel
        image={bottle}
        readings={readAll(scan.ingredients, profile)}
        fit={fitOf(scan)}
        reasoning={scan.reasoning}
        conflicts={findConflicts(scan.ingredients, others)}
        inRoutine={inRoutine}
        onRoutine={() => {
          routine.toggle(scan.id);
          toast(inRoutine ? "Taken out of your routine" : "Added to your routine");
        }}
        corner={
          <Link href={`/history/${scan.id}`} className="btn-light shrink-0 !px-5">
            Open
          </Link>
        }
        text={scan.product_name}
      />
    </div>
  );
}

function DeleteHistory({ count, onDelete }: { count: number; onDelete: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <button type="button" className="link mx-2 min-h-11 text-[15px] text-chocolate" onClick={() => setConfirming(true)}>
        Delete scan history
      </button>
    );
  }
  return (
    <div className="swap rounded-card bg-beige p-5">
      <p className="font-semibold">Delete {count === 1 ? "your scan" : `all ${count} scans`}?</p>
      <p className="text-[15px] text-chocolate">This cannot be undone.</p>
      {error && (
        <p role="alert" className="alert mt-3">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          className="btn-dark"
          onClick={async () => {
            setBusy(true);
            setError(null);
            try {
              await onDelete();
              toast("Scan history deleted");
            } catch (err) {
              setError(errorMessage(err));
              setBusy(false);
            }
          }}
        >
          {busy ? "Deleting…" : "Delete scans"}
        </button>
        <button type="button" className="btn-light" disabled={busy} onClick={() => setConfirming(false)}>
          Keep them
        </button>
      </div>
    </div>
  );
}
