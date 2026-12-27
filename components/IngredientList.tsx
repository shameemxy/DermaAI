import type { ScanIngredient } from "@/lib/scan";

export default function IngredientList({ ingredients }: { ingredients?: ScanIngredient[] }) {
  if (!ingredients?.length) return null;
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-primaryText/70">
        Ingredients found ({ingredients.length})
      </summary>
      <ul className="mt-3 flex flex-wrap gap-2">
        {ingredients.map((item, index) => (
          <li key={index} className="px-3 py-1.5 rounded-2xl bg-surface border border-surfaceBorder text-xs break-words max-w-full">
            <span className="font-medium">{item.name}</span>{" "}
            <span className="text-primaryText/60">{item.category}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
