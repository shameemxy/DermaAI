import { z } from "zod";
import { getAuth, toHttpError } from "@/lib/auth/server";
import { json, readJson, route } from "@/lib/http";

const bodySchema = z.object({ email: z.email().max(254), code: z.string().trim().regex(/^\d{4,10}$/) });

export const POST = route(async (req) => {
  const { email, code } = await readJson(req, bodySchema);
  const { data, error } = await getAuth().emailOtp.verifyEmail({ email, otp: code });
  if (error) throw toHttpError(error);
  return json({ signedIn: Boolean(data?.token) });
});
