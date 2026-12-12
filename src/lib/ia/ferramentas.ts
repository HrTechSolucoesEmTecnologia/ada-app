import "server-only";

import { tool } from "ai";
import { z } from "zod";

import { calcular } from "./calculadora";

/**
 * Ferramentas (tools) que a IA pode decidir usar sozinha.
 * A IA lê a "description" de cada uma para saber QUANDO usar,
 * e o "inputSchema" para saber COMO chamar.
 * O "execute" roda aqui no servidor, nunca no navegador.
 *
 * Todas usam serviços gratuitos e sem chave: Open-Meteo e Wikipédia.
 */

const CABECALHOS = { "User-Agent": "Ada/1.0 (projeto educacional do curso Programador do Futuro)" };
const TEMPO_LIMITE_MS = 8000;

async function buscarJson<T>(url: string): Promise<T> {
  const resposta = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(TEMPO_LIMITE_MS) });
  if (!resposta.ok) throw new Error(`O serviço respondeu com status ${resposta.status}`);
  return (await resposta.json()) as T;
}

const DESCRICAO_TEMPO: Record<number, string> = {
  0: "céu limpo",
  1: "predominantemente limpo",
  2: "parcialmente nublado",
  3: "nublado",
  45: "neblina",
  48: "neblina com geada",
  51: "garoa fraca",
  53: "garoa",
  55: "garoa forte",
  61: "chuva fraca",
  63: "chuva",
  65: "chuva forte",
  71: "neve fraca",
  73: "neve",
  75: "neve forte",
  80: "pancadas de chuva fracas",
  81: "pancadas de chuva",
  82: "pancadas de chuva fortes",
  95: "trovoadas",
  96: "trovoadas com granizo",
  99: "trovoadas fortes com granizo",
};

type RespostaGeocodificacao = {
  results?: { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone: string }[];
};

type RespostaPrevisao = {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[] };
};

type RespostaBuscaWikipedia = { query?: { search?: { title: string }[] } };
type RespostaResumoWikipedia = { title: string; extract?: string; content_urls?: { desktop?: { page?: string } } };

export const ferramentas = {
  clima: tool({
    description:
      "Consulta o clima atual e a previsão dos próximos dias de uma cidade. Use sempre que perguntarem sobre tempo, temperatura, chuva ou se vale levar guarda-chuva.",
    inputSchema: z.object({
      cidade: z.string().min(2).describe("Nome da cidade, por exemplo 'Recife' ou 'Lisboa'"),
    }),
    execute: async ({ cidade }) => {
      try {
        const geo = await buscarJson<RespostaGeocodificacao>(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt&format=json`,
        );
        const local = geo.results?.[0];
        if (!local) return { encontrado: false as const, cidade };

        const previsao = await buscarJson<RespostaPrevisao>(
          `https://api.open-meteo.com/v1/forecast?latitude=${local.latitude}&longitude=${local.longitude}` +
            "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code" +
            "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
            `&forecast_days=3&timezone=${encodeURIComponent(local.timezone)}`,
        );

        return {
          encontrado: true as const,
          local: [local.name, local.admin1, local.country].filter(Boolean).join(", "),
          agora: {
            temperatura: previsao.current.temperature_2m,
            sensacao: previsao.current.apparent_temperature,
            umidade: previsao.current.relative_humidity_2m,
            vento_kmh: previsao.current.wind_speed_10m,
            condicao: DESCRICAO_TEMPO[previsao.current.weather_code] ?? "condição desconhecida",
          },
          proximosDias: previsao.daily.time.map((dia, i) => ({
            dia,
            minima: previsao.daily.temperature_2m_min[i],
            maxima: previsao.daily.temperature_2m_max[i],
            chanceDeChuva: previsao.daily.precipitation_probability_max[i],
          })),
        };
      } catch (erro) {
        console.error("[ferramenta clima]", erro);
        throw new Error("O serviço de clima não respondeu agora.");
      }
    },
  }),

  calculadora: tool({
    description:
      "Faz contas exatas. Aceita + - * / ^ % parênteses e as funções raiz(), abs(), round(), floor(), ceil(). Use para qualquer cálculo, em vez de calcular de cabeça.",
    inputSchema: z.object({
      expressao: z.string().max(200).describe("Expressão matemática sem separador de milhar, por exemplo '(1500 * 1.12^3) - 200'"),
    }),
    execute: async ({ expressao }) => {
      return { expressao, resultado: calcular(expressao) };
    },
  }),

  dataHora: tool({
    description: "Informa a data e a hora atuais. Use quando perguntarem que dia é hoje, que horas são, ou para contar dias até uma data.",
    inputSchema: z.object({
      fusoHorario: z.string().default("America/Sao_Paulo").describe("Fuso horário IANA, por exemplo 'America/Sao_Paulo'"),
    }),
    execute: async ({ fusoHorario }) => {
      const agora = new Date();
      let fuso = fusoHorario;
      let formatado: string;
      try {
        formatado = agora.toLocaleString("pt-BR", { timeZone: fuso, dateStyle: "full", timeStyle: "short" });
      } catch {
        fuso = "America/Sao_Paulo";
        formatado = agora.toLocaleString("pt-BR", { timeZone: fuso, dateStyle: "full", timeStyle: "short" });
      }
      return { fusoHorario: fuso, agora: formatado, iso: agora.toISOString() };
    },
  }),

  wikipedia: tool({
    description:
      "Busca um resumo na Wikipédia em português. Use para fatos sobre pessoas, lugares, eventos históricos e conceitos, especialmente quando precisar de informação confiável ou recente.",
    inputSchema: z.object({
      termo: z.string().min(2).describe("O que pesquisar, por exemplo 'Ada Lovelace'"),
    }),
    execute: async ({ termo }) => {
      try {
        const busca = await buscarJson<RespostaBuscaWikipedia>(
          `https://pt.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=${encodeURIComponent(termo)}`,
        );
        const titulo = busca.query?.search?.[0]?.title;
        if (!titulo) return { encontrado: false as const, termo };

        const resumo = await buscarJson<RespostaResumoWikipedia>(
          `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titulo)}`,
        );
        return {
          encontrado: true as const,
          titulo: resumo.title,
          resumo: resumo.extract?.slice(0, 1500) ?? "",
          link: resumo.content_urls?.desktop?.page ?? `https://pt.wikipedia.org/wiki/${encodeURIComponent(titulo)}`,
        };
      } catch (erro) {
        console.error("[ferramenta wikipedia]", erro);
        throw new Error("A Wikipédia não respondeu agora.");
      }
    },
  }),
};
