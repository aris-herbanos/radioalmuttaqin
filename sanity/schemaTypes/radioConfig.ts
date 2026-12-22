import ClockInput from "../ClockInput";
import DayPlanInput from "../DayPlanInput";
import { minutes } from "../../lib/radioClock";
import { dayNames } from "../../lib/schedule";
import { Rule } from "sanity";

export default {
  name: "radioConfig",
  title: "Jadwal dan pengaturan radio",
  type: "document",
  icon: () => "📻",
  fieldsets: [
    {
      name: "stationMetadata",
      title: "Profil stasiun",
      options: { collapsible: true, collapsed: true },
    },
    {
      name: "broadcastingManagement",
      title: "Program radio",
      options: { collapsible: false },
    },
  ],
  fields: [
    // =========================================================================
    // FIELDSET 1: METADATA UTAMA STASIUN
    // =========================================================================
    {
      name: "radioName",
      title: "Nama Stasiun Radio",
      type: "string",
      fieldset: "stationMetadata",
      initialValue: "Radio Suara Al Muttaqin",
      validation: (rule: Rule) => rule.required().min(3).max(50),
    },
    {
      name: "stationTagline",
      title: "Slogan / Tagline Radio",
      type: "string",
      fieldset: "stationMetadata",
      initialValue: "Al Muttaqin Islamic Broadcast",
      validation: (rule: Rule) => rule.required(),
    },
    {
      name: "fallbackThumbnail",
      title: "Cover Art Default (Fallback)",
      description:
        "Gambar banner yang muncul di player jika acara tidak memiliki thumbnail khusus.",
      type: "image",
      fieldset: "stationMetadata",
      options: { hotspot: true },
    },

    // =========================================================================
    // FIELDSET 2: SISTEM JADWAL TUNGGAL 24 JAM & MINGGUAN (HYBRID)
    // =========================================================================
    {
      name: "schedules",
      title: "Jadwal siaran mingguan",
      description:
        "Tambahkan acara, tentukan hari dan jam WIB, lalu pilih sumber siaran.",
      components: { input: DayPlanInput },
      fieldset: "broadcastingManagement",
      type: "array",
      validation: (rule: Rule) =>
        rule
          .required()
          .min(1)
          .error("Minimal harus ada 1 jadwal siaran aktif."),
      of: [
        {
          type: "object",
          name: "radioSchedule",
          title: "Blok Jadwal Siaran",
          icon: () => "🕒",
          fields: [
            {
              name: "day",
              title: "Hari Siaran",
              type: "string",
              description:
                'Pilih hari spesifik untuk jadwal ini. Pilih "Setiap Hari" jika rutin tayang tiap hari.',
              options: {
                list: [
                  { title: "🔄 Setiap Hari", value: "everyday" },
                  { title: "Senin", value: "Monday" },
                  { title: "Selasa", value: "Tuesday" },
                  { title: "Rabu", value: "Wednesday" },
                  { title: "Kamis", value: "Thursday" },
                  { title: "Jumat", value: "Friday" },
                  { title: "Sabtu", value: "Saturday" },
                  { title: "Minggu", value: "Sunday" },
                ],
              },
              initialValue: "everyday",
              validation: (rule: Rule) =>
                rule.required().error("Hari siaran wajib ditentukan."),
            },
            {
              name: "eventName",
              title: "Nama Acara / Kajian",
              type: "string",
              validation: (rule: Rule) =>
                rule.required().error("Nama acara wajib diisi."),
            },
            {
              name: "startTime",
              components: { input: ClockInput },
              title: "Mulai (WIB)",
              type: "string",
              description:
                "Pilih jam mulai dalam WIB.",
              placeholder: "04:30",
              validation: (rule: Rule) =>
                rule
                  .required()
                  .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
                    name: "HH:MM format",
                  }),
            },
            {
              name: "endTime",
              components: { input: ClockInput },
              title: "Selesai (WIB)",
              type: "string",
              description:
                "Gunakan 24:00 untuk akhir hari. Jika jam selesai lebih awal, acara berakhir esok hari.",
              validation: (rule: Rule) =>
                rule.required().custom((value, context) => {
                  if (value === "24:00") return true;
                  if (
                    typeof value !== "string" ||
                    !/^([01]?\d|2[0-3]):[0-5]\d$/.test(value)
                  )
                    return "Isi jam seperti 08:30 atau 24:00.";
                  const start = (context.parent as { startTime?: string })
                    ?.startTime;
                  return minutes(start) === minutes(value)
                    ? "Jam mulai dan selesai harus berbeda."
                    : true;
                }),
            },
            {
              name: "flyer",
              title: "Flyer acara atau foto penceramah",
              type: "image",
              description: "Opsional. Muncul di beranda selama acara ini berlangsung. Gambar ditampilkan utuh. Pilih aset yang sudah ada untuk menggunakan kembali foto.",
            },
            {
              name: "flyerLink",
              title: "Tautan gambar eksternal (opsional)",
              type: "url",
              description: "Tempel URL HTTPS langsung ke gambar jika tidak ingin mengunggahnya ke Sanity. Gambar yang diunggah di atas didahulukan.",
              validation: (rule: Rule) => rule.uri({ scheme: ["https"] }),
            },
            {
              name: "speaker",
              title: "Narasumber / Murattal Oleh",
              type: "string",
              description: "Contoh: Ustadz Dr. KH. Ahmad, S.Ag atau Nama Qori",
              initialValue: "Al Muttaqin Jepara",
            },
            {
              name: "broadcastMode",
              title: "Sumber siaran",
              type: "string",
              options: {
                list: [
                  { title: "🎥 Live YouTube", value: "youtube_live" },
                  {
                    title: "🎵 Playlist MP3 dari tautan",
                    value: "playlist_mp3",
                  },
                  {
                    title: "📻 Relay Radio FM / Live Stream Lain",
                    value: "relay_stream",
                  },
                ],
                layout: "radio",
              },
              initialValue: "playlist_mp3",
              validation: (rule: Rule) => rule.required(),
            },

            // -----------------------------------------------------------------
            // FIELD KONDISIONAL: MUNCUL JIKA MEMILIH MODE RELAY RADIO FM
            // -----------------------------------------------------------------
            {
              name: "relayAudioUrl",
              title: "URL Stream Radio FM Target (Relay)",
              type: "url",
              description:
                "Gunakan alamat audio langsung HTTPS. Pastikan server relay diizinkan di HawkHost.",
              placeholder: "https://radio.example.org/stream",
              hidden: ({ parent }: any) =>
                parent?.broadcastMode !== "relay_stream",
              validation: (rule: Rule) =>
                rule.custom((value, context: any) => {
                  if (
                    context.parent?.broadcastMode === "relay_stream" &&
                    !value
                  ) {
                    return "URL Stream Relay wajib diisi jika memilih mode Relay Radio.";
                  }
                  return true;
                }),
            },

            // -----------------------------------------------------------------
            // FIELD KONDISIONAL: MUNCUL JIKA MEMILIH MODE YOUTUBE LIVE
            // -----------------------------------------------------------------
            {
              name: "youtubeVideoId",
              title: "YouTube Video ID",
              type: "string",
              description:
                "Hanya untuk pemutar website. Radio Garden memerlukan sumber audio terpisah. Masukkan ID video saja dari tautan live streaming YouTube. (Contoh: dQw4w9WgXcQ)",
              placeholder: "dQw4w9WgXcQ",
              hidden: ({ parent }: any) =>
                parent?.broadcastMode !== "youtube_live",
              validation: (rule: Rule) =>
                rule.custom((value, context: any) => {
                  if (
                    context.parent?.broadcastMode === "youtube_live" &&
                    (typeof value !== "string" ||
                      !/^[a-zA-Z0-9_-]{11}$/.test(value))
                  ) {
                    return "Masukkan 11 karakter ID YouTube, tanpa alamat situs.";
                  }
                  return true;
                }),
            },

            // -----------------------------------------------------------------
            // FIELD KONDISIONAL: MUNCUL JIKA MEMILIH MODE PLAYLIST MP3
            // -----------------------------------------------------------------
            {
              name: "playlist",
              title: "Daftar File MP3 (Playlist)",
              type: "array",
              hidden: ({ parent }: any) =>
                parent?.broadcastMode !== "playlist_mp3",
              validation: (rule: Rule) =>
                rule.custom((value, context: any) => {
                  const tracks = value as any[];
                  if (
                    context.parent?.broadcastMode === "playlist_mp3" &&
                    (!tracks || tracks.length === 0)
                  ) {
                    return "Minimal isi 1 track link audio ke dalam playlist antrean.";
                  }
                  return true;
                }),
              of: [
                {
                  type: "object",
                  name: "track",
                  title: "Track Audio",
                  icon: () => "🎵",
                  fields: [
                    {
                      name: "trackTitle",
                      title: "Judul Audio",
                      type: "string",
                      validation: (rule: Rule) =>
                        rule
                          .required()
                          .error("Judul track audio tidak boleh kosong."),
                    },
                    {
                      name: "speaker",
                      title: "Narasumber / Pengisi",
                      type: "string",
                    },
                    {
                      name: "audioUrl",
                      title: "Tautan MP3 langsung",
                      type: "url",
                      description:
                        "Tempel tautan HTTPS ke file MP3 di Archive.org atau cdn.sanity.io. Audio tetap di sumbernya.",
                      placeholder:
                        "https://archive.org/download/folder-audio/file.mp3",
                      validation: (rule: Rule) => [
                        rule.required(),
                        rule
                          .custom((value) => {
                            try {
                              const url = new URL(String(value));
                              if (
                                url.protocol === "https:" &&
                                !url.username &&
                                !url.password &&
                                !url.port &&
                                (url.hostname === "cdn.sanity.io" ||
                                  url.hostname === "archive.org" ||
                                  url.hostname.endsWith(".archive.org")) &&
                                /\.mp3$/i.test(url.pathname)
                              )
                                return true;
                            } catch {}
                            return "Gunakan tautan HTTPS langsung ke file .mp3 di Archive.org atau cdn.sanity.io.";
                          })
                          .warning(),
                      ],
                    },
                    {
                      name: "durationSeconds",
                      title: "Durasi rekaman (detik)",
                      type: "number",
                      description:
                        "Contoh 15 menit = 900. Jika kosong, sistem memakai 3600 detik. Playlist diulang selama slot masih berjalan.",
                      validation: (rule: Rule) => rule.integer().min(1),
                    },
                    {
                      name: "bitrate",
                      title: "Bitrate MP3 untuk radio (kbps)",
                      type: "number",
                      description:
                        "Opsional. Isi sesuai file CBR. Nilai bawaan 128. Posisi file VBR dapat berbeda.",
                      validation: (rule: Rule) =>
                        rule.integer().min(32).max(320),
                    },
                  ],
                  preview: {
                    select: {
                      title: "trackTitle",
                      artist: "speaker",
                    },
                    prepare(selection: any) {
                      const { title, artist } = selection;
                      return {
                        title: title || "Track Tanpa Judul",
                        subtitle: artist
                          ? `👤 ${artist}`
                          : "👤 Radio Al Muttaqin",
                      };
                    },
                  },
                },
              ],
            },
          ],

          // Layout preview list item di dashboard admin agar dinamis & informatif
          preview: {
            select: {
              title: "eventName",
              start: "startTime",
              end: "endTime",
              mode: "broadcastMode",
              speakerName: "speaker",
              daySelected: "day",
            },
            prepare(selection: any) {
              const { title, start, end, mode, speakerName, daySelected } =
                selection;

              let modeLabel = "🎵 MP3 Playlist";
              if (mode === "youtube_live") modeLabel = "🎥 YT Live";
              if (mode === "relay_stream") modeLabel = "📻 FM Relay";

              const day = daySelected?.toLowerCase() || "everyday";
              const activeDay =
                day === "everyday" ? "Setiap hari" : dayNames[day] || day;
              return {
                title: `${start || "--:--"}–${end || "--:--"} · ${title || "Tanpa judul"}`,
                subtitle: `${activeDay} · WIB · ${modeLabel} — Oleh: ${speakerName || "Radio Al Muttaqin"}`,
              };
            },
          },
        },
      ],
    },
  ],
};

