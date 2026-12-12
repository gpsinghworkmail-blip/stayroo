"use client";
import Link from "next/link";
import { Photo } from "./Cover";
import { FOUNDING_FEE, dnum, fmtD, hostKeeps, money, num, plural, today, type Listing, type Req } from "@/lib/shared";

const live = (r: Req) => r.status === "pending" || r.status === "accepted";

export function ReqRow({ r, l, asHost, guestName, onAct, busy }: {
  r: Req; l?: Listing; asHost: boolean; guestName?: string; busy?: boolean; onAct: (id: string, s: Req["status"]) => void;
}) {
  const credit = num(r.first_credit) + num(r.ref_credit);
  const cover = l || { hue: 0, type: "", photos: [] };
  return (
    <div className="it">
      {r.listing_id ? <Link className="ph" href={"/stay/" + r.listing_id}><Photo l={cover} /></Link> : <span className="ph"><Photo l={cover} /></span>}
      <div>
        <b>{r.listing_title}</b> <span className={"st " + r.status}>{r.status[0].toUpperCase() + r.status.slice(1)}</span>
        <div className="note" style={{ margin: "2px 0" }}>
          {fmtD(r.check_in)} to {fmtD(r.check_out)} · {plural(r.nights, "night")} · {plural(r.guests, "guest")} · {money(r.total)}
          {credit > 0 && ` after ${money(credit)} credit`}
          {asHost && live(r) && ` · you keep ${money(hostKeeps(r))}${num(r.fee) === FOUNDING_FEE ? " (7% founding commission)" : ""}`}
        </div>
        {asHost && <div className="note" style={{ margin: 0 }}>From {guestName || "a guest"}{r.message ? `: “${r.message}”` : ""}</div>}
      </div>
      <div className="acts">
        {asHost && r.status === "pending" && <>
          <button className="btn sm" disabled={busy} onClick={() => onAct(r.id, "accepted")}>Accept</button>
          <button className="btn g sm" disabled={busy} onClick={() => onAct(r.id, "declined")}>Decline</button>
        </>}
        {!asHost && live(r) && dnum(r.check_in)! >= dnum(today())! &&
          <button className="btn g sm" disabled={busy} onClick={() => onAct(r.id, "cancelled")}>Cancel request</button>}
      </div>
    </div>
  );
}
