"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "./Auth";

const LINKS: [string, string][] = [["/", "Explore"], ["/trips", "Trips"], ["/hosting", "Hosting"], ["/saved", "Saved"], ["/rewards", "Rewards"]];

export function Nav() {
  const path = usePathname();
  const { user, ready, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <nav className="top" aria-label="Main"><div className="w">
      <Link className="logo" href="/">
        <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M3 12 13 3l10 9v11H3z" fill="#ffb000" /><path d="M10 23v-7h6v7" fill="#0d4f4a" /></svg>Stayroo
      </Link>
      <Link className="btn s sm cta" href="/host">List your place</Link>
      <button type="button" className="n menu" aria-expanded={open} aria-controls="navlinks" onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <span className="sr">Menu</span>
      </button>
      <div className={"links" + (open ? " open" : "")} id="navlinks">
        {LINKS.map(([h, t]) => <Link key={h} className="n" href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}
        {ready && (user
          ? <button className="n" onClick={signOut}>Sign out</button>
          : <Link className="n" href={"/login?next=" + encodeURIComponent(path || "/")}>Sign in</Link>)}
      </div>
    </div></nav>
  );
}
