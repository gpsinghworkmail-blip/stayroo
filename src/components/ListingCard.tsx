"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./Auth";
import { Photo } from "./Cover";
import { fmtD, isFounding, money, nights, num, plural, type Listing, type Win } from "@/lib/shared";

export function Heart({ id, inline }: { id: string; inline?: boolean }) {
  const { wish, toggleSave, user } = useAuth();
  const router = useRouter();
  const on = wish.has(id);
  return (
    <button type="button" className="heart" aria-pressed={on} aria-label={on ? "Remove from saved" : "Save"} style={inline ? { position: "static" } : undefined}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (!user) router.push("/login?next=" + encodeURIComponent(location.pathname)); else toggleSave(id); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-9C1.4 8 3.3 4.5 6.7 4.5c2 0 3.5 1.1 5.3 3.1 1.8-2 3.3-3.1 5.3-3.1 3.4 0 5.3 3.5 3.9 6.5C19 15.6 12 20 12 20z" /></svg>
    </button>
  );
}

export function ListingCard({ l, w, showFree }: { l: Listing; w?: Win | null; showFree?: boolean }) {
  const n = w ? nights(w.in, w.out) : 0;
  const href = "/stay/" + l.id + (w ? `?in=${w.in}&out=${w.out}` : "");
  return (
    <div className="lc">
      <Link href={href}>
        <div className="ph"><Photo l={l} />{isFounding(l) && <span className="badge fh">Founding host</span>}</div>
        <h3>{l.title}</h3>
        <div className="m">{l.type} · {l.city}{l.region ? ", " + l.region : ""}</div>
        <div className="m">{plural(num(l.guests), "guest")} · {plural(num(l.bedrooms), "bedroom")}</div>
        {w && showFree && <div className="m av">Free {fmtD(w.in)} to {fmtD(w.out)}</div>}
        <div className="pr"><b>{money(l.price)}</b> night{n ? " · " + money(l.price * n + num(l.cleaning)) + " total" : ""}</div>
      </Link>
      <Heart id={l.id} />
    </div>
  );
}
