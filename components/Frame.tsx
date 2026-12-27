import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import Leaves from "@/components/Leaves";

/**
 * The page layout: a cream panel that holds the navigation, a photo panel, and
 * a sheet panel. A phone shows them one after the other, in reading order.
 */
export default function Frame({
  first,
  foot,
  photo,
  sheet,
  nav,
  wideOnly,
}: {
  first: ReactNode;
  foot?: ReactNode;
  photo: ReactNode;
  sheet: ReactNode;
  nav?: ReactNode;
  /** Leaves the photo panel out when there is no room beside the others. */ wideOnly?: boolean;
}) {
  return (
    <main className={`frame ${nav ? "max-md:pb-24" : ""}`}>
      <section className="panel panel-warm">
        <div className="scroll">{first}</div>
        {foot}
        {nav}
      </section>
      <section className={`panel slot-photo ${wideOnly ? "max-xl:hidden" : ""}`}>{photo}</section>
      <section className="panel slot-sheet">{sheet}</section>
    </main>
  );
}

/** White serif heading over a picture. The children sit at the foot of the panel. */
export function PhotoPanel({
  image,
  position = "center",
  title,
  text,
  corner,
  children,
}: {
  image: StaticImageData;
  position?: string;
  title: ReactNode;
  text?: ReactNode;
  corner?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="relative flex min-h-[640px] flex-1 flex-col xl:min-h-0 xl:overflow-y-auto">
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
          placeholder="blur"
          className="object-cover"
          style={{ objectPosition: position }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(130%_70%_at_0%_0%,rgba(51,38,29,0.88),rgba(51,38,29,0.5)_50%,transparent)]" />
      </div>
      <div className="on-dark relative flex items-start justify-between gap-4 p-6 text-cream">
        <div className="min-w-0">
          <h2 className="display max-w-[15rem] text-[38px]">{title}</h2>
          {text && <p className="mt-3 max-w-[16rem] text-balance text-[17px] leading-snug text-cream">{text}</p>}
        </div>
        {corner}
      </div>
      <div className="relative mt-auto p-4">{children}</div>
    </div>
  );
}

/** Dark header, a row of tiles that overlaps the sheet, then the scrolling sheet itself. */
export function SheetPanel({
  kicker,
  title,
  text,
  tiles,
  level: Heading = "h2",
  children,
}: {
  kicker: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  tiles?: ReactNode;
  level?: "h1" | "h2";
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[linear-gradient(#5e4230,#33261d_340px,#f2e9dc_340px)]">
      <header className="on-dark relative px-6 pt-7 text-cream">
        <Leaves className="absolute right-0 top-9 w-36" />
        <p className="relative text-[17px]">{kicker}</p>
        <Heading className="display relative mt-1 max-w-[17rem] text-[36px]">{title}</Heading>
        <div className="relative mt-3 min-h-5 max-w-[17rem] text-sm text-taupe">{text}</div>
      </header>
      {tiles && <div className="relative z-10 -mb-3 mt-6 px-3.5">{tiles}</div>}
      <div className={`scroll rounded-t-sheet bg-sand px-6 pb-8 max-xl:flex-1 ${tiles ? "pt-9" : "mt-6 pt-7"}`}>{children}</div>
    </div>
  );
}
