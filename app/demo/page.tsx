"use client";

// Public demo. Keep this page free of database, auth and API imports: it must
// work with no account, no database and no API key.
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FlaskConical, Info, ScanLine } from "lucide-react";
import ScanResultCard from "@/components/ScanResultCard";
import { DEMO_PRODUCTS, DEMO_PROFILES, type DemoFit } from "@/lib/demoData";

const FIT_STYLES: Record<DemoFit, string> = {
  "Good match": "bg-emerald-100/90 text-emerald-800 border-emerald-300",
  "Use with caution": "bg-amber-100/90 text-amber-900 border-amber-300",
  Conflict: "bg-red-100/90 text-red-800 border-red-300",
};

export default function DemoPage() {
  const [profile, setProfile] = useState(DEMO_PROFILES[0]);
  const [product, setProduct] = useState(DEMO_PRODUCTS[0]);
  const { fit, scan } = product.results[profile.id];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-surfaceBorder/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="DermaAI Logo" width={32} height={32} className="h-8 w-auto object-contain" />
            <span className="font-editorial text-xl font-bold">DermaAI</span>
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 rounded-full bg-accent hover:bg-accentHover text-xs font-semibold whitespace-nowrap"
          >
            Create account
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 text-amber-900 p-4 text-sm flex gap-3">
          <FlaskConical className="w-5 h-5 flex-shrink-0" />
          <p>
            <strong>Demo mode: sample data.</strong> The products are fictional and the results are pre-written
            examples, not live AI analysis. Your choices here are not saved or sent to an AI service.
          </p>
        </div>

        <section aria-labelledby="demo-profile">
          <h1 id="demo-profile" className="font-editorial text-2xl md:text-3xl font-light mb-3">
            1. Pick a sample skin profile
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === profile.id}
                onClick={() => setProfile(p)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  p.id === profile.id
                    ? "bg-accent/20 border-accent ring-2 ring-accent/40"
                    : "bg-surfaceCard border-surfaceBorder hover:bg-surface"
                }`}
              >
                <span className="font-editorial text-xl font-medium block">{p.name}</span>
                <span className="text-xs text-primaryText/70 block mt-1">
                  {p.skin_type} skin, {p.skin_shade} shade, {p.barrier_health} barrier, {p.climate}
                </span>
                <span className="text-xs text-primaryText/70 block mt-1">Goals: {p.skin_goals.join(", ")}</span>
                <span className="text-xs font-semibold block mt-1">Sensitivities: {p.allergies.join(", ")}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="demo-label">
          <h2 id="demo-label" className="font-editorial text-2xl md:text-3xl font-light mb-3">
            2. Choose a sample label
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {DEMO_PRODUCTS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === product.id}
                onClick={() => setProduct(item)}
                className={`p-4 rounded-2xl border text-left text-sm font-medium flex flex-col gap-2 transition-all ${
                  item.id === product.id
                    ? "bg-accent/20 border-accent ring-2 ring-accent/40"
                    : "bg-surfaceCard border-surfaceBorder hover:bg-surface"
                }`}
              >
                <ScanLine className="w-5 h-5 text-accent" />
                <span>{item.product_name}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border-2 border-dashed border-surfaceBorder bg-white/60 p-5">
            <span className="text-[11px] uppercase tracking-widest font-bold text-primaryText/60">
              Sample label (fictional product)
            </span>
            <p className="font-editorial text-xl font-bold mt-1">{product.product_name}</p>
            <p className="text-sm leading-relaxed mt-2 break-words">
              <strong>Ingredients:</strong> {product.ingredients}
            </p>
          </div>
        </section>

        <section aria-labelledby="demo-result" aria-live="polite">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <h2 id="demo-result" className="font-editorial text-2xl md:text-3xl font-light">
              3. Result for {profile.name}
            </h2>
            <span className={`px-3 py-1 rounded-full border text-xs font-semibold ${FIT_STYLES[fit]}`}>{fit}</span>
          </div>
          <ScanResultCard
            result={scan}
            footer={
              <>
                <span>Sample result, pre-written for this demo</span>
                <Link href="/signup" className="font-semibold text-primaryText underline hover:text-accent flex items-center gap-1">
                  <span>Scan your own products</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            }
          />
        </section>

        <p className="text-xs text-primaryText/70 flex gap-2">
          <Info className="w-4 h-4 flex-shrink-0" />
          <span>
            DermaAI is not a licensed medical provider or dermatologist, and analysis results do not constitute formal
            medical diagnosis or treatment advice. Always perform a 24-hour patch test before introducing new skincare
            products.
          </span>
        </p>
      </main>
    </div>
  );
}
