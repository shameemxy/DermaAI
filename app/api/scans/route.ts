import { requireUser } from "@/lib/auth/server";
import { clearScans, listScans } from "@/lib/db";
import { json, route } from "@/lib/http";

export const GET = route(async () => {
  const user = await requireUser();
  return json({ scans: await listScans(user.id) });
});

export const DELETE = route(async () => {
  const user = await requireUser();
  await clearScans(user.id);
  return json({ ok: true });
});
