/**
 * Calculadora segura: entende + - * / ^ %, parênteses, números decimais
 * e funções simples (raiz, sqrt, abs, round, floor, ceil).
 *
 * Por que não usar eval()? Porque eval executa QUALQUER código JavaScript.
 * Se a IA (ou alguém mal-intencionado) mandasse um código perigoso, ele rodaria no servidor.
 * Aqui a gente lê a expressão caractere por caractere e só aceita matemática.
 */

const FUNCOES: Record<string, (x: number) => number> = {
  raiz: Math.sqrt,
  sqrt: Math.sqrt,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
};

export function calcular(expressao: string): number {
  const texto = expressao.replace(/,/g, ".").replace(/\s+/g, "").replace(/[x×]/g, "*").replace(/÷/g, "/");
  let posicao = 0;

  function espiar() {
    return texto[posicao];
  }

  function erro(mensagem: string): never {
    throw new Error(`${mensagem} (posição ${posicao + 1} de "${expressao}")`);
  }

  // soma e subtração
  function expressaoCompleta(): number {
    let valor = termo();
    while (espiar() === "+" || espiar() === "-") {
      const operador = texto[posicao++];
      const direita = termo();
      valor = operador === "+" ? valor + direita : valor - direita;
    }
    return valor;
  }

  // multiplicação, divisão e resto
  function termo(): number {
    let valor = potencia();
    while (espiar() === "*" || espiar() === "/" || espiar() === "%") {
      const operador = texto[posicao++];
      const direita = potencia();
      if (operador === "*") valor *= direita;
      else if (operador === "/") {
        if (direita === 0) erro("Divisão por zero");
        valor /= direita;
      } else valor %= direita;
    }
    return valor;
  }

  // potência (associativa à direita: 2^3^2 = 2^9)
  function potencia(): number {
    const base = unario();
    if (espiar() === "^") {
      posicao++;
      return Math.pow(base, potencia());
    }
    return base;
  }

  function unario(): number {
    if (espiar() === "-") {
      posicao++;
      return -unario();
    }
    if (espiar() === "+") {
      posicao++;
      return unario();
    }
    return primario();
  }

  function primario(): number {
    if (espiar() === "(") {
      posicao++;
      const valor = expressaoCompleta();
      if (espiar() !== ")") erro("Faltou fechar parênteses");
      posicao++;
      return valor;
    }

    const nome = /^[a-z]+/i.exec(texto.slice(posicao))?.[0];
    if (nome) {
      const funcao = FUNCOES[nome.toLowerCase()];
      if (!funcao) erro(`Função desconhecida: ${nome}`);
      posicao += nome.length;
      if (espiar() !== "(") erro(`Use ${nome}(...)`);
      return funcao(primario());
    }

    const numero = /^\d+(\.\d+)?/.exec(texto.slice(posicao))?.[0];
    if (!numero) erro("Esperava um número");
    posicao += numero.length;
    return Number(numero);
  }

  if (!texto) erro("Expressão vazia");
  const resultado = expressaoCompleta();
  if (posicao < texto.length) erro(`Caractere inesperado "${texto[posicao]}"`);
  if (!Number.isFinite(resultado)) erro("O resultado não é um número finito");
  return resultado;
}
