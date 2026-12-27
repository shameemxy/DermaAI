import { z } from "zod";
import { getAuth, toHttpError } from "@/lib/auth/server";
import { json, readJson, route } from "@/lib/http";
import { MAX_NAME_CHARS } from "@/lib/skinProfile";
import { verifyTurnstile } from "@/lib/turnstile";

const bodySchema = z.object({
  name: z.string().trim().min(1).max(MAX_NAME_CHARS),
  email: z.email().max(254),
  password: z.string().refine((value) => value.length >= 8 && value.length <= 128, {
    message: "Use a password of 8 to 128 characters.",
  }),
  turnstileToken: z.string().max(2048).optional(),
});

export const POST = route(async (req) => {
  const { name, email, password, turnstileToken } = await readJson(req, bodySchema);
  await verifyTurnstile(turnstileToken);

  const { data, error } = await getAuth().signUp.email({ name, email, password });
  if (error) throw toHttpError(error);
  // There is no session token yet when the project requires a confirmed email.
  return json({ needsVerification: !data?.token });
});
