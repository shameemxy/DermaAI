"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import AppNav from "@/components/AppNav";
import { UNSAVED, useAppData } from "@/components/AppData";
import { Avatar, Greeting, LoadError, TopRow } from "@/components/Brand";
import Frame, { SheetPanel } from "@/components/Frame";
import IngredientList from "@/components/IngredientList";
import Marker, { markOf } from "@/components/Marker";
import PersonaPanel from "@/components/PersonaPanel";
import ScorePanel from "@/components/ScorePanel";
import { NumberTiles } from "@/components/Tiles";
import { toast } from "@/components/Toast";
import WaveCard from "@/components/WaveCard";
import { clock, longDay } from "@/lib/dates";
import { kindOf } from "@/lib/productKind";
import { findConflicts } from "@/lib/routine";
import type { ScanRecord } from "@/lib/scan";
import type { SkinProfile } from "@/lib/skinProfile";
import { countOf, FIT_LABELS, fitOf, readAll } from "@/lib/verdict";

export default function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { profile, profileError, scans, scansError, reload, unsaved } = useAppData();
  const scan = id === UNSAVED ? unsaved : scans?.find((item) => item.id === id);
  const failure = profileError ?? (id === UNSAVED ? null : scansError);

  if (profile && scan) return <Result key={`${scan.id}-${profile.name}`} scan={scan} profile={profile} />;

  const missing = !failure && profile && (id === UNSAVED || scans);
  return (
    <Frame
      nav={<AppNav />}
      first={
        <>
          <TopRow href="/home" />
          <div className="p-4">
            {failure ? (
              <LoadError what="result" message={failure} onRetry={reload} />
            ) : missing ? (
              <div className="p-2">
                <h1 className="display text-[34px]">We can&apos;t find that result</h1>
                <p className="mt-3 text-chocolate">It may have been deleted, or it was never saved.</p>
                <Link href="/history" className="btn-dark mt-6">
                  Open your history
                </Link>
              </div>
            ) : (
              <div role="status" aria-label="Loading the result" className="space-y-4">
                <div className="skeleton mx-2 h-24 w-64" />
                <div className="skeleton h-56 !rounded-card" />
              </div>
            )}
          </div>
        </>
      }
      photo={<div className="min-h-40 flex-1 bg-beige max-md:hidden" />}
      sheet={<div className="min-h-40 flex-1 bg-espresso max-md:hidden" />}
    />
  );
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "fine", label: "Clear" },
  { id: "watch", label: "Watch" },
  { id: "avoid", label: "Avoid" },
  { id: "unknown", label: "No notes" },
] as const;

type Filter = (typeof FILTERS)[number]["id"];

function Result({ scan, profile }: { scan: ScanRecord; profile: SkinProfile }) {
  const { scans, routine } = useAppData();
  const [filter, setFilter] = useState<Filter>("all");

  const fit = fitOf(scan);
  const readings = readAll(scan.ingredients, profile);
  const others = (scans ?? []).filter((item) => routine.ids.includes(item.id) && item.id !== scan.id);
  const conflicts = findConflicts(scan.ingredients, others);
  const inRoutine = routine.ids.includes(scan.id);
  const saved = scan.id !== UNSAVED;
  const shown = filter === "all" ? readings : readings.filter((item) => item.concern === filter);

  return (
    <Frame
      nav={<AppNav />}
      first={
        <>
          <TopRow href="/home">
            <Avatar name={profile.name} />
          </TopRow>
          <div className="px-6 pt-2">
            <Link href="/history" className="link inline-flex min-h-11 items-center gap-2 text-[15px] text-chocolate">
              <ArrowLeftIcon size={16} aria-hidden /> All results
            </Link>
          </div>
          <div className="-mt-4">
            <Greeting line={kindOf(scan.product_name)} name={scan.product_name} text={`Checked ${longDay(scan.scanned_at)}, ${clock(scan.scanned_at)}`} />
          </div>
          {!saved && (
            <p role="alert" className="alert mx-4 mt-4">
              This result could not be saved to your history. It disappears when you leave the page.
            </p>
          )}
          <div className="space-y-4 px-4 pb-5 pt-1">
            <WaveCard className="h-[206px]" title={`For ${profile.name}`}>
              <p className="flex items-center gap-3 rounded-full bg-cream py-2.5 pl-3 pr-5 font-semibold">
                <Marker mark={markOf[fit]} className="size-7" />
                {FIT_LABELS[fit]}
              </p>
            </WaveCard>
            <PersonaPanel profile={profile} title="Checked against" editable />
          </div>
        </>
      }
      photo={
        <ScorePanel
          readings={readings}
          fit={fit}
          reasoning={scan.reasoning}
          conflicts={conflicts}
          inRoutine={inRoutine}
          onRoutine={
            saved
              ? () => {
                  routine.toggle(scan.id);
                  toast(inRoutine ? "Taken out of your routine" : "Added to your routine");
                }
              : undefined
          }
        />
      }
      sheet={
        <SheetPanel
          kicker="Ingredients"
          title={
            <>
              Everything in
              <br />
              the bottle.
            </>
          }
          text="In label order. Press one to open it."
          tiles={
            <NumberTiles
              label="Filter ingredients"
              value={filter}
              onChange={setFilter}
              items={FILTERS.map(({ id, label }) => ({ id, label, number: id === "all" ? readings.length : countOf(readings, id) }))}
            />
          }
        >
          {shown.length > 0 ? (
            <IngredientList key={filter} readings={shown} name={profile.name} openFirst />
          ) : (
            <p className="swap text-chocolate">{readings.length === 0 ? "No ingredients were read from this scan." : "None in this group."}</p>
          )}
          <p className="mt-6 text-[13px] leading-relaxed text-chocolate">
            Grades come from a 1989 lab study of single ingredients. A finished product can behave differently.{" "}
            <Link href="/about#scores" className="link">
              How grades work
            </Link>
          </p>
        </SheetPanel>
      }
    />
  );
}
