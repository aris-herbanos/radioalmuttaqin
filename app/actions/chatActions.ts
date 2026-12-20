"use server";

import { createClient } from "@supabase/supabase-js";

function database() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

const fields = "id,username,message,created_at";

export async function sendChatMessage(accessToken: string, message: string) {
  const loginError = { success: false, error: "Silakan masuk kembali untuk mengirim pesan." } as const;
  if (!accessToken || typeof accessToken !== "string") return loginError;
  if (typeof message !== "string" || !message.trim() || message.trim().length > 1000) {
    return { success: false, error: "Pesan harus berisi 1–1000 karakter." } as const;
  }

  try {
    const db = database();
    const { data: { user }, error: authError } = await db.auth.getUser(accessToken);
    if (authError || !user) return loginError;
    const profile = user.user_metadata;
    const username = [profile?.full_name, profile?.name].find(
      value => typeof value === "string" && value.trim()
    )?.trim() || "Jemaah Al Muttaqin";
    const { data, error } = await db.from("chat_messages")
      .insert({ username, message: message.trim(), created_at: new Date().toISOString() })
      .select(fields).single();
    if (!error && data) return { success: true, data } as const;
  } catch {
    // Keep database and authentication details out of client responses.
  }
  return { success: false, error: "Pesan belum terkirim. Silakan coba lagi." } as const;
}

export async function getChatMessages() {
  try {
    const { data, error } = await database().from("chat_messages")
      .select(fields)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(50);
    if (!error && data) return data.reverse();
  } catch {
    // A later realtime connection can refresh the history.
  }
  return [];
}
