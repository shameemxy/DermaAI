"use client";

import { useState } from "react";
import { AlertCircle, MailCheck } from "lucide-react";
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
    <div className="bg-surfaceCard border border-surfaceBorder rounded-3xl p-10 shadow-derma-lg text-center animate-fadeIn">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100/50 mb-6 border border-emerald-200">
        <MailCheck className="w-10 h-10 text-emerald-700" />
      </div>
      <h2 className="font-editorial text-3xl font-bold text-primaryText mb-3">Check your inbox</h2>
      <p className="text-sm text-primaryText/80 font-light mb-6 leading-relaxed">
        Enter the code we sent to <br />
        <strong className="font-medium text-primaryText">{email}</strong>
      </p>

      {error && (
        <div role="alert" className="mb-4 p-4 rounded-xl bg-red-100/80 border border-red-200 text-red-800 text-xs flex items-center gap-3 text-left">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}
      {notice && <p role="status" className="mb-4 text-xs text-emerald-800">{notice}</p>}

      <form onSubmit={verify} className="space-y-4">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="Confirmation code"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="123456"
          className="w-full px-4 py-3 rounded-xl bg-surface border border-surfaceBorder text-primaryText text-center tracking-[0.4em] placeholder-primaryText/40 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full py-3.5 px-6 rounded-xl bg-accent hover:bg-accentHover text-primaryText font-medium text-sm transition-all shadow-derma disabled:opacity-50"
        >
          {busy ? "Please wait..." : "Confirm Email"}
        </button>
      </form>

      <button
        type="button"
        onClick={resend}
        disabled={busy}
        className="mt-6 text-xs text-primaryText/70 underline hover:text-primaryText disabled:opacity-50"
      >
        Send a new code
      </button>
    </div>
  );
}
