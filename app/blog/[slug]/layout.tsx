import { meta } from "@/lib/seo";
import { archive, recentPosts, slugOf, type ArchivePost } from "@/lib/bloggerSeo";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post: ArchivePost | undefined = (await archive(slug)).find(p => slugOf(p) === slug) ?? (await recentPosts()).find(p => slugOf(p) === slug);
  if (!post)
    return { title: "Arsip artikel", robots: { index: false, follow: true } };
  const html = post.content || "";
  return meta("blog", {
    title: post.title,
    path: "/blog/" + encodeURIComponent(slug),
    description:
      html
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;|\s+/g, " ")
        .trim()
        .slice(0, 160) || post.title,
    image: html
      .match(/<img[^>]+src=["'](https:\/\/[^"']+)["']/i)?.[1]
      ?.replace(/&amp;/g, "&"),
    author: post.author?.displayName,
    published: post.published,
    modified: post.updated,
  });
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
