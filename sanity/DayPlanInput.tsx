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
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            margin: "12px 0",
          }}
        >
          {week.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={day === d}
              onClick={() => setDay(d)}
              style={{
                background: day === d ? "#086652" : "transparent",
                color: day === d ? "white" : "inherit",
                border: "1px solid #82938f77",
                borderRadius: 6,
                padding: "6px 9px",
                cursor: "pointer",
              }}
            >
              {dayNames[d]}
            </button>
          ))}
        </div>
        {conflicts.length > 0 && (
          <p role="status">
            Periksa jadwal bertumpuk pada{" "}
            {conflicts.map((d) => dayNames[d]).join(", ")}. Acara khusus hari
            didahulukan, lalu jam mulai yang lebih akhir.
          </p>
        )}
        {plan.map(({ start, end, indexes }) => (
          <div
            key={start}
            style={{
              display: "grid",
              gridTemplateColumns: "105px 1fr",
              gap: 6,
              padding: "7px 0",
              borderTop: "1px solid #82938f44",
              opacity: indexes.length ? 1 : 0.7,
            }}
          >
            <span style={{ fontVariantNumeric: "tabular-nums" }}>
              {clock(start)}–{clock(end)}
            </span>
            <div style={{ overflowWrap: "anywhere" }}>
              {indexes.length > 1 && <strong>Bertumpuk · </strong>}
              {indexes
                .map((i) => rows[i].eventName || "Tanpa judul")
                .join(" / ") || "Jeda • tanpa acara"}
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
