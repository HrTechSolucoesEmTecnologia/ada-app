"use client";

import { isValidElement, useState, type ReactElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { IconeCheck, IconeCopiar } from "./Icones";

function textoDe(no: ReactNode): string {
  if (typeof no === "string" || typeof no === "number") return String(no);
  if (Array.isArray(no)) return no.map(textoDe).join("");
  if (isValidElement<{ children?: ReactNode }>(no)) return textoDe(no.props.children);
  return "";
}

export function BotaoCopiar({ texto, rotulo = "Copiar" }: { texto: string; rotulo?: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 1500);
        } catch {
          // sem permissão de área de transferência: não faz nada
        }
      }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-suave transition hover:bg-painel-2 hover:text-texto"
      aria-label={copiado ? "Copiado" : rotulo}
    >
      {copiado ? <IconeCheck width={14} height={14} /> : <IconeCopiar width={14} height={14} />}
      <span>{copiado ? "Copiado" : rotulo}</span>
    </button>
  );
}

function BlocoDeCodigo({ children }: { children?: ReactNode }) {
  const codigo = isValidElement(children) ? (children as ReactElement<{ className?: string; children?: ReactNode }>) : null;
  const linguagem = /language-([\w-]+)/.exec(codigo?.props.className ?? "")?.[1] ?? "código";
  const texto = textoDe(codigo?.props.children ?? children).replace(/\n$/, "");

  return (
    <div className="overflow-hidden rounded-xl border border-borda bg-codigo">
      <div className="flex items-center justify-between border-b border-borda px-3 py-1">
        <span className="font-mono text-xs text-suave">{linguagem}</span>
        <BotaoCopiar texto={texto} />
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[0.85em] leading-relaxed">
        <code>{texto}</code>
      </pre>
    </div>
  );
}

export function Markdown({ texto }: { texto: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        pre: BlocoDeCodigo,
        a: ({ children, href }) => (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ),
      }}
    >
      {texto}
    </ReactMarkdown>
  );
}
