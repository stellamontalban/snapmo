import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: new URL("/", siteUrl).href, changeFrequency: "weekly", priority: 1 },
    { url: new URL("/strip", siteUrl).href, changeFrequency: "weekly", priority: 0.9 },
    { url: new URL("/about", siteUrl).href, changeFrequency: "monthly", priority: 0.7 },
    { url: new URL("/faq", siteUrl).href, changeFrequency: "monthly", priority: 0.7 },
    { url: new URL("/contact", siteUrl).href, changeFrequency: "monthly", priority: 0.6 },
    { url: new URL("/privacy", siteUrl).href, changeFrequency: "yearly", priority: 0.3 },
  ];
}
