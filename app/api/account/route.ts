import { getAuth, requireUser } from "@/lib/auth/server";
import { deleteAccount } from "@/lib/db";
import { json, route } from "@/lib/http";

export const DELETE = route(async () => {
  const user = await requireUser();
  await deleteAccount(user.id);
  // The session is already gone; this only clears its cookies.
  await getAuth().signOut();
  return json({ ok: true });
});
