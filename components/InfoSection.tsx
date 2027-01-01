"use client";

import { useEffect, useState } from "react";
import {mergePosts,type Card} from "@/lib/articleList";
import Link from "next/link";
import { ChevronRight, Newspaper, Loader2 } from "lucide-react";

export default function InfoSection({local, initial = []}:{local:Card[]; initial?:Card[]}) {
  const [archive, setArticles] = useState<Card[]>(initial);
  const articles=mergePosts(local,archive).slice(0,4);
  const [loading, setLoading] = useState(!initial.length);

  useEffect(() => {
    if (initial.length) return;
    async function fetchBloggerForHome() {
      const apiKey = process.env.NEXT_PUBLIC_BLOGGER_API_KEY;
      const blogId = process.env.NEXT_PUBLIC_BLOGGER_BLOG_ID;

      if (!apiKey || !blogId) {
        console.error("Missing Blogger credentials.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&maxResults=4`
        );

        if (res.ok) {
          const data = await res.json();
          setArticles(data.items || []);
        }
      } catch (err) {
        console.error("Gagal mengambil data Blogger:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchBloggerForHome();
  }, [initial.length]);

  const extractFirstImage = (htmlContent: string) => {
    const match = htmlContent?.match(/<img[^>]+src="([^">]+)"/);
    return match ? match[1] : null;
  };

  const extractSlugFromUrl = (url: string) => {
    if (!url) return "";
    const parts = url.split("/");
    const lastPart = parts[parts.length - 1];
    return lastPart.replace(".html", "");
  };

  // WARNA OTOMATIS BERDASARKAN NAMA LABEL
  const getCategoryColor = (label?: string) => {
    const colors = [
      "bg-emerald-600",
      "bg-blue-600",
      "bg-red-600",
      "bg-orange-500",
      "bg-purple-600",
      "bg-cyan-600",
      "bg-pink-600",
      "bg-yellow-500",
      "bg-indigo-600",
      "bg-teal-600",
    ];

    if (!label) return "bg-slate-900";

    let hash = 0;

    for (let i = 0; i < label.length; i++) {
      hash += label.charCodeAt(i);
    }

    return colors[hash % colors.length];
  };

  if (loading && !local.length) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-emerald-600" size={28} />
        <p className="text-[10px] uppercase tracking-[0.3em] font-black text-slate-400">
          Memuat Kabar Pondok...
        </p>
      </div>
    );
  }

  if (!articles.length) return null;

  return (
    <section className="radio-home-news py-9 md:py-20 bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 mb-6 md:mb-12">

          <div className="border-l-4 border-emerald-600 pl-5">
            <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900">
              Warta <span className="text-emerald-600">Pondok</span>
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Artikel dan kabar terbaru
            </p>
          </div>

          <Link
            href="/blog"
            className="group flex items-center gap-2 px-5 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-lg hover:bg-emerald-600 transition-colors"
          >
            Lihat Semua
            <ChevronRight
              size={14}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>

        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6">

          {articles.map((item) => {
            const coverImage = item.cover || extractFirstImage(item.content);
            const slug = extractSlugFromUrl(item.url) || item.id;

            const category =
              item.labels && item.labels.length > 0
                ? item.labels[0]
                : "Artikel";

            const categoryColor = getCategoryColor(category);

            return (
              <Link
                key={item.id}
                href={item.href || `/blog/${slug}`}
                className="radio-home-article group block"
              >
                {/* THUMBNAIL */}
                <div className="radio-article-thumb relative aspect-video overflow-hidden rounded-xl bg-slate-100 mb-4">

                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/bg-player.png";
                      }}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                      <Newspaper size={40} />
                    </div>
                  )}

                  {/* LABEL BLOGGER */}
                  <div className="absolute top-3 left-3 z-10">
                    <span
                      className={`px-3 py-1 rounded-full text-white text-[8px] font-black uppercase tracking-wider shadow-lg ${categoryColor}`}
                    >
                      {category}
                    </span>
                  </div>

                </div>

                {/* JUDUL */}
                <div className="radio-article-copy min-w-0">
                  <span className="radio-mobile-category">{category}</span>
                <h3 className="text-lg font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                  {item.title}
                </h3>

                {/* TANGGAL */}
                <p className="mt-2 text-sm text-slate-500">
                  {item.published
                    ? new Date(item.published).toLocaleDateString(
                        "id-ID",
                        {
                          timeZone: "Asia/Jakarta",
                          day: "numeric",
                          month: "long",
                        }
                      )
                    : "--"}
                </p>
                </div>

              </Link>
            );
          })}

        </div>
      </div>
    </section>
  );
}