"use client";

import { useEffect, useState } from "react";
import {mergePosts,type Card} from "@/lib/articleList";
import Link from "next/link";
import {
  Loader2,
  BookOpen,
  Calendar,
  ArrowRight,
  Newspaper,
} from "lucide-react";

export default function WartaJemaahPage({local, initial = [], renderedAt}:{local:Card[]; initial?:Card[]; renderedAt: number}) {
  const [archive, setPosts] = useState<Card[]>(initial);
  const posts=mergePosts(local,archive);
  const [limit,setLimit]=useState(12);
  const [loading, setLoading] = useState(!initial.length);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initial.length) return;
    async function fetchBloggerPosts() {
      const apiKey = process.env.NEXT_PUBLIC_BLOGGER_API_KEY;
      const blogId = process.env.NEXT_PUBLIC_BLOGGER_BLOG_ID;

      if (!apiKey || !blogId) {
        setError("Missing API Key atau Blog ID.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&maxResults=12`
        );

        if (!res.ok) {
          throw new Error(
            `Google API Error (${res.status}). Periksa API Key, Blog ID, dan status blog.`
          );
        }

        const data = await res.json();
        setPosts(data.items || []);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Gagal memuat berita.");
      } finally {
        setLoading(false);
      }
    }

    fetchBloggerPosts();
  }, [initial.length]);

  const extractFirstImage = (htmlContent: string) => {
    const match = htmlContent?.match(/<img[^>]+src="([^">]+)"/);
    return match ? match[1] : null;
  };

  const cleanSnippet = (htmlContent: string) => {
    const text = htmlContent.replace(/<[^>]*>/g, "").trim();

    return text.length > 120
      ? text.substring(0, 120) + "..."
      : text;
  };

  const extractSlugFromUrl = (url: string) => {
    if (!url) return "";

    const parts = url.split("/");
    const lastPart = parts[parts.length - 1];

    return lastPart.replace(".html", "");
  };

  // WARNA KATEGORI BLOGGER
  const getCategoryColor = (label?: string) => {
    const value = label?.toLowerCase() || "";

    if (value.includes("kajian"))
      return "bg-emerald-600";

    if (value.includes("pengumuman"))
      return "bg-red-600";

    if (value.includes("prestasi"))
      return "bg-blue-600";

    if (value.includes("kegiatan"))
      return "bg-orange-500";

    if (value.includes("santri"))
      return "bg-purple-600";

    if (value.includes("berita"))
      return "bg-sky-600";

    if (value.includes("sirah"))
      return "bg-amber-600";

    if (value.includes("fiqih"))
      return "bg-cyan-600";

    if (value.includes("akhlak"))
      return "bg-pink-600";

    if (value.includes("hadits"))
      return "bg-indigo-600";

    if (value.includes("alquran"))
      return "bg-green-700";

    return "bg-slate-900";
  };

  if (loading && !local.length) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-emerald-600" size={36} />
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-400">
          Memuat Warta Pondok...
        </p>
      </div>
    );
  }

  return (
    <main className="radio-blog-list min-h-screen bg-slate-50 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* HEADER */}
        <div className="station-sky -mx-4 sm:-mx-6 px-5 sm:px-10 py-8 md:py-14 rounded-b-3xl mb-7 flex flex-col md:flex-row md:items-end md:justify-between gap-5">

          <div>
            <div className="inline-flex items-center gap-2 bg-teal-300/10 text-teal-200 text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-md mb-4">
              <Newspaper size={12} />
              Update Terbaru
            </div>

            <h1 className="station-title">
              Warta <span className="text-emerald-600">Pondok</span>
            </h1>

            <p className="text-sm text-slate-200 mt-3">
              Informasi, kegiatan, dan literasi terbaru Pondok Al Muttaqin
            </p>
          </div>

          <div className="hidden md:block text-sm text-teal-200">
            {new Date(renderedAt).toLocaleDateString("id-ID", {
              timeZone: "Asia/Jakarta",
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>

        {/* ERROR */}
        {error && !local.length && (
          <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* KOSONG */}
        {posts.length === 0 && !error ? (
          <div className="py-24 text-center">
            <BookOpen
              className="mx-auto mb-4 text-slate-300"
              size={48}
            />
            <p className="text-slate-500 font-medium">
              Belum ada artikel yang diterbitkan.
            </p>
          </div>
        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">

            {posts.slice(0,limit).map((post) => {
              const coverImage = post.cover || extractFirstImage(post.content || "");
              const slug =
                extractSlugFromUrl(post.url) || post.id;

              const category =
                post.labels?.[0] || "Artikel";

              const categoryColor =
                getCategoryColor(category);

              return (
                <article
                  key={post.id}
                  className="radio-blog-article group station-card p-3 sm:p-4 transition-shadow hover:shadow-lg"
                >
                  <Link className="radio-blog-article-link block h-full" href={post.href || `/blog/${slug}`}>

                    {/* THUMBNAIL */}
                    <div className="radio-article-thumb relative aspect-video overflow-hidden rounded-2xl bg-slate-100 mb-4 shadow-sm">

                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={post.title}
                          loading="lazy"
                          onError={(e) => {
                            (
                              e.target as HTMLImageElement
                            ).src = "/bg-player.png";
                          }}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                          <BookOpen size={42} />
                        </div>
                      )}

                      {/* LABEL BLOGGER DINAMIS */}
                      <div className="absolute top-3 left-3 z-10">
                        <span
                          className={`px-3 py-1 rounded-full text-white text-[10px] font-black uppercase tracking-wider shadow-lg ${categoryColor}`}
                        >
                          {category}
                        </span>
                      </div>
                    </div>

                    <div className="radio-article-copy min-w-0">
                    <span className="radio-mobile-category">{category}</span>
                    {/* META */}
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                      <Calendar size={13} />
                      {new Date(post.published).toLocaleDateString(
                        "id-ID",
                        {
                          timeZone: "Asia/Jakarta",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </div>

                    {/* JUDUL */}
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug line-clamp-2 group-hover:text-emerald-600 transition-colors">
                      {post.title}
                    </h2>

                    {/* SNIPPET */}
                    <p className="radio-article-snippet mt-3 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {cleanSnippet(post.content || "")}
                    </p>

                    {/* LINK */}
                    <div className="radio-article-readmore mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-600">
                      Baca Selengkapnya
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </div>

                  </div>
                  </Link>
                </article>
              );
            })}

          </div>
        )}
      </div>
    {posts.length>limit && <div className="text-center mt-10"><button className="rounded-full bg-teal-800 px-6 py-3 font-bold text-white" onClick={()=>setLimit(l=>l+12)}>Muat artikel lainnya</button></div>}
    </main>
  );
}