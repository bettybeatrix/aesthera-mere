"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";


export default function AdminLoginPage() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError || !data.user || !data.session) {
        throw new Error(authError?.message || "Unable to sign in. Check your email and password.");
      }
      const next = search.get("next");
      const destination = next && /^\/admin(?:\/|$)/.test(next) && !next.startsWith("//") ? next : "/admin";
      router.replace(destination);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
      setPassword("");
    }
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-12 text-[#304534] sm:px-8">
      <h1 className="font-seasons text-4xl">Admin sign in</h1>
      <form onSubmit={signIn} className="mt-8 rounded-2xl bg-white/80 p-6">
        <label htmlFor="admin-email" className="font-montserrat text-xs font-semibold">Email address</label>
        <input id="admin-email" type="email" autoComplete="username" required value={email}
          onChange={(event) => setEmail(event.target.value)} className="mt-3 block min-h-11 w-full rounded-xl border border-[#334b39]/20 px-4" />
        <label htmlFor="admin-password" className="mt-5 block font-montserrat text-xs font-semibold">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password}
          onChange={(event) => setPassword(event.target.value)} className="mt-3 block min-h-11 w-full rounded-xl border border-[#334b39]/20 px-4" />
        {error && <p role="alert" className="mt-3 font-montserrat text-xs text-[#8d4a40]">{error}</p>}
        <button type="submit" disabled={submitting} className="mt-5 min-h-11 rounded-full bg-[#344b38] px-6 font-montserrat text-xs text-white disabled:opacity-50">
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
