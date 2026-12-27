import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import stillLife from "@/public/images/still-life.webp";

/** The picture card with the curved top edge. */
export default function WaveCard({ title, children, className = "h-[236px]" }: { title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`wave relative overflow-hidden ${className}`} style={{ "--rise": "38px" } as CSSProperties}>
      <Image src={stillLife} alt="" fill sizes="(min-width: 1280px) 30vw, 100vw" placeholder="blur" className="object-cover object-[88%_60%]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#eadcc7] via-[#eadcc7]/60 to-transparent" aria-hidden />
      <div className="relative flex h-full flex-col justify-end p-6 pt-14">
        <p className="display text-[32px]">{title}</p>
        <div className="mt-auto flex pt-4">{children}</div>
      </div>
    </div>
  );
}
