import { cache } from "react";
import { unstable_cache } from "next/cache";
import { client } from "@/sanity/lib/client";
import { articlePath, visibleAt, type Card } from "./articleList";
import type { PortableTextBlock } from "next-sanity";

export type Photo = {
  _key?: string;
  url?: string;
  alt?: string;
  caption?: string;
};
type Entry = {
  _id: string;
  title: string;
  slug: string;
  publishedAt: string;
  author: string;
  categories?: string[];
  excerpt?: string;
  text: string;
  cover?: Photo;
  _updatedAt: string;
};
type Story = Entry & {
  body: PortableTextBlock[];
  gallery?: Photo[];
  seoTitle?: string;
  seoDescription?: string;
};
const api = client.withConfig({ useCdn: true });
const filter =
  '_type == "article" && defined(slug.current) && defined(title) && defined(body) && dateTime(publishedAt) <= dateTime(now())';
const photo = '{_key,alt,caption,"url":asset->url}';
const fields = `_id,_updatedAt,title,"slug":slug.current,publishedAt,author,categories,excerpt,"text":pt::text(body),cover${photo}`;
const options = () => ({
  perspective: "published" as const,
  cache: "no-store" as const,
  signal: AbortSignal.timeout(4500),
});
const index = unstable_cache(
  async () =>
    api.fetch<Entry[]>(
      `*[${filter}] | order(publishedAt desc, _id asc){${fields}}`,
      {},
      options(),
    ),
  ["articles-index-v1"],
  { revalidate: 60 },
);
export async function articles(q = ""): Promise<Card[]> {
  const needle = q.trim().toLocaleLowerCase("id-ID");
  try {
    const data = await index();
    const now = Date.now();
    return data
      .filter(
        (x) =>
          visibleAt(x.publishedAt, now) &&
          (!needle ||
            [x.title, x.text, x.author, x.excerpt, ...(x.categories ?? [])]
              .join(" ")
              .toLocaleLowerCase("id-ID")
              .includes(needle)),
      )
      .map((x) => ({
        id: "sanity-" + x._id,
        title: x.title,
        content: x.excerpt || x.text?.slice(0, 260) || "",
        published: x.publishedAt,
        href: articlePath(x.slug),
        url: x.slug,
        labels: x.categories,
        authorName: x.author,
        cover: x.cover?.url
          ? x.cover.url + "?w=720&fit=max&auto=format"
          : undefined,
      }));
  } catch {
    console.error("Indeks artikel Sanity tidak tersedia");
    return [];
  }
}
const detail = unstable_cache(
  async (slug: string) =>
    api.fetch<Story | null>(
      `*[${filter} && slug.current==$slug][0]{${fields},seoTitle,seoDescription,body[]{...,_type=="image"=>{"url":asset->url}},gallery[]${photo}}`,
      { slug },
      options(),
    ),
  ["article-detail-v1"],
  { revalidate: 60 },
);
export const story = cache(async (slug: string) => {
  if (slug.length > 96 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const item = await detail(slug);
  return item && visibleAt(item.publishedAt, Date.now()) ? item : null;
});
