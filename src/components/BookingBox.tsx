"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "./Auth";
import { dnum, isFree, money, nights, num, plural, today, type Booked, type Credits, type Listing } from "@/lib/shared";

export function BookingBox({ l, booked }: { l: Listing; booked: Booked[] }) {
  const { user, ready } = useAuth();
  const sp = useSearchParams();
  const router = useRouter();
  const [ci, setCi] = useState(sp.get("in") || "");
  const [co, setCo] = useState(sp.get("out") || "");
  const [g, setG] = useState(1);
  const [message, setMessage] = useState("");
  const [cred, setCred] = useState<Credits | null>(null);
  const [msg, setMsg] = useState<{ t: string; ok?: boolean; link?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) { setCred(null); return; }
    supabase().rpc("my_credits").then(({ data }) => setCred(data as Credits));
  }, [user]);

  if (user && user.id === l.host_id) {
    return (
      <aside className="box"><div><span className="big">{money(l.price)}</span> per night</div>
        <p className="note">This is your listing. Guests see a booking box here.</p>
        <Link className="btn" href={`/edit/${l.id}`}>Edit listing</Link></aside>
    );
  }

  const n = nights(ci, co);
  const sub = num(l.price) * n + num(l.cleaning);
  const f = Math.min(cred?.first || 0, sub), r = Math.min(cred?.ref || 0, sub - f);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (!n) return setMsg({ t: "Pick a check-in and a later check-out date." });
    if (dnum(ci)! < dnum(today())!) return setMsg({ t: "Check-in can't be in the past." });
    if (!isFree(booked, l.id, ci, co)) return setMsg({ t: "Those dates overlap a confirmed booking. Try other dates." });
    if (!user) { router.push("/login?next=" + encodeURIComponent(`/stay/${l.id}?in=${ci}&out=${co}`)); return; }
    setBusy(true);
    const { error } = await supabase().rpc("request_booking", { p_listing: l.id, p_in: ci, p_out: co, p_guests: g, p_message: message.trim() });
    setBusy(false);
    if (error) return setMsg({ t: error.message || "Couldn't send the request. Please try again." });
    setMsg({ t: "Request sent.", ok: true, link: true });
    setMessage("");
    supabase().rpc("my_credits").then(({ data }) => setCred(data as Credits));
  }

  return (
    <aside className="box">
      <div><span className="big">{money(l.price)}</span> per night</div>
      <form onSubmit={submit} noValidate>
        <div className="fg">
          <label className="f">Check in<input type="date" min={today()} value={ci} onChange={(e) => setCi(e.target.value)} /></label>
          <label className="f">Check out<input type="date" min={ci || today()} value={co} onChange={(e) => setCo(e.target.value)} /></label>
          <label className="f full">Guests<select value={g} onChange={(e) => setG(num(e.target.value))}>
            {Array.from({ length: Math.max(1, num(l.guests)) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select></label>
          <label className="f full">Message to host<textarea value={message} maxLength={1000} onChange={(e) => setMessage(e.target.value)} placeholder="Who's coming and what brings you here" /></label>
        </div>
        <div className="rows">
          {n ? <>
            <div><span>{money(l.price)} × {plural(n, "night")}</span><span>{money(num(l.price) * n)}</span></div>
            {num(l.cleaning) > 0 && <div><span>Cleaning fee</span><span>{money(l.cleaning)}</span></div>}
            <div><span>Booking fee</span><span>$0</span></div>
            {f > 0 && <div className="cr"><span>First-stay credit</span><span>−{money(f)}</span></div>}
            {r > 0 && <div className="cr"><span>Referral credit</span><span>−{money(r)}</span></div>}
            <div><span>Total</span><span>{money(sub - f - r)}</span></div>
          </> : <p className="note">Pick dates to see the total.</p>}
        </div>
        <button className="btn s" style={{ width: "100%" }} disabled={busy || !ready}>{busy ? "Sending..." : user ? "Request to book" : "Sign in to request"}</button>
        <div className={"msg " + (msg ? (msg.ok ? "good" : "bad") : "")} role="status">
          {msg?.t}{msg?.link && <> Track it in <Link href="/trips">Trips</Link>.</>}
        </div>
        <p className="note">Sending a request is free and nothing is charged on Stayroo. The host accepts or declines, and you&apos;ll see the answer in Trips.</p>
      </form>
    </aside>
  );
}
