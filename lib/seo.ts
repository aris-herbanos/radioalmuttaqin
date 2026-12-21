import type { Metadata } from "next";
export const origin = "https://www.radioalmuttaqin.com";
export const station = "Radio Suara Al Muttaqin Jepara";
export const pages = {
  home: [
    "/",
    "Radio Suara Al Muttaqin Jepara | Streaming Radio Islam",
    "Dengarkan Radio Suara Al Muttaqin Jepara secara langsung. Temukan jadwal kajian Islam, murottal Al-Qur’an, dan kabar Pondok Pesantren Islam Al Muttaqin.",
    "Radio Suara|Al Muttaqin",
  ],
  jadwal: [
    "/jadwal",
    "Jadwal Siaran",
    "Lihat jadwal siaran Radio Suara Al Muttaqin Jepara setiap hari dalam WIB, lengkap dengan jam tayang, judul kajian, dan nama penceramah.",
    "Jadwal|Siaran",
  ],
  blog: [
    "/blog",
    "Artikel Islam dan Warta Pondok",
    "Baca artikel Islam, hikmah kajian, dan kabar kegiatan Pondok Pesantren Islam Al Muttaqin Jepara.",
    "Artikel Islam|& Warta Pondok",
  ],
  donasi: [
    "/donasi",
    "Donasi Dakwah",
    "Temukan informasi donasi dan rekening Baitul Maal Al Muttaqin untuk mendukung kegiatan dakwah di Jepara.",
    "Donasi|Dakwah",
  ],
  komunitas: [
    "/komunitas",
    "Komunitas Pendengar",
    "Terhubung dengan komunitas pendengar Radio Suara Al Muttaqin Jepara dan temukan kanal untuk mengikuti kabar serta rekaman kajian.",
    "Komunitas|Pendengar",
  ],
  request: [
    "/request",
    "Permintaan Siaran",
    "Kirim usulan tema kajian dan permintaan siaran kepada tim Radio Suara Al Muttaqin Jepara.",
    "Permintaan|Siaran",
  ],
} as const;
export type PageKey = keyof typeof pages;

export function meta(
  key: PageKey,
  post?: {
    title: string;
    description: string;
    path: string;
    image?: string;
    alt?: string;
    author?: string;
    published?: string;
    modified?: string;
  },
): Metadata {
  const [path, label, summary] = pages[key];
  const url = origin + (post?.path ?? path);
  const title = post?.title || label;
  const description = post?.description || summary;
  const fullTitle = key === "home" ? title : title + " | " + station;
  const images = [
    {
      url: post?.image || origin + "/kartu/" + key,
      alt: post?.alt || fullTitle,
      ...(!post?.image ? { width: 1200, height: 630, type: "image/png" } : {}),
    },
  ];
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    ...(post?.author ? { authors: [{ name: post.author }] } : {}),
    openGraph: {
      title: fullTitle,
      description,
      siteName: station,
      locale: "id_ID",
      url,
      images,
      ...(post
        ? {
            type: "article" as const,
            publishedTime: post.published,
            modifiedTime: post.modified,
            authors: post.author ? [post.author] : undefined,
          }
        : { type: "website" as const }),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images,
    },
  };
}
export const jsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");
