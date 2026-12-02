/**
 * Testes do aceite dos documentos (Termos de Uso, Política de Privacidade, TCLE de Telenutrição e Consentimento da criança).
 * Rodam com `npm test`.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { bancoFalso } from "./helpers/fakes.ts";
import { precisaAceitar, registrarAceite, TERMOS_VERSAO } from "../src/lib/termos.ts";
import { DOCUMENTOS_ACEITE } from "../src/lib/documentosLegais.ts";

const base = { email: "ana@example.com", versao: TERMOS_VERSAO, renovacaoAutomatica: true, origem: "app" as const };

describe("Documentos de aceite", () => {
  it("são quatro, cada um com a sua página", () => {
    assert.deepEqual(
      DOCUMENTOS_ACEITE.map((d) => d.id),
      ["termos", "privacidade", "tcle", "consentimento"]
    );
    assert.equal(new Set(DOCUMENTOS_ACEITE.map((d) => d.href)).size, 4);
  });
});

describe("Registro do aceite", () => {
  it("aceite completo (os 4 documentos): grava a trilha e libera o painel", async () => {
    const { admin, tabelas } = bancoFalso({ aceites_termos: [], profiles: [{ email: base.email, termos_versao: "3.10", consentimento_saude_em: null }] });
    const ok = await registrarAceite(admin as never, { ...base, consentimentoSaude: true, tcleTelenutricao: true });
    assert.equal(ok, true);
    assert.equal(tabelas.aceites_termos.length, 1);
    assert.equal(tabelas.aceites_termos[0].tcle_telenutricao, true);
    assert.equal(tabelas.aceites_termos[0].consentimento_saude, true);
    assert.equal(tabelas.profiles[0].termos_versao, TERMOS_VERSAO);
    assert.equal(precisaAceitar(tabelas.profiles[0] as never), false);
  });

  it("aceite só da compra (Termos + Política): fica na trilha, mas NÃO libera o painel", async () => {
    const { admin, tabelas } = bancoFalso({ aceites_termos: [], profiles: [{ email: base.email, termos_versao: null, consentimento_saude_em: null }] });
    await registrarAceite(admin as never, { ...base, origem: "checkout", consentimentoSaude: false });
    assert.equal(tabelas.aceites_termos.length, 1);
    assert.equal(tabelas.profiles[0].termos_versao, null);
    assert.equal(precisaAceitar(tabelas.profiles[0] as never), true);
  });

  it("cliente que já aceitou uma versão antiga volta a ver a tela de aceite", () => {
    assert.equal(precisaAceitar({ termos_versao: "3.10", consentimento_saude_em: "2026-11-01T00:00:00Z" }), true);
    assert.equal(precisaAceitar({ termos_versao: TERMOS_VERSAO, consentimento_saude_em: "2026-12-02T00:00:00Z" }), false);
    assert.equal(precisaAceitar(null), true);
  });

  it("migração ainda não aplicada (sem a coluna do TCLE): grava mesmo assim, sem travar o cliente", async () => {
    const linhas: Record<string, unknown>[] = [];
    let tentativas = 0;
    const admin = {
      from(tabela: string) {
        return {
          insert: async (d: Record<string, unknown>) => {
            tentativas++;
            if ("tcle_telenutricao" in d) return { error: { message: "column aceites_termos.tcle_telenutricao does not exist" } };
            linhas.push(d);
            return { error: null };
          },
          update: () => ({ eq: async () => ({ error: null }) }),
          _: tabela,
        };
      },
    };
    const ok = await registrarAceite(admin as never, { ...base, consentimentoSaude: true, tcleTelenutricao: true });
    assert.equal(ok, true);
    assert.equal(tentativas, 2);
    assert.equal(linhas.length, 1);
  });
});
