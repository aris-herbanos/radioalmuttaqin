import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { origin, pages } from "@/lib/seo";
import { archive, slugOf } from "@/lib/bloggerSeo";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [local, legacy] = await Promise.all([articles(), archive()]);
  const urls = new Set(Object.values(pages).map(([path]) => origin + path));
  for (const post of local) if (post.href) urls.add(origin + post.href);
  for (const post of legacy) {
    const slug = slugOf(post);
    if (slug && /^[a-z0-9_-]{1,180}$/i.test(slug))
      urls.add(origin + "/blog/" + encodeURIComponent(slug));
  }
  return Array.from(urls, (url) => ({ url }));
}
