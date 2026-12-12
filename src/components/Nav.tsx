"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./Auth";

const LINKS: [string, string][] = [["/", "Explore"], ["/trips", "Trips"], ["/hosting", "Hosting"], ["/saved", "Saved"], ["/rewards", "Rewards"]];

export function Nav() {
  const path = usePathname();
  const { user, ready, signOut } = useAuth();
  return (
    <nav className="top"><div className="w">
      <Link className="logo" href="/">
        <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M3 12 13 3l10 9v11H3z" fill="#ffb000" /><path d="M10 23v-7h6v7" fill="#0d4f4a" /></svg>Stayroo
      </Link>
      {LINKS.map(([h, t]) => <Link key={h} className="n" href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}
      {ready && (user
        ? <button className="n" onClick={signOut}>Sign out</button>
        : <Link className="n" href={"/login?next=" + encodeURIComponent(path || "/")}>Sign in</Link>)}
      <Link className="btn s sm" href="/host">List your place</Link>
    </div></nav>
  );
}
