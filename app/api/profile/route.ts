import { requireUser } from "@/lib/auth/server";
import { getProfile, saveProfile } from "@/lib/db";
import { json, readJson, route } from "@/lib/http";
import { skinProfileSchema } from "@/lib/skinProfile";

export const GET = route(async () => {
  const user = await requireUser();
  return json({ profile: await getProfile(user.id), accountName: user.name });
});

export const PUT = route(async (req) => {
  const user = await requireUser();
  const profile = await readJson(req, skinProfileSchema);
  await saveProfile(user.id, profile);
  return json({ profile });
});
