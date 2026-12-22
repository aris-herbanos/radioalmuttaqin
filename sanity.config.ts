"use client"; //
import RequestDesk from "./sanity/RequestDesk";
import RadioSetup from "./sanity/RadioSetup";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

// 🟢 JALUR AKURAT: Sesuai folder Windows asli antum yang berada di dalam folder sanity
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  name: "default",
  title: "Radio Al Muttaqin Studio",

  projectId:
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
    "ganti_pake_id_proyek_sanity_antum",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",

  basePath: "/studio",

  auth: { loginMethod: "token" },
  plugins: [structureTool({ name: "structure", title: "Konten" })],
  tools: [
    { name: "permintaan", title: "Permintaan Siaran", component: RequestDesk },
    { name: "sinkronisasi", title: "Sinkronisasi", component: RadioSetup },
  ],

  schema: {
    types: schemaTypes,
  },
});
