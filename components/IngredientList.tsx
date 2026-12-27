"use client";

import { useState } from "react";
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr";
import Marker, { MARK_TEXT, markOf } from "@/components/Marker";
import { HIGH, typical, type Grade } from "@/lib/ingredients";
import { CONCERN_LABELS, type Reading } from "@/lib/verdict";

const gradeText = (grade: Grade) =>
  grade === null ? "Not scored" : typeof grade === "number" ? `${grade} of 5` : `${grade[0]} to ${grade[1]} of 5`;

function Grading({ label, grade }: { label: string; grade: Grade }) {
  const high = grade === null ? 0 : typeof grade === "number" ? grade : grade[1];
  return (
    <div>
      <dt className="text-[13px] text-chocolate">{label}</dt>
      <dd className="mt-0.5 text-[15px] font-medium tabular-nums">
        {gradeText(grade)}
        <span className={`mt-1.5 block h-2 overflow-hidden rounded-full ${grade === null ? "border border-dashed border-mocha" : "bg-taupe"}`} aria-hidden>
          {high > 0 && <span className={`block h-full rounded-full ${typical(grade) >= HIGH ? "bg-terracotta" : "bg-chocolate"}`} style={{ width: `${high * 20}%` }} />}
        </span>
      </dd>
    </div>
  );
}

/**
 * Ingredients in label order, joined by a line. Pressing one unfolds it. Give
 * the list a `key` per product and person so it starts fresh.
 */
export default function IngredientList({ readings, name, openFirst = false }: { readings: Reading[]; name: string; openFirst?: boolean }) {
  // Start on the ingredient that matters most to this person.
  const [open, setOpen] = useState<number | null>(() => {
    if (!openFirst) return null;
    const order = [
      readings.findIndex((item) => item.concern === "avoid"),
      readings.findIndex((item) => item.concern === "watch"),
      readings.findIndex((item) => item.facts.active || item.helps),
    ];
    return order.find((index) => index >= 0) ?? 0;
  });

  return (
    <ul>
      {readings.map((item, index) => {
        const { facts, concern } = item;
        const isOpen = open === index;
        const tested = facts.testedAs && !item.name.toLowerCase().includes(facts.testedAs.toLowerCase());
        return (
          <li key={index} className="reveal relative pl-[38px]" style={{ "--i": index } as React.CSSProperties}>
            {index < readings.length - 1 && <span className="absolute bottom-[-10px] left-[10.5px] top-[40px] w-px bg-taupe" aria-hidden />}
            <Marker mark={markOf[concern]} className="absolute left-0 top-[13px] size-[22px]" />
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`ingredient-${index}`}
                onClick={() => setOpen(isOpen ? null : index)}
                className="group flex min-h-[52px] w-full items-center gap-3 rounded-lg py-2 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-[15px] font-semibold leading-snug">{item.name}</span>
                  <span className="block text-[13px] text-chocolate">{facts.role}</span>
                </span>
                <span className={`shrink-0 text-[13px] ${concern === "fine" ? "text-chocolate" : `font-medium ${MARK_TEXT[markOf[concern]]}`}`}>{CONCERN_LABELS[concern]}</span>
                <CaretDownIcon size={15} weight="bold" aria-hidden className={`shrink-0 text-mocha transition duration-[260ms] ease-out group-hover:text-espresso ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <div id={`ingredient-${index}`} className="fold" data-open={isOpen}>
              <div>
                <div className="mb-4 mt-1 rounded-tile bg-beige/70 p-4">
                  <dl className="grid grid-cols-2 gap-4">
                    <Grading label="Pore-clogging" grade={facts.pore} />
                    <Grading label="Irritation" grade={facts.irritation} />
                  </dl>
                  <p className="mt-3.5 text-[15px] leading-relaxed">{facts.note}</p>
                  {tested && <p className="mt-1 text-[13px] text-chocolate">Scored as {facts.testedAs}.</p>}
                  <p className="mt-3 border-t border-taupe pt-3 text-[15px] leading-relaxed">
                    <strong className={`font-semibold ${MARK_TEXT[markOf[concern]]}`}>For {name}: </strong>
                    {item.reason}
                  </p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
