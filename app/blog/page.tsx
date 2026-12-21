import { archiveCards } from "@/lib/bloggerSeo";
import { meta } from "@/lib/seo";
export const metadata = meta("blog");
import ArticleGrid from "@/components/ArticleGrid";
import { articles } from "@/lib/articles";
export const dynamic = "force-dynamic";
export default async function Blog() {
  const [local, initial] = await Promise.all([articles(), archiveCards()]);
  return <ArticleGrid local={local} initial={initial} renderedAt={Date.now()} />;
}
