"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/Auth";
import { FIRST_CREDIT, FOUNDING_CLOSE, REF_CREDIT, fmtTs, money, type Credits } from "@/lib/shared";

export default function Rewards() {
  const { user, ready } = useAuth();
  const [c, setC] = useState<Credits | null>(null);
  const [hu, setHu] = useState(0);
  const [copied, setCopied] = useState("");
  const [origin, setOrigin] = useState(process.env.NEXT_PUBLIC_SITE_URL || "");
  useEffect(() => { if (!origin) setOrigin(location.origin); }, [origin]);
  useEffect(() => {
    if (!user) return;
    const sb = supabase();
    sb.rpc("my_credits").then(({ data }) => setC(data as Credits));
    sb.from("listings").select("founding_until").eq("host_id", user.id).then(({ data }) =>
      setHu(Math.max(0, ...((data || []) as { founding_until: string | null }[]).map((r) => (r.founding_until ? new Date(r.founding_until).getTime() : 0)))));
  }, [user]);
  const link = user ? `${origin}/r/${user.id}` : "";

  return (
    <section className="v"><div className="w">
      <h1>Rewards</h1>
      <p>Credits come off your booking total automatically. Stayroo covers them, so hosts are paid in full.</p>
      <div className="rw">
        <div><span className="big">${FIRST_CREDIT}</span><h3>First-stay credit</h3>
          <p>{!user ? "Sign in to use it." : !c ? "Loading..." : c.first ? "Ready to use. It comes off your first booking request."
            : c.first_used_title ? `Applied to your request for ${c.first_used_title}. If that request is declined or cancelled, you get it back.`
            : "You've already had a confirmed stay, so this offer no longer applies."}</p>
          <Link className="btn g sm" href="/">Find a stay</Link></div>
        <div><span className="big">{money(c?.ref || 0)}</span><h3>Referral credit</h3>
          <p>Invite a friend with your link. When they sign up and send their first booking request or list a place, you both get ${REF_CREDIT}.{" "}
            {c && c.invited > 0 && `Friends who joined: ${c.invited}. `}{c?.got && `You got $${REF_CREDIT} for joining through a friend.`}</p>
          {user ? <>
            <div className="cp"><input readOnly value={link} aria-label="Your invite link" onFocus={(e) => e.target.select()} />
              <button className="btn sm" type="button" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied("Link copied."); } catch { setCopied("Select the link and copy it."); } }}>Copy</button></div>
            <div className="msg" role="status">{copied}</div>
          </> : ready && <Link className="btn sm" href="/login?next=/rewards">Sign in to get your link</Link>}
        </div>
        <div><span className="big">7%</span><h3>Founding host offer</h3>
          <p>{hu > Date.now() ? `You're a founding host. You pay 7% commission until ${fmtTs(hu)}, then 9%, and your listings carry a Founding host badge.`
            : hu ? `Your founding period ended on ${fmtTs(hu)}.`
            : Date.now() < FOUNDING_CLOSE ? `List your first place before ${fmtTs(FOUNDING_CLOSE)} and pay 7% commission for 6 months, then 9%. Your listings get a Founding host badge.`
            : "The founding host offer has closed."}</p>
          {hu ? <Link className="btn g sm" href="/hosting">Go to hosting</Link> : <Link className="btn s sm" href="/host">List your place</Link>}</div>
      </div>
    </div></section>
  );
}
