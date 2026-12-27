"use client";

import Link from "next/link";
import { ArrowRightIcon, CloudSunIcon, DropIcon, HandPalmIcon, ProhibitIcon, ShieldCheckIcon, TargetIcon } from "@phosphor-icons/react/dist/ssr";
import AppNav from "@/components/AppNav";
import { useAppData } from "@/components/AppData";
import { Avatar, Greeting, LoadError, TopRow } from "@/components/Brand";
import Frame, { PhotoPanel, SheetPanel } from "@/components/Frame";
import PersonaPanel from "@/components/PersonaPanel";
import Tip from "@/components/Tip";
import WaveCard from "@/components/WaveCard";
import bottle from "@/public/images/bottle.webp";
import { BARRIER_HEALTH, CLIMATES, SKIN_SHADES, SKIN_TYPES, sentenceCase } from "@/lib/skinProfile";
import { tipFor } from "@/lib/tips";

export default function ProfilePage() {
  const { profile, profileError, reload } = useAppData();

  if (!profile) {
    return (
      <Frame
        nav={<AppNav />}
        first={
          <>
            <TopRow href="/home" />
            <div className="p-4">
              {profileError ? (
                <LoadError what="persona" message={profileError} onRetry={reload} />
              ) : (
                <div role="status" aria-label="Loading your persona" className="space-y-4">
                  <div className="skeleton mx-2 h-20 w-56" />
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

  const type = SKIN_TYPES.find((item) => item.id === profile.skin_type);
  const shade = SKIN_SHADES.find((item) => item.id === profile.skin_shade);
  const barrier = BARRIER_HEALTH.find((item) => item.id === profile.barrier_health);
  const climate = CLIMATES.find((item) => item.id === profile.climate);
  const { skin_goals: goals, allergies } = profile;

  const rows = [
    { step: 1, icon: DropIcon, name: "Skin type", value: type?.title, detail: type?.desc },
    { step: 2, icon: HandPalmIcon, name: "Skin shade", value: shade?.title, detail: "Darker skin is more likely to keep a mark after irritation." },
    { step: 3, icon: TargetIcon, name: "Goals", value: goals.length ? goals.map(sentenceCase).join(", ") : "None set", detail: "Ingredients known for these score higher." },
    { step: 4, icon: ShieldCheckIcon, name: "Skin barrier", value: barrier?.title, detail: barrier?.desc },
    { step: 5, icon: CloudSunIcon, name: "Climate", value: climate?.title, detail: climate?.desc },
    { step: 6, icon: ProhibitIcon, name: "Avoid list", value: allergies.length ? allergies.map(sentenceCase).join(", ") : "Nothing", detail: "One of these makes a product not a match." },
  ];

  return (
    <Frame
      nav={<AppNav />}
      first={
        <>
          <TopRow href="/home">
            <Avatar name={profile.name} />
          </TopRow>
          <Greeting line="This is the skin of" name={profile.name} text="Only you can see these answers." />
          <div className="space-y-4 px-4 pb-5 pt-1">
            <WaveCard
              title={
                <>
                  Skin changes.
                  <br />
                  Keep it current.
                </>
              }
            >
              <Link href="/wizard?step=1" className="btn-dark">
                Go through it again <ArrowRightIcon size={18} aria-hidden />
              </Link>
            </WaveCard>
            <PersonaPanel profile={profile} title="At a glance" editable />
            <Tip>{tipFor(profile)}</Tip>
          </div>
        </>
      }
      sheet={
        <SheetPanel
          kicker="Skin persona"
          title={
            <>
              Six answers,
              <br />
              every result.
            </>
          }
          text="Change one and your scores follow."
        >
          <ul>
            {rows.map(({ step, icon: IconShape, name, value, detail }, index) => (
              <li key={step} className="relative flex gap-4 pb-6">
                {index < rows.length - 1 && <span className="absolute bottom-1 left-[17.5px] top-10 w-px bg-taupe" aria-hidden />}
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-beige">
                  <IconShape size={19} weight="duotone" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13px] text-chocolate">{name}</h3>
                  <p className="text-[15px] font-semibold leading-snug">
                    {step === 2 && <span className="mr-2 inline-block size-4 rounded-full border align-[-2px]" style={{ backgroundColor: shade?.color, borderColor: shade?.border }} aria-hidden />}
                    {value}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-snug text-chocolate">{detail}</p>
                </div>
                <Link href={`/wizard?step=${step}`} className="link h-fit py-1 text-[15px]" aria-label={`Change ${name.toLowerCase()}`}>
                  Change
                </Link>
              </li>
            ))}
          </ul>
        </SheetPanel>
      }
      photo={
        <PhotoPanel image={bottle} title={allergies.length ? "What we look out for" : "Nothing on your avoid list"} text={allergies.length ? "One of these on a label makes it not a match." : undefined}>
          <div className="rounded-card bg-beige p-5">
            {allergies.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {allergies.map((item) => (
                  <li key={item} className="rounded-full bg-cream px-4 py-2 text-[15px]">
                    {sentenceCase(item)}
                  </li>
                ))}
              </ul>
            )}
            <Link href="/wizard?step=6" className={`btn-dark btn-block ${allergies.length ? "mt-5" : ""}`}>
              Edit your avoid list
            </Link>
          </div>
        </PhotoPanel>
      }
    />
  );
}
