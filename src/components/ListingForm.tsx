"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "./Auth";
import { Map } from "./Map";
import { AMENITIES, FEE, FOUNDING_CLOSE, FOUNDING_FEE, FOUNDING_MS, TYPES, fmtTs, money, num, photoUrl, townAt, type Listing } from "@/lib/shared";

type Pos = { lat: number; lng: number } | null;
const BLANK = { title: "", type: "Entire home", city: "", region: "", price: "", cleaning: "", guests: "2", bedrooms: "1", beds: "1", baths: "1", description: "" };

export function ListingForm({ id }: { id?: string }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [orig, setOrig] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [v, setV] = useState<Record<string, string>>(BLANK);
  const [ams, setAms] = useState<string[]>([]);
  const [keep, setKeep] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [pos, setPos] = useState<Pos>(null);
  const [manual, setManual] = useState(false);
  const [founding, setFounding] = useState<number>(0);
  const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    const sb = supabase();
    if (id) {
      sb.from("listings").select("*").eq("id", id).eq("host_id", user.id).maybeSingle().then(({ data }) => {
        const l = data as Listing | null;
        setLoading(false);
        if (!l) return;
        setOrig(l);
        setV({ title: l.title, type: l.type, city: l.city, region: l.region, price: String(l.price), cleaning: String(l.cleaning || ""), guests: String(l.guests), bedrooms: String(l.bedrooms), beds: String(l.beds), baths: String(l.baths), description: l.description });
        setAms(l.amenities || []); setKeep(l.photos || []);
        if (l.lat != null && l.lng != null) { setPos({ lat: l.lat, lng: l.lng }); setManual(true); } else setPos(townAt(l.city));
        setFounding(l.founding_until ? new Date(l.founding_until).getTime() : 0);
      });
    } else {
      // Preview of the founding offer; the database sets the real date.
      sb.from("listings").select("founding_until").eq("host_id", user.id).then(({ data }) => {
        const rows = (data || []) as { founding_until: string | null }[];
        if (rows.length) setFounding(Math.max(0, ...rows.map((r) => (r.founding_until ? new Date(r.founding_until).getTime() : 0))));
        else setFounding(Date.now() < FOUNDING_CLOSE ? Date.now() + FOUNDING_MS : 0);
      });
    }
  }, [id, user]);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  if (ready && !user) {
    const signIn = <Link className="btn s" href={"/login?next=" + encodeURIComponent(id ? `/edit/${id}` : "/host")}>Sign in to start listing</Link>;
    if (id) return <section className="v"><div className="w"><h1>Edit listing</h1><p>Sign in to edit your listing.</p>{signIn}</div></section>;
    const open = Date.now() < FOUNDING_CLOSE, pc = (n: number) => Math.round(n * 100) + "%";
    return <section className="v"><div className="w">
      <h1>Host on Stayroo and keep {pc(1 - FEE)}</h1>
      <p>List a home, cabin, granny flat, spare room or motel room. Listing is free, and guests pay no booking fee, so your price stays competitive.</p>
      {signIn}
      <div className="rw">
        <div><span className="big">{pc(FEE)}</span><h3>Simple commission</h3><p>Only on confirmed bookings. No listing fee and no monthly fee.</p></div>
        <div><span className="big">{open ? pc(FOUNDING_FEE) : "You"}</span><h3>{open ? "Founding host offer" : "You decide"}</h3>
          <p>{open ? `List before ${fmtTs(FOUNDING_CLOSE)} and pay ${pc(FOUNDING_FEE)} for your first 6 months, with a Founding host badge.` : "Accept only the requests that suit you."}</p></div>
        <div><span className="big">3 steps</span><h3>How it works</h3><p>Add photos, a price and what you offer. Guests send requests. You accept or decline from Hosting.</p></div>
      </div>
    </div></section>;
  }
  if (id && !loading && !orig) return <section className="v"><div className="w"><p>You can only edit your own listings.</p><Link className="btn g" href="/hosting">Back to hosting</Link></div></section>;
  if (!ready || loading) return <section className="v"><div className="w"><p>Loading...</p></div></section>;

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const val = e.target.value;
    setV((o) => ({ ...o, [k]: val }));
    if (k === "city" && !manual) setPos(townAt(val));
  };
  const rate = founding > Date.now() ? FOUNDING_FEE : FEE, price = num(v.price);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    const miss = ([["title", "a title"], ["city", "a town"], ["price", "a nightly price"], ["guests", "max guests"]] as const).find(([k]) => !v[k].trim());
    if (miss) return setMsg({ t: "Add " + miss[1] + "." });
    if (v.title.trim().length < 3) return setMsg({ t: "Make the title at least 3 characters." });
    if (price < 10) return setMsg({ t: "Price per night must be at least $10." });
    if (!user) return;
    setBusy(true);
    const sb = supabase();
    try {
      const up: string[] = [];
      for (let i = 0; i < files.length; i++) {
        setMsg({ t: `Uploading photo ${i + 1} of ${files.length}...`, ok: true });
        const f = files[i], ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await sb.storage.from("listing-photos").upload(path, f, { contentType: f.type, cacheControl: "31536000" });
        if (error) throw new Error("A photo couldn't be uploaded: " + error.message);
        up.push(path);
      }
      setMsg({ t: "Saving...", ok: true });
      const doc = {
        title: v.title.trim().slice(0, 80), type: (TYPES as readonly string[]).includes(v.type) ? v.type : TYPES[0],
        city: v.city.trim().slice(0, 60), region: v.region.trim().slice(0, 60),
        price: Math.round(price), cleaning: Math.max(0, Math.round(num(v.cleaning))),
        guests: Math.min(30, Math.max(1, Math.round(num(v.guests)))), bedrooms: Math.min(30, Math.max(0, Math.round(num(v.bedrooms)))),
        beds: Math.min(40, Math.max(1, Math.round(num(v.beds)) || 1)), baths: Math.min(20, Math.max(0, num(v.baths))),
        amenities: ams, description: v.description.trim().slice(0, 3000), photos: keep.concat(up).slice(0, 10),
        lat: pos?.lat ?? null, lng: pos?.lng ?? null,
      };
      let lid = id;
      if (id) {
        const { error } = await sb.from("listings").update(doc).eq("id", id);
        if (error) throw error;
        const removed = (orig?.photos || []).filter((p) => !keep.includes(p));
        if (removed.length) await sb.storage.from("listing-photos").remove(removed);
      } else {
        const { data, error } = await sb.from("listings").insert({ ...doc, host_id: user.id }).select("id").single();
        if (error) throw error;
        lid = data.id;
      }
      router.push("/stay/" + lid);
      router.refresh();
    } catch (err) {
      setMsg({ t: (err as Error).message || "Couldn't save. Please try again." });
      setBusy(false);
    }
  }

  const inp = (k: string, label: string, type = "text", cls = "", extra: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    <label className={"f " + cls}>{label}<input name={k} type={type} value={v[k]} onChange={set(k)} {...extra} /></label>;

  return (
    <section className="v"><div className="w">
      <h1>{id ? "Edit your listing" : "List your place"}</h1>
      <p>Fill this in once. Guests can find it straight away and send you requests, which you accept or decline under Hosting.</p>
      <form className="hostform" onSubmit={submit} noValidate>
        {inp("title", "Listing title", "text", "full", { maxLength: 80, placeholder: "Quiet cabin by the river", required: true })}
        <label className="f h2">Type of place<select value={v.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        {inp("city", "Town or suburb", "text", "", { maxLength: 60, required: true })}
        {inp("region", "Region or state", "text", "", { maxLength: 60, placeholder: "e.g. Blue Mountains, NSW" })}
        <div className="full">
          <span className="f" style={{ fontSize: 14, fontWeight: 600 }}>Where it is on the map</span>
          <Map className="map pick" pins={pos ? [{ id: "me", ...pos, label: "Here", on: true }] : []} fitKey={pos ? "set" : "none"} zoomTo={pos}
            onMapClick={(lat, lng) => { setPos({ lat, lng }); setManual(true); }} />
          <p className="note">{pos ? (manual ? "Pin placed. Tap the map to move it." : `Placed at ${v.city.trim()}. Tap the map to put the pin on your exact spot.`) : "Type a town above, or tap the map to place your listing."}</p>
        </div>
        {inp("price", "Price per night (AUD)", "number", "", { min: 10, step: 1, required: true })}
        {inp("cleaning", "Cleaning fee (AUD)", "number", "", { min: 0, step: 1 })}
        {inp("guests", "Max guests", "number", "", { min: 1, max: 30, required: true })}
        {inp("bedrooms", "Bedrooms", "number", "", { min: 0, max: 30 })}
        {inp("beds", "Beds", "number", "", { min: 1, max: 40 })}
        {inp("baths", "Bathrooms", "number", "", { min: 0, max: 20, step: 0.5 })}
        <div className="fee">
          <div><span>Guest pays per night</span><b>{money(price)}</b></div>
          <div><span>{rate === FEE ? "Our 9% commission" : `Our 7% founding host commission, until ${fmtTs(founding)}`}</span><b>{money(price * rate)}</b></div>
          <div><span>You keep per night</span><b>{money(price * (1 - rate))}</b></div>
        </div>
        <fieldset className="full"><legend>What you offer</legend><div className="cks">
          {AMENITIES.map((a) => <label key={a}><input type="checkbox" checked={ams.includes(a)} onChange={(e) => setAms(e.target.checked ? [...ams, a] : ams.filter((x) => x !== a))} />{a}</label>)}
        </div></fieldset>
        <label className="f full">Description<textarea maxLength={3000} value={v.description} onChange={set("description")} placeholder="What's the place like, what's nearby, check-in details..." /></label>
        <label className="f full">Photos <span className="note" style={{ margin: 0, fontWeight: 400 }}>JPEG, PNG or WebP, up to 10 MB each and 10 in total. The first is the cover. Without photos we draw a cover for you.</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => {
            const add = [...(e.target.files || [])].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 10 * 1024 * 1024);
            setFiles((o) => o.concat(add).slice(0, 10 - keep.length)); e.target.value = "";
          }} />
        </label>
        <div className="thumbs full">
          {/* eslint-disable @next/next/no-img-element */}
          {keep.map((p) => <span key={p}><img src={photoUrl(p)} alt="" /><br /><button type="button" className="btn g sm" onClick={() => setKeep(keep.filter((x) => x !== p))}>Remove</button></span>)}
          {files.map((f, i) => <span key={i}><img src={previews[i]} alt="" /><br /><button type="button" className="btn g sm" onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove</button></span>)}
        </div>
        <div className="full">
          <button className="btn s" type="submit" disabled={busy}>{id ? "Save changes" : "Publish listing"}</button>{" "}
          <Link className="btn g" href={id ? "/hosting" : "/"}>Cancel</Link>
          <div className={"msg " + (msg ? (msg.ok ? "good" : "bad") : "")} role="status">{msg?.t}</div>
        </div>
      </form>
    </div></section>
  );
}
