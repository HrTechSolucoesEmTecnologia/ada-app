"use client";

import type { UIMessage } from "ai";
import { useSyncExternalStore } from "react";

import { PERSONA_PADRAO, type IdPersona } from "./personas";

/**
 * As conversas ficam salvas no navegador (localStorage).
 * Vantagem: não precisa de banco de dados nem de login.
 * Limitação: cada navegador tem as próprias conversas. (Banco de dados é assunto de outro módulo.)
 *
 * Este arquivo funciona como uma "lojinha" (store): guarda os dados, avisa quem estiver
 * ouvindo quando algo muda, e o React redesenha a tela sozinho via useSyncExternalStore.
 */

export type Conversa = {
  id: string;
  titulo: string;
  persona: IdPersona;
  mensagens: UIMessage[];
  criadaEm: number;
  atualizadaEm: number;
};

const CHAVE = "ada:conversas:v1";
const ouvintes = new Set<() => void>();
let cache: Conversa[] | null = null;

function ler(): Conversa[] {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    const lido = bruto ? (JSON.parse(bruto) as Conversa[]) : [];
    cache = Array.isArray(lido) ? lido : [];
  } catch {
    cache = [];
  }
  return cache;
}

function gravar(conversas: Conversa[]) {
  cache = conversas;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(conversas));
  } catch {
    // navegador em modo privado ou sem espaço: segue funcionando só na memória
  }
  ouvintes.forEach((avisar) => avisar());
}

function inscrever(avisar: () => void) {
  ouvintes.add(avisar);
  // sincroniza entre abas abertas do mesmo navegador
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === CHAVE) {
      cache = null;
      avisar();
    }
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(avisar);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

/** Lista de conversas, da mais recente para a mais antiga. `null` enquanto carrega. */
export function useConversas(): Conversa[] | null {
  return useSyncExternalStore(inscrever, ler, () => null);
}

export function criarConversa(persona: IdPersona = PERSONA_PADRAO): Conversa {
  const agora = Date.now();
  const nova: Conversa = {
    id: crypto.randomUUID(),
    titulo: "Nova conversa",
    persona,
    mensagens: [],
    criadaEm: agora,
    atualizadaEm: agora,
  };
  gravar([nova, ...ler()]);
  return nova;
}

/** Cria uma conversa só se não existir nenhuma (seguro mesmo se for chamado duas vezes). */
export function garantirUmaConversa() {
  if (ler().length === 0) criarConversa();
}

export function atualizarConversa(id: string, mudancas: Partial<Omit<Conversa, "id">>) {
  const conversas = ler();
  const atual = conversas.find((conversa) => conversa.id === id);
  if (!atual) return;
  const atualizada = { ...atual, ...mudancas, atualizadaEm: Date.now() };
  gravar([atualizada, ...conversas.filter((conversa) => conversa.id !== id)]);
}

export function apagarConversa(id: string) {
  gravar(ler().filter((conversa) => conversa.id !== id));
}

export function tituloAPartirDoTexto(texto: string) {
  const limpo = texto.replace(/\s+/g, " ").trim();
  return limpo.length > 48 ? `${limpo.slice(0, 45)}…` : limpo || "Nova conversa";
}
