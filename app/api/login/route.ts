import { NextResponse } from "next/server";

export function POST() {
  return NextResponse.json({ error: "Gunakan Sanity Studio untuk masuk." }, { status: 410 });
}
