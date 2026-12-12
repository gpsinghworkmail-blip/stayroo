import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { serverSupabase } from "@/lib/supabase/server";
import { Photo } from "@/components/Cover";
import { Heart } from "@/components/ListingCard";
import { BookingBox } from "@/components/BookingBox";
import { dnum, fmtD, isFounding, money, num, photoUrl, plural, today, type Booked, type Listing } from "@/lib/shared";

const getListing = cache(async (id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sb = await serverSupabase();
  const { data } = await sb.from("listings").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const l = data as Listing;
  const [{ data: host }, { data: booked }] = await Promise.all([
    sb.from("profiles").select("name").eq("id", l.host_id).maybeSingle(),
    sb.rpc("booked_dates"),
  ]);
  return { l, hostName: (host?.name as string) || "A local host", booked: ((booked as Booked[]) || []).filter((b) => b.listing_id === l.id) };
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const r = await getListing((await params).id);
  if (!r) return { title: "Stay not found" };
  const { l } = r;
  return {
    title: `${l.title} in ${l.city}`,
    description: `${l.type} in ${l.city}${l.region ? ", " + l.region : ""}. ${plural(l.guests, "guest")}, ${money(l.price)} a night, no booking fee.`,
    openGraph: l.photos[0] ? { images: [photoUrl(l.photos[0])] } : undefined,
  };
}

export default async function StayPage({ params }: { params: Promise<{ id: string }> }) {
  const r = await getListing((await params).id);
  if (!r) notFound();
  const { l, hostName, booked } = r;
  const upcoming = booked.filter((b) => dnum(b.check_out)! >= dnum(today())!).sort((a, b) => a.check_in.localeCompare(b.check_in));
  return (
    <section className="v"><div className="w">
      <Link href="/" className="btn g sm">← All stays</Link>
      <div className="dh"><h1 style={{ marginTop: 16 }}>{l.title}</h1><Heart id={l.id} inline /></div>
      <div className="specs">
        <span>{l.type} in {l.city}{l.region ? ", " + l.region : ""}</span>
        <span>Hosted by {hostName}</span>
        {isFounding(l) && <span className="st pending">Founding host</span>}
        {!l.active && <span className="st declined">Paused</span>}
      </div>
      <div className="detail">
        <div>
          <div className="gal">
            {l.photos.length ? l.photos.map((_, i) => <div className="ph" key={i}><Photo l={l} i={i} /></div>) : <div className="ph"><Photo l={l} /></div>}
          </div>
          <div className="specs">
            <span>{plural(num(l.guests), "guest")}</span><span>{plural(num(l.bedrooms), "bedroom")}</span>
            <span>{plural(num(l.beds), "bed")}</span><span>{plural(num(l.baths), "bathroom")}</span>
          </div>
          <h2>About this place</h2>
          <p className="desc">{l.description || "The host hasn't added a description yet."}</p>
          {l.amenities.length > 0 && <><h2>What&apos;s here</h2><ul className="ams">{l.amenities.map((a) => <li key={a}>{a}</li>)}</ul></>}
          <h3>Booked dates</h3>
          <p className="note">{upcoming.length ? upcoming.map((b) => `${fmtD(b.check_in)} to ${fmtD(b.check_out)}`).join(" · ") : "No confirmed bookings yet. All future dates are open."}</p>
        </div>
        <BookingBox l={l} booked={booked} />
      </div>
    </div></section>
  );
}
