"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase/client";

export function LoginForm() {
  const sp = useSearchParams();
  const raw = sp.get("next") || "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState(sp.get("error") ? "That sign-in link didn't work or has expired. Send a new one." : "");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr("Enter a valid email address.");
    setBusy(true);
    const { error } = await supabase().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`, data: name.trim() ? { name: name.trim().slice(0, 60) } : undefined },
    });
    setBusy(false);
    if (error) return setErr(error.message);
    setSent(true);
  }

  return (
    <section className="v"><div className="w narrow">
      <h1>Sign in</h1>
      {sent ? <p className="state">Check your email. We sent a sign-in link to <b>{email}</b>. Open it on this device to finish signing in.</p> : <>
        <p>New here? The same link creates your account. No password needed.</p>
        <form onSubmit={submit} noValidate style={{ display: "grid", gap: 14 }}>
          <label className="f">Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label className="f">Your first name <span className="note" style={{ margin: 0, fontWeight: 400 }}>Shown to hosts and guests. Only needed the first time.</span>
            <input autoComplete="given-name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <button className="btn s" disabled={busy}>{busy ? "Sending..." : "Email me a sign-in link"}</button>
          <div className="msg bad" role="status">{err}</div>
          <p className="note">By continuing you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy policy</a>.</p>
        </form>
      </>}
    </div></section>
  );
}
