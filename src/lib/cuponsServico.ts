/**
 * Serviço do recurso "cupom" (Etapas 06 e 07).
 *
 * É a camada entre a API e o banco:
 *   rota (HTTP, autenticação)  →  cuponsServico (regras + status HTTP)  →  tabela `cupons` (Supabase/PostgreSQL)
 * As rotas não conhecem SQL e o banco não conhece HTTP; trocar o banco mexe só neste arquivo.
 *
 * Quem criou, alterou, ativou, desativou ou excluiu um cupom fica no histórico (src/lib/cuponsHistorico.ts);
 * `ator` é o e-mail da nutricionista que fez a ação.
 *
 * Toda função devolve { status, corpo }. O corpo segue sempre o mesmo formato:
 *   sucesso:  { success: true,  ...dados }
 *   erro:     { success: false, message: "..." }
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { buscarCupom, cupomParaPainel, type CupomRow } from "@/lib/cupons";
import {
  diferencasDoCupom,
  eventoDaAlteracao,
  listarHistorico,
  registrarEvento,
  retratoDoCupom,
} from "@/lib/cuponsHistorico";
import {
  idDeCupomValido,
  paraColunas,
  validarCupomCompleto,
  validarCupomParcial,
} from "@/lib/cuponsValidacao";

export interface RespostaApi {
  status: number;
  corpo: Record<string, unknown>;
}

const erro = (status: number, message: string): RespostaApi => ({ status, corpo: { success: false, message } });
const ok = (corpo: Record<string, unknown>, status = 200): RespostaApi => ({ status, corpo: { success: true, ...corpo } });

const ID_INVALIDO = "ID do cupom inválido.";
const NAO_ENCONTRADO = "Cupom não encontrado.";

/** Erros de persistência: o detalhe técnico vai para o log do servidor; o cliente recebe uma mensagem amigável. */
function falhaDoBanco(contexto: string, e: { message?: string; code?: string } | null): RespostaApi {
  console.error(`Erro de persistência (${contexto}):`, e?.message);
  if (e?.code === "23505") return erro(409, "Já existe um cupom com esse código. Escolha outro código.");
  if (e?.code === "23514") return erro(400, "Os dados do cupom violam uma regra do banco (percentual ou limite fora do permitido).");
  return erro(500, `Erro ao ${contexto} no banco de dados.`);
}

async function buscarPorId(admin: SupabaseClient, id: string) {
  const { data, error } = await admin.from("cupons").select("*").eq("id", id).maybeSingle();
  return { cupom: (data as CupomRow) || null, error };
}

/** GET /api/cupons */
export async function listarCupons(admin: SupabaseClient): Promise<RespostaApi> {
  const { data, error } = await admin.from("cupons").select("*").order("created_at", { ascending: false });
  if (error) return falhaDoBanco("listar cupons", error);
  const cupons = (data as CupomRow[]).map(cupomParaPainel);
  return ok({ cupons, total: cupons.length });
}

/** GET /api/cupons/:id */
export async function obterCupom(admin: SupabaseClient, id: string): Promise<RespostaApi> {
  if (!idDeCupomValido(id)) return erro(400, ID_INVALIDO);
  const { cupom, error } = await buscarPorId(admin, id);
  if (error) return falhaDoBanco("consultar o cupom", error);
  if (!cupom) return erro(404, NAO_ENCONTRADO);
  return ok({ cupom: cupomParaPainel(cupom) });
}

/** POST /api/cupons */
export async function criarCupom(admin: SupabaseClient, entrada: unknown, ator = "sistema"): Promise<RespostaApi> {
  const v = validarCupomCompleto(entrada);
  if (!v.ok) return erro(400, v.mensagem);
  if (await buscarCupom(admin, v.dados.codigo)) {
    return erro(409, `Já existe um cupom com o código "${v.dados.codigo}". Escolha outro código.`);
  }
  const { data, error } = await admin.from("cupons").insert([paraColunas(v.dados)]).select().single();
  if (error || !data) return falhaDoBanco("salvar o cupom", error);
  await registrarEvento(admin, { cupomId: (data as CupomRow).id, codigo: (data as CupomRow).codigo, evento: "criado", por: ator, detalhes: retratoDoCupom(data as CupomRow) });
  const cupom = cupomParaPainel(data as CupomRow);
  return ok({ message: `Cupom ${cupom.codigo} (${cupom.percentual}%) criado com sucesso!`, cupom }, 201);
}

/** PUT /api/cupons/:id (substitui o cupom inteiro) e PATCH /api/cupons/:id (altera só os campos enviados) */
export async function atualizarCupom(
  admin: SupabaseClient,
  id: string,
  entrada: unknown,
  modo: "PUT" | "PATCH",
  ator = "sistema"
): Promise<RespostaApi> {
  if (!idDeCupomValido(id)) return erro(400, ID_INVALIDO);
  const v = modo === "PUT" ? validarCupomCompleto(entrada) : validarCupomParcial(entrada);
  if (!v.ok) return erro(400, v.mensagem);

  const { cupom: atual, error: erroBusca } = await buscarPorId(admin, id);
  if (erroBusca) return falhaDoBanco("consultar o cupom", erroBusca);
  if (!atual) return erro(404, NAO_ENCONTRADO);

  if (v.dados.codigo && v.dados.codigo.toUpperCase() !== atual.codigo.toUpperCase()) {
    const outro = await buscarCupom(admin, v.dados.codigo);
    if (outro && outro.id !== atual.id) return erro(409, `Já existe um cupom com o código "${v.dados.codigo}". Escolha outro código.`);
  }

  const { data, error } = await admin.from("cupons").update(paraColunas(v.dados)).eq("id", id).select().single();
  if (error || !data) return falhaDoBanco("atualizar o cupom", error);
  const mudou = diferencasDoCupom(atual, data as CupomRow);
  const evento = eventoDaAlteracao(mudou);
  if (evento) {
    await registrarEvento(admin, { cupomId: atual.id, codigo: (data as CupomRow).codigo, evento, por: ator, detalhes: { mudancas: mudou } });
  }
  return ok({ message: "Cupom atualizado com sucesso.", cupom: cupomParaPainel(data as CupomRow) });
}

/** DELETE /api/cupons/:id */
export async function excluirCupom(admin: SupabaseClient, id: string, ator = "sistema"): Promise<RespostaApi> {
  if (!idDeCupomValido(id)) return erro(400, ID_INVALIDO);
  const { cupom, error: erroBusca } = await buscarPorId(admin, id);
  if (erroBusca) return falhaDoBanco("consultar o cupom", erroBusca);
  if (!cupom) return erro(404, NAO_ENCONTRADO);
  const { error } = await admin.from("cupons").delete().eq("id", id);
  if (error) return falhaDoBanco("excluir o cupom", error);
  await registrarEvento(admin, { cupomId: cupom.id, codigo: cupom.codigo, evento: "excluido", por: ator, detalhes: retratoDoCupom(cupom) });
  return ok({ message: `Cupom ${cupom.codigo} excluído com sucesso.` });
}

/**
 * GET /api/cupons/:id/historico — quem mexeu no cupom e onde ele foi usado, do mais recente para o mais antigo.
 * Funciona também para um cupom já excluído (o histórico fica guardado). `disponivel: false` = tabela ainda não criada.
 */
export async function obterHistoricoDoCupom(admin: SupabaseClient, id: string): Promise<RespostaApi> {
  if (!idDeCupomValido(id)) return erro(400, ID_INVALIDO);
  const r = await listarHistorico(admin, id);
  if (r.falhou) return erro(500, "Erro ao consultar o histórico do cupom no banco de dados.");
  return ok({ historico: r.linhas, disponivel: r.disponivel });
}
