"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/Auth";
import { ListingCard } from "@/components/ListingCard";
import { SignInFirst } from "@/components/SignInFirst";
import type { Listing } from "@/lib/shared";

export default function Saved() {
  const { user, ready, wish } = useAuth();
  const [L, setL] = useState<Listing[] | null>(null);
  const ids = [...wish].sort().join();
  useEffect(() => {
    if (!user) return;
    const list = ids ? ids.split(",") : [];
    if (!list.length) { setL([]); return; }
    supabase().from("listings").select("*").in("id", list).then(({ data }) => setL((data as Listing[]) || []));
  }, [user, ids]);
  if (ready && !user) return <SignInFirst title="Saved stays" text="Sign in to keep a list of stays you like." />;
  const shown = (L || []).filter((l) => wish.has(l.id));
  return (
    <section className="v"><div className="w">
      <h1>Saved stays</h1><p>Tap the heart on any stay to keep it here.</p>
      <div className="grid">
        {L === null ? <p>Loading...</p> : shown.length ? shown.map((l) => <ListingCard key={l.id} l={l} />)
          : <div className="empty"><p>Nothing saved yet.</p><Link className="btn" href="/">Find a stay</Link></div>}
      </div>
    </div></section>
  );
}
