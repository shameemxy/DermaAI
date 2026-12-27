"use client";

import { useState } from "react";
import DemoSheet, { PersonSwitch } from "@/components/DemoSheet";
import { DEMO_PROFILES } from "@/lib/demoData";

/** The working product on the landing page, with the same sample data as the demo. */
export default function LandingDemo() {
  const [profile, setProfile] = useState(DEMO_PROFILES[0]);
  const [productId, setProductId] = useState("toner");
  return (
    <DemoSheet
      kicker="Try it here"
      title={
        <>
          Same bottle,
          <br />
          two answers.
        </>
      }
      text={
        <span className="mt-1 block max-w-[13rem] text-espresso">
          <PersonSwitch people={DEMO_PROFILES} value={profile.id} onChange={setProfile} />
        </span>
      }
      profile={profile}
      productId={productId}
      onProduct={setProductId}
    />
  );
}
