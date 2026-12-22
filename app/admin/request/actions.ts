import "server-only";
import { createClient } from "@supabase/supabase-js";
import { isStudioAdmin } from "@/lib/requestPolicy";

export async function authorized(request: Request) {
  const authorization = request.headers.get("authorization");
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (!project || !/^[a-z0-9-]+$/.test(project) || !authorization?.startsWith("Bearer ")) return false;
  // Match Studio's project-scoped current user API. Never trust browser roles.
  const response = await fetch("https://" + project + ".api.sanity.io/v2026-05-04/users/me", {
    headers: { authorization },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 401 || response.status === 403) return false;
  if (!response.ok) throw Error("Sanity unavailable");
  return isStudioAdmin(await response.json());
}

export function requestStore() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  ).from("song_requests");
}
