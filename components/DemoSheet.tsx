"use client";

import type { ReactNode } from "react";
import { SheetPanel } from "@/components/Frame";
import IngredientList from "@/components/IngredientList";
import Marker, { markOf } from "@/components/Marker";
import { NumberTiles } from "@/components/Tiles";
import { DEMO_PRODUCTS, type DemoProfile } from "@/lib/demoData";
import { FIT_LABELS, readAll, scoreOf } from "@/lib/verdict";

/** The five sample products as tiles, and the chosen one read for the chosen person. */
export default function DemoSheet({
  kicker,
  title,
  text,
  profile,
  productId,
  onProduct,
}: {
  kicker: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  profile: DemoProfile;
  productId: string;
  onProduct: (id: string) => void;
}) {
  const product = DEMO_PRODUCTS.find((item) => item.id === productId) ?? DEMO_PRODUCTS[0];
  const { fit } = product.results[profile.id];
  const readings = readAll(product.ingredients, profile);
  const score = scoreOf(readings, fit) ?? 0;

  return (
    <SheetPanel
      kicker={kicker}
      title={title}
      text={text}
      tiles={
        <NumberTiles
          label="Choose a product"
          value={product.id}
          onChange={onProduct}
          items={DEMO_PRODUCTS.map((item) => {
            const itemFit = item.results[profile.id].fit;
            const number = scoreOf(readAll(item.ingredients, profile), itemFit);
            return { id: item.id, label: item.short, number, hint: `${item.product_name}, ${FIT_LABELS[itemFit].toLowerCase()}, score ${number}` };
          })}
        />
      }
    >
      <div key={`${product.id}-${profile.id}`}>
        <section aria-label="Verdict" className="swap -mx-1 rounded-card border border-taupe bg-clay/60 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="display text-[21px]">{product.product_name}</h3>
              <p className="mt-1 text-sm text-chocolate">
                {FIT_LABELS[fit]} for {profile.name}
              </p>
            </div>
            <Marker mark={markOf[fit]} className="size-9" />
          </div>
          <div className="mt-3 flex items-center gap-4">
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-taupe" aria-hidden>
              <span className="block h-full rounded-full bg-chocolate" style={{ width: `${score}%` }} />
            </span>
            <span className="text-[15px] tabular-nums">
              {score}
              <span className="sr-only"> out of 100</span>
            </span>
          </div>
        </section>
        <div className="mt-4">
          <IngredientList readings={readings} name={profile.name} openFirst />
        </div>
      </div>
    </SheetPanel>
  );
}

export function PersonSwitch({ people, value, onChange }: { people: DemoProfile[]; value: string; onChange: (profile: DemoProfile) => void }) {
  return (
    <div role="group" aria-label="View as" className="grid grid-cols-2 gap-1.5 rounded-tile bg-clay p-1.5">
      {people.map((person) => (
        <button
          key={person.id}
          type="button"
          aria-pressed={person.id === value}
          onClick={() => onChange(person)}
          className={`min-h-11 rounded-[15px] text-[15px] font-medium transition duration-200 ease-out active:scale-[0.98] ${
            person.id === value ? "bg-espresso text-cream" : "text-chocolate hover:bg-sand hover:text-espresso"
          }`}
        >
          {person.name}
        </button>
      ))}
    </div>
  );
}
