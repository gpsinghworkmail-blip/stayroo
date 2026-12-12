import Link from "next/link";
export default function NotFound() {
  return <section className="v"><div className="w"><h1>Page not found</h1><p>This stay or page isn&apos;t available any more.</p><Link className="btn" href="/">Back to explore</Link></div></section>;
}
