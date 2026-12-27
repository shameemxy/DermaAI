import type { ReactNode } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import IngredientList from "@/components/IngredientList";
import type { ScanResult } from "@/lib/scan";

export default function ScanResultCard({
  result,
  footer,
}: {
  result: ScanResult;
  footer: ReactNode;
}) {
  return (
    <div className="rounded-3xl border p-6 md:p-8 shadow-derma-lg transition-all animate-fadeIn bg-surfaceCard border-surfaceBorder">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-surfaceBorder/60">
        <div>
          <span className="text-xs uppercase tracking-wider text-primaryText/60 font-semibold">
            Analysis Complete
          </span>
          <h3 className="font-editorial text-2xl font-bold text-primaryText">
            {result.product_name}
          </h3>
        </div>

        {result.compatibility_status === "Compatible" ? (
          <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-100/90 text-emerald-800 border border-emerald-300 font-semibold text-sm shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>Compatible</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-red-100/90 text-red-800 border border-red-300 font-semibold text-sm shadow-sm">
            <XCircle className="w-4 h-4 text-red-700" />
            <span>Not Compatible</span>
          </span>
        )}
      </div>

      <div className="pt-6 space-y-4">
        <div>
          <h4 className="font-editorial text-lg font-medium text-primaryText mb-2">
            Dermatological Safety Reasoning:
          </h4>
          <p className="text-sm md:text-base text-primaryText/80 leading-relaxed font-light bg-surface/50 p-5 rounded-2xl border border-surfaceBorder/60">
            &quot;{result.reasoning}&quot;
          </p>
          <IngredientList ingredients={result.ingredients} />
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-primaryText/60 border-t border-surfaceBorder/40">
          {footer}
        </div>
      </div>
    </div>
  );
}
