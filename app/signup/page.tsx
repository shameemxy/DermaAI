"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthPage from "@/components/AuthPage";
import TextField from "@/components/TextField";
import TurnstileWidget from "@/components/TurnstileWidget";
import VerifyEmailForm from "@/components/VerifyEmailForm";
import { api, errorMessage } from "@/lib/api";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileRound, setTurnstileRound] = useState(0);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== confirmPassword) {
      setErrorMsg("The two passwords are different. Type them again.");
      return;
    }

    setLoading(true);
    try {
      const result = await api<{ needsVerification: boolean }>("/api/account/sign-up", "POST", {
        name,
        email,
        password,
        turnstileToken: turnstileToken ?? undefined,
      });
      if (result.needsVerification) setNeedsVerification(true);
      else router.push("/wizard");
    } catch (err) {
      setErrorMsg(errorMessage(err));
      // The token was spent on this attempt, so ask Turnstile for a new one.
      setTurnstileToken(null);
      setTurnstileRound((round) => round + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage
      corner={
        <Link href="/login" className="link inline-flex min-h-11 items-center">
          Sign in
        </Link>
      }
    >
      {needsVerification ? (
        <VerifyEmailForm email={email} onVerified={(signedIn) => router.push(signedIn ? "/wizard" : "/login")} />
      ) : (
        <>
          <h1>
            <span className="block text-[23px] leading-tight">Nice to meet you,</span>
            <span className="display mt-0.5 block text-[38px] !font-bold">create an account</span>
          </h1>
          <p className="mt-3 text-chocolate">Next you answer six short questions about your skin.</p>
          <form onSubmit={handleSignup} className="mt-5 space-y-3.5">
            <TextField label="Name" type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            <TextField label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField
              label="Password (at least 8 characters)"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <TextField
              label="Password again"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {TURNSTILE_SITE_KEY && (
              <TurnstileWidget key={turnstileRound} siteKey={TURNSTILE_SITE_KEY} onToken={setTurnstileToken} />
            )}
            {errorMsg && (
              <p role="alert" className="alert swap">
                {errorMsg}
              </p>
            )}
            <button type="submit" disabled={loading || Boolean(TURNSTILE_SITE_KEY && !turnstileToken)} className="btn-dark btn-block">
              {loading ? "Creating your account…" : "Create account"}
            </button>
          </form>
          <p className="mt-6 text-[15px] text-chocolate">
            By joining you agree to the{" "}
            <Link href="/terms" className="link">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="link">
              privacy policy
            </Link>
            .
          </p>
        </>
      )}
    </AuthPage>
  );
}
