"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/utils/supabase/client";

export const clinicPanelClass = "mt-5 rounded-[24px] border border-[#334b39]/10 bg-white/80 p-5 sm:p-7";
export const clinicFieldClass = "mt-2 min-h-11 w-full rounded-xl border border-[#334b39]/15 bg-[#faf9f5] px-3.5 py-2.5 font-montserrat text-xs text-[#354239] outline-none focus:border-[#344b38]/40 focus:ring-2 focus:ring-[#344b38]/10";
export const clinicButtonClass = "min-h-11 rounded-full bg-[#344c38] px-6 font-montserrat text-[9px] font-bold uppercase text-white disabled:opacity-40";
export const clinicSecondaryButtonClass = "min-h-11 rounded-full border border-[#334b39]/15 px-5 font-montserrat text-[9px] font-bold uppercase text-[#536057] disabled:opacity-40";

export default function ClinicPolicyEditor<T>({ id, children }: {
  id: string;
  children: (data: T, save: (values: object) => Promise<T>) => ReactNode;
}) {
  const [data, setData] = useState<T>();
  const [message, setMessage] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [signingIn, setSigningIn] = useState(false);
  const path = `/api/admin/clinic-management/${id}`;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(path, { cache: "no-store", signal: controller.signal });
        const result = await response.json();
        if (controller.signal.aborted) return;
        setNeedsSignIn(response.status === 403);
        if (!response.ok) throw new Error(result.error || "Unable to load these settings.");
        setData(result);
        setMessage("");
      } catch (error) {
        if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : "Unable to load these settings.");
      }
    }
    void load();
    return () => controller.abort();
  }, [path, attempt]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSigningIn(true);
    try {
      const { error } = await createClient().auth.signInWithPassword({
        email: String(form.get("email")).trim(), password: String(form.get("password")),
      });
      if (error) throw new Error("Sign-in failed. Check your account details.");
      setAttempt((value) => value + 1);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setSigningIn(false);
    }
  }

  async function save(values: object) {
    const response = await fetch(path, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to save these settings.");
    return result as T;
  }

  if (data !== undefined) return children(data, save);
  return <div className="mt-4 font-montserrat text-xs text-[#536057]">
    <p role="status">{message || "Loading…"}</p>
    {needsSignIn && (configured
      ? <form onSubmit={signIn} className="mt-4 grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
        <label>Email<input name="email" type="email" autoComplete="username" required className={clinicFieldClass} /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required className={clinicFieldClass} /></label>
        <button className={clinicButtonClass} disabled={signingIn}>{signingIn ? "Signing in…" : "Super Admin sign in"}</button>
      </form>
      : <p className="mt-2">Super Admin sign-in is unavailable in this environment.</p>)}
  </div>;
}
