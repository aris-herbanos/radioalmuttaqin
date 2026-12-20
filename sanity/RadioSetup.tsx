"use client";
import { useState } from "react";
import { useClient } from "sanity";
import { verifierId } from "../lib/radioSignal";

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const endpoint = "https://www.radioalmuttaqin.com/api/radio-schedule";

export default function RadioSetup() {
  const client = useClient({ apiVersion: "2025-08-04" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function install() {
    setBusy(true);
    let stage = "membaca daftar webhook";
    try {
      if (location.origin !== new URL(endpoint).origin) throw Error();
      const { projectId, dataset } = client.config();
      const api = client.withConfig({
        useProjectHostname: true,
        useCdn: false,
      });
      const uri = "/hooks/projects/" + projectId;
      setMessage("");
      const hooks = await api.request<
        { url: string; dataset: string; isDisabledByUser?: boolean }[]
      >({ uri, timeout: 12000 });
      const existing = hooks.find(
        (h) => h.url === endpoint && h.dataset === dataset,
      );
      if (existing) {
        setMessage(
          existing.isDisabledByUser
            ? "Webhook nonaktif. Aktifkan kembali di Sanity Manage."
            : "Webhook sudah terdaftar. Tidak ada duplikat yang dibuat.",
        );
        return;
      }
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      const digest = hex(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(token),
          ),
        ),
      );
      stage = "menyimpan sidik kunci";
      await client.createOrReplace({
        _id: verifierId,
        _type: "radioScheduleVerifier",
        digest,
      });
      stage = "mendaftarkan webhook";
      await api.request({
        uri,
        method: "POST",
        body: {
          name: "Radio Al Muttaqin - Jadwal",
          type: "document",
          dataset,
          url: endpoint,
          apiVersion: "v2025-08-04",
          httpMethod: "POST",
          includeDrafts: false,
          includeAllVersions: false,
          headers: { "X-Radio-Hook": token },
          rule: {
            on: ["create", "update", "delete"],
            filter: '_type == "radioConfig"',
            projection: '{"kind":"schedule"}',
          },
        },
      });
      stage = "menguji pengiriman ke Supabase";
      const test = await fetch(endpoint, {
        method: "POST",
        headers: { "X-Radio-Hook": token },
        body: "{}",
      });
      if (!test.ok)
        throw Object.assign(new Error(), { statusCode: test.status });
      setMessage(
        "Webhook terdaftar. Supabase menerima notifikasi uji. Silakan publikasikan jadwal.",
      );
    } catch (err) {
      const code = (err as { statusCode?: number })?.statusCode;
      const detail =
        code === 400 && err instanceof Error
          ? err.message.replace(/[a-f0-9]{32,}/gi, "[redacted]").slice(0, 200)
          : code
            ? "HTTP " + code
            : err instanceof Error
              ? err.name
              : "Error";
      setMessage(
        "Gagal " +
          stage +
          " (" +
          detail +
          ")" +
          ". Gunakan akun administrator di www.radioalmuttaqin.com/studio dan periksa izin webhook serta kuota proyek.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section style={{ padding: 24, maxWidth: 680 }}>
      <h2>Sinkronisasi jadwal radio</h2>
      <p>
        Pasang sekali untuk mengirim pemberitahuan saat jadwal diterbitkan atau
        dihapus. Draf tidak dikirim. Aktivasi juga menguji pengiriman tanpa
        mengubah jadwal siaran.
      </p>
      <button
        disabled={busy}
        style={{
          background: "#006957",
          color: "white",
          border: 0,
          padding: 16,
          borderRadius: 8,
          cursor: "pointer",
        }}
        onClick={install}
      >
        {busy ? "Memeriksa…" : "Aktifkan sinkronisasi"}
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
