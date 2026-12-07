/**
 * Testes do histórico dos cupons: quem criou/alterou/ativou/desativou/excluiu e onde o cupom foi usado.
 * Rodam o código REAL de src/lib/cuponsServico.ts e src/lib/cuponsHistorico.ts contra o banco em memória
 * (tests/helpers/fakes.ts), então não tocam no banco de produção. Rodam com `npm test`.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

import { bancoFalso, type OpcoesBancoFalso } from "./helpers/fakes.ts";

register("./helpers/alias-hooks.mjs", import.meta.url);

const servico = await import("../src/lib/cuponsServico.ts");
const hist = await import("../src/lib/cuponsHistorico.ts");
const apres = await import("../src/lib/cuponsApresentacao.ts");

const PADROES = {
  cupons: { usos_atuais: 0, created_at: "2026-12-01T10:00:00Z" },
  cupons_historico: { created_at: "2026-12-07T12:00:00Z" },
};
const novoBanco = (falhaEm?: OpcoesBancoFalso["falhaEm"]) =>
  bancoFalso({ cupons: [] }, { uuid: true, padroes: PADROES, falhaEm });
const NUTRI = "nutri@exemplo.com.br";

const criar = async (admin: unknown, dados: Record<string, unknown> = { codigo: "MAES15", percentual: 15, limiteUsos: 5 }) =>
  (await servico.criarCupom(admin as never, dados, NUTRI)).corpo.cupom as { id: string };

describe("Histórico do cupom — registro das ações da nutricionista", () => {
  it("criar grava o evento 'criado' com quem criou e o retrato do cupom", async () => {
    const { admin, tabelas } = novoBanco();
    const { id } = await criar(admin);
    assert.equal(tabelas.cupons_historico.length, 1);
    const l = tabelas.cupons_historico[0];
    assert.equal(l.cupom_id, id);
    assert.equal(l.codigo, "MAES15");
    assert.equal(l.evento, "criado");
    assert.equal(l.por, NUTRI);
    assert.deepEqual(l.detalhes, { percentual: 15, dataValidade: null, limiteUsos: 5, usosAtuais: 0, ativo: true });
  });

  it("alterar grava só o que mudou (de → para); alteração que não muda nada não registra", async () => {
    const { admin, tabelas } = novoBanco();
    const { id } = await criar(admin);
    await servico.atualizarCupom(admin as never, id, { percentual: 20, dataValidade: "2026-12-31" }, "PATCH", NUTRI);
    const alterado = tabelas.cupons_historico[1];
    assert.equal(alterado.evento, "alterado");
    assert.equal(alterado.por, NUTRI);
    assert.deepEqual(alterado.detalhes, {
      mudancas: { percentual: { de: 15, para: 20 }, dataValidade: { de: null, para: "2026-12-31" } },
    });
    await servico.atualizarCupom(admin as never, id, { percentual: 20 }, "PATCH", NUTRI); // igual ao que já está
    assert.equal(tabelas.cupons_historico.length, 2);
  });

  it("só trocar o 'ativo' vira 'desativado' / 'ativado'; PUT com vários campos vira 'alterado'", async () => {
    const { admin, tabelas } = novoBanco();
    const { id } = await criar(admin);
    await servico.atualizarCupom(admin as never, id, { ativo: false }, "PATCH", NUTRI);
    await servico.atualizarCupom(admin as never, id, { ativo: true }, "PATCH", NUTRI);
    await servico.atualizarCupom(admin as never, id, { codigo: "MAES15", percentual: 15, limiteUsos: 8, ativo: true }, "PUT", NUTRI);
    assert.deepEqual(
      tabelas.cupons_historico.map((l) => l.evento),
      ["criado", "desativado", "ativado", "alterado"]
    );
    assert.deepEqual((tabelas.cupons_historico[3].detalhes as { mudancas: unknown }).mudancas, { limiteUsos: { de: 5, para: 8 } });
  });

  it("excluir grava 'excluido' e o histórico do cupom apagado continua consultável", async () => {
    const { admin, tabelas } = novoBanco();
    const { id } = await criar(admin);
    await servico.excluirCupom(admin as never, id, NUTRI);
    assert.equal(tabelas.cupons.length, 0);
    const r = await servico.obterHistoricoDoCupom(admin as never, id);
    assert.equal(r.status, 200);
    const eventos = (r.corpo.historico as Array<{ evento: string }>).map((l) => l.evento).sort();
    assert.deepEqual(eventos, ["criado", "excluido"]);
  });

  it("sem informar quem agiu, registra 'sistema' (nunca fica sem autor)", async () => {
    const { admin, tabelas } = novoBanco();
    await servico.criarCupom(admin as never, { codigo: "A", percentual: 10 });
    assert.equal(tabelas.cupons_historico[0].por, "sistema");
  });
});

describe("Histórico do cupom — usos no checkout e consulta", () => {
  it("registra um uso sem dados do cliente e a consulta devolve do mais recente para o mais antigo", async () => {
    const { admin, tabelas } = novoBanco();
    const { id } = await criar(admin);
    await hist.registrarEvento(admin as never, {
      cupomId: id,
      codigo: "MAES15",
      evento: "usado",
      por: hist.POR_CHECKOUT,
      detalhes: { plano: "Anual", forma: "Pix", parcelas: 1, percentual: 15, valorFinal: 1700 },
    });
    tabelas.cupons_historico[0].created_at = "2026-12-05T10:00:00Z";
    tabelas.cupons_historico[1].created_at = "2026-12-06T10:00:00Z";

    const r = await servico.obterHistoricoDoCupom(admin as never, id);
    assert.equal(r.status, 200);
    assert.equal(r.corpo.disponivel, true);
    const linhas = r.corpo.historico as Array<{ evento: string; por: string; detalhes: Record<string, unknown>; criadoEm: string }>;
    assert.deepEqual(linhas.map((l) => l.evento), ["usado", "criado"]);
    assert.equal(linhas[0].por, "checkout");
    assert.equal(linhas[0].criadoEm, "2026-12-06T10:00:00Z");
    assert.deepEqual(Object.keys(linhas[0].detalhes).sort(), ["forma", "parcelas", "percentual", "plano", "valorFinal"]);
  });

  it("só devolve o histórico do cupom pedido e recusa id inválido (400)", async () => {
    const { admin } = novoBanco();
    const a = await criar(admin, { codigo: "A", percentual: 10 });
    await criar(admin, { codigo: "B", percentual: 10 });
    const r = await servico.obterHistoricoDoCupom(admin as never, a.id);
    assert.equal((r.corpo.historico as unknown[]).length, 1);
    assert.equal((await servico.obterHistoricoDoCupom(admin as never, "x")).status, 400);
  });
});

describe("Histórico do cupom — o log nunca atrapalha o cupom", () => {
  const semTabela = (tabela: string) => (tabela === "cupons_historico" ? { message: 'relation "cupons_historico" does not exist', code: "42P01" } : null);

  it("com a tabela ausente (migração pendente), criar/alterar/excluir continuam funcionando", async () => {
    const { admin, tabelas } = novoBanco((tabela) => semTabela(tabela));
    const { id } = await criar(admin);
    assert.equal((await servico.atualizarCupom(admin as never, id, { percentual: 30 }, "PATCH", NUTRI)).status, 200);
    assert.equal((await servico.excluirCupom(admin as never, id, NUTRI)).status, 200);
    assert.equal(tabelas.cupons.length, 0);
  });

  it("com a tabela ausente, a consulta avisa 'disponivel: false' em vez de dar erro", async () => {
    const { admin } = novoBanco((tabela) => semTabela(tabela));
    const { id } = await criar(admin);
    const r = await servico.obterHistoricoDoCupom(admin as never, id);
    assert.equal(r.status, 200);
    assert.equal(r.corpo.disponivel, false);
    assert.deepEqual(r.corpo.historico, []);
  });

  it("outro erro do banco na consulta vira 500 amigável; na gravação, não derruba a operação", async () => {
    const { admin } = novoBanco((tabela) => (tabela === "cupons_historico" ? { message: "falha qualquer", code: "XX000" } : null));
    const { id } = await criar(admin); // gravar o histórico falhou, mas o cupom foi criado
    const r = await servico.obterHistoricoDoCupom(admin as never, id);
    assert.equal(r.status, 500);
  });
});

describe("Histórico do cupom — textos da tela", () => {
  it("descreve cada tipo de evento em português, com quem fez e o que mudou", () => {
    const criado = apres.descreverEvento({
      evento: "criado",
      por: NUTRI,
      detalhes: { percentual: 15, dataValidade: "2026-12-31", limiteUsos: null },
    });
    assert.equal(criado.titulo, "Cupom criado");
    assert.deepEqual(criado.linhas, [`Por ${NUTRI}`, "15% de desconto · validade: 31/12/2026 · limite: sem limite"]);

    const alterado = apres.descreverEvento({
      evento: "alterado",
      por: NUTRI,
      detalhes: { mudancas: { percentual: { de: 15, para: 20 }, limiteUsos: { de: null, para: 8 }, ativo: { de: true, para: false } } },
    });
    assert.deepEqual(alterado.linhas, [`Por ${NUTRI}`, "Desconto: 15% → 20%", "Limite de usos: sem limite → 8", "Situação: Habilitado → Desativado"]);

    assert.equal(apres.descreverEvento({ evento: "ativado", por: NUTRI, detalhes: {} }).titulo, "Cupom ativado");
    assert.equal(apres.descreverEvento({ evento: "desativado", por: NUTRI, detalhes: {} }).titulo, "Cupom desativado");
    assert.deepEqual(apres.descreverEvento({ evento: "excluido", por: NUTRI, detalhes: { usosAtuais: 3 } }).linhas, [`Por ${NUTRI}`, "Tinha 3 uso(s) registrado(s)"]);

    const usado = apres.descreverEvento({
      evento: "usado",
      por: "checkout",
      detalhes: { plano: "Anual", forma: "Cartão de crédito", parcelas: 3, percentual: 15, valorFinal: 1800 },
    });
    assert.equal(usado.titulo, "Usado em uma compra");
    assert.match(usado.linhas[0], /^Plano Anual · Cartão de crédito · 3x · total R\$\s1\.800,00$/);
    assert.equal(usado.linhas[1], "15% de desconto aplicado");
  });

  it("mostra data e hora no horário de Brasília", () => {
    assert.equal(apres.formatarDataEHora("2026-12-07T17:32:10+00:00"), "07/12/2026 às 14:32");
    assert.equal(apres.formatarDataEHora("lixo"), "lixo");
  });
});

describe("Histórico do cupom — diferenças (função pura)", () => {
  const base = { id: "i", codigo: "A", percentual: 10, data_validade: "2026-12-31T00:00:00+00:00", limite_usos: null, usos_atuais: 0, ativo: true, created_at: "x" };

  it("compara só os campos editáveis e ignora usos_atuais e a hora da data", () => {
    const mudou = hist.diferencasDoCupom(base, { ...base, usos_atuais: 9, data_validade: "2026-12-31" });
    assert.deepEqual(mudou, {});
    assert.equal(hist.eventoDaAlteracao(mudou), null);
  });

  it("detecta troca de código e de percentual", () => {
    const mudou = hist.diferencasDoCupom(base, { ...base, codigo: "B", percentual: 12 });
    assert.deepEqual(mudou, { codigo: { de: "A", para: "B" }, percentual: { de: 10, para: 12 } });
    assert.equal(hist.eventoDaAlteracao(mudou), "alterado");
  });
});
