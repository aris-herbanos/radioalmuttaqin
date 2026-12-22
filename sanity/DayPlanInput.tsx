"use client";
import { useState } from "react";
import type { ArrayOfObjectsInputProps } from "sanity";
import { clock, dayPlan, week } from "../lib/dayPlan";
import { dayNames, jakartaDay, type Programme } from "../lib/schedule";

export default function DayPlanInput(props: ArrayOfObjectsInputProps) {
  const [day, setDay] = useState(() => jakartaDay(new Date()));
  const rows = (props.value ?? []) as Partial<Programme>[];
  const plan = dayPlan(rows, day);
  const conflicts = week.filter((d) =>
    dayPlan(rows, d).some((s) => s.indexes.length > 1),
  );
  function addProgramme() {
    const item = {
      _key: crypto.randomUUID().replaceAll("-", "").slice(0, 16),
      _type: "radioSchedule",
      day: day[0].toUpperCase() + day.slice(1),
      speaker: "Al Muttaqin Jepara",
      broadcastMode: "playlist_mp3",
    };
    props.onInsert({
      items: [item],
      position: "after",
      referenceItem: -1,
      open: true,
      skipInitialValue: true,
    });
  }
  return (
    <>
      <section
        style={{
          border: "1px solid #82938f66",
          borderRadius: 8,
          padding: 14,
          marginBottom: 16,
          fontSize: 14,
          lineHeight: 1.55,
        }}
      >
        <strong>Pratinjau jadwal • WIB</strong>
        <div className="plan-days" role="group" aria-label="Pilih hari">
          {week.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={day === d}
              onClick={() => setDay(d)}
            >
              {dayNames[d]}
            </button>
          ))}
        </div>
        {!props.readOnly && (
          <button type="button" className="plan-new" onClick={addProgramme}>
            + Tambah acara {dayNames[day]}
          </button>
        )}
        <p style={{ marginBottom: 10 }}>
          Ketuk nama acara untuk mengedit. Perubahan acara harian berlaku setiap
          hari.
        </p>
        {conflicts.length > 0 && (
          <p role="status">
            Periksa jadwal bertumpuk pada{" "}
            {conflicts.map((d) => dayNames[d]).join(", ")}. Acara khusus hari
            didahulukan, lalu jam mulai yang lebih akhir.
          </p>
        )}
        {plan.map(({ start, end, indexes }) => (
          <div key={start} className="plan-opening">
            <span
              style={{
                fontVariantNumeric: "tabular-nums",
                opacity: indexes.length ? 1 : 0.7,
              }}
            >
              {clock(start)}–{clock(end)}
            </span>
            <div style={{ overflowWrap: "anywhere" }}>
              {indexes.length > 1 && <strong>Bertumpuk</strong>}
              {!indexes.length && <span>Jeda</span>}
              {indexes.map((i) => {
                const row = rows[i];
                const key = row._key;
                return (
                  <button
                    type="button"
                    className="plan-open"
                    key={key || i}
                    disabled={!key}
                    onClick={() =>
                      key && props.onItemOpen([...props.path, { _key: key }])
                    }
                  >
                    <span>
                      {row.eventName || "Tanpa judul"}
                      <br />
                      <small>
                        {dayNames[row.day?.toLowerCase() || ""] ||
                          "Setiap hari"}
                      </small>
                    </span>
                    <span aria-hidden>›</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <p style={{ marginBottom: 0 }}>
          Pilih hari untuk meninjau draf. Daftar edit di bawah tetap memuat
          semua hari. Klik Publish untuk menayangkan perubahan.
        </p>
      </section>
      {props.renderDefault(props)}
    </>
  );
}
