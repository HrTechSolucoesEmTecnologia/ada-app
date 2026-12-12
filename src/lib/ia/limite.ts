import "server-only";

/**
 * Limite de uso simples por IP, guardado na memória do servidor.
 *
 * Quando a Ada for publicada, qualquer pessoa com o link pode usar a SUA chave de API.
 * Este limite evita que alguém dispare milhares de mensagens e acabe com sua cota.
 *
 * Limitação conhecida: na Vercel cada instância do servidor tem a própria memória,
 * então o limite é aproximado. Para algo à prova de abuso, use um banco (ex.: Upstash Redis).
 */

const JANELA_MS = 60_000;
// Variável vazia, com texto ou zero cai no padrão (15): um limite 0 bloquearia todo mundo
const limiteConfigurado = Number.parseInt(process.env.ADA_LIMITE_POR_MINUTO ?? "", 10);
const MAXIMO_POR_JANELA = limiteConfigurado > 0 ? limiteConfigurado : 15;

const pedidosPorIp = new Map<string, number[]>();

export function verificarLimite(ip: string): { permitido: true } | { permitido: false; tenteEmSegundos: number } {
  const agora = Date.now();
  const recentes = (pedidosPorIp.get(ip) ?? []).filter((momento) => agora - momento < JANELA_MS);

  if (recentes.length >= MAXIMO_POR_JANELA) {
    const tenteEmSegundos = Math.ceil((JANELA_MS - (agora - recentes[0])) / 1000);
    pedidosPorIp.set(ip, recentes);
    return { permitido: false, tenteEmSegundos };
  }

  recentes.push(agora);
  pedidosPorIp.set(ip, recentes);

  // faxina ocasional para a memória não crescer para sempre
  if (pedidosPorIp.size > 5000) {
    for (const [chave, momentos] of pedidosPorIp) {
      if (momentos.every((momento) => agora - momento >= JANELA_MS)) pedidosPorIp.delete(chave);
    }
  }

  return { permitido: true };
}
