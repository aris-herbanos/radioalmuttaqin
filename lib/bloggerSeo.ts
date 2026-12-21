import { unstable_cache } from "next/cache";
export type ArchivePost = {
  id: string;
  labels?: string[];
  url: string;
  title: string;
  published: string;
  updated: string;
  content?: string;
  author?: { displayName?: string };
};
export const slugOf = (post: ArchivePost) =>
  post.url
    ?.split("/")
    .pop()
    ?.replace(/\.html$/, "");
const read = unstable_cache(
  async (slug: string, bodies = false) => {
    const id = process.env.NEXT_PUBLIC_BLOGGER_BLOG_ID;
    const key = process.env.NEXT_PUBLIC_BLOGGER_API_KEY;
    if (!id || !key) return [];
    const url = new URL(
      "https://www.googleapis.com/blogger/v3/blogs/" +
        encodeURIComponent(id) +
        "/posts" +
        (slug ? "/search" : ""),
    );
    url.searchParams.set("key", key);
    if (slug) url.searchParams.set("q", slug);
    else {
      url.searchParams.set("maxResults", bodies ? "12" : "100");
      url.searchParams.set("fetchBodies", String(bodies));
    }
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw Error("Blogger unavailable");
    const data = await res.json();
    return (data.items ?? []) as ArchivePost[];
  },
  ["blogger-meta-v2"],
  { revalidate: 3600 },
);
export async function archive(slug = ""): Promise<ArchivePost[]> {
  if (slug && !/^[a-z0-9_-]{1,180}$/i.test(slug)) return [];
  try {
    return await read(slug, false);
  } catch {
    return [];
  }
}

export async function recentPosts() {
  const posts = await read("", true);
  return posts.map(p => ({
    updated: p.updated, author: p.author, id: p.id, title: p.title, published: p.published, url: p.url,
    labels: p.labels, content: p.content || "",
  }));
}
export async function archiveCards() {
  try {
    return (await recentPosts()).map(p => ({ ...p, content: p.content.slice(0, 4096) }));
  } catch {
    return [];
  }
}
