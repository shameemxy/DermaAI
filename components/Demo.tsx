"use client";

// Public demo. Keep it free of database, sign-in and API imports: it must work
// with no account, no database and no API key.
import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, HouseIcon, SignInIcon, SparkleIcon, UserPlusIcon } from "@phosphor-icons/react/dist/ssr";
import { NavBar } from "@/components/AppNav";
import { Avatar, Greeting, TopRow } from "@/components/Brand";
import DemoSheet, { PersonSwitch } from "@/components/DemoSheet";
import Frame from "@/components/Frame";
import PersonaPanel from "@/components/PersonaPanel";
import ScorePanel from "@/components/ScorePanel";
import WaveCard from "@/components/WaveCard";
import { DEMO_PRODUCTS, DEMO_PROFILES, type DemoProfile } from "@/lib/demoData";
import { findConflicts } from "@/lib/routine";
import { readAll } from "@/lib/verdict";

export default function Demo({ initialProfile }: { initialProfile: DemoProfile }) {
  const [profile, setProfile] = useState(initialProfile);
  const [productId, setProductId] = useState(initialProfile.id === "asha" ? "serum" : "toner");
  const [routines, setRoutines] = useState(() => Object.fromEntries(DEMO_PROFILES.map((item) => [item.id, item.routine])));

  const product = DEMO_PRODUCTS.find((item) => item.id === productId) ?? DEMO_PRODUCTS[0];
  const { fit, reasoning } = product.results[profile.id];
  const routine = routines[profile.id];
  const inRoutine = routine.includes(product.id);

  return (
    <Frame
      nav={
        <NavBar
          items={[
            { href: "/", label: "Home", icon: HouseIcon },
            { href: `/demo?as=${profile.id}`, label: "Demo", icon: SparkleIcon, current: true },
            { href: "/login", label: "Sign in", icon: SignInIcon },
            { href: "/signup", label: "Join", icon: UserPlusIcon },
          ]}
        />
      }
      first={
        <>
          <TopRow>
            <Avatar name={profile.name} />
          </TopRow>
          <Greeting line="You're looking as" name={profile.name} text={profile.summary} />
          <div className="space-y-4 px-4 pb-5 pt-4">
            <PersonSwitch people={DEMO_PROFILES} value={profile.id} onChange={setProfile} />
            <div className="!mt-0">
              <WaveCard
                className="h-[214px]"
                title={
                  <>
                    Not your
                    <br />
                    kind of skin?
                  </>
                }
              >
                <Link href="/signup" className="btn-dark">
                  Try your own <ArrowRightIcon size={18} aria-hidden />
                </Link>
              </WaveCard>
            </div>
            <PersonaPanel key={profile.id} profile={profile} title={`${profile.name}'s persona`} />
          </div>
        </>
      }
      sheet={
        <DemoSheet
          kicker="Live demo"
          title={
            <>
              Five products,
              <br />
              one skin.
            </>
          }
          text="Made-up products, real ingredients."
          profile={profile}
          productId={product.id}
          onProduct={setProductId}
        />
      }
      photo={
        <ScorePanel
          key={`${product.id}-${profile.id}`}
          readings={readAll(product.ingredients, profile)}
          fit={fit}
          reasoning={reasoning}
          conflicts={findConflicts(
            product.ingredients,
            DEMO_PRODUCTS.filter((item) => routine.includes(item.id) && item.id !== product.id)
          )}
          inRoutine={inRoutine}
          routineOwner={`${profile.name}'s`}
          onRoutine={() =>
            setRoutines({ ...routines, [profile.id]: inRoutine ? routine.filter((id) => id !== product.id) : [...routine, product.id] })
          }
          text={product.product_name}
        />
      }
    />
  );
}
