import "server-only";

import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

/**
 * Decide qual IA a Ada usa, olhando só as variáveis de ambiente (.env.local).
 *
 * Ordem de preferência:
 *   1. ANTHROPIC_API_KEY  → Claude (pago)
 *   2. GOOGLE_GENERATIVE_AI_API_KEY ou GEMINI_API_KEY → Gemini (tem plano gratuito)
 *   3. nenhuma chave      → modo demo (a Ada responde sem IA, para testar a interface)
 *
 * ADA_MODELO (opcional) troca o modelo sem mexer no código.
 */

export type ConfiguracaoIA =
  | { modo: "ia"; provedor: "anthropic" | "google"; nomeModelo: string; modelo: LanguageModel }
  | { modo: "demo" };

const MODELO_PADRAO_ANTHROPIC = "claude-haiku-5-5";
const MODELO_PADRAO_GOOGLE = "gemini-3.5-flash";

export function obterConfiguracaoIA(): ConfiguracaoIA {
  const modeloEscolhido = process.env.ADA_MODELO?.trim() || undefined;

  const chaveAnthropic = process.env.ANTHROPIC_API_KEY?.trim();
  if (chaveAnthropic) {
    const nomeModelo = modeloEscolhido ?? MODELO_PADRAO_ANTHROPIC;
    const anthropic = createAnthropic({ apiKey: chaveAnthropic });
    return { modo: "ia", provedor: "anthropic", nomeModelo, modelo: anthropic(nomeModelo) };
  }

  const chaveGoogle =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (chaveGoogle) {
    const nomeModelo = modeloEscolhido ?? MODELO_PADRAO_GOOGLE;
    const google = createGoogleGenerativeAI({ apiKey: chaveGoogle });
    return { modo: "ia", provedor: "google", nomeModelo, modelo: google(nomeModelo) };
  }

  return { modo: "demo" };
}
