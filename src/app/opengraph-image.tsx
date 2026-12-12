import { ImageResponse } from "next/og";

// Informações da imagem (o Next.js usa para montar as etiquetas Open Graph)
export const alt = "Ada, assistente de IA que consulta o clima, faz contas e pesquisa na Wikipédia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Gera a imagem de prévia que aparece ao compartilhar o link (WhatsApp, LinkedIn…)
export default function ImagemDePrevia() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #0b0b12 0%, #1d1442 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 110,
              height: 110,
              borderRadius: 30,
              background: "linear-gradient(135deg, #8b6dff, #22d3e6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 64,
              fontWeight: 700,
            }}
          >
            A
          </div>
          <div style={{ fontSize: 84, fontWeight: 700 }}>Ada</div>
        </div>
        <div style={{ display: "flex", fontSize: 46, marginTop: 44, maxWidth: 980, lineHeight: 1.25 }}>
          Assistente de IA que consulta o clima, faz contas e pesquisa na Wikipédia.
        </div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 36, color: "#b9b2e0" }}>
          Feita por Seu Nome · Next.js + IA
        </div>
      </div>
    ),
    { ...size },
  );
}
