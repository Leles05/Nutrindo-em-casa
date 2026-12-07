/**
 * Histórico (log) dos cupons: quem mexeu em cada cupom e onde ele foi usado.
 *
 * Cada fato vira uma linha na tabela `cupons_historico` (supabase/migrations/20261207_historico_de_cupons.sql):
 *   criado / alterado / ativado / desativado / excluido  -> ações da nutricionista no painel (`por` = e-mail dela)
 *   usado                                                -> compra concluída no checkout (`por` = "checkout")
 *
 * O registro é "de melhor esforço": se a gravação falhar (ou a tabela ainda não existir no banco), o erro vai para o
 * log do servidor e a operação principal (criar o cupom, concluir a compra) continua normalmente.
 * O histórico nunca guarda dados pessoais de cliente.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CupomRow } from "@/lib/cupons";

export type EventoCupom = "criado" | "alterado" | "ativado" | "desativado" | "excluido" | "usado";

export type DetalhesHistorico = Record<string, unknown>;

export interface EntradaHistorico {
  cupomId: string;
  codigo: string;
  evento: EventoCupom;
  /** E-mail de quem agiu, ou "checkout" para um uso. */
  por: string;
  detalhes?: DetalhesHistorico;
}

/** Linha do histórico como a API devolve para o painel. */
export interface LinhaHistorico {
  id: string;
  evento: EventoCupom;
  por: string;
  detalhes: DetalhesHistorico;
  criadoEm: string;
}

/** Valor de um campo antes e depois de uma alteração. */
export interface Diferenca {
  de: unknown;
  para: unknown;
}

export const POR_CHECKOUT = "checkout";

/** Campos do cupom que a nutricionista pode mudar, com o nome usado na API. */
const CAMPOS: Array<{ api: string; valor: (c: CupomRow) => unknown }> = [
  { api: "codigo", valor: (c) => c.codigo },
  { api: "percentual", valor: (c) => Number(c.percentual) },
  { api: "dataValidade", valor: (c) => (c.data_validade ? String(c.data_validade).split("T")[0] : null) },
  { api: "limiteUsos", valor: (c) => (c.limite_usos ? Number(c.limite_usos) : null) },
  { api: "ativo", valor: (c) => Boolean(c.ativo) },
];

/** O que mudou entre o cupom de antes e o de depois (só os campos que mudaram). Função pura. */
export function diferencasDoCupom(antes: CupomRow, depois: CupomRow): Record<string, Diferenca> {
  const mudou: Record<string, Diferenca> = {};
  for (const campo of CAMPOS) {
    const de = campo.valor(antes);
    const para = campo.valor(depois);
    if (de !== para) mudou[campo.api] = { de, para };
  }
  return mudou;
}

/**
 * Que evento uma alteração representa: só o `ativo` mudou → "ativado"/"desativado";
 * qualquer outra mudança → "alterado"; nada mudou → null (não vale registrar).
 */
export function eventoDaAlteracao(mudou: Record<string, Diferenca>): EventoCupom | null {
  const campos = Object.keys(mudou);
  if (campos.length === 0) return null;
  if (campos.length === 1 && campos[0] === "ativo") return mudou.ativo.para ? "ativado" : "desativado";
  return "alterado";
}

/** Retrato do cupom guardado na criação e na exclusão. */
export function retratoDoCupom(c: CupomRow): DetalhesHistorico {
  return {
    percentual: Number(c.percentual),
    dataValidade: c.data_validade ? String(c.data_validade).split("T")[0] : null,
    limiteUsos: c.limite_usos ? Number(c.limite_usos) : null,
    usosAtuais: Number(c.usos_atuais) || 0,
    ativo: Boolean(c.ativo),
  };
}

/** A tabela ainda não foi criada no banco (migração 20261207 pendente)? */
function tabelaAusente(e: { code?: string; message?: string } | null): boolean {
  const msg = e?.message || "";
  return e?.code === "42P01" || e?.code === "PGRST205" || (/cupons_historico/i.test(msg) && /exist|schema cache|find/i.test(msg));
}

/** Grava um fato no histórico. Nunca lança: falha vira só um aviso no log do servidor. */
export async function registrarEvento(admin: SupabaseClient, entrada: EntradaHistorico): Promise<void> {
  try {
    const { error } = await admin.from("cupons_historico").insert([
      {
        cupom_id: entrada.cupomId,
        codigo: entrada.codigo,
        evento: entrada.evento,
        por: entrada.por,
        detalhes: entrada.detalhes || {},
      },
    ]);
    if (error) {
      if (tabelaAusente(error)) {
        console.error("ATENÇÃO: aplique a migração 20261207_historico_de_cupons.sql (tabela cupons_historico ausente).");
      } else {
        console.error("Falha ao registrar o histórico do cupom:", error.message);
      }
    }
  } catch (e) {
    console.error("Falha ao registrar o histórico do cupom:", e instanceof Error ? e.message : e);
  }
}

interface LinhaDoBanco {
  id: string;
  evento: EventoCupom;
  por: string;
  detalhes: DetalhesHistorico | null;
  created_at: string;
}

/** Histórico de um cupom, do mais recente para o mais antigo. `disponivel: false` = a tabela ainda não existe. */
export async function listarHistorico(
  admin: SupabaseClient,
  cupomId: string
): Promise<{ linhas: LinhaHistorico[]; disponivel: boolean; falhou: boolean }> {
  const { data, error } = await admin
    .from("cupons_historico")
    .select("*")
    .eq("cupom_id", cupomId)
    .order("created_at", { ascending: false });
  if (error) {
    if (tabelaAusente(error)) return { linhas: [], disponivel: false, falhou: false };
    console.error("Erro ao ler o histórico do cupom:", error.message);
    return { linhas: [], disponivel: true, falhou: true };
  }
  const linhas = ((data as LinhaDoBanco[]) || []).map((l) => ({
    id: l.id,
    evento: l.evento,
    por: l.por,
    detalhes: l.detalhes || {},
    criadoEm: l.created_at,
  }));
  return { linhas, disponivel: true, falhou: false };
}
