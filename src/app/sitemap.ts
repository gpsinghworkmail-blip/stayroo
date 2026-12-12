import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.stayroo.com.au").replace(/\/$/, "");
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = ["", "/host", "/help", "/rewards", "/terms", "/privacy"].map((p) => ({ url: base + p }));
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { data } = await sb.from("listings").select("id,created_at").eq("active", true).limit(5000);
    for (const l of (data || []) as { id: string; created_at: string }[]) pages.push({ url: `${base}/stay/${l.id}`, lastModified: l.created_at });
  } catch { /* the static pages are still listed */ }
  return pages;
}
