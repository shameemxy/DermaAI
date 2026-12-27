import type { ReactNode } from "react";
import Link from "next/link";
import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { TopRow } from "@/components/Brand";
import Frame, { PhotoPanel, SheetPanel } from "@/components/Frame";
import Tip from "@/components/Tip";
import bottle from "@/public/images/bottle.webp";
import { DEMO_PRODUCTS, DEMO_PROFILES } from "@/lib/demoData";
import { readAll, scoreOf } from "@/lib/verdict";

/** Sign-in and sign-up share this frame: the form, a one-click demo, and a picture. */
export default function AuthPage({ corner, children }: { corner: ReactNode; children: ReactNode }) {
  return (
    <Frame
      first={
        <>
          <TopRow>{corner}</TopRow>
          <div className="px-6 pb-8 pt-7">{children}</div>
        </>
      }
      foot={
        <p className="mx-6 border-t border-taupe py-5 text-[13px] leading-relaxed text-chocolate">
          A guide, not a dermatologist.{" "}
          <Link href="/about" className="link">
            How it works
          </Link>
        </p>
      }
      sheet={
        <SheetPanel
          kicker="Just looking?"
          title={
            <>
              Step in as
              <br />
              someone else.
            </>
          }
          text="No account and no email"
        >
          <ul className="space-y-3">
            {DEMO_PROFILES.map((profile) => (
              <li key={profile.id}>
                <Link
                  href={`/demo?as=${profile.id}`}
                  className="group block rounded-card border border-taupe bg-clay/60 p-4 transition duration-200 ease-out hover:border-espresso hover:bg-clay active:scale-[0.98]"
                >
                  <span className="flex items-center gap-4">
                    <span className="display grid size-14 shrink-0 place-items-center rounded-full bg-espresso text-[22px] text-cream" aria-hidden>
                      {profile.name[0]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[17px] font-semibold">Try it as {profile.name}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-chocolate">{profile.summary}</span>
                    </span>
                    <CaretRightIcon size={18} weight="bold" className="shrink-0 text-mocha transition duration-200 group-hover:text-espresso" aria-hidden />
                  </span>
                  <span className="mt-4 grid grid-cols-5 border-t border-taupe/70 pt-3 text-center">
                    {DEMO_PRODUCTS.map((product) => (
                      <span key={product.id}>
                        <span className="block text-[13px] text-chocolate">{product.short}</span>
                        <span className="display text-[20px]">{scoreOf(readAll(product.ingredients, profile), product.results[profile.id].fit)}</span>
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <Tip>The same bottles, scored for two different people.</Tip>
          </div>
        </SheetPanel>
      }
      photo={
        <PhotoPanel
          image={bottle}
          title="Read the label before your skin does"
          text="Every ingredient, checked against your skin type, climate and avoid list."
        />
      }
    />
  );
}
