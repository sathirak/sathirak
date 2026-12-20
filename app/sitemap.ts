import type { MetadataRoute } from "next";

import { getPostSlugs } from "@/lib/posts";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getPostSlugs();
  const pages = ["", "work/", "about/", "blog/"].map((path) => ({
    url: `https://sathirak.com/${path}`,
  }));
  const posts = slugs.map((slug) => ({
    url: `https://sathirak.com/blog/${slug}/`,
  }));
  return [...pages, ...posts];
}
