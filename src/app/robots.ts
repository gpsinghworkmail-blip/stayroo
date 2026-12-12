import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/trips", "/hosting", "/saved", "/edit/", "/auth/", "/r/"] } };
}
