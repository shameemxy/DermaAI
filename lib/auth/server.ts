import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { HttpError } from "@/lib/http";

type NeonAuth = ReturnType<typeof createNeonAuth>;
let instance: NeonAuth | undefined;

export function isAuthConfigured() {
  return Boolean(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET);
}

// Created on first use so a build without env vars still succeeds.
//
// auth.handler() is deliberately not mounted anywhere. It would expose every
// auth endpoint, including a sign-up that skips the Turnstile check.
export function getAuth(): NeonAuth {
  if (!isAuthConfigured()) {
    console.error("NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET must both be set.");
    throw new HttpError(503, "Accounts are not configured on this deployment.", "NOT_CONFIGURED");
  }
  return (instance ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
  }));
}

// Returns the signed-in user or throws 401. This asks Neon Auth every time
// instead of trusting the five-minute session cache, so a revoked session or a
// deleted account stops working at once.
export async function requireUser() {
  const { data, error } = await getAuth().getSession({ query: { disableCookieCache: "true" } });
  if (error && (error.status ?? 500) >= 500) {
    throw new HttpError(503, "We couldn't check your sign-in. Please try again.", "AUTH_UNAVAILABLE");
  }
  if (!data?.user) throw new HttpError(401, "Please sign in to continue.", "UNAUTHENTICATED");
  return data.user;
}

interface AuthApiError {
  status?: number;
  code?: string;
  message?: string;
}

// Turns a Neon Auth error into one that is safe and useful to show. The SDK
// folds several errors into generic codes, so some are told apart by message.
export function toHttpError(error: AuthApiError): HttpError {
  const code = error.code?.toLowerCase() ?? "";
  const message = error.message ?? "";
  const status = error.status ?? 500;

  if (/invalid origin/i.test(message)) {
    console.error("Neon Auth refused this site's origin. Add its URL under Auth > Domains in the Neon console.");
    return new HttpError(503, "Accounts are not set up for this web address yet.", "INVALID_ORIGIN");
  }
  if (code === "user_already_exists" || /already exists/i.test(message)) {
    return new HttpError(409, "An account with this email already exists. Please sign in instead.", "ACCOUNT_EXISTS");
  }
  if (code === "invalid_credentials") {
    return new HttpError(401, "Incorrect email or password. Please try again.", "INVALID_CREDENTIALS");
  }
  if (code === "email_not_confirmed") {
    return new HttpError(403, "Please confirm your email address first.", "EMAIL_NOT_VERIFIED");
  }
  if (/\botp\b|too many attempts/i.test(message)) {
    return new HttpError(400, "That code is wrong or has expired. Request a new one and try again.", "INVALID_CODE");
  }
  if (status === 429) {
    return new HttpError(429, "Too many attempts. Please wait a minute and try again.", "RATE_LIMITED");
  }
  if (status >= 500) {
    return new HttpError(503, "The account service is unavailable. Please try again soon.", "AUTH_UNAVAILABLE");
  }
  console.warn(`Neon Auth answered ${status} (${code}): ${message}`);
  return new HttpError(400, "That didn't work. Please check your details and try again.", "AUTH_REJECTED");
}
