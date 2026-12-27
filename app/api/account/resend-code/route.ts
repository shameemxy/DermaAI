import { z } from "zod";
import { getAuth, toHttpError } from "@/lib/auth/server";
import { json, readJson, route } from "@/lib/http";

const bodySchema = z.object({ email: z.email().max(254) });

export const POST = route(async (req) => {
  const { email } = await readJson(req, bodySchema);
  const { error } = await getAuth().emailOtp.sendVerificationOtp({ email, type: "email-verification" });
  if (error) throw toHttpError(error);
  return json({ ok: true });
});
