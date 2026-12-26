"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error("Global error", error);
  }, [error]);

  return (
    <html lang="ru">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f4f1ea",
          color: "#151821",
          fontFamily: "system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "32rem", textAlign: "center" }}>
          <p style={{ fontSize: "12px", letterSpacing: "0.18em", textTransform: "uppercase", color: "#4338ca", fontWeight: 700 }}>
            Собеседования
          </p>
          <h1 style={{ marginTop: "12px", fontSize: "32px", lineHeight: 1.15 }}>Сервис временно недоступен</h1>
          <p style={{ marginTop: "12px", color: "#5d6472", lineHeight: 1.7 }}>
            Произошла непредвиденная ошибка при загрузке приложения. Попробуйте обновить страницу через несколько
            секунд.
          </p>
          <button
            type="button"
            onClick={() => unstable_retry()}
            style={{
              marginTop: "24px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              border: 0,
              borderRadius: "9999px",
              background: "#4338ca",
              color: "#fff",
              padding: "12px 24px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Попробовать снова
          </button>
        </main>
      </body>
    </html>
  );
}
