import { defineType, defineField, defineArrayMember } from "sanity";

const photo = {
  type: "image" as const,
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Deskripsi gambar",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({ name: "caption", title: "Keterangan foto", type: "string" }),
  ],
};
export default defineType({
  name: "article",
  title: "Artikel",
  type: "document",
  groups: [
    { name: "story", title: "Artikel", default: true },
    { name: "media", title: "Sampul dan galeri" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Judul",
      type: "string",
      group: "story",
      validation: (r) => r.required().max(180),
    }),
    defineField({
      name: "slug",
      title: "Alamat artikel",
      group: "story",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      description:
        "Klik Generate. Pertahankan alamat setelah terbit agar tautan tetap berlaku.",
      validation: (r) =>
        r
          .required()
          .custom(
            (s) =>
              !s?.current ||
              (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.current) &&
                s.current.length <= 96) ||
              "Gunakan huruf kecil, angka dan tanda hubung.",
          ),
    }),
    defineField({
      name: "author",
      title: "Penulis",
      group: "story",
      type: "string",
      initialValue: "Redaksi Radio Al Muttaqin",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "categories",
      title: "Kategori",
      group: "story",
      type: "array",
      options: { layout: "tags" },
      of: [{ type: "string" }],
      validation: (r) => r.unique(),
    }),
    defineField({
      name: "publishedAt",
      title: "Waktu tampil di situs",
      type: "datetime",
      group: "story",
      initialValue: () => new Date().toISOString(),
      description:
        "Gunakan zona waktu yang ditampilkan editor. Klik Publish sekarang untuk menjadwalkan penayangan di situs. Naskah yang sudah dipublikasikan dapat dibaca melalui API Sanity publik.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Ringkasan",
      type: "text",
      rows: 3,
      group: "story",
      validation: (r) => r.max(280),
    }),
    defineField({
      name: "body",
      title: "Isi artikel",
      group: "story",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Paragraf", value: "normal" },
            { title: "Subjudul", value: "h2" },
            { title: "Judul kecil", value: "h3" },
            { title: "Kutipan", value: "blockquote" },
          ],
        }),
        defineArrayMember(photo),
      ],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      ...photo,
      name: "cover",
      title: "Foto sampul",
      group: "media",
    }),
    defineField({
      name: "gallery",
      title: "Galeri foto",
      type: "array",
      group: "media",
      of: [defineArrayMember(photo)],
      validation: (r) => r.max(20),
    }),
    defineField({
      name: "seoTitle",
      title: "Judul mesin pencari",
      type: "string",
      group: "seo",
      validation: (r) => r.max(70),
    }),
    defineField({
      name: "seoDescription",
      title: "Deskripsi mesin pencari",
      type: "text",
      rows: 3,
      group: "seo",
      validation: (r) => r.max(160),
    }),
  ],
  preview: { select: { title: "title", subtitle: "author", media: "cover" } },
  orderings: [
    {
      title: "Terbaru",
      name: "latest",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
});
