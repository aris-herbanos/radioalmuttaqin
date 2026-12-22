"use client";
import { useState } from "react";
import { useClient, type NavbarProps } from "sanity";
import { useRouter } from "sanity/router";
import { CalendarDays, Files, PenLine, Headphones } from "lucide-react";
import "./studio-mobile.css";

export default function StudioNav(props: NavbarProps) {
  const router = useRouter();
  const client = useClient({ apiVersion: "2025-08-04" });
  const [busy, setBusy] = useState(false);
  const go = (path: string) => router.navigateUrl({ path: "/studio/" + path });
  async function openSchedule() {
    setBusy(true);
    try {
      const id = await client
        .withConfig({ useCdn: false, perspective: "published" })
        .fetch<
          string | null
        >('*[_type=="radioConfig"] | order(_updatedAt desc, _id asc)[0]._id', {}, { signal: AbortSignal.timeout(6000) });
      if (id) router.navigateIntent("edit", { id, type: "radioConfig" });
      else go("structure/radioConfig");
    } catch {
      go("structure/radioConfig");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {props.renderDefault(props)}
      <nav aria-label="Pintasan Studio" className="studio-quick">
        <button
          disabled={busy}
          onClick={() =>
            router.navigateIntent("create", {
              type: "article",
              template: "article",
            })
          }
        >
          <PenLine />
          Tulis
        </button>
        <button disabled={busy} onClick={() => go("structure/article")}>
          <Files />
          Artikel
        </button>
        <button disabled={busy} onClick={openSchedule}>
          <CalendarDays />
          {busy ? "Membuka…" : "Jadwal"}
        </button>
        <button disabled={busy} onClick={() => go("permintaan")}>
          <Headphones />
          Request
        </button>
      </nav>
    </>
  );
}
