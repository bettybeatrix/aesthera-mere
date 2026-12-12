"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { setPreviewPassword } from "./actions";

export default function PreviewPasswordForm() {
  const [message, submit, pending] = useActionState(setPreviewPassword, "");
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const url = new URL(window.location.href);
    const invite = new URLSearchParams(url.hash.slice(1));
    if (url.hash) window.history.replaceState(window.history.state, "", url.pathname + url.search);
    const accessToken = invite.get("access_token");
    const refreshToken = invite.get("refresh_token");

    async function openInvitation() {
      const client = createClient();
      if (["invite", "recovery"].includes(invite.get("type") ?? "") && accessToken && refreshToken) {
        const { error } = await client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        if (error) { setStatus("missing"); return; }
      }
      const { data, error } = await client.auth.getUser();
      setStatus(!error && data.user?.email_confirmed_at ? "ready" : "missing");
    }

    void openInvitation().catch(() => setStatus("missing"));
  }, []);

  if (status !== "ready") return <p role="status" className="mt-6 font-montserrat text-sm">
    {status === "loading" ? "Checking your invitation…" : "Open your Betty Preview invitation or password reset link to set your password."}
  </p>;

  return <form action={submit} className="mt-8 space-y-4 rounded-2xl bg-white/80 p-6 font-montserrat text-xs">
    <label className="block">New test-account password
      <input name="password" type="password" minLength={12} autoComplete="new-password" required
        className="mt-2 min-h-11 w-full rounded-xl border border-[#334b39]/15 bg-[#faf9f5] px-3.5" />
    </label>
    {message && <p role="alert">{message}</p>}
    <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-[#344c38] px-6 font-semibold text-white disabled:opacity-40">
      {pending ? "Setting password…" : "Set password and open Content"}
    </button>
  </form>;
}
