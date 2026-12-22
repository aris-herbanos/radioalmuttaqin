"use client";
import { useCallback, useEffect, useState } from "react";
import { useClient } from "sanity";

type Row = {
  id: string | number;
  name: string;
  category?: string;
  song_title: string;
  message?: string;
  created_at: string;
  status: string;
};
type Operation = "list" | "played" | "pending" | "delete";

export default function RequestDesk() {
  const token = useClient({ apiVersion: "2026-05-04" }).config().token;
  const [filter, setFilter] = useState("all");
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  const load = useCallback(
    async (start: number, action: Operation = "list", id?: string | number) => {
      if (
        action === "delete" &&
        !window.confirm("Hapus permintaan ini secara permanen?")
      )
        return;
      setBusy(true);
      setError("");
      async function send(op: Operation, page: number) {
        if (!token)
          throw Error(
            "Keluar dari Studio lalu masuk kembali untuk memperbarui sesi.",
          );
        const res = await fetch("/api/studio-requests", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            action: op,
            filter,
            offset: page,
            id: id == null ? undefined : String(id),
          }),
          redirect: "error",
        });
        const data = await res.json();
        if (!res.ok) throw Error(data.error || "Tidak dapat memuat antrean.");
        return data;
      }
      try {
        if (action !== "list") await send(action, start);
        const result = await send("list", start);
        setRows(result.rows);
        setTotal(result.count);
        setOffset(start);
      } catch (err) {
        setRows([]);
        setError(err instanceof Error ? err.message : "Muat ulang antrean.");
      } finally {
        setBusy(false);
      }
    },
    [token, filter],
  );
  useEffect(() => {
    void load(0);
  }, [load]);

  const button =
    "min-h-11 rounded-xl px-4 py-2 font-semibold cursor-pointer disabled:opacity-50";
  const filters = [
    ["all", "Semua"],
    ["pending", "Menunggu"],
    ["played", "Diputar"],
  ];
  return (
    <div className="station-sky h-full min-h-0 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] text-white">
      <div className="mx-auto max-w-4xl px-3 py-4 sm:py-8">
        <p className="text-teal-200">Dashboard penyiar</p>
        <h1 className="station-title my-4">
          Permintaan <span>Siaran</span>
        </h1>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p role="status">
            {busy ? "Memproses…" : error ? "" : total + " permintaan"}
          </p>
          <button
            className={button + " bg-teal-200 text-slate-950"}
            disabled={busy}
            onClick={() => load(0)}
          >
            Muat terbaru
          </button>
        </div>
        <div
          className="grid grid-cols-3 gap-1 mb-4"
          role="group"
          aria-label="Status permintaan"
        >
          {filters.map(([key, label]) => (
            <button
              key={key}
              disabled={busy}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={
                "min-h-11 rounded-xl text-sm font-semibold cursor-pointer " +
                (key === filter
                  ? "bg-teal-200 text-slate-950"
                  : "bg-white/10 text-white")
              }
            >
              {label}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 text-red-900 p-4">
            {error}
          </p>
        )}
        {!busy && !error && !rows.length && (
          <p>Belum ada permintaan di halaman ini.</p>
        )}
        {rows.map((row) => (
          <article
            key={row.id}
            className="station-card p-4 sm:p-5 mb-4 text-slate-900"
          >
            <div className="flex flex-wrap gap-2 justify-between text-sm text-teal-800">
              <strong>
                {row.category || "Siaran"} ·{" "}
                {row.status === "played" ? "Sudah diputar" : "Menunggu"}
              </strong>
              <time>
                {new Date(row.created_at).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}{" "}
                WIB
              </time>
            </div>
            <h2 className="mt-3 text-xl font-bold">{row.song_title}</h2>
            <p className="text-slate-600">Dari {row.name}</p>
            {row.message && (
              <p className="rounded-xl bg-slate-100 p-3 mt-3 whitespace-pre-wrap">
                {row.message}
              </p>
            )}
            <div className="mt-4 flex flex-col sm:flex-row gap-2">
              <button
                disabled={busy}
                className={button + " bg-teal-800 text-white"}
                onClick={() =>
                  load(
                    filter !== "all" && rows.length === 1
                      ? Math.max(0, offset - 50)
                      : offset,
                    row.status === "played" ? "pending" : "played",
                    row.id,
                  )
                }
              >
                {row.status === "played"
                  ? "Kembalikan ke antrean"
                  : "Tandai sudah diputar"}
              </button>
              <button
                disabled={busy}
                className={button + " bg-red-50 text-red-800"}
                onClick={() =>
                  load(
                    rows.length === 1 ? Math.max(0, offset - 50) : offset,
                    "delete",
                    row.id,
                  )
                }
              >
                Hapus
              </button>
            </div>
          </article>
        ))}
        <div className="flex flex-wrap justify-between gap-3">
          {offset > 0 && (
            <button
              className={button}
              disabled={busy}
              onClick={() => load(offset - 50)}
            >
              ← Sebelumnya
            </button>
          )}
          {offset + 50 < total && (
            <button
              className={button}
              disabled={busy}
              onClick={() => load(offset + 50)}
            >
              Selanjutnya →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
