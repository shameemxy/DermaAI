import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Demo | DermaAI",
  description: "Try DermaAI with sample skin profiles and fictional product labels. No account needed.",
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
