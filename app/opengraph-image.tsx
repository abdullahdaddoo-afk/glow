import { ImageResponse } from "next/og";

export const alt =
  "GLOWRATIO — Discover your features. Unlock your potential. Join the Founding 1000 early access list.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0B0B0D",
          padding: "64px 72px",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background:
              "radial-gradient(60% 55% at 50% 0%, rgba(245,213,71,0.16), transparent 65%), radial-gradient(40% 40% at 85% 30%, rgba(245,213,71,0.08), transparent 70%)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: 8 }}>
            <span style={{ color: "#F5F5F2" }}>GLOW</span>
            <span style={{ color: "#F5D547" }}>RATIO</span>
          </div>
          <div
            style={{
              display: "flex",
              border: "1px solid rgba(245,213,71,0.35)",
              background: "rgba(245,213,71,0.08)",
              color: "#F5D547",
              borderRadius: 999,
              padding: "10px 20px",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: 3,
            }}
          >
            FOUNDING 1000 · EARLY ACCESS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 78,
              lineHeight: 1.02,
              fontWeight: 800,
              letterSpacing: -3,
              color: "#F5F5F2",
              maxWidth: 900,
            }}
          >
            Discover your features.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 78,
              lineHeight: 1.02,
              fontWeight: 800,
              letterSpacing: -3,
              color: "#F5D547",
              maxWidth: 950,
            }}
          >
            Unlock your potential.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 26,
              lineHeight: 1.4,
              color: "#A4A4AA",
              maxWidth: 860,
            }}
          >
            AI-powered facial analysis, personalized routines and progress tracking. Join the
            pre-launch waitlist.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 18, color: "#A4A4AA", letterSpacing: 2 }}>
            YOUR FEATURES. YOUR POTENTIAL.
          </div>
          <div
            style={{
              display: "flex",
              background: "#F5D547",
              color: "#0B0B0D",
              borderRadius: 999,
              padding: "16px 30px",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2,
            }}
          >
            CLAIM EARLY ACCESS
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
