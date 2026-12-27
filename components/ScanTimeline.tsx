import Marker, { markOf } from "@/components/Marker";
import { kindOf } from "@/lib/productKind";
import type { ScanRecord } from "@/lib/scan";
import { FIT_LABELS, fitOf } from "@/lib/verdict";

/** Checked products joined by a line, newest first. */
export default function ScanTimeline({
  scans,
  when,
  selected,
  onSelect,
}: {
  scans: ScanRecord[];
  when: (iso: string) => string;
  selected?: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ul>
      {scans.map((scan, index) => {
        const fit = fitOf(scan);
        const on = scan.id === selected;
        return (
          <li key={scan.id} className="relative">
            {index < scans.length - 1 && <span className="absolute bottom-[-6px] left-[21.5px] top-[44px] w-px bg-taupe" aria-hidden />}
            <button
              type="button"
              aria-pressed={selected === undefined ? undefined : on}
              onClick={() => onSelect(scan.id)}
              className={`relative flex min-h-[58px] w-full items-center gap-4 rounded-tile px-[11px] py-2.5 text-left transition duration-200 ease-out active:scale-[0.99] ${
                on ? "hover:bg-beige/50 xl:!bg-beige" : "hover:bg-beige/50"
              }`}
            >
              <Marker mark={markOf[fit]} />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-[15px] font-semibold leading-snug">{scan.product_name}</span>
                <span className="block text-[13px] text-chocolate">
                  {FIT_LABELS[fit]}, {kindOf(scan.product_name).toLowerCase()}
                </span>
              </span>
              <time dateTime={scan.scanned_at} className="shrink-0 text-[13px] text-chocolate">
                {when(scan.scanned_at)}
              </time>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
