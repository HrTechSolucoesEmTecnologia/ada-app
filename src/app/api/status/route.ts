import { connection } from "next/server";

import { obterConfiguracaoIA } from "@/lib/ia/modelo";

/** Diz para a interface qual IA está ligada (sem nunca expor a chave). */
export async function GET() {
  // Lê a configuração a cada visita, não só na hora do build
  await connection();
  const ia = obterConfiguracaoIA();
  if (ia.modo === "demo") return Response.json({ modo: "demo" });
  return Response.json({ modo: "ia", provedor: ia.provedor, modelo: ia.nomeModelo });
}
