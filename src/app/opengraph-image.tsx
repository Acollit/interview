import { ImageResponse } from "next/og";

export const alt = "Собеседования — вопросы и тренажёр для Frontend-собеседований";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(900px 520px at 88% 0%, rgba(99,102,241,0.55), transparent 62%), radial-gradient(680px 420px at 0% 100%, rgba(245,158,11,0.25), transparent 64%), linear-gradient(180deg, #0e1122 0%, #121731 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "18px",
              background: "#ffffff",
              color: "#101323",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "34px",
              fontWeight: 800,
            }}
          >
            S
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "-0.02em" }}>INTERVIEW PREP</div>
            <div style={{ fontSize: "16px", letterSpacing: "0.22em", color: "#a5b4fc" }}>FRONTEND · REACT · NEXT.JS</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "74px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.035em",
            }}
          >
            <div>Frontend interview</div>
            <div>questions &amp; mock trainer</div>
          </div>
          <div style={{ fontSize: "28px", color: "#cbd5e1", lineHeight: 1.4 }}>
            80 questions · 10 topics · short and detailed answers
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", fontSize: "22px", color: "#e0e7ff" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "999px",
              padding: "12px 24px",
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.18)",
            }}
          >
            Personal progress
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "999px",
              padding: "12px 24px",
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.18)",
            }}
          >
            Favorites &amp; notes
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "999px",
              padding: "12px 24px",
              background: "rgba(245,158,11,0.18)",
              border: "1px solid rgba(245,158,11,0.35)",
              color: "#fde68a",
            }}
          >
            interview.acollit.ru
          </div>
        </div>
      </div>
    ),
    size,
  );
}
