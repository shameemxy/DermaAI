import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export function Wordmark({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex min-h-11 items-center gap-2.5 rounded-lg">
      <span className={`grid size-9 place-items-center rounded-[13px] ${light ? "bg-cream" : "bg-beige"}`}>
        <Image src="/logo.png" alt="" width={24} height={24} className="h-6 w-auto" priority />
      </span>
      <span className="display text-[22px] leading-none">DermaAI</span>
    </Link>
  );
}

/** The top of the first panel: the name of the app and one thing on the right. */
export function TopRow({ href, children }: { href?: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 pt-5">
      <Wordmark href={href} />
      {children}
    </div>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <span className="display grid size-11 place-items-center rounded-full bg-espresso text-[19px] uppercase text-cream" aria-hidden>
      {name.trim().charAt(0) || "D"}
    </span>
  );
}

/** Light line, then the bold serif line, as a greeting. */
export function Greeting({ line, name, text }: { line: string; name: ReactNode; text?: ReactNode }) {
  return (
    <div className="px-6 pt-5">
      <h1>
        <span className="block text-[23px] leading-tight">{line}</span>
        <span className="display mt-0.5 block break-words text-[38px] !font-bold">{name}</span>
      </h1>
      {text && <p className="mt-2 text-[17px] leading-snug text-chocolate">{text}</p>}
    </div>
  );
}

export function LoadError({ what, message, onRetry }: { what: string; message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-card bg-beige p-6">
      <h2 className="display text-[24px]">Your {what} didn&apos;t load</h2>
      <p className="mt-2 text-[15px] text-chocolate">{message}</p>
      <button type="button" onClick={onRetry} className="btn-dark mt-5">
        Try again
      </button>
    </div>
  );
}
