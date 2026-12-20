import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "HUMBOLDTIANA — Revista Internacional de Biodiversidad, Historia Natural y Ciencias de la Vida";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 56,
          background: "linear-gradient(135deg, #12281a 0%, #1a3824 55%, #0e1e14 100%)",
          color: "#f8f5ee",
          position: "relative",
        }}
      >
        {/* Doble marco dorado editorial */}
        <div
          style={{
            position: "absolute",
            inset: 22,
            border: "2px solid rgba(201,173,106,0.55)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 30,
            border: "1px solid rgba(201,173,106,0.22)",
            display: "flex",
          }}
        />

        {/* Cabecera */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "1px solid rgba(201,173,106,0.55)",
              borderRadius: 999,
              padding: "8px 20px",
              fontSize: 18,
              color: "#e6cf95",
              letterSpacing: 3,
            }}
          >
            REVISTA CIENTÍFICA · ACCESO ABIERTO · CC BY 4.0
          </div>
          <div style={{ fontSize: 18, color: "#adcbb4", letterSpacing: 2 }}>ES · PT · EN</div>
        </div>

        {/* Título central */}
        <div style={{ display: "flex", flexDirection: "column", zIndex: 1 }}>
          <div style={{ fontSize: 102, fontWeight: 700, letterSpacing: 10, lineHeight: 1.02, color: "#f8f5ee" }}>
            HUMBOLDTIANA
          </div>
          <div style={{ width: 120, height: 4, background: "#c9ad6a", marginTop: 22, marginBottom: 22 }} />
          <div style={{ fontSize: 32, color: "#d6e5d9", lineHeight: 1.3, maxWidth: 960 }}>
            Revista Internacional de Biodiversidad, Historia Natural y Ciencias de la Vida
          </div>
        </div>

        {/* Pie */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 1, borderTop: "1px solid rgba(255,255,255,0.14)", paddingTop: 20 }}>
          <div style={{ fontSize: 20, fontStyle: "italic", color: "#efe5c8" }}>
            «Documentando la diversidad de la vida, explorando sus patrones y comprendiendo sus conexiones.»
          </div>
          <div style={{ fontSize: 16, color: "#c9ad6a", letterSpacing: 2 }}>JATS · OAI-PMH · DARWIN CORE</div>
        </div>
      </div>
    ),
    size,
  );
}
