import { articles } from "@/lib/articles";
import { mergePosts } from "@/lib/articleList";
import Link from "next/link";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
  }>;
}

function stripHtml(html: string) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function highlightKeyword(text: string, keyword: string) {
  if (!keyword) return text;

  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const regex = new RegExp(`(${escapedKeyword})`, "gi");

  return text.split(regex).map((part, index) =>
    index % 2 ? (
      <mark key={index} className="bg-yellow-200 px-1 rounded">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;

  const q = typeof params.q === "string" ? params.q.trim() : "";

  let posts: any[] = [];

  if (q.trim()) {
    const local = articles(q);
    const apiKey = process.env.NEXT_PUBLIC_BLOGGER_API_KEY;

    const blogId = process.env.NEXT_PUBLIC_BLOGGER_BLOG_ID;

    const searchUrl =
      "https://www.googleapis.com/blogger/v3/blogs/" +
      blogId +
      "/posts/search?q=" +
      encodeURIComponent(q) +
      "&key=" +
      apiKey;

    try {
      if (!apiKey || !blogId) throw new Error("Blogger belum aktif");
      const res = await fetch(searchUrl, {
        cache: "no-store",
      });

      if (res.ok) {
        const data = await res.json();
        posts = data.items || [];
      }
    } catch (error) {
      console.error("Arsip Blogger tidak tersedia");
    }
    posts = mergePosts(await local, posts);
  }

  return (
    <main className="min-h-screen bg-slate-50 [overflow-wrap:anywhere]">
      {/* HEADER */}
      <div className="station-sky">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-9 md:py-14">
          <h1 className="station-title">Cari <span>Artikel</span></h1>
          <form action="/search" role="search" className="flex gap-2 mt-6">
            <input name="q" type="search" aria-label="Kata kunci" placeholder="Cari artikel atau kajian" defaultValue={q} required
              className="min-w-0 flex-1 rounded-xl bg-white text-slate-900 px-3 py-3" />
            <button className="rounded-xl bg-teal-300 text-slate-950 font-bold px-5 hover:bg-teal-200">Cari</button>
          </form>
          {q && <p className="mt-4 text-sm text-teal-100">{posts.length} hasil untuk “{q}”</p>}
        </div>
      </div>

      {/* CONTENT */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((post) => {
              const slug =
                post.url?.split("/").pop()?.replace(".html", "") || "";

              const contentText = stripHtml(post.content || "");

              const snippet =
                contentText.length > 220
                  ? contentText.substring(0, 220) + "..."
                  : contentText;

              return (
                <article key={post.id} className="station-card p-5 sm:p-7">
                  {/* URL */}
                  <div className="text-sm text-green-700 mb-1 truncate">
                    www.radioalmuttaqin.com › blog › {slug}
                  </div>

                  {/* TITLE */}
                  <Link
                    href={post.href || `/blog/${slug}`}
                    className="block text-xl sm:text-2xl font-bold text-teal-800 hover:underline leading-tight"
                  >
                    {post.title}
                  </Link>

                  {/* DATE */}
                  <div className="text-xs text-slate-500 mt-1 mb-2">
                    {new Date(post.published).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>

                  {/* SNIPPET */}
                  <div className="text-[15px] text-slate-700 leading-relaxed">
                    {highlightKeyword(snippet, q)}
                  </div>
                </article>
              );
            })}
          </div>
        ) : !q ? <Link href="/blog" className="text-teal-800 underline">Lihat semua artikel</Link> : (
          <div className="station-card p-6">
            <h2 className="text-2xl font-bold mb-4">Tidak ada hasil</h2>

            <p className="text-slate-600 mb-4">
              Tidak ditemukan artikel yang cocok dengan kata kunci:
              <strong> {q}</strong>
            </p>

            <ul className="list-disc pl-6 text-slate-500 space-y-2">
              <li>Periksa ejaan kata kunci.</li>
              <li>Gunakan kata yang lebih umum.</li>
              <li>Gunakan kata yang lebih pendek.</li>
              <li>Coba topik yang berbeda.</li>
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
