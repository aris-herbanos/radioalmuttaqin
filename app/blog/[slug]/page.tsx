import { notFound } from "next/navigation";
import { archive, recentPosts, slugOf } from "@/lib/bloggerSeo";
import Article from "./Article";

export default async function Page({params}: {params: Promise<{slug:string}>}) {
  const {slug} = await params;
  if (!/^[a-z0-9_-]{1,180}$/i.test(slug)) notFound();
  const [matches, posts] = await Promise.all([archive(slug), recentPosts()]);
  const post = [...matches, ...posts].find(p => slugOf(p) === slug);
  if (!post) notFound();
  return <Article post={post} bloggerPosts={posts.map(p => ({...p, content: p.content.slice(0,4096)}))} />;
}
