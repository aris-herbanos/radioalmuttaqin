import { meta, origin, station, jsonLd } from "@/lib/seo";
import { PortableText } from "next-sanity";
import { notFound } from "next/navigation";
import Link from "next/link";
import { story, type Photo } from "@/lib/articles";
import { articlePath } from "@/lib/articleList";
import CommentSection from "@/components/CommentSection";
import type { Metadata } from "next";
type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await story((await params).slug);
  if (!post) notFound();
  return meta("blog", {
    title: post.seoTitle || post.title,
    description:
      post.seoDescription ||
      post.excerpt ||
      post.text?.replace(/\s+/g, " ").slice(0, 160) ||
      post.title,
    path: articlePath(post.slug),
    author: post.author,
    published: post.publishedAt,
    modified: post._updatedAt,
    image: post.cover?.url
      ? post.cover.url + "?w=1200&h=630&fit=crop&fm=jpg&q=82"
      : undefined,
    alt: post.cover?.alt || post.title,
  });
}
function Picture({
  value,
  hero = false,
  small = false,
}: {
  value: Photo;
  hero?: boolean;
  small?: boolean;
}) {
  if (!value.url) return null;
  return (
    <figure className="my-6">
      <img
        src={value.url + "?fit=max&auto=format&w=" + (small ? 720 : 1440)}
        alt={value.alt || ""}
        loading={hero ? "eager" : "lazy"}
        className="w-full rounded-2xl bg-slate-100"
      />
      {value.caption && (
        <figcaption className="mt-2 text-sm text-slate-500">
          {value.caption}
        </figcaption>
      )}
    </figure>
  );
}
export default async function Article({ params }: Props) {
  const post = await story((await params).slug);
  if (!post) notFound();
  return (
    <main className="station-story bg-white text-slate-900 pb-20">
      <article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: post.title,
              mainEntityOfPage: origin + articlePath(post.slug),
              inLanguage: "id-ID",
              description: post.excerpt || post.text?.slice(0, 160),
              datePublished: post.publishedAt,
              dateModified: post._updatedAt,
              author: { "@type": "Person", name: post.author },
              publisher: {
                "@type": "Organization",
                name: station,
                url: origin + "/",
              },
              image: post.cover?.url || origin + "/kartu/blog",
            }),
          }}
        />
        <header className="station-sky text-white">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 md:py-16">
            <Link href="/blog" className="text-sm font-semibold text-teal-200">
              ← Warta Pondok
            </Link>
            <p className="mt-6 text-xs uppercase tracking-widest text-emerald-300">
              {post.categories?.join(" · ") || "Artikel"}
            </p>
            <h1 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight leading-tight break-words">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-5 text-base sm:text-lg text-teal-50">{post.excerpt}</p>
            )}
            <p className="mt-7 text-sm text-slate-300">
              {post.author} ·{" "}
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                  timeZone: "Asia/Jakarta",
                  dateStyle: "long",
                })}
              </time>
            </p>
          </div>
        </header>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-4">
          {post.cover && <Picture value={post.cover} hero />}
          <div className="text-[17px] sm:text-lg leading-8 break-words [&_p]:my-5 [&_h2]:mt-10 [&_h2]:text-3xl [&_h2]:font-bold [&_h3]:text-2xl [&_h3]:font-bold [&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:pl-5 [&_blockquote]:italic [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-6 [&_a]:text-teal-700 [&_a]:underline">
            <PortableText
              value={post.body}
              components={{
                types: { image: ({ value }) => <Picture value={value} /> },
                marks: {
                  link: ({ children, value }) =>
                    typeof value?.href === "string" &&
                    /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(value.href) ? (
                      <a href={value.href} rel="noopener noreferrer">
                        {children}
                      </a>
                    ) : (
                      <>{children}</>
                    ),
                },
              }}
            />
          </div>
          {!!post.gallery?.length && (
            <section>
              <h2 className="mt-10 text-2xl font-bold">Galeri foto</h2>
              <div className="grid sm:grid-cols-2 gap-x-5">
                {post.gallery.map((p) => (
                  <Picture key={p._key} value={p} small />
                ))}
              </div>
            </section>
          )}
          <div className="mt-12 border-t border-slate-200 pt-6">
            <CommentSection infoId={"sanity-" + post._id} />
          </div>
        </div>
      </article>
    </main>
  );
}
