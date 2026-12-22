"use client";
import { set, unset, type StringInputProps } from "sanity";

export default function ClockInput(props: StringInputProps) {
  const end = props.path.at(-1) === "endTime";
  const midnight = props.value === "24:00";
  if (
    props.value &&
    !midnight &&
    !/^([01]?\d|2[0-3]):[0-5]\d$/.test(props.value)
  )
    return props.renderDefault(props);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <input
        {...props.elementProps}
        type="time"
        disabled={props.readOnly}
        value={midnight ? "00:00" : (props.value?.padStart(5, "0") ?? "")}
        style={{
          flex: "1 1 120px",
          minWidth: 0,
          minHeight: 44,
          border: "1px solid #82938f88",
          borderRadius: 9,
          padding: 8,
          color: "inherit",
          background: "transparent",
        }}
        onChange={(e) =>
          props.onChange(e.target.value ? set(e.target.value) : unset())
        }
      />
      {end && (
        <button
          type="button"
          className="plan-open"
          style={{
            width: "auto",
            background: midnight ? "#086652" : undefined,
            color: midnight ? "white" : undefined,
          }}
          disabled={props.readOnly}
          aria-pressed={midnight}
          onClick={() => props.onChange(set(midnight ? "00:00" : "24:00"))}
        >
          Akhir hari · 24:00
        </button>
      )}
    </div>
  );
}
