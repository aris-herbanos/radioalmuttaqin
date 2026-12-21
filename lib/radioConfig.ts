import { unstable_cache } from "next/cache";
import { client } from "@/sanity/lib/client";
import { prepareSchedule, type Programme } from "./schedule";

const published = client.withConfig({ useCdn: false });
const readConfig = unstable_cache(
  async () =>
    published.fetch<{
      radioName?: string;
      schedules?: Programme[];
    } | null>(
      `*[_type == "radioConfig" && !(_id in path("drafts.**"))] | order(_updatedAt desc, _id asc)[0] {
        radioName, schedules[]{_key, day, eventName, speaker, startTime, endTime,
        "flyerUrl": flyer.asset->url, flyerLink,
        broadcastMode, youtubeVideoId, relayAudioUrl, playlist[]{trackTitle,speaker,audioUrl,durationSeconds}}
      }`,
      {},
      {
        perspective: "published",
        cache: "no-store",
        signal: AbortSignal.timeout(5500),
      },
    ),
  ["radio-config-v4", client.config().projectId!, client.config().dataset!],
  { revalidate: 120, tags: ["radio-config"] },
);

export async function getRadioConfig() {
  try {
    const config = await readConfig();
    return {
      radioName: config?.radioName,
      schedules: prepareSchedule(config?.schedules ?? []),
    };
  } catch (error) {
    console.error("Gagal memuat jadwal Sanity", error);
    return null;
  }
}


