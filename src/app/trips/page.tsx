"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/Auth";
import { ReqRow } from "@/components/ReqRow";
import { SignInFirst } from "@/components/SignInFirst";
import type { Listing, Req } from "@/lib/shared";

export default function Trips() {
  const { user, ready } = useAuth();
  const [R, setR] = useState<Req[] | null>(null);
  const [L, setL] = useState<Record<string, Listing>>({});
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    const sb = supabase();
    const { data } = await sb.from("requests").select("*").eq("guest_id", user.id).order("created_at", { ascending: false });
    const reqs = (data as Req[]) || [];
    const ids = [...new Set(reqs.map((r) => r.listing_id).filter(Boolean))] as string[];
    if (ids.length) {
      const { data: ls } = await sb.from("listings").select("id,hue,type,photos").in("id", ids);
      setL(Object.fromEntries(((ls as Listing[]) || []).map((l) => [l.id, l])));
    }
    setR(reqs);
  }, [user]);
  useEffect(() => { load(); }, [load]);

  if (ready && !user) return <SignInFirst title="Your trips" text="Sign in to see the booking requests you've sent." />;
  const act = async (id: string, s: Req["status"]) => {
    setBusy(id); setErr("");
    const { error } = await supabase().rpc("set_request_status", { p_id: id, p_status: s });
    if (error) setErr(error.message);
    await load(); setBusy("");
  };
  return (
    <section className="v"><div className="w">
      <h1>Your trips</h1><p>Requests you&apos;ve sent and their status.</p>
      {err && <p className="msg bad">{err}</p>}
      <div className="list">
        {R === null ? <p>Loading...</p> : R.length ? R.map((r) => <ReqRow key={r.id} r={r} l={L[r.listing_id || ""]} asHost={false} onAct={act} busy={busy === r.id} />)
          : <div className="empty"><p>No trips yet.</p><Link className="btn" href="/">Find a stay</Link></div>}
      </div>
    </div></section>
  );
}
