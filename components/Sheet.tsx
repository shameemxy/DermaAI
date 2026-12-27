"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { XIcon } from "@phosphor-icons/react/dist/ssr";

/** Side drawer. The parent sets a new `open` value; Escape and the backdrop both call `onClose`. */
export default function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="sheet m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-cream text-espresso sm:rounded-l-panel"
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between py-5 pl-6 pr-4">
            <h2 className="display text-[28px]">{title}</h2>
            <button type="button" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`} className="btn-round bg-beige hover:bg-taupe">
              <XIcon size={20} aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-taupe/70">{children}</div>
        </div>
      )}
    </dialog>
  );
}
