import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Demo | DermaAI",
  description: "Try DermaAI with two sample people and fictional products. No account needed.",
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
