"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/Auth";
import { Photo } from "@/components/Cover";
import { ReqRow } from "@/components/ReqRow";
import { SignInFirst } from "@/components/SignInFirst";
import { fmtTs, hostKeeps, money, type Listing, type Req } from "@/lib/shared";

export default function Hosting() {
  const { user, ready } = useAuth();
  const [L, setL] = useState<Listing[] | null>(null);
  const [R, setR] = useState<Req[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [sure, setSure] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    const sb = supabase();
    const [{ data: ls }, { data: rs }] = await Promise.all([
      sb.from("listings").select("*").eq("host_id", user.id).order("created_at", { ascending: false }),
      sb.from("requests").select("*").eq("host_id", user.id).order("created_at", { ascending: false }),
    ]);
    const reqs = (rs as Req[]) || [];
    const gids = [...new Set(reqs.map((r) => r.guest_id))];
    if (gids.length) {
      const { data: ps } = await sb.from("profiles").select("id,name").in("id", gids);
      setNames(Object.fromEntries(((ps as { id: string; name: string }[]) || []).map((p) => [p.id, p.name])));
    }
    setL((ls as Listing[]) || []); setR(reqs);
  }, [user]);
  useEffect(() => { load(); }, [load]);

  if (ready && !user) return <SignInFirst title="Hosting" text="Sign in to manage your listings and booking requests." />;
  if (!L) return <section className="v"><div className="w"><h1>Hosting</h1><p>Loading...</p></div></section>;

  const byId = Object.fromEntries(L.map((l) => [l.id, l]));
  const pend = R.filter((r) => r.status === "pending"), acc = R.filter((r) => r.status === "accepted");
  const earn = acc.reduce((s, r) => s + hostKeeps(r), 0);
  const hu = Math.max(0, ...L.map((l) => (l.founding_until ? new Date(l.founding_until).getTime() : 0)));
  const sb = supabase();
  const run = async (key: string, fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    setBusy(key); setErr("");
    const { error } = await fn();
    if (error) setErr(error.message);
    await load(); setBusy("");
  };

  return (
    <section className="v"><div className="w">
      <h1>Hosting</h1>
      <div className="kpis">
        <div><span>Requests waiting</span><b>{pend.length}</b></div>
        <div><span>Confirmed bookings</span><b>{acc.length}</b></div>
        <div><span>You keep from confirmed</span><b>{money(earn)}</b></div>
      </div>
      {hu > Date.now() && <p className="state">You&apos;re a founding host. You pay 7% commission on bookings requested until {fmtTs(hu)}, then 9%.</p>}
      {err && <p className="msg bad">{err}</p>}
      <div className="tabs2"><h3>Requests</h3></div>
      <div className="list">
        {R.length ? R.map((r) => <ReqRow key={r.id} r={r} l={byId[r.listing_id || ""]} asHost guestName={names[r.guest_id]} busy={busy === r.id}
          onAct={(id, s) => run(id, () => sb.rpc("set_request_status", { p_id: id, p_status: s }))} />)
          : <p className="note">No requests yet. They&apos;ll show up here when guests ask to book.</p>}
      </div>
      <div className="tabs2" style={{ marginTop: 36 }}><h3>Your listings</h3></div>
      <div className="list">
        {L.length ? L.map((l) => (
          <div className="it" key={l.id}>
            <Link className="ph" href={"/stay/" + l.id}><Photo l={l} /></Link>
            <div><b>{l.title}</b> {l.active ? <span className="st accepted">Live</span> : <span className="st declined">Paused</span>}
              <div className="note" style={{ margin: "2px 0" }}>{l.city} · {money(l.price)}/night</div></div>
            <div className="acts">
              <Link className="btn g sm" href={"/edit/" + l.id}>Edit</Link>
              <button className="btn g sm" disabled={busy === l.id} onClick={() => run(l.id, () => sb.from("listings").update({ active: !l.active }).eq("id", l.id))}>{l.active ? "Pause" : "Resume"}</button>
              <button className="btn g sm" disabled={busy === l.id} onClick={() => {
                if (sure !== l.id) { setSure(l.id); return; }
                run(l.id, async () => {
                  const res = await sb.from("listings").delete().eq("id", l.id);
                  if (!res.error && l.photos.length) await sb.storage.from("listing-photos").remove(l.photos);
                  return res;
                });
              }}>{sure === l.id ? "Tap again to delete" : "Delete"}</button>
            </div>
          </div>
        )) : <div className="empty"><p>You haven&apos;t listed a place yet.</p><Link className="btn s" href="/host">List your place</Link></div>}
      </div>
    </div></section>
  );
}
