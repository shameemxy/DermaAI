"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import TurnstileWidget from "@/components/TurnstileWidget";
import VerifyEmailForm from "@/components/VerifyEmailForm";
import { api, errorMessage } from "@/lib/api";
import { Lock, Mail, User, ArrowRight, AlertCircle, Sparkles } from "lucide-react";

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
      setErrorMsg("Passwords do not match. Please try again.");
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
    <div className="min-h-screen bg-primaryBG text-primaryText flex flex-col justify-between p-6">
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-3">
          <Image 
            src="/logo.png" 
            alt="DermaAI Logo" 
            width={36} 
            height={36} 
            className="h-9 w-auto object-contain" 
          />
          <span className="font-editorial text-2xl font-bold tracking-tight text-primaryText">
            DermaAI
          </span>
        </Link>

        <Link
          href="/login"
          className="text-sm font-medium hover:text-accent transition-colors"
        >
          Already have an account? <span className="underline font-semibold">Sign In</span>
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto my-auto py-12">
        {needsVerification ? (
          <VerifyEmailForm email={email} onVerified={(signedIn) => router.push(signedIn ? "/wizard" : "/login")} />
        ) : (
          /* SIGNUP FORM STATE */
          <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-8 shadow-derma-lg">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/20 mb-4">
                <Sparkles className="w-6 h-6 text-primaryText" />
              </div>
              <h1 className="font-editorial text-3xl font-light text-primaryText mb-2">
                Create Account
              </h1>
              <p className="text-sm text-primaryText/70 font-light">
                Begin your personalized dermatological safety journey.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-red-100/80 border border-red-200 text-red-800 text-xs flex items-center gap-3 animate-fadeIn">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primaryText/80 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-primaryText/50 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sophia Vance"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface border border-surfaceBorder text-primaryText placeholder-primaryText/40 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primaryText/80 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-primaryText/50 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sophia@example.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface border border-surfaceBorder text-primaryText placeholder-primaryText/40 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primaryText/80 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-primaryText/50 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface border border-surfaceBorder text-primaryText placeholder-primaryText/40 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primaryText/80 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-primaryText/50 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your password"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface border border-surfaceBorder text-primaryText placeholder-primaryText/40 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all text-sm"
                  />
                </div>
              </div>

              {TURNSTILE_SITE_KEY && (
                <TurnstileWidget key={turnstileRound} siteKey={TURNSTILE_SITE_KEY} onToken={setTurnstileToken} />
              )}

              <button
                type="submit"
                disabled={loading || Boolean(TURNSTILE_SITE_KEY && !turnstileToken)}
                className="w-full mt-4 py-3.5 px-6 rounded-xl bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span>Creating Profile...</span>
                ) : (
                  <>
                    <span>Continue to Skin Wizard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-xs text-primaryText/60 border-t border-surfaceBorder/40 pt-6">
              By signing up, you agree to DermaAI&apos;s Privacy Policy & Terms.
            </div>
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-primaryText/50 py-4">
        © {new Date().getFullYear()} DermaAI. All rights reserved.
      </footer>
    </div>
  );
}