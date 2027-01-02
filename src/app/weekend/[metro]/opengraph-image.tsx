import { ImageResponse } from "next/og";
import { getMetroBySlug } from "@/data/classifieds";

export const alt = "This Weekend";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ metro: string }> }) {
  const { metro: slug } = await params;
  const metro = getMetroBySlug(slug);
  const name = metro?.name || slug;

  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px",
        }}
      >
        <div
          style={{
            fontSize: 28,
            color: "rgba(255,255,255,0.6)",
            letterSpacing: "4px",
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          This Weekend
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: "white",
            textAlign: "center",
            lineHeight: 1.1,
            letterSpacing: "-2px",
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontSize: 24,
            color: "rgba(255,255,255,0.5)",
            marginTop: 24,
          }}
        >
          Events · Deals · Highlights — Jayoti
        </div>
      </div>
    ),
    { ...size }
  );
}
