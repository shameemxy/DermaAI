import { QuotesIcon } from "@phosphor-icons/react/dist/ssr";

export default function Tip({ children }: { children: string }) {
  return (
    <p className="flex gap-4 rounded-card bg-beige px-7 py-6">
      <QuotesIcon size={30} weight="fill" className="shrink-0 rotate-180 text-mocha" aria-hidden />
      <span className="display text-[19px] leading-snug">{children}</span>
    </p>
  );
}
