import { ImageResponse } from "next/og";
import { createElement as h } from "react";
import { pages, type PageKey } from "@/lib/seo";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map((key) => ({ key }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (!Object.hasOwn(pages, key)) return new Response(null, { status: 404 });
  const lines = pages[key as PageKey][3].split("|");
  return new ImageResponse(
    h(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: 64,
          backgroundImage: "linear-gradient(125deg,#071c2c,#00685b)",
          color: "white",
          justifyContent: "space-between",
        },
      },
      h(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            fontSize: 26,
            color: "#99f6d4",
            letterSpacing: 4,
          },
        },
        h("div", {
          style: {
            width: 18,
            height: 18,
            background: "#6af1b4",
            borderRadius: 10,
            marginRight: 18,
          },
        }),
        key === "home"
          ? "RADIO ISLAM  /  JEPARA"
          : "RADIO SUARA AL MUTTAQIN  /  JEPARA",
      ),
      h(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            fontSize: key === "home" ? 108 : 90,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: -3,
          },
        },
        ...lines.map((line, i) =>
          h("div", { key: i, style: { color: i ? "#ffe4a3" : "white" } }, line),
        ),
      ),
      h(
        "div",
        {
          style: {
            display: "flex",
            fontSize: 30,
            borderTop: "2px solid #568781",
            paddingTop: 22,
          },
        },
        "radioalmuttaqin.com",
      ),
      h(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            position: "absolute",
            right: 74,
            top: 136,
            height: 340,
          },
        },
        ...[
          34, 76, 138, 86, 184, 294, 154, 92, 240, 320, 174, 110, 58, 118, 64,
          32,
        ].map((height, i) =>
          h("div", {
            key: i,
            style: {
              width: 10,
              marginLeft: 9,
              height,
              borderRadius: 8,
              background: i === 9 ? "#ffe4a3" : "#53c9aa",
            },
          }),
        ),
      ),
    ),
    { width: 1200, height: 630 },
  );
}
