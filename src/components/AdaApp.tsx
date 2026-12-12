"use client";

import { useEffect, useState } from "react";

import { apagarConversa, criarConversa, garantirUmaConversa, useConversas, type Conversa } from "@/lib/conversas";
import { PERSONAS } from "@/lib/personas";

import { ChatAtivo } from "./ChatAtivo";
import { IconeFechar, IconeLixeira, IconeMais, IconeMenu, LogoAda } from "./Icones";

type StatusIA = { modo: "demo" } | { modo: "ia"; provedor: string; modelo: string } | null;

export function AdaApp() {
  const conversas = useConversas();
  const [idAtivo, setIdAtivo] = useState<string | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [statusIA, setStatusIA] = useState<StatusIA>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((resposta) => resposta.json())
      .then(setStatusIA)
      .catch(() => setStatusIA(null));
  }, []);

  // Garante que sempre exista uma conversa aberta
  const conversaAtiva: Conversa | undefined =
    conversas?.find((conversa) => conversa.id === idAtivo) ?? conversas?.[0];

  useEffect(() => {
    if (conversas && conversas.length === 0) garantirUmaConversa();
  }, [conversas]);

  function novaConversa() {
    // Reaproveita uma conversa vazia em vez de empilhar várias "Nova conversa"
    const vazia = conversas?.find((conversa) => conversa.mensagens.length === 0);
    setIdAtivo(vazia ? vazia.id : criarConversa(conversaAtiva?.persona).id);
    setMenuAberto(false);
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* Fundo escuro atrás do menu no celular */}
      {menuAberto && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() => setMenuAberto(false)}
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-borda bg-painel transition-transform md:static md:translate-x-0 ${
          menuAberto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <div className="flex items-center gap-2.5">
            <LogoAda tamanho={30} />
            <div className="leading-tight">
              <p className="font-semibold">Ada</p>
              <p className="text-xs text-suave">sua assistente de IA</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMenuAberto(false)}
            className="rounded-lg p-1.5 text-suave hover:bg-painel-2 md:hidden"
            aria-label="Fechar menu"
          >
            <IconeFechar />
          </button>
        </div>

        <div className="px-3">
          <button
            type="button"
            onClick={novaConversa}
            className="flex w-full items-center gap-2 rounded-xl border border-borda px-3 py-2 text-sm font-medium transition hover:bg-painel-2"
          >
            <IconeMais width={16} height={16} /> Nova conversa
          </button>
        </div>

        <nav className="mt-4 min-h-0 flex-1 overflow-y-auto px-3 pb-3" aria-label="Conversas">
          <p className="px-2 pb-1 text-xs font-medium tracking-wide text-suave uppercase">Conversas</p>
          <ul className="space-y-0.5">
            {conversas?.map((conversa) => (
              <ItemConversa
                key={conversa.id}
                conversa={conversa}
                ativa={conversa.id === conversaAtiva?.id}
                aoAbrir={() => {
                  setIdAtivo(conversa.id);
                  setMenuAberto(false);
                }}
              />
            ))}
          </ul>
        </nav>

        <div className="border-t border-borda px-4 py-3 text-xs text-suave">
          <SeloStatus status={statusIA} />
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-borda px-3 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setMenuAberto(true)}
            className="rounded-lg p-2 text-suave hover:bg-painel-2"
            aria-label="Abrir menu de conversas"
          >
            <IconeMenu />
          </button>
          <p className="truncate text-sm font-medium">{conversaAtiva?.titulo ?? "Ada"}</p>
          <button
            type="button"
            onClick={novaConversa}
            className="ml-auto rounded-lg p-2 text-suave hover:bg-painel-2"
            aria-label="Nova conversa"
          >
            <IconeMais />
          </button>
        </header>

        <div className="min-h-0 flex-1">
          {conversaAtiva ? (
            // key: ao trocar de conversa, o chat é recriado do zero com as mensagens certas
            <ChatAtivo key={conversaAtiva.id} conversa={conversaAtiva} />
          ) : (
            <div className="flex h-full items-center justify-center text-suave">Carregando…</div>
          )}
        </div>
      </main>
    </div>
  );
}

function ItemConversa({ conversa, ativa, aoAbrir }: { conversa: Conversa; ativa: boolean; aoAbrir: () => void }) {
  const [confirmando, setConfirmando] = useState(false);

  useEffect(() => {
    if (!confirmando) return;
    const temporizador = setTimeout(() => setConfirmando(false), 3000);
    return () => clearTimeout(temporizador);
  }, [confirmando]);

  return (
    <li className={`group flex items-center rounded-lg ${ativa ? "bg-painel-2" : "hover:bg-painel-2"}`}>
      <button
        type="button"
        onClick={aoAbrir}
        aria-current={ativa ? "page" : undefined}
        className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2 text-left text-sm"
      >
        <span aria-hidden="true">{PERSONAS[conversa.persona]?.emoji ?? "💬"}</span>
        <span className="truncate">{conversa.titulo}</span>
      </button>
      <button
        type="button"
        onClick={() => (confirmando ? apagarConversa(conversa.id) : setConfirmando(true))}
        className={`mr-1 shrink-0 rounded-md px-1.5 py-1 text-xs transition ${
          confirmando
            ? "bg-perigo text-white"
            : "text-suave hover:text-perigo md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
        }`}
        aria-label={confirmando ? "Confirmar: apagar conversa" : `Apagar conversa ${conversa.titulo}`}
      >
        {confirmando ? "Apagar?" : <IconeLixeira width={15} height={15} />}
      </button>
    </li>
  );
}

function SeloStatus({ status }: { status: StatusIA }) {
  if (!status) return <span>Verificando IA…</span>;
  if (status.modo === "demo") {
    return (
      <span className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-amber-500" /> Modo demo: configure uma chave de IA
      </span>
    );
  }
  return (
    <span className="flex items-center gap-2" title={`Provedor: ${status.provedor}`}>
      <span className="size-2 rounded-full bg-emerald-500" /> Conectada a <span className="font-mono">{status.modelo}</span>
    </span>
  );
}
