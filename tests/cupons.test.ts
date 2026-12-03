/**
 * Testes do recurso "cupom" (Etapas 06 e 07): validação das entradas, códigos HTTP e persistência.
 * Rodam o código REAL de src/lib/cuponsServico.ts contra um banco em memória (tests/helpers/fakes.ts),
 * então não tocam no banco de produção. Rodam com `npm test`.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

import { bancoFalso, type OpcoesBancoFalso } from "./helpers/fakes.ts";

register("./helpers/alias-hooks.mjs", import.meta.url);

const { validarCupomCompleto, validarCupomParcial, idDeCupomValido } = await import("../src/lib/cuponsValidacao.ts");
const servico = await import("../src/lib/cuponsServico.ts");

const PADROES = { cupons: { usos_atuais: 0, created_at: "2026-12-01T10:00:00Z" } };
const novoBanco = (cupons: Record<string, unknown>[] = [], falhaEm?: OpcoesBancoFalso["falhaEm"]) =>
  bancoFalso({ cupons }, { uuid: true, padroes: PADROES, falhaEm });
const UUID_QUALQUER = "00000000-0000-4000-8000-000000000000";

describe("Cupom — validação das entradas", () => {
  it("aceita um cupom completo e normaliza o código", () => {
    const r = validarCupomCompleto({ codigo: " maes15 ", percentual: "15", dataValidade: "2026-12-31T00:00:00Z", limiteUsos: 10 });
    assert.equal(r.ok, true);
    if (r.ok) assert.deepEqual(r.dados, { codigo: "MAES15", percentual: 15, dataValidade: "2026-12-31", limiteUsos: 10, ativo: true });
  });

  it("rejeita código vazio, percentual fora de 1–99, limite inválido, data inexistente e ativo que não é booleano", () => {
    const casos: Array<[Record<string, unknown>, RegExp]> = [
      [{ percentual: 10 }, /Código/],
      [{ codigo: "X", percentual: 0 }, /entre 1% e 99%/],
      [{ codigo: "X", percentual: 100 }, /entre 1% e 99%/],
      [{ codigo: "X", percentual: 10.5 }, /inteiro/],
      [{ codigo: "X", percentual: "abc" }, /inteiro/],
      [{ codigo: "X", percentual: 10, limiteUsos: 0 }, /maior que 0/],
      [{ codigo: "X", percentual: 10, dataValidade: "2026-02-31" }, /Data de validade/],
      [{ codigo: "X", percentual: 10, dataValidade: "amanhã" }, /Data de validade/],
      [{ codigo: "X", percentual: 10, ativo: "sim" }, /verdadeiro ou falso/],
      [{ codigo: "A".repeat(31), percentual: 10 }, /no máximo/],
    ];
    for (const [entrada, esperado] of casos) {
      const r = validarCupomCompleto(entrada);
      assert.equal(r.ok, false, JSON.stringify(entrada));
      if (!r.ok) assert.match(r.mensagem, esperado);
    }
    assert.equal(validarCupomCompleto(undefined).ok, false);
    assert.equal(validarCupomCompleto([1]).ok, false);
  });

  it("alteração parcial: só os campos enviados, e exige ao menos um", () => {
    const r = validarCupomParcial({ percentual: 20, usosAtuais: 999, qualquer: "coisa" });
    assert.equal(r.ok, true);
    if (r.ok) assert.deepEqual(r.dados, { percentual: 20 }); // usosAtuais e campos desconhecidos são ignorados
    const vazio = validarCupomParcial({ usosAtuais: 5 });
    assert.equal(vazio.ok, false);
    assert.equal(validarCupomParcial({ ativo: 1 }).ok, false);
    assert.equal(validarCupomParcial({ limiteUsos: null }).ok, true); // null = sem limite
  });

  it("o id precisa ser um UUID", () => {
    assert.equal(idDeCupomValido(UUID_QUALQUER), true);
    for (const ruim of ["1", "abc", "'; drop table cupons;--", "", undefined, 42]) assert.equal(idDeCupomValido(ruim), false);
  });
});

describe("Cupom — CRUD (códigos HTTP e persistência)", () => {
  it("POST cria (201) e o cupom fica gravado; GET lista e GET :id consulta", async () => {
    const { admin, tabelas } = novoBanco();
    const criado = await servico.criarCupom(admin as never, { codigo: "maes15", percentual: 15, limiteUsos: 5 });
    assert.equal(criado.status, 201);
    assert.equal(criado.corpo.success, true);
    assert.equal(tabelas.cupons.length, 1);
    assert.equal(tabelas.cupons[0].codigo, "MAES15");
    assert.equal(tabelas.cupons[0].limite_usos, 5);

    const id = (criado.corpo.cupom as { id: string }).id;
    const lista = await servico.listarCupons(admin as never);
    assert.equal(lista.status, 200);
    assert.equal(lista.corpo.total, 1);

    const um = await servico.obterCupom(admin as never, id);
    assert.equal(um.status, 200);
    assert.equal((um.corpo.cupom as { codigo: string }).codigo, "MAES15");
    assert.equal((um.corpo.cupom as { status: string }).status, "ativo");
  });

  it("a listagem vem do mais novo para o mais antigo", async () => {
    const { admin } = novoBanco([
      { id: "a", codigo: "VELHO", percentual: 10, ativo: true, usos_atuais: 0, created_at: "2026-01-01T00:00:00Z" },
      { id: "b", codigo: "NOVO", percentual: 10, ativo: true, usos_atuais: 0, created_at: "2026-06-01T00:00:00Z" },
    ]);
    const lista = await servico.listarCupons(admin as never);
    assert.deepEqual((lista.corpo.cupons as { codigo: string }[]).map((c) => c.codigo), ["NOVO", "VELHO"]);
  });

  it("POST com dados inválidos devolve 400 e não grava nada", async () => {
    const { admin, tabelas } = novoBanco();
    const r = await servico.criarCupom(admin as never, { codigo: "X", percentual: 150 });
    assert.equal(r.status, 400);
    assert.equal(r.corpo.success, false);
    assert.match(String(r.corpo.message), /entre 1% e 99%/);
    assert.equal(tabelas.cupons.length, 0);
  });

  it("POST com código repetido (mesmo em minúsculas) devolve 409", async () => {
    const { admin, tabelas } = novoBanco();
    await servico.criarCupom(admin as never, { codigo: "MAES15", percentual: 15 });
    const r = await servico.criarCupom(admin as never, { codigo: "maes15", percentual: 20 });
    assert.equal(r.status, 409);
    assert.equal(tabelas.cupons.length, 1);
  });

  it("GET :id com id inexistente devolve 404 e com id malformado devolve 400", async () => {
    const { admin } = novoBanco();
    assert.equal((await servico.obterCupom(admin as never, UUID_QUALQUER)).status, 404);
    assert.equal((await servico.obterCupom(admin as never, "nao-e-uuid")).status, 400);
  });

  it("PUT substitui o cupom inteiro (campos não enviados voltam ao padrão)", async () => {
    const { admin, tabelas } = novoBanco();
    const id = ((await servico.criarCupom(admin as never, { codigo: "A", percentual: 10, limiteUsos: 3, dataValidade: "2026-12-31" })).corpo.cupom as { id: string }).id;
    const r = await servico.atualizarCupom(admin as never, id, { codigo: "A", percentual: 25 }, "PUT");
    assert.equal(r.status, 200);
    assert.equal(tabelas.cupons[0].percentual, 25);
    assert.equal(tabelas.cupons[0].limite_usos, null);
    assert.equal(tabelas.cupons[0].data_validade, null);
  });

  it("PUT exige o cupom completo (400 sem percentual)", async () => {
    const { admin } = novoBanco();
    const id = ((await servico.criarCupom(admin as never, { codigo: "A", percentual: 10 })).corpo.cupom as { id: string }).id;
    assert.equal((await servico.atualizarCupom(admin as never, id, { codigo: "A" }, "PUT")).status, 400);
  });

  it("PATCH altera só o que foi enviado e não deixa mexer em usos_atuais", async () => {
    const { admin, tabelas } = novoBanco();
    const id = ((await servico.criarCupom(admin as never, { codigo: "A", percentual: 10, limiteUsos: 3 })).corpo.cupom as { id: string }).id;
    const r = await servico.atualizarCupom(admin as never, id, { ativo: false, usosAtuais: 99 }, "PATCH");
    assert.equal(r.status, 200);
    assert.equal(tabelas.cupons[0].ativo, false);
    assert.equal(tabelas.cupons[0].percentual, 10);
    assert.equal(tabelas.cupons[0].limite_usos, 3);
    assert.equal(tabelas.cupons[0].usos_atuais, 0);
    assert.equal((r.corpo.cupom as { status: string }).status, "desativado");
  });

  it("PATCH/PUT em cupom inexistente devolve 404; trocar o código para o de outro cupom devolve 409", async () => {
    const { admin } = novoBanco();
    assert.equal((await servico.atualizarCupom(admin as never, UUID_QUALQUER, { ativo: false }, "PATCH")).status, 404);
    await servico.criarCupom(admin as never, { codigo: "UM", percentual: 10 });
    const idDois = ((await servico.criarCupom(admin as never, { codigo: "DOIS", percentual: 10 })).corpo.cupom as { id: string }).id;
    assert.equal((await servico.atualizarCupom(admin as never, idDois, { codigo: "um" }, "PATCH")).status, 409);
    assert.equal((await servico.atualizarCupom(admin as never, idDois, { codigo: "dois" }, "PATCH")).status, 200); // o próprio código não conta como repetido
  });

  it("DELETE exclui (200), some da lista e uma segunda exclusão devolve 404", async () => {
    const { admin, tabelas } = novoBanco();
    const id = ((await servico.criarCupom(admin as never, { codigo: "A", percentual: 10 })).corpo.cupom as { id: string }).id;
    const r = await servico.excluirCupom(admin as never, id);
    assert.equal(r.status, 200);
    assert.equal(tabelas.cupons.length, 0);
    assert.equal((await servico.excluirCupom(admin as never, id)).status, 404);
    assert.equal((await servico.excluirCupom(admin as never, "x")).status, 400);
  });
});

describe("Cupom — erros de persistência", () => {
  const silenciar = () => {
    const original = console.error;
    console.error = () => {};
    return () => {
      console.error = original;
    };
  };

  it("falha genérica do banco vira 500 com mensagem amigável (sem vazar o erro técnico)", async () => {
    const restaurar = silenciar();
    try {
      const { admin } = novoBanco([], (tabela, op) => (op === "select" ? { message: "connection refused 10.0.0.5:5432" } : null));
      const r = await servico.listarCupons(admin as never);
      assert.equal(r.status, 500);
      assert.equal(r.corpo.success, false);
      assert.doesNotMatch(String(r.corpo.message), /10\.0\.0\.5|refused/);
    } finally {
      restaurar();
    }
  });

  it("violação de unicidade do banco (corrida entre dois cadastros) vira 409; violação de CHECK vira 400", async () => {
    const restaurar = silenciar();
    try {
      const unico = novoBanco([], (_t, op) => (op === "insert" ? { message: "duplicate key", code: "23505" } : null));
      assert.equal((await servico.criarCupom(unico.admin as never, { codigo: "A", percentual: 10 })).status, 409);
      const check = novoBanco([], (_t, op) => (op === "insert" ? { message: "check constraint", code: "23514" } : null));
      assert.equal((await servico.criarCupom(check.admin as never, { codigo: "A", percentual: 10 })).status, 400);
    } finally {
      restaurar();
    }
  });

  it("falha ao excluir: devolve 500 e o cupom continua no banco", async () => {
    const restaurar = silenciar();
    try {
      const { admin, tabelas } = novoBanco([{ id: UUID_QUALQUER, codigo: "A", percentual: 10, ativo: true, usos_atuais: 0 }], (_t, op) =>
        op === "delete" ? { message: "disk full" } : null
      );
      const r = await servico.excluirCupom(admin as never, UUID_QUALQUER);
      assert.equal(r.status, 500);
      assert.equal(tabelas.cupons.length, 1);
    } finally {
      restaurar();
    }
  });
});
