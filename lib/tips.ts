import type { SkinProfile } from "@/lib/skinProfile";

/** One piece of plain advice that fits the person. */
export function tipFor(profile: SkinProfile) {
  if (profile.barrier_health === "Compromised") return "Give a sore barrier fewer products and more time.";
  if (profile.skin_type === "Sensitive") return "Try it on your inner arm for two days before your face.";
  if (profile.climate === "Hot & Humid") return "In humid weather, two light layers beat one heavy cream.";
  if (profile.climate === "Cold & Dry") return "In dry air, seal a serum with a cream while skin is damp.";
  return "Add one new product at a time, so you know what your skin is reacting to.";
}
