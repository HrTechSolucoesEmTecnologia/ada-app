# Ada: sua assistente de IA

Projeto final do curso **Programador do Futuro**. Um assistente de IA completo, feito com Next.js, React e TypeScript:

- **Respostas em tempo real** (streaming), com Markdown e blocos de código com botão de copiar
- **Agente com ferramentas**: a IA decide sozinha quando consultar o clima (Open-Meteo), fazer contas exatas, ver data e hora ou pesquisar na Wikipédia, e a tela mostra o que ela pediu e o que recebeu
- **4 personas** (mentora de código, coach de carreira, parceira de estudos, modo criativo), cada uma com o próprio *system prompt*
- **Várias conversas** salvas no navegador, com título automático
- **Parar, tentar de novo e gerar outra resposta**
- **Funciona com Gemini (grátis) ou Claude**, e em **modo demo** sem nenhuma chave
- **Pronta para publicar**: limite de mensagens por visitante, validação de entrada, erros traduzidos para o usuário e a chave de API nunca vai para o navegador

## Como rodar

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
cp .env.example .env.local   # no Windows: copy .env.example .env.local
npm run dev
```

Abra http://localhost:3000.

No `.env.local`, preencha **uma** chave:

| Variável | Onde conseguir | Custo |
|---|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) | Grátis, com limite por minuto |
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) | Pago por uso |

Sem chave, a Ada roda em modo demo. Variáveis opcionais: `ADA_MODELO` (troca o modelo) e `ADA_LIMITE_POR_MINUTO` (padrão 15).

## Publicar na internet (Vercel)

1. Suba o projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. Em *Environment Variables*, adicione a mesma chave do `.env.local`.
4. Clique em *Deploy*. Pronto: você tem um link público.

## Mapa do código

```
src/
├── app/
│   ├── page.tsx              a página (só chama <AdaApp />)
│   ├── layout.tsx            HTML base, fontes, título
│   ├── globals.css           cores (claro/escuro) e estilo do Markdown
│   └── api/
│       ├── chat/route.ts     ★ o "cérebro": valida, escolhe persona, chama a IA com ferramentas
│       └── status/route.ts   diz para a tela qual IA está ligada
├── components/
│   ├── AdaApp.tsx            layout: barra lateral de conversas + chat
│   ├── ChatAtivo.tsx         ★ useChat: enviar, parar, repetir, salvar
│   ├── Mensagem.tsx          desenha texto e chamadas de ferramenta
│   ├── CaixaDeMensagem.tsx   campo de texto (Enter envia, bloqueia duplicados)
│   ├── Markdown.tsx          Markdown + blocos de código
│   └── Icones.tsx
└── lib/
    ├── personas.ts           ★ as 4 personalidades (system prompts)
    ├── conversas.ts          conversas salvas no localStorage
    └── ia/
        ├── modelo.ts         escolhe Claude, Gemini ou demo pelas variáveis de ambiente
        ├── ferramentas.ts    ★ clima, calculadora, data/hora, Wikipédia
        ├── calculadora.ts    calculadora segura (sem eval)
        ├── limite.ts         limite de mensagens por IP
        └── demo.ts           resposta do modo demo
```

Os arquivos marcados com ★ são os mais legais de estudar primeiro.

## Bugs da versão Python que esta versão resolve

| Problema antigo | Causa | Como ficou |
|---|---|---|
| A IA não respondia ("Ops, não consegui…") | Modelo Claude descontinuado e `except Exception` escondendo o erro real | Modelo configurável e erros traduzidos (chave inválida, limite atingido, modelo inexistente) |
| Mensagens disparadas várias vezes | Formulário HTML comum: cada clique durante a espera e cada F5 reenviava o POST | Envio via `fetch` com o botão bloqueado enquanto a Ada responde; F5 não reenvia nada |
| Mensagem do usuário ia duplicada para a IA | Era adicionada ao histórico e anexada de novo | O histórico é a única fonte |
| Erros ficavam salvos como resposta da Ada | O texto de erro era gravado no `historico.json` | Erros aparecem num aviso com "Tentar de novo" e não entram no histórico |
| Respostas cortadas no meio | `max_tokens=400` | 2048 tokens |
