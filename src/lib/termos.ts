import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Versão vigente do CONJUNTO de documentos de aceite: Termos de Uso e Contratação, Política de Privacidade,
 * TCLE de Telenutrição e Consentimento para dados da criança (textos em app/termos e lib/documentosLegais.ts).
 * AO ALTERAR O TEXTO DE QUALQUER UM, SUBA ESTA VERSÃO: todos os clientes voltam a ver a tela de aceite.
 */
export const TERMOS_VERSAO = "4.1";
export const TERMOS_DATA = "Dezembro de 2026";

export interface DadosAceite {
  email: string;
  versao: string;
  /** Consentimento para o tratamento dos dados pessoais e de saúde da criança (documento 4). */
  consentimentoSaude: boolean;
  /** Ciência e concordância com o TCLE de Telenutrição (documento 3). */
  tcleTelenutricao?: boolean;
  renovacaoAutomatica: boolean;
  origem: "checkout" | "app";
  ip?: string | null;
  userAgent?: string | null;
}

/**
 * Registra o aceite: uma linha imutável na trilha de auditoria (prova do consentimento, uma marcação por documento)
 * e, quando os QUATRO documentos foram aceitos, atualiza a situação atual no perfil.
 * O aceite feito só na compra (Termos + Política) fica na trilha, mas não libera o painel: o aceite completo é na primeira entrada.
 * Retorna false se a trilha não pôde ser gravada.
 */
export async function registrarAceite(admin: SupabaseClient, d: DadosAceite): Promise<boolean> {
  const linha = {
    user_email: d.email,
    versao: d.versao,
    termos: true,
    privacidade: true,
    consentimento_saude: d.consentimentoSaude,
    renovacao_automatica: d.renovacaoAutomatica,
    origem: d.origem,
    ip: d.ip || null,
    user_agent: d.userAgent ? d.userAgent.slice(0, 400) : null,
  };
  let { error } = await admin.from("aceites_termos").insert({ ...linha, tcle_telenutricao: Boolean(d.tcleTelenutricao) });
  if (error && /tcle_telenutricao/.test(error.message)) {
    // a migração 20261202 ainda não foi aplicada: grava sem a coluna nova para não travar o cliente
    console.error("ATENÇÃO: aplique a migração 20261202_aceite_tcle_telenutricao.sql (coluna tcle_telenutricao ausente).");
    ({ error } = await admin.from("aceites_termos").insert(linha));
  }
  if (error) {
    console.error("Falha ao registrar aceite dos termos:", error.message);
    return false;
  }

  if (!d.consentimentoSaude || !d.tcleTelenutricao) return true; // aceite parcial (compra): só a trilha
  const agora = new Date().toISOString();
  const { error: perfilErr } = await admin
    .from("profiles")
    .update({ termos_versao: d.versao, termos_aceito_em: agora, consentimento_saude_em: agora })
    .eq("email", d.email);
  if (perfilErr) console.error("Falha ao atualizar o aceite no perfil:", perfilErr.message);
  return true;
}

/** O cliente precisa ver a janela de aceite? (versão antiga/ausente ou sem consentimento de saúde) */
export function precisaAceitar(perfil: { termos_versao?: string | null; consentimento_saude_em?: string | null } | null | undefined): boolean {
  if (!perfil) return true;
  return perfil.termos_versao !== TERMOS_VERSAO || !perfil.consentimento_saude_em;
}
