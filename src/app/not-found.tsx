import Link from "next/link";
export default function NotFound() {
  return <section className="v"><div className="w"><h1>Page not found</h1><p>This stay or page isn&apos;t available any more. It may have been removed, or the link may be wrong.</p><div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><Link className="btn" href="/">Find a stay</Link><Link className="btn g" href="/help">Get help</Link></div></div></section>;
}
