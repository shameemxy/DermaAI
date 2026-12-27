"use client";

import { useEffect, useState } from "react";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";

const EVENT = "derma-toast";
const KEY = "derma_toast";

/** Confirms that something was saved. It survives one page change. */
export function toast(message: string) {
  sessionStorage.setItem(KEY, message);
  window.dispatchEvent(new Event(EVENT));
}

export default function Toaster() {
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    const show = () => {
      const text = sessionStorage.getItem(KEY);
      if (!text) return;
      sessionStorage.removeItem(KEY);
      setMessage({ text, id: Date.now() });
    };
    show();
    window.addEventListener(EVENT, show);
    return () => window.removeEventListener(EVENT, show);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-28 z-40 flex justify-center px-5 xl:bottom-10">
      {message && (
        <p key={message.id} className="reveal flex items-center gap-3 rounded-full bg-espresso py-2.5 pl-3 pr-6 text-[15px] text-cream shadow-lift">
          <span className="tick grid size-7 place-items-center rounded-full bg-cream text-espresso">
            <CheckIcon size={16} weight="bold" aria-hidden />
          </span>
          {message.text}
        </p>
      )}
    </div>
  );
}
