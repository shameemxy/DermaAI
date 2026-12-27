import "server-only";
import { HttpError } from "@/lib/http";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Skipped only when neither Turnstile variable is set, which keeps local
// development simple. With one of the two missing, sign-up is refused.
export async function verifyTurnstile(token: string | undefined) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
      console.error("NEXT_PUBLIC_TURNSTILE_SITE_KEY is set but TURNSTILE_SECRET_KEY is missing.");
      throw new HttpError(503, "Sign-up is temporarily unavailable.", "NOT_CONFIGURED");
    }
    if (process.env.NODE_ENV === "production") {
      console.warn("Turnstile is not configured: sign-ups are not protected against bots.");
    }
    return;
  }

  if (!token) throw new HttpError(400, "Please complete the security check.", "CAPTCHA_REQUIRED");

  let success = false;
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(10_000),
    });
    success = (await response.json()).success === true;
  } catch (error) {
    console.error("Turnstile could not be reached:", error);
    throw new HttpError(503, "We couldn't run the security check. Please try again.", "CAPTCHA_UNAVAILABLE");
  }
  if (!success) throw new HttpError(403, "The security check failed. Please try again.", "CAPTCHA_FAILED");
}
