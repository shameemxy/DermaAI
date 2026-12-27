import Demo from "@/components/Demo";
import { DEMO_PROFILES } from "@/lib/demoData";

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const { as } = await searchParams;
  return <Demo initialProfile={DEMO_PROFILES.find((profile) => profile.id === as) ?? DEMO_PROFILES[0]} />;
}
