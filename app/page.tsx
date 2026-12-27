import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { Wordmark } from "@/components/Brand";
import LandingDemo from "@/components/LandingDemo";
import Marker, { markOf } from "@/components/Marker";
import SiteFooter from "@/components/SiteFooter";
import bottle from "@/public/images/bottle.webp";
import stillLife from "@/public/images/still-life.webp";
import { DEMO_PRODUCTS, DEMO_PROFILES } from "@/lib/demoData";
import { findConflicts } from "@/lib/routine";
import { FIT_LABELS } from "@/lib/verdict";

const toner = DEMO_PRODUCTS.find((product) => product.id === "toner")!;
const retinol = DEMO_PRODUCTS.find((product) => product.id === "retinol")!;
const [conflict] = findConflicts(toner.ingredients, [retinol]);

const STEPS = [
  { title: "Describe your skin", text: "Six short questions cover your skin type, barrier, climate, goals and the things you avoid." },
  { title: "Add the ingredient list", text: "Paste it, upload a photo or point your camera at the label. Photos are read once and never stored." },
  { title: "Read the result", text: "You get a clear answer with the reason, and every ingredient opens to show what it does." },
];

export default function LandingPage() {
  return (
    <div className="bg-beige">
      <main>
        <div className="grid gap-5 md:p-5 xl:h-dvh xl:max-h-[1000px] xl:min-h-[740px] xl:grid-cols-3 xl:gap-6 xl:p-6">
          <section className="panel xl:col-span-2">
            <header className="flex items-center justify-between gap-4 px-5 pt-5 md:px-7">
              <Wordmark />
              <nav aria-label="Main" className="flex items-center gap-1 text-[15px] md:gap-6">
                <Link href="#how" className="link max-lg:hidden">
                  How it works
                </Link>
                <Link href="/about" className="link max-lg:hidden">
                  About
                </Link>
                <Link href="/login" className="link inline-flex min-h-11 items-center px-2">
                  Sign in
                </Link>
                <Link href="/signup" className="btn-soft max-sm:hidden">
                  Create account
                </Link>
              </nav>
            </header>
            <div className="wave relative m-3 mt-3 flex min-h-[740px] flex-1 bg-[#eadcc7] overflow-hidden [--rise:44px] md:m-4 md:mt-3 md:min-h-[610px] md:[--r:28px] xl:min-h-0 xl:[--rise:56px]">
              <Image src={stillLife} alt="" fill priority sizes="(min-width: 1280px) 65vw, 100vw" placeholder="blur" className="object-cover object-[82%_100%] max-md:!top-auto max-md:!h-[56%] md:object-[70%_100%]" />
              <div className="absolute inset-0 bg-gradient-to-b from-[#eadcc7] from-[44%] to-transparent to-[62%] md:bg-gradient-to-r md:from-[#eadcc7]/85 md:from-0% md:via-[#eadcc7]/40 md:to-transparent md:to-100%" aria-hidden />
              <div className="relative flex max-w-[40rem] flex-col items-start p-6 pt-[84px] md:justify-center md:p-12 md:pb-16 md:pt-20">
                <h1 className="display text-[46px] md:whitespace-nowrap sm:text-[60px] xl:text-[74px]">
                  Read the label <br className="max-md:hidden" />
                  before your <br className="max-md:hidden" />
                  skin does
                </h1>
                <p className="mt-5 max-w-[24rem] text-[17px] leading-relaxed xl:text-[19px]">
                  Paste a product&apos;s ingredients or photograph the bottle. See what suits your skin, and what to leave on the shelf.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/demo" className="btn-dark min-h-[52px] px-7 text-[17px]">
                    Try the live demo <ArrowRightIcon size={20} aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </section>
          <section className="panel xl:min-h-0">
            <LandingDemo />
          </section>
        </div>

        <div className="space-y-5 md:px-5 xl:space-y-6 xl:px-6">
          <section className="grid gap-5 xl:grid-cols-3 xl:gap-6">
            <div className="panel on-dark justify-between gap-8 bg-chocolate bg-gradient-to-b from-chocolate to-[#4a3324] p-7 text-cream md:p-9">
              <h2 className="display text-[38px] md:text-[44px]">A star rating can&apos;t tell you which one you are</h2>
              <p className="text-[17px] leading-relaxed text-beige">{toner.product_name} suits one of these people and not the other. The bottle is the same. The skin is not.</p>
            </div>
            {DEMO_PROFILES.map((profile) => {
              const { fit, reasoning } = toner.results[profile.id];
              return (
                <div key={profile.id} className="panel p-7 md:p-9">
                  <p className="text-[19px]">For</p>
                  <h3 className="display text-[36px] !font-bold">{profile.name}</h3>
                  <p className="mt-2 text-chocolate">{profile.summary}</p>
                  <p className="mt-6 flex w-fit items-center gap-3 rounded-full bg-clay py-2 pl-2.5 pr-5 font-semibold">
                    <Marker mark={markOf[fit]} className="size-7" />
                    {FIT_LABELS[fit]}
                  </p>
                  <p className="mt-4 leading-relaxed">{reasoning}</p>
                </div>
              );
            })}
          </section>

          <section className="grid gap-5 xl:grid-cols-3 xl:gap-6">
            <div className="panel min-h-[420px] max-md:order-last">
              <Image src={bottle} alt="An amber dropper bottle with its ingredient list facing the front" fill sizes="(min-width: 1280px) 33vw, 100vw" placeholder="blur" className="object-cover" />
            </div>
            <div className="panel on-dark justify-center bg-espresso bg-gradient-to-b from-[#5e4230] to-espresso p-7 text-cream md:p-12 xl:col-span-2">
              <h2 className="display max-w-xl text-[38px] md:text-[52px]">It remembers what else you use</h2>
              <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-taupe">
                Two good products can be a bad pair. Mark what is already in your routine, and new results are compared with it.
              </p>
              <div className="mt-8 max-w-xl rounded-card bg-sand p-6 text-espresso">
                <p className="inline-block rounded-full border border-terracotta bg-terracotta-tint px-3 py-0.5 text-[13px] font-medium text-terracotta">Routine conflict</p>
                <p className="mt-3 text-[17px] font-semibold leading-snug">{conflict.pair}</p>
                <p className="mt-1.5 text-chocolate">{conflict.advice}</p>
              </div>
            </div>
          </section>

          <section id="how" className="panel scroll-mt-6 p-7 md:p-12">
            <h2 className="display text-[38px] md:text-[52px]">Three steps, about a minute</h2>
            <ol className="mt-9 grid gap-9 md:grid-cols-3 md:gap-10">
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative">
                  {index < 2 && <span className="absolute left-16 right-[-28px] top-6 h-px bg-taupe max-md:hidden" aria-hidden />}
                  <span className="display grid size-12 place-items-center rounded-full bg-espresso text-[22px] text-cream" aria-hidden>
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold">{step.title}</h3>
                  <p className="mt-1 max-w-sm leading-relaxed text-chocolate">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-dark min-h-[52px] px-7 text-[17px]">
                Create account
              </Link>
              <Link href="/demo" className="btn-soft min-h-[52px] px-7 text-[17px]">
                Try the live demo
              </Link>
            </div>
          </section>
        </div>
      </main>
      <div className="on-dark mt-5 bg-espresso xl:mt-6">
        <div className="mx-auto max-w-[1392px]">
          <SiteFooter dark />
        </div>
      </div>
    </div>
  );
}
