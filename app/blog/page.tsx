import { meta } from "@/lib/seo";
export const metadata = meta("blog");
import ArticleGrid from "@/components/ArticleGrid";
import { articles } from "@/lib/articles";
export const dynamic = "force-dynamic";
export default async function Blog() {
  return <ArticleGrid local={await articles()} renderedAt={Date.now()} />;
}
