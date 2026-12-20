import { client } from "@/sanity/lib/client";
import { prepareSchedule, type Programme } from "./schedule";

export async function getRadioConfig() {
  try {
    const config = await client.fetch<{
      radioName?: string;
      schedules?: Programme[];
    } | null>(
      `*[_type == "radioConfig" && !(_id in path("drafts.**"))] | order(_updatedAt desc, _id asc)[0] {
        radioName, schedules[]{_key, day, eventName, speaker, startTime, endTime,
        broadcastMode, youtubeVideoId, relayAudioUrl, playlist[]{trackTitle,speaker,audioUrl}}
      }`,
      {},
      {
        perspective: "published",
        next: { revalidate: 10 },
        signal: AbortSignal.timeout(5500),
      },
    );
    return {
      radioName: config?.radioName,
      schedules: prepareSchedule(config?.schedules ?? []),
    };
  } catch (error) {
    console.error("Gagal memuat jadwal Sanity", error);
    return null;
  }
}
