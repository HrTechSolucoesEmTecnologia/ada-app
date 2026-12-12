"use client";

import { getToolName, isToolUIPart, type UIMessage } from "ai";

import { IconeFerramenta, LogoAda } from "./Icones";
import { BotaoCopiar, Markdown } from "./Markdown";

type Parte = UIMessage["parts"][number];
type ParteFerramenta = Extract<Parte, { toolCallId: string }>;

function descreverFerramenta(nome: string, entrada: unknown): string {
  const e = (entrada ?? {}) as Record<string, unknown>;
  switch (nome) {
    case "clima":
      return e.cidade ? `Clima em ${e.cidade}` : "Consultando o clima";
    case "calculadora":
      return e.expressao ? `Calculando ${e.expressao}` : "Calculando";
    case "dataHora":
      return "Data e hora atuais";
    case "wikipedia":
      return e.termo ? `Wikipédia: “${e.termo}”` : "Pesquisando na Wikipédia";
    default:
      return nome;
  }
}

function ChipFerramenta({ parte }: { parte: ParteFerramenta }) {
  const nome = getToolName(parte);
  const rotulo = descreverFerramenta(nome, parte.input);
  const rodando = parte.state === "input-streaming" || parte.state === "input-available";
  const falhou = parte.state === "output-error" || parte.state === "output-denied";

  return (
    <details className="group w-fit max-w-full rounded-xl border border-borda bg-painel-2 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-1.5 text-suave select-none">
        <IconeFerramenta width={14} height={14} className={rodando ? "animate-pulse text-destaque" : ""} />
        <span className={falhou ? "text-perigo" : "text-texto"}>{rotulo}</span>
        <span className="text-xs">
          {rodando ? "· usando ferramenta…" : falhou ? "· falhou" : "· pronto"}
        </span>
      </summary>
      <div className="border-t border-borda px-3 py-2 font-mono text-xs text-suave">
        <p className="mb-1 font-sans text-[0.7rem] tracking-wide uppercase">O que a IA pediu</p>
        <pre className="overflow-x-auto whitespace-pre-wrap">{JSON.stringify(parte.input, null, 2)}</pre>
        {parte.state === "output-available" && (
          <>
            <p className="mt-2 mb-1 font-sans text-[0.7rem] tracking-wide uppercase">O que a ferramenta devolveu</p>
            <pre className="max-h-60 overflow-auto whitespace-pre-wrap">{JSON.stringify(parte.output, null, 2)}</pre>
          </>
        )}
        {parte.state === "output-error" && <p className="mt-2 text-perigo">{parte.errorText}</p>}
      </div>
    </details>
  );
}

export function Mensagem({ mensagem, digitando }: { mensagem: UIMessage; digitando: boolean }) {
  const texto = mensagem.parts.map((parte) => (parte.type === "text" ? parte.text : "")).join("\n\n");

  if (mensagem.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-destaque px-4 py-2.5 whitespace-pre-wrap text-destaque-texto">
          {texto}
        </div>
      </div>
    );
  }

  const ultimaParteDeTexto = mensagem.parts.findLastIndex((parte) => parte.type === "text");

  return (
    <div className="group flex gap-3">
      <div className="pt-0.5">
        <LogoAda tamanho={28} />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        {mensagem.parts.map((parte, indice) => {
          if (parte.type === "text") {
            return (
              <div
                key={indice}
                className={`markdown ${digitando && indice === ultimaParteDeTexto ? "cursor-digitando" : ""}`}
              >
                <Markdown texto={parte.text} />
              </div>
            );
          }
          if (isToolUIPart(parte)) {
            return <ChipFerramenta key={parte.toolCallId} parte={parte} />;
          }
          return null;
        })}
        {digitando && ultimaParteDeTexto === -1 && (
          <div className="flex gap-1 py-2" aria-label="Ada está pensando">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-2 animate-bounce rounded-full bg-destaque"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </div>
        )}
        {!digitando && texto && (
          <div className="transition focus-within:opacity-100 md:opacity-0 md:group-hover:opacity-100">
            <BotaoCopiar texto={texto} rotulo="Copiar resposta" />
          </div>
        )}
      </div>
    </div>
  );
}
