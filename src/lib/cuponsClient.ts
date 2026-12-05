/**
 * Operações de cupom vistas pelo navegador (Etapa 05).
 * Cada função é uma chamada assíncrona à API `/api/cupons` e devolve dados já tipados.
 * Em caso de falha elas lançam `ErroApi` (ver src/lib/apiClient.ts).
 */
import { requisitar } from "@/lib/apiClient";

export type StatusCupomPainel = "ativo" | "expirado" | "esgotado" | "desativado";

export interface CupomPainel {
  id: string;
  codigo: string;
  percentual: number;
  dataValidade: string | null;
  limiteUsos: number | null;
  usosAtuais: number;
  ativo: boolean;
  criadoEm: string;
  status: StatusCupomPainel;
}

export interface NovoCupom {
  codigo: string;
  percentual: number;
  dataValidade: string | null;
  limiteUsos: number | null;
}

/** Todos os campos editáveis de um cupom (o PUT substitui o cupom inteiro). */
export interface DadosDoCupom extends NovoCupom {
  ativo: boolean;
}

const BASE = "/api/cupons";

/** CONSULTA (painel da nutricionista): todos os cupons cadastrados. */
export async function listarCupons(): Promise<CupomPainel[]> {
  const r = await requisitar<{ cupons?: CupomPainel[] }>(BASE);
  return Array.isArray(r.cupons) ? r.cupons : [];
}

/** SUBMISSÃO: cria um cupom. Devolve o cupom criado e a mensagem de sucesso do servidor. */
export async function criarCupom(novo: NovoCupom): Promise<{ cupom?: CupomPainel; message?: string }> {
  return requisitar(BASE, { method: "POST", corpo: { ...novo, ativo: true } });
}

/** CONSULTA INDIVIDUAL: um cupom pelo id (GET /api/cupons/:id). */
export async function obterCupom(id: string): Promise<CupomPainel> {
  const r = await requisitar<{ cupom?: CupomPainel }>(`${BASE}/${encodeURIComponent(id)}`);
  if (!r.cupom) throw new Error("Resposta sem cupom");
  return r.cupom;
}

/** SUBMISSÃO: altera o cupom inteiro (PUT /api/cupons/:id). Devolve o cupom como ficou no banco. */
export async function atualizarCupom(id: string, dados: DadosDoCupom): Promise<{ cupom: CupomPainel; message?: string }> {
  const r = await requisitar<{ cupom?: CupomPainel; message?: string }>(`${BASE}/${encodeURIComponent(id)}`, { method: "PUT", corpo: dados });
  if (!r.cupom) throw new Error("Resposta sem cupom");
  return { cupom: r.cupom, message: r.message };
}

/** SUBMISSÃO: ativa ou desativa um cupom (PATCH /api/cupons/:id). */
export async function definirCupomAtivo(id: string, ativo: boolean): Promise<void> {
  await requisitar(`${BASE}/${encodeURIComponent(id)}`, { method: "PATCH", corpo: { ativo } });
}

/** SUBMISSÃO: exclui um cupom (DELETE /api/cupons/:id). */
export async function excluirCupom(id: string): Promise<void> {
  await requisitar(`${BASE}/${encodeURIComponent(id)}`, { method: "DELETE" });
}

/** CONSULTA (checkout, pública): confere se o código vale e devolve o percentual de desconto. */
export async function consultarCupomDoCheckout(codigo: string): Promise<{ codigo: string; percentual: number }> {
  const r = await requisitar<{ cupom?: { codigo: string; percentual: number | string } }>(`${BASE}?codigo=${encodeURIComponent(codigo)}`);
  if (!r.cupom) throw new Error("Resposta sem cupom");
  return { codigo: r.cupom.codigo, percentual: Number(r.cupom.percentual) };
}
