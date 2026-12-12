import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/trips", "/hosting", "/saved", "/edit/", "/auth/", "/r/"] }, sitemap: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.stayroo.com.au").replace(/\/$/, "") + "/sitemap.xml" };
}
