"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function SignInFirst({ title, text }: { title: string; text: string }) {
  const path = usePathname();
  return <section className="v"><div className="w"><h1>{title}</h1><p>{text}</p>
    <Link className="btn" href={"/login?next=" + encodeURIComponent(path || "/")}>Sign in</Link></div></section>;
}
