"use client";

import { useState } from "react";
import TextField from "@/components/TextField";
import { api, errorMessage } from "@/lib/api";

// Shown only when the Neon project requires a confirmed email address.
export default function VerifyEmailForm({
  email,
  onVerified,
}: {
  email: string;
  onVerified: (signedIn: boolean) => void;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await task();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { signedIn } = await api<{ signedIn: boolean }>("/api/account/verify-email", "POST", { email, code });
      onVerified(signedIn);
    });
  };

  const resend = () =>
    run(async () => {
      await api("/api/account/resend-code", "POST", { email });
      setNotice("We sent you a new code.");
    });

  return (
    <div>
      <h1 className="display text-[38px] !font-bold">Check your inbox</h1>
      <p className="mt-2 text-chocolate">
        We sent a code to <strong className="break-all font-medium text-espresso">{email}</strong>.
      </p>
      <form onSubmit={verify} className="mt-7 space-y-5">
        <TextField
          label="Code from the email"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {error && (
          <p role="alert" className="alert swap">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="swap rounded-control bg-beige px-4 py-3 text-[15px]">
            {notice}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-dark btn-block">
          {busy ? "Checking…" : "Confirm email"}
        </button>
      </form>
      <button type="button" onClick={resend} disabled={busy} className="link mt-5 min-h-11">
        Send a new code
      </button>
    </div>
  );
}
