import Link from "next/link";
import { ShieldCheck, ArrowLeft, Lock, Database, EyeOff } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-primaryBG text-primaryText flex flex-col justify-between p-6 md:p-12 font-sans">
      <div className="max-w-4xl mx-auto w-full">
        <Link
          href="/home"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primaryText/70 hover:text-primaryText mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface text-xs font-semibold uppercase tracking-widest text-primaryText mb-4 border border-surfaceBorder">
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            <span>Data Protection Standard</span>
          </div>
          <h1 className="font-editorial text-4xl md:text-5xl font-light text-primaryText mb-4">
            Privacy Policy
          </h1>
          <p className="text-sm text-primaryText/70 font-light">
            Last updated: December 2026 • Security First Architecture
          </p>
        </div>

        <div className="space-y-6 bg-surfaceCard border border-surfaceBorder rounded-3xl p-8 md:p-10 shadow-derma text-sm leading-relaxed text-primaryText/80 font-light">
          <section className="space-y-2">
            <h2 className="font-editorial text-xl font-medium text-primaryText flex items-center gap-2">
              <Lock className="w-5 h-5 text-accent" />
              1. What We Store
            </h2>
            <p>
              We store your account (name and email), your skin profile, your scan history (product name, extracted ingredients and result) and how many scans you ran each day, in a Postgres database hosted by Neon. Our server checks your sign-in on every request and only reads or changes your own records. Label photos are never stored. Deleting your account removes all of this data.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-surfaceBorder/50">
            <h2 className="font-editorial text-xl font-medium text-primaryText flex items-center gap-2">
              <Database className="w-5 h-5 text-accent" />
              2. Who Processes Your Scans
            </h2>
            <p>
              To analyze a scan, our server sends the ingredients or label photo, the product name and your skin profile (without your name or email) to Google Gemini or, if Gemini is unavailable, to a model provider reached through OpenRouter. We use the free tiers of these services, so the providers may keep what they receive and use it to improve their products. Please photograph only the product label, and leave out anything personal. The sign-up page may also use Cloudflare Turnstile to block bots.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-surfaceBorder/50">
            <h2 className="font-editorial text-xl font-medium text-primaryText flex items-center gap-2">
              <EyeOff className="w-5 h-5 text-accent" />
              3. Zero Data Reselling
            </h2>
            <p>
              DermaAI does not sell, rent, or commercialize your personal health or skin sensitivity data to advertising brokers or cosmetic manufacturers. Your data is used exclusively to generate compatibility analyses for your personal account.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
