import { z } from "zod";
import { getAuth, toHttpError } from "@/lib/auth/server";
import { json, readJson, route } from "@/lib/http";

const bodySchema = z.object({ email: z.email().max(254), password: z.string().min(1).max(128) });

export const POST = route(async (req) => {
  const { error } = await getAuth().signIn.email(await readJson(req, bodySchema));
  if (error) throw toHttpError(error);
  return json({ ok: true });
});
