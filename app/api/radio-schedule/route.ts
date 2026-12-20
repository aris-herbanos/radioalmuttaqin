import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { client } from "@/sanity/lib/client";
import { event, topic, verifierId } from "@/lib/radioSignal";

const readDigest = unstable_cache(
  async () => {
    const digest = await client.fetch<string | null>(
      '*[_id == $id && _type == "radioScheduleVerifier"][0].digest',
      { id: verifierId },
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (!digest || !/^[a-f0-9]{64}$/.test(digest))
      throw new Error("Missing verifier");
    return digest;
  },
  ["radio-hook-verifier", client.config().projectId!, client.config().dataset!],
  { revalidate: 120 },
);

export async function POST(request: Request) {
  const token = request.headers.get("x-radio-hook") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return new Response(null, { status: 401 });
  try {
    const digest = await readDigest();
    if (
      !timingSafeEqual(
        createHash("sha256").update(token).digest(),
        Buffer.from(digest, "hex"),
      )
    )
      return new Response(null, { status: 401 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing configuration");
    revalidateTag("radio-config", { expire: 0 });
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      apikey: key,
    };
    if (key.startsWith("eyJ")) headers.Authorization = "Bearer " + key;
    const response = await fetch(new URL("/realtime/v1/api/broadcast", url), {
      method: "POST",
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        messages: [
          { topic, event, private: false, payload: { at: Date.now() } },
        ],
      }),
    });
    if (!response.ok) throw new Error("Broadcast failed");
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
