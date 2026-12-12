import {
  APICallError,
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";

import { respostaDemo } from "@/lib/ia/demo";
import { ferramentas } from "@/lib/ia/ferramentas";
import { verificarLimite } from "@/lib/ia/limite";
import { obterConfiguracaoIA } from "@/lib/ia/modelo";
import { ehIdPersona, PERSONA_PADRAO, PERSONAS } from "@/lib/personas";

// Respostas com ferramentas podem levar alguns segundos a mais.
export const maxDuration = 60;

const MAXIMO_MENSAGENS = 60;
const MAXIMO_CARACTERES_POR_MENSAGEM = 8000;

function erroJson(mensagem: string, status: number) {
  return Response.json({ erro: mensagem }, { status });
}

function textoDaMensagem(mensagem: UIMessage | undefined) {
  return (mensagem?.parts ?? [])
    .map((parte) => (parte.type === "text" ? parte.text : ""))
    .join("");
}

/** Traduz erros técnicos do provedor de IA para algo que o usuário entende. */
function mensagemDeErroAmigavel(erro: unknown): string {
  console.error("[api/chat]", erro);

  if (APICallError.isInstance(erro)) {
    // O Gemini responde 400 (e não 401) para chave inválida, com "API_KEY_INVALID" no corpo
    const chaveRecusada =
      erro.statusCode === 401 || erro.statusCode === 403 || (erro.responseBody ?? "").includes("API_KEY_INVALID");
    if (chaveRecusada) {
      return "A chave de API foi recusada. Confira se ela foi copiada inteira para o .env.local e reinicie o servidor.";
    }

    switch (erro.statusCode) {
      case 400:
        return "A IA recusou o pedido (400). Se você mudou ADA_MODELO, confira se o nome do modelo está certo.";
      case 404:
        return "Modelo de IA não encontrado. Confira o valor de ADA_MODELO no .env.local.";
      case 429:
        return "O limite de uso do provedor de IA foi atingido (no plano gratuito do Gemini isso acontece rápido). Espere um minuto e tente de novo.";
      default:
        if (erro.statusCode && erro.statusCode >= 500) {
          return "O provedor de IA está instável agora. Tente de novo em instantes.";
        }
    }
  }

  return "Não consegui gerar a resposta. Tente de novo em instantes.";
}

export async function POST(requisicao: Request) {
  // 1. Limite de uso por IP (protege a sua chave quando o app estiver publicado)
  const ip = requisicao.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limite = verificarLimite(ip);
  if (!limite.permitido) {
    return erroJson(`Muitas mensagens seguidas. Tente de novo em ${limite.tenteEmSegundos}s.`, 429);
  }

  // 2. Lê e valida o corpo da requisição
  let corpo: { messages?: unknown; persona?: unknown };
  try {
    corpo = await requisicao.json();
  } catch {
    return erroJson("Corpo da requisição inválido.", 400);
  }

  if (!Array.isArray(corpo.messages) || corpo.messages.length === 0) {
    return erroJson("Nenhuma mensagem recebida.", 400);
  }
  const mensagens = corpo.messages as UIMessage[];
  if (mensagens.length > MAXIMO_MENSAGENS) {
    return erroJson("Esta conversa ficou longa demais. Comece uma nova conversa.", 413);
  }
  const ultimaMensagem = mensagens.at(-1);
  if (textoDaMensagem(ultimaMensagem).length > MAXIMO_CARACTERES_POR_MENSAGEM) {
    return erroJson(`Mensagem longa demais (máximo de ${MAXIMO_CARACTERES_POR_MENSAGEM} caracteres).`, 413);
  }

  const persona = PERSONAS[ehIdPersona(corpo.persona) ? corpo.persona : PERSONA_PADRAO];

  // 3. Sem chave configurada? Modo demo.
  const ia = obterConfiguracaoIA();
  if (ia.modo === "demo") {
    return respostaDemo(textoDaMensagem(ultimaMensagem));
  }

  // 4. Chama a IA de verdade, com ferramentas, e devolve a resposta aos poucos (streaming)
  let mensagensDoModelo;
  try {
    mensagensDoModelo = await convertToModelMessages(mensagens);
  } catch (erro) {
    console.error("[api/chat] mensagens inválidas", erro);
    return erroJson("O histórico desta conversa está corrompido. Comece uma nova conversa.", 400);
  }

  const resultado = streamText({
    model: ia.modelo,
    instructions: persona.instrucoes,
    messages: mensagensDoModelo,
    tools: ferramentas,
    stopWhen: isStepCount(5),
    maxOutputTokens: 2048,
    abortSignal: requisicao.signal,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: resultado.stream,
      onError: mensagemDeErroAmigavel,
      // os erros das ferramentas já são mensagens seguras, escritas em ferramentas.ts
      redactToolErrors: false,
    }),
  });
}
