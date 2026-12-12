export const TYPES = ["Entire home", "Apartment", "Cabin", "Granny flat", "Private room", "Motel room", "Farm stay", "Tiny house"] as const;
export const AMENITIES = ["Wi-Fi", "Kitchen", "Free parking", "Washer", "Air conditioning", "Heating", "Workspace", "Pool", "Pet friendly", "EV charger", "Self check-in", "Trailer parking"];
export const FEE = 0.09;
export const FOUNDING_FEE = 0.07;
export const FOUNDING_CLOSE = Date.UTC(2027, 5, 30, 12);
export const FOUNDING_MS = 182 * 864e5;
export const FIRST_CREDIT = 50;
export const REF_CREDIT = 25;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "";
// Where guests and hosts can write to us. Set NEXT_PUBLIC_CONTACT_EMAIL in Vercel to change it.
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@stayroo.com.au";
// Shown before anyone types a place. A whole-state search returns no partner results, so start on a real town.
export const DEFAULT_PLACE = "Sydney";
export const POPULAR = ["Sydney", "Byron Bay", "Katoomba", "Port Macquarie", "Mudgee", "Jindabyne", "Kiama", "Orange"];

export type Listing = {
  id: string; host_id: string; title: string; type: string; city: string; region: string;
  lat: number | null; lng: number | null; price: number; cleaning: number; guests: number;
  bedrooms: number; beds: number; baths: number; amenities: string[]; description: string;
  photos: string[]; active: boolean; founding_until: string | null; hue: number; created_at: string;
};
export type Req = {
  id: string; listing_id: string | null; listing_title: string; host_id: string; guest_id: string;
  check_in: string; check_out: string; guests: number; nights: number; nightly: number; cleaning: number;
  sub: number; first_credit: number; ref_credit: number; total: number; fee: number; message: string;
  status: "pending" | "accepted" | "declined" | "cancelled"; created_at: string;
};
export type Booked = { listing_id: string; check_in: string; check_out: string };
export type Credits = { first: number; first_used_title: string | null; stayed: boolean; invited: number; got: boolean; earned: number; ref: number };

export const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
export const money = (n: number) => "$" + Math.round(num(n)).toLocaleString("en-AU");
export const photoUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-photos/${path.split("/").map(encodeURIComponent).join("/")}`;

// Dates are plain YYYY-MM-DD strings, compared as whole days.
export const today = () => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
export const dnum = (s: string | null | undefined) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : null;
};
export const nights = (a: string, b: string) => { const x = dnum(a), y = dnum(b); return x != null && y != null && y > x ? y - x : 0; };
export const addDays = (s: string, n: number) => new Date(((dnum(s) ?? 0) + n) * 864e5).toISOString().slice(0, 10);
export const fmtD = (s: string) => { const n = dnum(s); return n == null ? "" : new Date(n * 864e5).toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: "UTC" }); };
export const fmtTs = (t: number | string) => new Date(t).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
export const overlap = (a1: string, b1: string, a2: string, b2: string) => (dnum(a1)! < dnum(b2)!) && (dnum(a2)! < dnum(b1)!);
export const isFounding = (l: Pick<Listing, "founding_until">) => !!l.founding_until && new Date(l.founding_until).getTime() > Date.now();
export const feeFor = (l: Pick<Listing, "founding_until">) => (isFounding(l) ? FOUNDING_FEE : FEE);
export const hostKeeps = (r: Req) => r.sub * (1 - num(r.fee));
export const plural = (n: number, w: string) => n + " " + w + (n === 1 ? "" : "s");

export function isFree(booked: Booked[], listingId: string, a?: string, b?: string) {
  if (!(a && b && nights(a, b))) return true;
  return !booked.some((r) => r.listing_id === listingId && overlap(a, b, r.check_in, r.check_out));
}

export type Filters = { q: string; in: string; out: string; g: number; type: string; max: string; sort: string; flex: string; month: string };
export type Win = { in: string; out: string };

// Flexible dates: returns the date windows to try, or null for "no dates picked".
export function windows(f: Filters): Win[] | null {
  if (f.flex === "wk") {
    const m = /^(\d{4})-(\d{2})$/.exec(f.month || "");
    if (!m) return [];
    const out: Win[] = [];
    for (let d = 1; d <= 31; d++) {
      const dt = new Date(Date.UTC(+m[1], +m[2] - 1, d));
      if (dt.getUTCMonth() !== +m[2] - 1) break;
      if (dt.getUTCDay() === 5) {
        const s = dt.toISOString().slice(0, 10);
        if (dnum(s)! >= dnum(today())!) out.push({ in: s, out: addDays(s, 2) });
      }
    }
    return out;
  }
  if (!(f.in && f.out && nights(f.in, f.out))) return null;
  const N = f.flex === "3" ? 3 : f.flex === "1" ? 1 : 0;
  const out: Win[] = [{ in: f.in, out: f.out }];
  for (let i = 1; i <= N; i++) for (const s of [-i, i]) {
    const a = addDays(f.in, s);
    if (dnum(a)! >= dnum(today())!) out.push({ in: a, out: addDays(f.out, s) });
  }
  return out;
}

// Partner stays. Stayroo earns a commission when a guest books on a partner site through these.
// STAY22_AID: Stayroo's Stay22 affiliate ID ("stayroo", account at hub.stay22.com). One ID covers the live map of real
// hotels and holiday homes (Booking.com, Expedia, Vrbo, Hotels.com) and the Booking.com, Agoda,
// Expedia and Vrbo links below. It can also be set in Vercel as NEXT_PUBLIC_STAY22_AID.
export const STAY22_AID = process.env.NEXT_PUBLIC_STAY22_AID || "stayroo";
// Trip.com isn't covered by Stay22: paste your Trip.com affiliate Allianceid and SID once approved.
export const TRIP_ALLIANCE_ID = process.env.NEXT_PUBLIC_TRIP_ALLIANCE_ID || "";
export const TRIP_SID = process.env.NEXT_PUBLIC_TRIP_SID || "";

type Partner = { name: string; stay22?: string; url: string; tracked: () => boolean };
export const PARTNERS: Partner[] = [
  { name: "Booking.com", stay22: "booking", url: "https://www.booking.com/searchresults.html?ss={q}&checkin={in}&checkout={out}&group_adults={g}", tracked: () => !!STAY22_AID },
  { name: "Agoda", stay22: "agoda", url: "https://www.agoda.com/search?textToSearch={q}&checkIn={in}&checkOut={out}&adults={g}&rooms=1", tracked: () => !!STAY22_AID },
  { name: "Trip.com", url: "https://au.trip.com/hotels/list?keyword={q}&checkin={in}&checkout={out}&adult={g}", tracked: () => !!TRIP_ALLIANCE_ID },
  { name: "Expedia", stay22: "expedia", url: "https://www.expedia.com.au/Hotel-Search?destination={q}&startDate={in}&endDate={out}&adults={g}", tracked: () => !!STAY22_AID },
  { name: "Vrbo", stay22: "vrbo", url: "https://www.vrbo.com/en-au/search?destination={q}&startDate={in}&endDate={out}&adults={g}", tracked: () => !!STAY22_AID },
];
export const anyTracked = () => PARTNERS.some((p) => p.tracked());

const placeFor = (q: string) => (q.trim() || DEFAULT_PLACE) + ", Australia";
const future = (s: string) => !!s && dnum(s)! >= dnum(today())!;

export function partnerUrl(p: Partner, f: Filters, w: Win | null) {
  const ci = w?.in || f.in, co = w?.out || f.out, dated = !!(ci && co && nights(ci, co) && future(ci));
  if (p.stay22 && STAY22_AID) {
    const u = new URLSearchParams({ aid: STAY22_AID, address: placeFor(f.q), adults: String(f.g), campaign: "search_" + p.stay22, currency: "AUD" });
    if (dated) { u.set("checkin", ci); u.set("checkout", co); }
    return `https://www.stay22.com/allez/${p.stay22}?${u}`;
  }
  let u = p.url;
  if (!dated) u = u.replace(/[?&][A-Za-z]+=\{in\}/, "").replace(/[?&][A-Za-z]+=\{out\}/, "");
  u = u.replace("{q}", encodeURIComponent(f.q.trim() || DEFAULT_PLACE)).replace("{in}", ci).replace("{out}", co).replace("{g}", String(f.g));
  if (p.name === "Trip.com" && TRIP_ALLIANCE_ID) u += `&Allianceid=${encodeURIComponent(TRIP_ALLIANCE_ID)}&SID=${encodeURIComponent(TRIP_SID)}`;
  return u;
}

// Live map of real partner stays (Stay22 embed). Null when no Stay22 ID is set.
export function stay22MapUrl(f: Filters, w: Win | null, showList = true) {
  if (!STAY22_AID) return null;
  const ci = w?.in || f.in, co = w?.out || f.out, t = townAt(f.q.trim() || DEFAULT_PLACE);
  const u = new URLSearchParams({ aid: STAY22_AID, adults: String(f.g), campaign: "search_map", currency: "AUD", maincolor: "0d4f4a", ljs: "en", listviewexpand: String(showList) });
  if (t) { u.set("lat", String(t.lat)); u.set("lng", String(t.lng)); u.set("zoom", "12"); }
  else { u.set("address", placeFor(f.q)); u.set("zoom", "12"); }
  if (ci && co && nights(ci, co) && future(ci)) { u.set("checkin", ci); u.set("checkout", co); }
  if (f.max) u.set("max", f.max);
  return `https://www.stay22.com/embed/gm?${u}`;
}

export const TOWNS: [string, number, number][] = [["Sydney",-33.87,151.21],["Newcastle",-32.93,151.78],["Wollongong",-34.42,150.89],["Gosford",-33.43,151.34],["Katoomba",-33.71,150.31],["Blackheath",-33.63,150.28],["Dubbo",-32.25,148.6],["Orange",-33.28,149.1],["Bathurst",-33.42,149.58],["Mudgee",-32.6,149.59],["Tamworth",-31.09,150.93],["Armidale",-30.51,151.67],["Port Macquarie",-31.43,152.91],["Coffs Harbour",-30.3,153.11],["Byron Bay",-28.64,153.61],["Ballina",-28.87,153.56],["Lismore",-28.81,153.28],["Tweed Heads",-28.18,153.54],["Wagga Wagga",-35.11,147.37],["Albury",-36.08,146.92],["Griffith",-34.29,146.05],["Broken Hill",-31.95,141.47],["Goulburn",-34.75,149.72],["Queanbeyan",-35.35,149.23],["Kiama",-34.67,150.85],["Nowra",-34.88,150.6],["Batemans Bay",-35.71,150.18],["Merimbula",-36.89,149.91],["Jindabyne",-36.42,148.62],["Cooma",-36.24,149.12],["Parkes",-33.14,148.17],["Forbes",-33.38,148.01],["Cowra",-33.83,148.69],["Young",-34.31,148.3],["Moree",-29.47,149.85],["Narrabri",-30.32,149.78],["Gunnedah",-30.98,150.25],["Inverell",-29.78,151.11],["Glen Innes",-29.74,151.74],["Grafton",-29.69,152.93],["Taree",-31.9,152.46],["Forster",-32.18,152.51],["Nelson Bay",-32.72,152.14],["Cessnock",-32.83,151.36],["Maitland",-32.73,151.55],["Singleton",-32.57,151.17],["Muswellbrook",-32.27,150.89],["Scone",-32.05,150.87],["Lithgow",-33.48,150.16],["Bowral",-34.48,150.42],["Cobar",-31.5,145.83],["Bourke",-30.09,145.94],["Deniliquin",-35.53,144.96],["Leeton",-34.55,146.4],["Tumut",-35.3,148.22],["Yass",-34.84,148.91],["Canberra",-35.28,149.13],["Melbourne",-37.81,144.96],["Brisbane",-27.47,153.03],["Gold Coast",-28.02,153.4],["Adelaide",-34.93,138.6],["Perth",-31.95,115.86],["Hobart",-42.88,147.33],["Darwin",-12.46,130.84],["Cairns",-16.92,145.77]];
export const townAt = (c: string) => {
  const k = String(c || "").trim().toLowerCase();
  const t = TOWNS.find((t) => t[0].toLowerCase() === k) || TOWNS.find((t) => k && k.includes(t[0].toLowerCase()));
  return t ? { lat: t[1], lng: t[2] } : null;
};
export const posOf = (l: Listing) => (l.lat != null && l.lng != null ? { lat: l.lat, lng: l.lng } : townAt(l.city));
