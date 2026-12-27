"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthPage from "@/components/AuthPage";
import TextField from "@/components/TextField";
import VerifyEmailForm from "@/components/VerifyEmailForm";
import { api, ApiError, errorMessage } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [unverified, setUnverified] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      await api("/api/account/sign-in", "POST", { email, password });
      router.push("/home");
    } catch (err) {
      if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        setUnverified(true);
        api("/api/account/resend-code", "POST", { email }).catch(() => {});
      } else {
        setErrorMsg(errorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerified = (signedIn: boolean) => {
    if (signedIn) router.push("/home");
    else setUnverified(false);
  };

  return (
    <AuthPage
      corner={
        <Link href="/signup" className="link inline-flex min-h-11 items-center">
          Create account
        </Link>
      }
    >
      {unverified ? (
        <VerifyEmailForm email={email} onVerified={handleVerified} />
      ) : (
        <>
          <h1>
            <span className="block text-[23px] leading-tight">Welcome back,</span>
            <span className="display mt-0.5 block text-[38px] !font-bold">sign in</span>
          </h1>
          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <TextField label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errorMsg && (
              <p role="alert" className="alert swap">
                {errorMsg}
              </p>
            )}
            <button type="submit" disabled={loading} className="btn-dark btn-block">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <p className="mt-6 text-chocolate">
            New here?{" "}
            <Link href="/signup" className="link text-espresso">
              Create an account
            </Link>
          </p>
        </>
      )}
    </AuthPage>
  );
}
