"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Icon } from "@phosphor-icons/react";
import { ClockCounterClockwiseIcon, DropIcon, HouseIcon, UserIcon } from "@phosphor-icons/react/dist/ssr";
import Sheet from "@/components/Sheet";
import { api, clearLegacyStorage, errorMessage } from "@/lib/api";

const ITEM = "flex min-h-14 flex-col items-center justify-center gap-1 text-[13px] transition duration-200 ease-out active:scale-[0.97]";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  current?: boolean;
}

/** Four places at the foot of the first panel. On a phone the bar is fixed to the bottom of the screen. */
export function NavBar({ items, children }: { items: NavItem[]; children?: React.ReactNode }) {
  return (
    <nav
      aria-label="Main"
      className="z-30 grid shrink-0 grid-cols-4 rounded-t-sheet border-t border-taupe/70 bg-cream px-3 pb-3 pt-2 max-xl:fixed max-xl:inset-x-0 max-xl:bottom-0 max-xl:mx-auto max-xl:max-w-lg max-xl:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-xl:shadow-[0_-10px_30px_-12px_rgb(51_38_29/0.25)] md:max-xl:border-x"
    >
      {items.map(({ href, label, icon: IconShape, current }) => (
        <Link key={href} href={href} aria-current={current ? "page" : undefined} className={`${ITEM} ${current ? "font-semibold text-espresso" : "text-chocolate hover:text-espresso"}`}>
          <IconShape size={24} weight={current ? "fill" : "regular"} aria-hidden />
          {label}
        </Link>
      ))}
      {children}
    </nav>
  );
}

export default function AppNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <NavBar
        items={[
          { href: "/home", label: "Home", icon: HouseIcon, current: pathname === "/home" },
          { href: "/history", label: "History", icon: ClockCounterClockwiseIcon, current: pathname.startsWith("/history") },
          { href: "/profile", label: "Persona", icon: DropIcon, current: pathname === "/profile" },
        ]}
      >
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className={`${ITEM} text-chocolate hover:text-espresso`}>
          <UserIcon size={24} aria-hidden />
          Account
        </button>
      </NavBar>
      <Sheet open={open} onClose={() => setOpen(false)} title="Account">
        <AccountMenu onLeave={() => setOpen(false)} />
      </Sheet>
    </>
  );
}

const ROW = "flex min-h-14 w-full items-center border-b border-taupe/70 px-6 text-left transition-colors duration-200 hover:bg-beige";

function AccountMenu({ onLeave }: { onLeave: () => void }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<"sign-out" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const leave = async (action: "sign-out" | "delete") => {
    setBusy(action);
    setError(null);
    try {
      if (action === "delete") await api("/api/account", "DELETE");
      else await api("/api/account/sign-out", "POST");
      clearLegacyStorage();
      onLeave();
      router.push(action === "delete" ? "/" : "/login");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(null);
    }
  };

  return (
    <div>
      <Link href="/about" className={ROW}>About DermaAI</Link>
      <Link href="/privacy" className={ROW}>Privacy</Link>
      <Link href="/terms" className={ROW}>Terms</Link>
      <button type="button" onClick={() => leave("sign-out")} disabled={busy !== null} className={ROW}>
        {busy === "sign-out" ? "Signing out…" : "Sign out"}
      </button>

      <div className="p-6">
        {error && <p role="alert" className="alert mb-4">{error}</p>}
        {confirming ? (
          <div className="swap rounded-card bg-beige p-5">
            <p className="font-semibold">Delete your account?</p>
            <p className="mt-1 text-[15px] text-chocolate">Your sign-in, skin persona and every scan are erased. This cannot be undone.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={busy !== null} onClick={() => leave("delete")} className="btn-dark">
                {busy === "delete" ? "Deleting…" : "Delete account"}
              </button>
              <button type="button" disabled={busy !== null} onClick={() => setConfirming(false)} className="btn-light">
                Keep it
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="link min-h-11 text-[15px] text-chocolate">
            Delete account
          </button>
        )}
      </div>
    </div>
  );
}
