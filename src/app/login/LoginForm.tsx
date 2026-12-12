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
  const [err, setErr] = useState(sp.get("error") ? "That sign-in didn't work or the link has expired. Please try again." : "");
  const [busy, setBusy] = useState(false);

  async function google() {
    setErr(""); setBusy(true);
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) { setBusy(false); setErr(error.message); }
  }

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
        <p>New here? Signing in creates your account. No password needed.</p>
        <button type="button" className="btn g" onClick={google} disabled={busy}
          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 14 }}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          Continue with Google
        </button>
        <p className="note" style={{ textAlign: "center", margin: "0 0 14px" }}>or use your email</p>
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
