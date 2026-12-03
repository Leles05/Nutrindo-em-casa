/**
 * Cliente de API do navegador (Etapa 05): um único lugar para falar com as rotas /api/*.
 *
 * - usa a Fetch API com async/await (Promises);
 * - tem prazo máximo de espera (timeout) para a tela nunca ficar carregando para sempre;
 * - transforma TODO tipo de falha (rede caída, demora, resposta quebrada, erro do servidor) em um `ErroApi`
 *   com uma mensagem pronta para mostrar ao usuário. Quem chama só precisa de try/catch.
 *
 * O token de login é anexado e renovado por src/lib/authFetch.ts, que intercepta o `fetch` global.
 */

export type TipoErroApi = "rede" | "timeout" | "http" | "resposta";

export class ErroApi extends Error {
  readonly status: number;
  readonly tipo: TipoErroApi;

  constructor(mensagem: string, status: number, tipo: TipoErroApi) {
    super(mensagem);
    this.name = "ErroApi";
    this.status = status;
    this.tipo = tipo;
  }
}

export interface OpcoesRequisicao {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** objeto enviado como JSON */
  corpo?: unknown;
  /** milissegundos até desistir (padrão: 15 s) */
  timeoutMs?: number;
}

export const TIMEOUT_PADRAO_MS = 15_000;

/** Mensagem para quando o servidor não explicou o erro. */
export function mensagemPadraoDoStatus(status: number): string {
  if (status === 401) return "Sua sessão expirou. Entre novamente.";
  if (status === 403) return "Você não tem permissão para fazer isso.";
  if (status === 404) return "O item pedido não foi encontrado.";
  if (status === 429) return "Muitas tentativas. Aguarde alguns minutos e tente de novo.";
  if (status >= 500) return "O servidor teve um problema. Tente novamente em instantes.";
  return "Não foi possível concluir a operação.";
}

/**
 * Faz a requisição e devolve o JSON da resposta.
 * Lança `ErroApi` se a rede falhar, demorar demais, a resposta não for JSON ou o servidor recusar a operação
 * (status fora de 2xx, ou `success: false` no corpo).
 */
export async function requisitar<T = Record<string, unknown>>(url: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
  const { method = "GET", corpo, timeoutMs = TIMEOUT_PADRAO_MS } = opcoes;

  const controle = new AbortController();
  const relogio = setTimeout(() => controle.abort(), timeoutMs);

  let resposta: Response;
  try {
    resposta = await fetch(url, {
      method,
      headers: corpo !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      signal: controle.signal,
    });
  } catch (e) {
    if ((e as { name?: string })?.name === "AbortError") {
      throw new ErroApi("O servidor demorou demais para responder. Tente novamente.", 0, "timeout");
    }
    throw new ErroApi("Sem conexão com o servidor. Verifique sua internet e tente novamente.", 0, "rede");
  } finally {
    clearTimeout(relogio);
  }

  let dados: unknown = null;
  try {
    dados = await resposta.json();
  } catch {
    // corpo vazio ou que não é JSON: tratado abaixo
  }
  const corpoJson = dados && typeof dados === "object" ? (dados as { success?: boolean; message?: unknown }) : null;

  if (!resposta.ok || corpoJson?.success === false) {
    const mensagem = typeof corpoJson?.message === "string" && corpoJson.message ? corpoJson.message : mensagemPadraoDoStatus(resposta.status);
    throw new ErroApi(mensagem, resposta.status, "http");
  }
  if (!corpoJson) throw new ErroApi("O servidor enviou uma resposta que não consegui entender.", resposta.status, "resposta");
  return corpoJson as T;
}

/** Texto seguro para mostrar ao usuário a partir de qualquer erro capturado. */
export function mensagemDoErro(e: unknown): string {
  return e instanceof ErroApi ? e.message : "Algo deu errado. Tente novamente.";
}
