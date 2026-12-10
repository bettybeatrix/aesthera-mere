"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/dev-session", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() as Promise<{ enabled?: boolean }> : null)
      .then((result) => { if (active) setEnabled(result?.enabled === true); })
      .catch(() => { if (active) setEnabled(false); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/admin/dev-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(result?.error || "Could not sign in.");
      }
      const next = new URLSearchParams(window.location.search).get("next");
      const destination = next && /^\/(superadmin|admin|marketing)(\/|$)/.test(next) && !next.startsWith("//")
        ? next : "/superadmin";
      router.replace(destination);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign in.");
    } finally {
      setSubmitting(false);
      setPassword("");
    }
  }

  return <main className="mx-auto max-w-xl px-5 py-12 text-[#304534] sm:px-8">
    <h1 className="font-seasons text-4xl">Admin sign in</h1>
    {checking ? <p role="status" className="mt-6 font-montserrat text-xs">Checking local access…</p> : enabled ?
      <form onSubmit={signIn} className="mt-8 rounded-2xl bg-white/80 p-6">
        <label htmlFor="admin-dev-password" className="font-montserrat text-xs font-semibold">Local development password</label>
        <input id="admin-dev-password" type="password" autoComplete="current-password" required value={password}
          onChange={(event) => setPassword(event.target.value)} className="mt-3 block min-h-11 w-full rounded-xl border border-[#334b39]/20 px-4" />
        {error && <p role="alert" className="mt-3 font-montserrat text-xs text-[#8d4a40]">{error}</p>}
        <button type="submit" disabled={submitting} className="mt-5 min-h-11 rounded-full bg-[#344b38] px-6 font-montserrat text-xs text-white disabled:opacity-50">
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form> : <p role="alert" className="mt-6 font-montserrat text-xs leading-6">Admin account access has not been set up for this environment.</p>}
  </main>;
}
