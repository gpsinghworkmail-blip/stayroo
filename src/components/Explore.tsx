"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { ListingCard } from "./ListingCard";
import { Map, type Pin } from "./Map";
import {
  DEFAULT_PLACE, FIRST_CREDIT, FOUNDING_CLOSE, POPULAR, PARTNERS, anyTracked, stay22MapUrl, REF_CREDIT, TYPES, addDays, dnum, fmtD, fmtTs, isFree, money, nights, num,
  partnerUrl, plural, posOf, today, windows, type Booked, type Filters, type Listing, type Win,
} from "@/lib/shared";

const GUESTS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16];

export function Explore() {
  const [all, setAll] = useState<Listing[]>([]);
  const [booked, setBooked] = useState<Booked[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState<Filters>({ q: "", in: "", out: "", g: 1, type: "", max: "", sort: "new", flex: "0", month: "" });
  // How results are shown: list, map, or both. Applies to Stayroo stays and the partner map.
  const [view, setView] = useState<"list" | "map" | "both">("both");
  const [pinOn, setPinOn] = useState("");
  const set = (p: Partial<Filters>) => setF((o) => ({ ...o, ...p }));
  // The partner map reloads on change, so wait until typing stops.
  const [mf, setMf] = useState(f);
  useEffect(() => { const t = setTimeout(() => setMf(f), 700); return () => clearTimeout(t); }, [f]);
  // Search applies as you type; the button and place chips jump to the results.
  const go = (p?: Partial<Filters>) => {
    const nf = { ...f, ...p };
    setF(nf); setMf(nf);
    requestAnimationFrame(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  useEffect(() => {
    const sb = supabase();
    Promise.all([
      sb.from("listings").select("*").eq("active", true).order("created_at", { ascending: false }).limit(1000),
      sb.rpc("booked_dates"),
    ]).then(([l, b]) => {
      if (l.error) setErr("Couldn't load stays right now. Please refresh.");
      setAll((l.data as Listing[]) || []);
      setBooked((b.data as Booked[]) || []);
      setLoaded(true);
    });
  }, []);

  const { L, W, win } = useMemo(() => {
    const q = f.q.toLowerCase(), W = windows(f), win: Record<string, Win | null> = {};
    let L = all.filter((l) => num(l.guests) >= f.g && (!f.type || l.type === f.type) && (!f.max || num(l.price) <= num(f.max))
      && (!q || [l.title, l.city, l.region, l.type].join(" ").toLowerCase().includes(q)));
    L = L.filter((l) => {
      if (W === null) { win[l.id] = null; return true; }
      const w = W.find((w) => isFree(booked, l.id, w.in, w.out));
      if (!w) return false;
      win[l.id] = w; return true;
    });
    L.sort(f.sort === "lo" ? (a, b) => a.price - b.price : f.sort === "hi" ? (a, b) => b.price - a.price : (a, b) => b.created_at.localeCompare(a.created_at));
    return { L, W, win };
  }, [all, booked, f]);

  const n = nights(f.in, f.out), flex = f.flex !== "0", wk = f.flex === "wk";
  const countText = !loaded ? "Loading stays..." : plural(L.length, "stay") + (wk
    ? (W && W.length ? " free for a weekend in " + new Date(dnum(W[0].in)! * 864e5).toLocaleDateString("en-AU", { month: "long", year: "numeric", timeZone: "UTC" }) : " (no weekends left in that month)")
    : n ? ` available for ${plural(n, "night")}${flex ? ` (±${plural(+f.flex, "day")})` : ""}` : "");

  const pins: Pin[] = useMemo(() => L.map((l) => { const p = posOf(l); return p ? { id: l.id, ...p, label: money(l.price), aria: `${l.title}, ${money(l.price)} a night`, on: pinOn === l.id } : null; }).filter(Boolean) as Pin[], [L, pinOn]);
  const picked = L.find((l) => l.id === pinOn);
  const own = loaded && L.length > 0;
  const firstWin = W && W.length ? W[0] : null, place = f.q.trim() || DEFAULT_PLACE, anyAff = anyTracked();
  const mW = windows(mf), mapSrc = stay22MapUrl(mf, mW && mW.length ? mW[0] : null, view !== "map");

  return (
    <>
      <header className="hero"><div className="w">
        <h1>Stay with local hosts, for less.</h1>
        <p>Anyone can list a home, cabin, flat or spare room. Hosts keep <b className="k">91%</b> and guests pay <b className="k">no booking fee</b>, so the price you see is close to what you pay.</p>
        <form className="sbar" role="search" onSubmit={(e) => { e.preventDefault(); go(); }}>
          <label className="wh">Where<input placeholder="Town, region or type of stay" value={f.q} onChange={(e) => set({ q: e.target.value })} /></label>
          {!wk && <label>Check in<input type="date" min={today()} value={f.in} onChange={(e) => {
            const v = e.target.value; let out = f.out;
            if (v && !out) out = addDays(v, 2);
            if (out && !nights(v, out)) out = "";
            set({ in: v, out });
          }} /></label>}
          {!wk && <label>Check out<input type="date" min={f.in || today()} value={f.out} onChange={(e) => set({ out: e.target.value })} /></label>}
          {wk && <label>Month<input type="month" min={today().slice(0, 7)} value={f.month || today().slice(0, 7)} onChange={(e) => set({ month: e.target.value })} /></label>}
          <label>Dates<select value={f.flex} onChange={(e) => set({ flex: e.target.value, month: f.month || today().slice(0, 7) })}>
            <option value="0">Exact dates</option><option value="1">± 1 day</option><option value="3">± 3 days</option><option value="wk">Any weekend in a month</option>
          </select></label>
          <label>Guests<select value={f.g} onChange={(e) => set({ g: num(e.target.value) || 1 })}>{GUESTS.map((g) => <option key={g}>{g}</option>)}</select></label>
          <button className="btn s">Search</button>
        </form>
        <div className="popular" aria-label="Popular places">
          <span>Popular:</span>
          {POPULAR.map((p) => <button key={p} type="button" className="pchip" aria-pressed={place === p} onClick={() => go({ q: p })}>{p}</button>)}
        </div>
        <div className="promo">
          <Link href="/rewards"><b>${FIRST_CREDIT} off your first stay</b>Applied automatically when you send your first booking request.</Link>
          <Link href="/host"><b>Founding hosts pay just 7%</b>List before {fmtTs(FOUNDING_CLOSE)} and pay 7% instead of 9% for your first 6 months.</Link>
          <Link href="/rewards"><b>Invite a friend, you both get ${REF_CREDIT}</b>Share your link from Rewards.</Link>
        </div>
      </div></header>

      <div className="w" id="results">
        {all.length > 0 && (
          <div className="filters">
            <button className="chip" aria-pressed={!f.type} onClick={() => set({ type: "" })}>All stays</button>
            {TYPES.map((t) => <button key={t} className="chip" aria-pressed={f.type === t} onClick={() => set({ type: t })}>{t}</button>)}
            <span className="sp" />
            <select aria-label="Maximum price per night" value={f.max} onChange={(e) => set({ max: e.target.value })}>
              <option value="">Any price</option>{[100, 150, 200, 300, 500].map((p) => <option key={p} value={p}>Up to ${p}/night</option>)}
            </select>
            <select aria-label="Sort" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="new">Newest</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option>
            </select>
          </div>
        )}
        {loaded && (
          <div className="viewbar">
            <span className="m">Show results as</span>
            <div className="seg" role="group" aria-label="Show results as">
              {([["list", "List"], ["both", "List + map"], ["map", "Map"]] as const).map(([v, t]) => (
                <button key={v} type="button" className="chip" aria-pressed={view === v} onClick={() => setView(v)}>{t}</button>
              ))}
            </div>
          </div>
        )}

        {(!loaded || err) && <div className="count" role="status">{err || "Loading stays..."}</div>}

        {own && <>
          <h2 className="rh">{f.q.trim() ? `Stayroo stays in ${f.q.trim()}` : "Stays from Stayroo hosts"}</h2>
          <div className="count" role="status">{countText}</div>
          {view !== "list" && (
            <div className="mapw">
              <Map pins={pins} onPick={setPinOn} fitKey={L.map((l) => l.id).join()} />
              <p className="note">Pins show the price per night. Tap a pin to see the stay.</p>
              <div className="mpick">
                {picked && <ListingCard l={picked} w={win[picked.id]} showFree={flex} />}
                {L.length - pins.length > 0 && <p className="note">{plural(L.length - pins.length, "stay")} {L.length - pins.length === 1 ? "has" : "have"} no map location yet.</p>}
              </div>
            </div>
          )}
          {view !== "map" && <div className="grid">{L.map((l) => <ListingCard key={l.id} l={l} w={win[l.id]} showFree={flex} />)}</div>}
        </>}

        {loaded && (
          <section className={own ? "partners" : "partners lead"} id="partner-stays">
            <h2 className={own ? "" : "rh"}>{own ? "More stays" : "Stays"} in {place}</h2>
            <p className="pnote">Hotels, motels and holiday homes from our booking partners. <b>You book and pay on the partner&apos;s website</b>, and their prices, rules and support apply.{anyAff && " Stayroo may earn a commission, at no extra cost to you."}</p>
            {mapSrc && (
              <div className="pmap">
                <span className="ptag">Partner listings · book on partner site</span>
                <iframe key={mapSrc} src={mapSrc} title={`Partner hotels and holiday homes in ${place}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
              </div>
            )}
            <h3 className="ph3">Compare prices on</h3>
            <div className="pgrid">
              {PARTNERS.map((p) => (
                <a key={p.name} className="pc" href={partnerUrl(p, f, firstWin)} target="_blank" rel="noopener sponsored">
                  <span className="pn">{p.name}</span>
                  <span>Stays in {place}{firstWin ? ` · ${fmtD(firstWin.in)} to ${fmtD(firstWin.out)}` : ""}</span>
                  <span className="go">Book on {p.name} ↗</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="why"><div className="w">
        <h2>Why book with Stayroo</h2>
        <div className="g">
        <div><b className="k">9%</b><h3>Host commission</h3><p>Hosts keep 91% of every booking. That leaves room to price lower than on big booking sites.</p></div>
        <div><b className="k">$0</b><h3>Guest booking fee</h3><p>No service fee added at checkout. Nightly rate plus the host&apos;s cleaning fee, nothing else.</p></div>
        <div><b className="k">5 min</b><h3>To list a place</h3><p>Add photos, a price and what you offer. Requests come to you and you accept the ones that suit.</p></div>
        </div>
        <div className="how">
          <h3>How booking works</h3>
          <ol>
            <li><b>Stays from local hosts</b> are booked on Stayroo. Send a free request, the host accepts or declines, and you can follow it in Trips.</li>
            <li><b>Partner stays</b> are marked with the partner&apos;s name. You book, pay and get support on that partner&apos;s website.</li>
            <li><b>Questions?</b> See <Link href="/help">Help</Link> or write to us any time.</li>
          </ol>
        </div>
      </div></div>
    </>
  );
}
