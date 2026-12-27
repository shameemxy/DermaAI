import { getAuth, toHttpError } from "@/lib/auth/server";
import { json, route } from "@/lib/http";

export const POST = route(async () => {
  const { error } = await getAuth().signOut();
  if (error) throw toHttpError(error);
  return json({ ok: true });
});
