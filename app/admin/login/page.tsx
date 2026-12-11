"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

function supabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Admin sign-in is not configured for this Preview environment.");
  return createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
}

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
      const supabase = supabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError || !data.user || !data.session) {
        throw new Error(authError?.message || "Unable to sign in. Check your email and password.");
      }
      const allowedEmails = new Set((process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean));
      if (!data.user.email || !allowedEmails.has(data.user.email.toLowerCase())) {
        await supabase.auth.signOut();
        throw new Error("This account is not authorized for the clinic admin workspace.");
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
