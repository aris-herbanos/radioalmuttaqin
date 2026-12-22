"use server";

import { createClient } from "@supabase/supabase-js";
import { missingCategory } from "@/lib/requestPolicy";

export async function submitRequest(formData: FormData) {
  try {
    const name = String(formData.get("name") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const song_title = String(formData.get("song_title") || "").trim();
    const message = String(formData.get("message") || "").trim();

    // Validasi sederhana
    if (!name || !category || !song_title) {
      return {
        success: false,
        error: "Data wajib belum lengkap.",
      };
    }

    if (!["Nasyid", "Murottal", "Ceramah"].includes(category)) {
      return { success: false, error: "Pilih kategori yang tersedia." };
    }
    if (name.length > 100 || song_title.length > 200 || message.length > 1000) {
      return { success: false, error: "Nama, judul, atau pesan terlalu panjang." };
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const row = { name, song_title, message: message || null, status: "pending" };
    let { error } = await supabase.from("song_requests").insert({...row, category});
    // Older installations predate the category column. Only retry a rejected insert.
    if (missingCategory(error)) {
      const packed = "[" + category + "]" + (message ? "\n" + message : "");
      ({error} = await supabase.from("song_requests").insert({...row, message: packed}));
    }

    if (error) {
      console.error("Supabase Insert Error:", error.code);

      return {
        success: false,
        error: "Gagal menyimpan request.",
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error("Submit Request Error:", error);

    return {
      success: false,
      error: "Terjadi kesalahan pada server.",
    };
  }
}