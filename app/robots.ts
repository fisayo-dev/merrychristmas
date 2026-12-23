import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Letter pages stay crawlable so their "noindex" can be seen.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
