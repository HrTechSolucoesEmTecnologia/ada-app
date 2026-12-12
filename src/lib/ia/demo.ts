import "server-only";

import { createUIMessageStream, createUIMessageStreamResponse, generateId } from "ai";

/**
 * Modo demo: quando não há nenhuma chave de API configurada, a Ada responde
 * com um texto fixo, digitado aos poucos (como uma IA de verdade faria).
 * Serve para testar a interface inteira sem gastar nada nem criar conta.
 */

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

export function respostaDemo(ultimaMensagem: string) {
  const texto = `**Modo demo** 🧪 (nenhuma chave de IA configurada)

Você escreveu: _"${ultimaMensagem.slice(0, 200)}"_

Para eu responder de verdade:

1. Gere uma chave **gratuita** em [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Crie o arquivo \`.env.local\` na raiz do projeto com:
   \`\`\`bash
   GOOGLE_GENERATIVE_AI_API_KEY=sua-chave-aqui
   \`\`\`
3. Pare o servidor (Ctrl+C) e rode \`npm run dev\` de novo.`;

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const id = generateId();
      writer.write({ type: "text-start", id });
      for (const pedaco of texto.match(/[\s\S]{1,6}/g) ?? []) {
        writer.write({ type: "text-delta", id, delta: pedaco });
        await esperar(12);
      }
      writer.write({ type: "text-end", id });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
