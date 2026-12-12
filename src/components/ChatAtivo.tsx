"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useRef } from "react";

import { atualizarConversa, tituloAPartirDoTexto, type Conversa } from "@/lib/conversas";
import { PERSONAS, type IdPersona } from "@/lib/personas";

import { CaixaDeMensagem } from "./CaixaDeMensagem";
import { IconeRepetir, LogoAda } from "./Icones";
import { Mensagem } from "./Mensagem";

/** A rota devolve {"erro": "..."} quando recusa um pedido. Aqui extraímos só o texto. */
function textoDoErro(erro: Error) {
  try {
    const dados = JSON.parse(erro.message) as { erro?: string };
    if (dados.erro) return dados.erro;
  } catch {
    // não era JSON
  }
  return erro.message || "Algo deu errado.";
}

export function ChatAtivo({ conversa }: { conversa: Conversa }) {
  const { messages, sendMessage, status, stop, error, regenerate, clearError } = useChat({
    id: conversa.id,
    messages: conversa.mensagens,
  });

  const persona = PERSONAS[conversa.persona];
  const ocupado = status === "submitted" || status === "streaming";

  // Salva a conversa no navegador sempre que a Ada termina de responder (ou dá erro)
  const ultimoSalvo = useRef(JSON.stringify(conversa.mensagens));
  const mensagensAtuais = useRef(messages);
  useEffect(() => {
    mensagensAtuais.current = messages;
    if (status !== "ready" && status !== "error") return;
    const serializado = JSON.stringify(messages);
    if (serializado === ultimoSalvo.current) return;
    ultimoSalvo.current = serializado;
    atualizarConversa(conversa.id, { mensagens: messages });
  }, [messages, status, conversa.id]);

  // Se a pessoa trocar de conversa no meio de uma resposta, salva o que já chegou
  useEffect(() => {
    const id = conversa.id;
    return () => {
      const serializado = JSON.stringify(mensagensAtuais.current);
      if (serializado !== ultimoSalvo.current) atualizarConversa(id, { mensagens: mensagensAtuais.current });
    };
  }, [conversa.id]);

  // Rola para o fim enquanto a resposta chega, a menos que a pessoa tenha subido para ler
  const areaDeRolagem = useRef<HTMLDivElement>(null);
  const grudadoNoFim = useRef(true);
  useEffect(() => {
    const el = areaDeRolagem.current;
    if (el && grudadoNoFim.current && messages.length > 0) el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  function enviar(texto: string) {
    if (ocupado) return;
    if (messages.length === 0) atualizarConversa(conversa.id, { titulo: tituloAPartirDoTexto(texto) });
    grudadoNoFim.current = true;
    void sendMessage({ text: texto }, { body: { persona: conversa.persona } });
  }

  function tentarDeNovo() {
    clearError();
    void regenerate({ body: { persona: conversa.persona } });
  }

  function trocarPersona(id: IdPersona) {
    atualizarConversa(conversa.id, { persona: id });
  }

  const vazia = messages.length === 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        ref={areaDeRolagem}
        onScroll={(evento) => {
          const el = evento.currentTarget;
          grudadoNoFim.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          {vazia ? (
            <BoasVindas personaAtual={conversa.persona} aoTrocarPersona={trocarPersona} aoEscolherSugestao={enviar} />
          ) : (
            <div className="space-y-6">
              {messages.map((mensagem, indice) => (
                <Mensagem
                  key={mensagem.id}
                  mensagem={mensagem}
                  digitando={ocupado && indice === messages.length - 1 && mensagem.role === "assistant"}
                />
              ))}
              {status === "submitted" && messages.at(-1)?.role === "user" && (
                <Mensagem mensagem={{ id: "pensando", role: "assistant", parts: [] }} digitando />
              )}
              {error && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-perigo/40 bg-perigo/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <span>{textoDoErro(error)}</span>
                  <button
                    type="button"
                    onClick={tentarDeNovo}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-borda bg-painel px-3 py-1.5 font-medium transition hover:bg-painel-2"
                  >
                    <IconeRepetir width={14} height={14} /> Tentar de novo
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-6">
        {!vazia && (
          <div className="mb-2 flex items-center justify-between gap-2 text-xs text-suave">
            <label className="flex items-center gap-1.5">
              <span className="sr-only">Persona</span>
              <span aria-hidden="true">{persona.emoji}</span>
              <select
                value={conversa.persona}
                onChange={(evento) => trocarPersona(evento.target.value as IdPersona)}
                className="cursor-pointer rounded-md bg-transparent py-0.5 pr-1 text-texto outline-none hover:bg-painel-2"
              >
                {Object.values(PERSONAS).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </label>
            {!ocupado && messages.at(-1)?.role === "assistant" && !error && (
              <button
                type="button"
                onClick={() => void regenerate({ body: { persona: conversa.persona } })}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 transition hover:bg-painel-2 hover:text-texto"
              >
                <IconeRepetir width={13} height={13} /> Gerar outra resposta
              </button>
            )}
          </div>
        )}
        <CaixaDeMensagem ocupado={ocupado} aoEnviar={enviar} aoParar={() => void stop()} focarAoAbrir />
        <p className="mt-2 text-center text-[0.7rem] text-suave">
          A Ada pode errar. Confira informações importantes.
        </p>
      </div>
    </div>
  );
}

function BoasVindas({
  personaAtual,
  aoTrocarPersona,
  aoEscolherSugestao,
}: {
  personaAtual: IdPersona;
  aoTrocarPersona: (id: IdPersona) => void;
  aoEscolherSugestao: (texto: string) => void;
}) {
  const persona = PERSONAS[personaAtual];
  return (
    <div className="flex flex-col items-center pt-6 text-center sm:pt-12">
      <LogoAda tamanho={56} />
      <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
        Oi, eu sou a <span className="texto-gradiente">Ada</span>.
      </h1>
      <p className="mt-2 max-w-md text-suave">
        Consulto o clima, faço contas exatas, pesquiso na Wikipédia e lembro das nossas conversas. Como você quer que eu
        te ajude?
      </p>

      <div className="mt-8 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
        {Object.values(PERSONAS).map((p) => {
          const ativa = p.id === personaAtual;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => aoTrocarPersona(p.id)}
              aria-pressed={ativa}
              className={`flex items-start gap-3 rounded-xl border p-3 text-left transition ${
                ativa ? "border-destaque bg-destaque/10" : "border-borda bg-painel hover:bg-painel-2"
              }`}
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {p.emoji}
              </span>
              <span>
                <span className="block text-sm font-medium">{p.nome}</span>
                <span className="block text-xs text-suave">{p.descricao}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex w-full flex-col gap-2">
        <p className="text-left text-xs font-medium tracking-wide text-suave uppercase">Experimente</p>
        {[...persona.sugestoes, "Vai chover amanhã em São Paulo? E quanto é 15% de R$ 2.340?"].map((sugestao) => (
          <button
            key={sugestao}
            type="button"
            onClick={() => aoEscolherSugestao(sugestao)}
            className="rounded-xl border border-borda bg-painel px-4 py-2.5 text-left text-sm transition hover:border-destaque hover:bg-painel-2"
          >
            {sugestao}
          </button>
        ))}
      </div>
    </div>
  );
}
