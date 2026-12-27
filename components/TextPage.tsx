import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "@/components/Brand";
import SiteFooter from "@/components/SiteFooter";
import stones from "@/public/images/stones.webp";

/** Frame for the pages that are mostly reading: about, privacy and terms. */
export default function TextPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-beige md:p-5 xl:p-6">
      <main className="mx-auto max-w-[1344px] overflow-hidden bg-cream md:rounded-panel">
        <header className="on-dark relative overflow-hidden px-6 pb-12 pt-5 text-cream md:px-10 md:pb-16">
          <Image src={stones} alt="" fill priority sizes="100vw" placeholder="blur" className="object-cover object-[50%_35%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-espresso/85 via-espresso/65 to-espresso/25" aria-hidden />
          <div className="relative flex items-center justify-between gap-4">
            <Wordmark light />
            <Link href="/home" className="link inline-flex min-h-11 items-center text-[15px]">
              Open the scanner
            </Link>
          </div>
          <div className="relative mx-auto mt-10 max-w-2xl md:mt-14">
            <h1 className="display text-[42px] md:text-[56px]">{title}</h1>
            <p className="mt-3 text-[17px] leading-relaxed">{intro}</p>
          </div>
        </header>
        <div className="relative z-10 -mt-7 rounded-t-sheet bg-cream px-6 py-10 md:py-14">
          <div className="mx-auto max-w-2xl space-y-9 leading-relaxed [&_h2]:font-serif [&_h2]:text-[24px] [&_h2]:font-medium [&_h2]:tracking-[-0.01em] [&_h2]:[font-stretch:87.5%] [&_p]:mt-2">{children}</div>
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
