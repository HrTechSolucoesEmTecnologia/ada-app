"use client";

import { useEffect, useRef, useState } from "react";

import { IconeEnviar, IconeParar } from "./Icones";

type Props = {
  ocupado: boolean;
  aoEnviar: (texto: string) => void;
  aoParar: () => void;
  focarAoAbrir?: boolean;
};

export function CaixaDeMensagem({ ocupado, aoEnviar, aoParar, focarAoAbrir }: Props) {
  const [texto, setTexto] = useState("");
  const campo = useRef<HTMLTextAreaElement>(null);

  // A caixa cresce conforme o texto, até um limite
  useEffect(() => {
    const el = campo.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [texto]);

  useEffect(() => {
    if (focarAoAbrir) campo.current?.focus();
  }, [focarAoAbrir]);

  function enviar() {
    const limpo = texto.trim();
    // Este "if" é o que impede mensagens duplicadas: enquanto a Ada responde, não envia de novo.
    if (!limpo || ocupado) return;
    aoEnviar(limpo);
    setTexto("");
  }

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        enviar();
      }}
      className="flex items-end gap-2 rounded-2xl border border-borda bg-painel p-2 shadow-sm transition focus-within:border-destaque"
    >
      <label htmlFor="mensagem" className="sr-only">
        Mensagem para a Ada
      </label>
      <textarea
        id="mensagem"
        ref={campo}
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        onKeyDown={(evento) => {
          // Enter envia, Shift+Enter quebra linha. isComposing evita enviar no meio de um acento.
          if (evento.key === "Enter" && !evento.shiftKey && !evento.nativeEvent.isComposing) {
            evento.preventDefault();
            enviar();
          }
        }}
        rows={1}
        maxLength={8000}
        placeholder="Pergunte qualquer coisa para a Ada…"
        className="max-h-[220px] min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[0.95rem] outline-none placeholder:text-suave"
      />
      {ocupado ? (
        <button
          type="button"
          onClick={aoParar}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-texto text-fundo transition hover:opacity-85"
          aria-label="Parar resposta"
          title="Parar resposta"
        >
          <IconeParar />
        </button>
      ) : (
        <button
          type="submit"
          disabled={!texto.trim()}
          className="gradiente-ada flex size-10 shrink-0 items-center justify-center rounded-xl text-white transition hover:opacity-90 disabled:opacity-35"
          aria-label="Enviar mensagem"
          title="Enviar (Enter)"
        >
          <IconeEnviar />
        </button>
      )}
    </form>
  );
}
