/**
 * Validação das entradas do recurso /api/cupons (Etapa 06).
 * Funções puras: não conhecem HTTP nem banco, por isso são testadas isoladamente (tests/cupons.test.ts).
 * Os leitores de campo (lerCodigo, lerPercentual...) também são usados pelo formulário do navegador
 * (src/lib/cuponsFormulario.ts, Etapa 08): a mesma regra vale no cliente e no servidor.
 */
import { normalizarCodigoCupom } from "@/lib/cupons";

export const PERCENTUAL_MIN = 1;
export const PERCENTUAL_MAX = 99;
export const CODIGO_MAX = 30;

export interface DadosCupom {
  codigo: string;
  percentual: number;
  dataValidade: string | null;
  limiteUsos: number | null;
  ativo: boolean;
}

export type Validacao<T> = { ok: true; dados: T } | { ok: false; mensagem: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** O id do cupom é um UUID; qualquer outra coisa vira 400 (e não um erro 500 do Postgres). */
export function idDeCupomValido(id: unknown): id is string {
  return typeof id === "string" && UUID.test(id);
}

const vazio = (v: unknown) => v === undefined || v === null || v === "";

export function lerCodigo(v: unknown): Validacao<string> {
  const codigo = normalizarCodigoCupom(v);
  if (!codigo) return { ok: false, mensagem: "Código do cupom é obrigatório." };
  if (codigo.length > CODIGO_MAX) return { ok: false, mensagem: `O código do cupom pode ter no máximo ${CODIGO_MAX} caracteres.` };
  return { ok: true, dados: codigo };
}

export function lerPercentual(v: unknown): Validacao<number> {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  if (typeof n !== "number" || !Number.isInteger(n) || n < PERCENTUAL_MIN || n > PERCENTUAL_MAX) {
    return { ok: false, mensagem: `O percentual de desconto deve ser um número inteiro entre ${PERCENTUAL_MIN}% e ${PERCENTUAL_MAX}%.` };
  }
  return { ok: true, dados: n };
}

export function lerLimite(v: unknown): Validacao<number | null> {
  if (vazio(v)) return { ok: true, dados: null };
  const n = typeof v === "string" ? Number(v) : v;
  if (typeof n !== "number" || !Number.isInteger(n) || n < 1) {
    return { ok: false, mensagem: "O limite de usos deve ser um número inteiro maior que 0." };
  }
  return { ok: true, dados: n };
}

export function lerValidade(v: unknown): Validacao<string | null> {
  if (vazio(v)) return { ok: true, dados: null };
  const data = String(v).split("T")[0];
  const real = /^\d{4}-\d{2}-\d{2}$/.test(data) && new Date(`${data}T00:00:00Z`).toISOString().startsWith(data);
  return real ? { ok: true, dados: data } : { ok: false, mensagem: "Data de validade inválida. Use o formato AAAA-MM-DD." };
}

function lerAtivo(v: unknown): Validacao<boolean> {
  return typeof v === "boolean" ? { ok: true, dados: v } : { ok: false, mensagem: "O campo ativo deve ser verdadeiro ou falso." };
}

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** POST e PUT: o cupom inteiro. Só `codigo` e `percentual` são obrigatórios; `ativo` começa verdadeiro. */
export function validarCupomCompleto(entrada: unknown): Validacao<DadosCupom> {
  if (!ehObjeto(entrada)) return { ok: false, mensagem: "Envie os dados do cupom em JSON." };
  const codigo = lerCodigo(entrada.codigo);
  if (!codigo.ok) return codigo;
  const percentual = lerPercentual(entrada.percentual);
  if (!percentual.ok) return percentual;
  const limiteUsos = lerLimite(entrada.limiteUsos);
  if (!limiteUsos.ok) return limiteUsos;
  const dataValidade = lerValidade(entrada.dataValidade);
  if (!dataValidade.ok) return dataValidade;
  const ativo = entrada.ativo === undefined ? ({ ok: true, dados: true } as const) : lerAtivo(entrada.ativo);
  if (!ativo.ok) return ativo;
  return {
    ok: true,
    dados: { codigo: codigo.dados, percentual: percentual.dados, dataValidade: dataValidade.dados, limiteUsos: limiteUsos.dados, ativo: ativo.dados },
  };
}

/** PATCH: só os campos enviados. `usosAtuais` nunca é aceito (quem conta os usos é o checkout). */
export function validarCupomParcial(entrada: unknown): Validacao<Partial<DadosCupom>> {
  if (!ehObjeto(entrada)) return { ok: false, mensagem: "Envie os dados do cupom em JSON." };
  const alteracoes: Partial<DadosCupom> = {};
  if ("codigo" in entrada) {
    const r = lerCodigo(entrada.codigo);
    if (!r.ok) return r;
    alteracoes.codigo = r.dados;
  }
  if ("percentual" in entrada) {
    const r = lerPercentual(entrada.percentual);
    if (!r.ok) return r;
    alteracoes.percentual = r.dados;
  }
  if ("limiteUsos" in entrada) {
    const r = lerLimite(entrada.limiteUsos);
    if (!r.ok) return r;
    alteracoes.limiteUsos = r.dados;
  }
  if ("dataValidade" in entrada) {
    const r = lerValidade(entrada.dataValidade);
    if (!r.ok) return r;
    alteracoes.dataValidade = r.dados;
  }
  if ("ativo" in entrada) {
    const r = lerAtivo(entrada.ativo);
    if (!r.ok) return r;
    alteracoes.ativo = r.dados;
  }
  if (Object.keys(alteracoes).length === 0) return { ok: false, mensagem: "Nada para atualizar. Envie ao menos um campo válido." };
  return { ok: true, dados: alteracoes };
}

/** Converte os campos da API (camelCase) para as colunas da tabela `cupons`. */
export function paraColunas(d: Partial<DadosCupom>): Record<string, unknown> {
  const col: Record<string, unknown> = {};
  if (d.codigo !== undefined) col.codigo = d.codigo;
  if (d.percentual !== undefined) col.percentual = d.percentual;
  if (d.dataValidade !== undefined) col.data_validade = d.dataValidade;
  if (d.limiteUsos !== undefined) col.limite_usos = d.limiteUsos;
  if (d.ativo !== undefined) col.ativo = d.ativo;
  return col;
}
