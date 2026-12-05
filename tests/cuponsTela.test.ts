/**
 * Testes da interface de cupons (Etapa 08): regras do formulário, textos da tela e as duas chamadas novas à API
 * (consulta individual e edição). Os componentes React em si são verificados na tela (docs/evidencias/etapa-08/);
 * aqui ficam as regras puras que eles usam, que rodam com `npm test`.
 */
import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./helpers/alias-hooks.mjs", import.meta.url);

const form = await import("../src/lib/cuponsFormulario.ts");
const apres = await import("../src/lib/cuponsApresentacao.ts");
const client = await import("../src/lib/cuponsClient.ts");
const { ErroApi } = await import("../src/lib/apiClient.ts");

const cupom = {
  id: "11111111-1111-4111-8111-111111111111",
  codigo: "MAES15",
  percentual: 15,
  dataValidade: "2026-12-31",
  limiteUsos: 10,
  usosAtuais: 4,
  ativo: true,
  criadoEm: "2026-12-03T13:10:04.299401+00:00",
  status: "ativo" as const,
};

describe("Formulário de cupom — validação campo a campo", () => {
  it("valores corretos viram os dados da API (código em maiúsculas, números convertidos)", () => {
    const r = form.validarFormulario({ codigo: " maes15 ", percentual: "15", dataValidade: "2026-12-31", limiteUsos: "10", ativo: true });
    assert.equal(r.ok, true);
    if (r.ok) assert.deepEqual(r.dados, { codigo: "MAES15", percentual: 15, dataValidade: "2026-12-31", limiteUsos: 10, ativo: true });
  });

  it("validade e limite vazios significam 'sem validade' e 'sem limite' (null)", () => {
    const r = form.validarFormulario({ ...form.FORMULARIO_VAZIO, codigo: "A1" });
    assert.equal(r.ok, true);
    if (r.ok) {
      assert.equal(r.dados.dataValidade, null);
      assert.equal(r.dados.limiteUsos, null);
    }
  });

  it("cada campo inválido recebe a sua própria mensagem (todos de uma vez)", () => {
    const r = form.validarFormulario({ codigo: "", percentual: "150", dataValidade: "31/12/2026", limiteUsos: "0", ativo: true });
    assert.equal(r.ok, false);
    if (!r.ok) {
      assert.match(r.erros.codigo!, /obrigatório/);
      assert.match(r.erros.percentual!, /entre 1% e 99%/);
      assert.match(r.erros.dataValidade!, /inválida/);
      assert.match(r.erros.limiteUsos!, /maior que 0/);
    }
  });

  it("percentual com casa decimal ou texto não passa; o limite aceita só inteiro", () => {
    assert.equal(form.validarFormulario({ ...form.FORMULARIO_VAZIO, codigo: "A", percentual: "10.5" }).ok, false);
    assert.equal(form.validarFormulario({ ...form.FORMULARIO_VAZIO, codigo: "A", percentual: "abc" }).ok, false);
    assert.equal(form.validarFormulario({ ...form.FORMULARIO_VAZIO, codigo: "A", limiteUsos: "2.5" }).ok, false);
  });

  it("a mesma regra do servidor: código com mais de 30 caracteres é recusado", () => {
    const r = form.validarFormulario({ ...form.FORMULARIO_VAZIO, codigo: "A".repeat(31) });
    assert.equal(r.ok, false);
    if (!r.ok) assert.match(r.erros.codigo!, /no máximo 30/);
  });
});

describe("Formulário de cupom — preencher e comparar", () => {
  it("valoresDoCupom devolve o cupom como texto de formulário (null vira vazio)", () => {
    assert.deepEqual(form.valoresDoCupom(cupom), { codigo: "MAES15", percentual: "15", dataValidade: "2026-12-31", limiteUsos: "10", ativo: true });
    const sem = form.valoresDoCupom({ ...cupom, dataValidade: null, limiteUsos: null });
    assert.equal(sem.dataValidade, "");
    assert.equal(sem.limiteUsos, "");
  });

  it("formularioAlterado só é verdadeiro quando algum campo mudou", () => {
    const inicial = form.valoresDoCupom(cupom);
    assert.equal(form.formularioAlterado({ ...inicial }, inicial), false);
    assert.equal(form.formularioAlterado({ ...inicial, percentual: "20" }, inicial), true);
    assert.equal(form.formularioAlterado({ ...inicial, ativo: false }, inicial), true);
  });
});

describe("Textos da tela de cupons", () => {
  it("formatarData converte AAAA-MM-DD sem mudar o dia e avisa quando não há validade", () => {
    assert.equal(apres.formatarData("2026-12-31"), "31/12/2026");
    assert.equal(apres.formatarData("2026-01-01T00:00:00+00:00"), "01/01/2026");
    assert.equal(apres.formatarData(null), "Sem validade");
  });

  it("textoDeUsos e percentualDeUso: com limite e sem limite", () => {
    assert.equal(apres.textoDeUsos(cupom), "4 / 10");
    assert.equal(apres.textoDeUsos({ usosAtuais: 3, limiteUsos: null }), "3 (ilimitado)");
    assert.equal(apres.percentualDeUso(cupom), 40);
    assert.equal(apres.percentualDeUso({ usosAtuais: 3, limiteUsos: null }), null);
    assert.equal(apres.percentualDeUso({ usosAtuais: 12, limiteUsos: 10 }), 100);
  });

  it("todo status tem um rótulo em português", () => {
    assert.deepEqual(Object.values(apres.ROTULO_STATUS).sort(), ["Ativo", "Desativado", "Esgotado", "Expirado"]);
  });
});

describe("Cliente da API — consulta individual e edição", () => {
  const original = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = original;
  });
  const json = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json" } });

  it("obterCupom: GET /api/cupons/:id e devolve o cupom", async () => {
    const chamadas: { url: string; method?: string }[] = [];
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      chamadas.push({ url: String(url), method: init?.method });
      return json(200, { success: true, cupom });
    }) as typeof fetch;
    const c = await client.obterCupom(cupom.id);
    assert.equal(c.codigo, "MAES15");
    assert.deepEqual(chamadas[0], { url: `/api/cupons/${cupom.id}`, method: "GET" });
  });

  it("obterCupom: cupom inexistente vira ErroApi 404 com a mensagem do servidor", async () => {
    globalThis.fetch = (async () => json(404, { success: false, message: "Cupom não encontrado." })) as typeof fetch;
    await assert.rejects(client.obterCupom(cupom.id), (e: InstanceType<typeof ErroApi>) => e.status === 404 && e.message === "Cupom não encontrado.");
  });

  it("atualizarCupom: PUT com o cupom inteiro (inclui ativo) e devolve o cupom salvo", async () => {
    let corpo = "";
    let metodo = "";
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      corpo = String(init?.body);
      metodo = String(init?.method);
      return json(200, { success: true, message: "Cupom atualizado com sucesso.", cupom: { ...cupom, percentual: 25 } });
    }) as typeof fetch;
    const dados = { codigo: "MAES15", percentual: 25, dataValidade: "2026-12-31", limiteUsos: 10, ativo: true };
    const r = await client.atualizarCupom(cupom.id, dados);
    assert.equal(metodo, "PUT");
    assert.deepEqual(JSON.parse(corpo), dados);
    assert.equal(r.cupom.percentual, 25);
    assert.equal(r.message, "Cupom atualizado com sucesso.");
  });

  it("atualizarCupom: código repetido (409) e rede caída chegam como erro com mensagem para o usuário", async () => {
    globalThis.fetch = (async () => json(409, { success: false, message: "Já existe um cupom com o código \"X\"." })) as typeof fetch;
    await assert.rejects(client.atualizarCupom(cupom.id, { codigo: "X", percentual: 10, dataValidade: null, limiteUsos: null, ativo: true }), /Já existe/);
    globalThis.fetch = (async () => {
      throw new TypeError("offline");
    }) as typeof fetch;
    await assert.rejects(client.atualizarCupom(cupom.id, { codigo: "X", percentual: 10, dataValidade: null, limiteUsos: null, ativo: true }), /Sem conexão/);
  });
});
