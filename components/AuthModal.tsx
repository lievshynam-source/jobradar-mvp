"use client";

import { FormEvent, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

type AuthModalProps = {
  actionLabel: string;
  onClose: () => void;
  onDemoSave: () => void;
};

export default function AuthModal({ actionLabel, onClose, onDemoSave }: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<"google" | "email" | null>(null);

  const redirectTo = typeof window !== "undefined" ? window.location.origin : undefined;

  const signInWithGoogle = async () => {
    if (!supabase) return;
    setLoading("google");
    setError("");
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (authError) {
      setError(authError.message);
      setLoading(null);
    }
  };

  const sendMagicLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setLoading("email");
    setMessage("");
    setError("");
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });
    if (authError) setError(authError.message);
    else setMessage("Check your inbox for a magic link. I’ll finish this action after you sign in.");
    setLoading(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-moss">Sign in to continue</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">{actionLabel}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">JobRadar will save this to your Supabase account.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full px-3 py-1 text-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label="Close auth modal">
            ×
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Supabase is not configured yet. Add your <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart the dev server.
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={loading !== null}
              className="mt-6 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold transition hover:border-moss disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading === "google" ? "Opening Google…" : "Continue with Google"}
            </button>

            <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-stone-400">
              <span className="h-px flex-1 bg-stone-200" />
              or
              <span className="h-px flex-1 bg-stone-200" />
            </div>

            <form onSubmit={sendMagicLink} className="space-y-3">
              <label className="block text-sm font-medium text-stone-700" htmlFor="auth-email">Email magic link</label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none transition focus:border-moss focus:ring-4 focus:ring-green-100"
              />
              <button
                type="submit"
                disabled={loading !== null}
                className="w-full rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading === "email" ? "Sending link…" : "Send magic link"}
              </button>
            </form>
          </>
        )}

        {message && <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-moss">{message}</p>}
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button
          type="button"
          onClick={onDemoSave}
          className="mt-4 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold transition hover:border-moss"
        >
          Save locally for demo
        </button>
      </div>
    </div>
  );
}
