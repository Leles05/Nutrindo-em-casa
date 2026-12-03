/**
 * Testes da comunicação assíncrona do navegador com a API (Etapa 05):
 * consulta, submissão, sucesso, erro de comunicação e erro do servidor.
 * Substituem o `fetch` global por um simulado; rodam com `npm test`.
 */
import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./helpers/alias-hooks.mjs", import.meta.url);

const { requisitar, ErroApi, mensagemDoErro, mensagemPadraoDoStatus } = await import("../src/lib/apiClient.ts");
const cupons = await import("../src/lib/cuponsClient.ts");

type Chamada = { url: string; method?: string; body?: string; headers?: HeadersInit };
const original = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = original;
});

/** fetch simulado: registra as chamadas e responde com o que o teste mandar. */
function simular(responder: (c: Chamada, sinal?: AbortSignal | null) => Promise<Response> | Response) {
  const chamadas: Chamada[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const c = { url: String(url), method: init?.method, body: init?.body as string | undefined, headers: init?.headers };
    chamadas.push(c);
    return responder(c, init?.signal);
  }) as typeof fetch;
  return chamadas;
}
const json = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json" } });

async function falha(promessa: Promise<unknown>) {
  try {
    await promessa;
  } catch (e) {
    return e as InstanceType<typeof ErroApi>;
  }
  assert.fail("era esperado um erro");
}

describe("requisitar — sucesso", () => {
  it("devolve o JSON da resposta e envia o corpo como JSON", async () => {
    const chamadas = simular(() => json(200, { success: true, valor: 7 }));
    const r = await requisitar<{ valor: number }>("/api/x", { method: "POST", corpo: { a: 1 } });
    assert.equal(r.valor, 7);
    assert.equal(chamadas[0].method, "POST");
    assert.equal(chamadas[0].body, '{"a":1}');
    assert.deepEqual(chamadas[0].headers, { "Content-Type": "application/json" });
  });

  it("GET não envia corpo nem cabeçalho de JSON", async () => {
    const chamadas = simular(() => json(200, { success: true }));
    await requisitar("/api/x");
    assert.equal(chamadas[0].method, "GET");
    assert.equal(chamadas[0].body, undefined);
    assert.equal(chamadas[0].headers, undefined);
  });
});

describe("requisitar — erros de comunicação e do servidor", () => {
  it("rede caída: ErroApi do tipo 'rede' com mensagem amigável", async () => {
    simular(() => Promise.reject(new TypeError("fetch failed")));
    const e = await falha(requisitar("/api/x"));
    assert.ok(e instanceof ErroApi);
    assert.equal(e.tipo, "rede");
    assert.match(e.message, /Sem conexão/);
  });

  it("servidor que demora: desiste no prazo e avisa (timeout)", async () => {
    simular(
      (_c, sinal) =>
        new Promise((_ok, recusar) => {
          sinal?.addEventListener("abort", () => recusar(Object.assign(new Error("abortado"), { name: "AbortError" })));
        })
    );
    const e = await falha(requisitar("/api/x", { timeoutMs: 20 }));
    assert.equal(e.tipo, "timeout");
    assert.match(e.message, /demorou demais/);
  });

  it("erro com mensagem do servidor (400/404/409): usa a mensagem que veio da API", async () => {
    simular(() => json(409, { success: false, message: "Já existe um cupom com esse código." }));
    const e = await falha(requisitar("/api/x", { method: "POST", corpo: {} }));
    assert.equal(e.status, 409);
    assert.equal(e.tipo, "http");
    assert.equal(e.message, "Já existe um cupom com esse código.");
  });

  it("erro sem mensagem: usa o texto padrão do status (401, 403, 429, 500)", async () => {
    for (const status of [401, 403, 429, 500, 503]) {
      simular(() => json(status, {}));
      const e = await falha(requisitar("/api/x"));
      assert.equal(e.message, mensagemPadraoDoStatus(status));
    }
    assert.match(mensagemPadraoDoStatus(401), /sessão expirou/);
    assert.match(mensagemPadraoDoStatus(500), /servidor teve um problema/);
  });

  it("status 200 mas success:false no corpo também é erro", async () => {
    simular(() => json(200, { success: false, message: "Recusado." }));
    assert.equal((await falha(requisitar("/api/x"))).message, "Recusado.");
  });

  it("resposta que não é JSON: erro 'resposta' (sucesso) ou mensagem do status (falha)", async () => {
    simular(() => new Response("<html>oops</html>", { status: 200 }));
    assert.equal((await falha(requisitar("/api/x"))).tipo, "resposta");
    simular(() => new Response("<html>bad gateway</html>", { status: 502 }));
    const e = await falha(requisitar("/api/x"));
    assert.equal(e.tipo, "http");
    assert.equal(e.message, mensagemPadraoDoStatus(502));
  });

  it("mensagemDoErro só mostra ErroApi; qualquer outro erro vira texto genérico (sem vazar detalhes)", () => {
    assert.equal(mensagemDoErro(new ErroApi("Oi", 400, "http")), "Oi");
    assert.equal(mensagemDoErro(new Error("stack interno")), "Algo deu errado. Tente novamente.");
  });
});

describe("Cupons no navegador — consulta e submissão", () => {
  it("listar: GET /api/cupons e devolve a lista", async () => {
    const chamadas = simular(() => json(200, { success: true, cupons: [{ id: "1", codigo: "A" }] }));
    const lista = await cupons.listarCupons();
    assert.equal(lista.length, 1);
    assert.equal(chamadas[0].url, "/api/cupons");
  });

  it("listar: resposta sem lista vira lista vazia (a tela não quebra)", async () => {
    simular(() => json(200, { success: true }));
    assert.deepEqual(await cupons.listarCupons(), []);
  });

  it("criar: POST com os dados e ativo:true", async () => {
    const chamadas = simular(() => json(200, { success: true, message: "Cupom A criado." }));
    const r = await cupons.criarCupom({ codigo: "A", percentual: 10, dataValidade: null, limiteUsos: 5 });
    assert.equal(r.message, "Cupom A criado.");
    assert.equal(chamadas[0].method, "POST");
    assert.deepEqual(JSON.parse(chamadas[0].body as string), { codigo: "A", percentual: 10, dataValidade: null, limiteUsos: 5, ativo: true });
  });

  it("ativar/desativar: PATCH /api/cupons/:id com {ativo}; excluir: DELETE /api/cupons/:id (id codificado)", async () => {
    const chamadas = simular(() => json(200, { success: true }));
    await cupons.definirCupomAtivo("abc", false);
    await cupons.excluirCupom("a b/c");
    assert.equal(chamadas[0].method, "PATCH");
    assert.equal(chamadas[0].url, "/api/cupons/abc");
    assert.deepEqual(JSON.parse(chamadas[0].body as string), { ativo: false });
    assert.equal(chamadas[1].method, "DELETE");
    assert.equal(chamadas[1].url, "/api/cupons/a%20b%2Fc");
  });

  it("checkout: codifica o código na URL e devolve o percentual como número", async () => {
    const chamadas = simular(() => json(200, { success: true, cupom: { codigo: "MAES15", percentual: "15" } }));
    const r = await cupons.consultarCupomDoCheckout("maes 15");
    assert.deepEqual(r, { codigo: "MAES15", percentual: 15 });
    assert.equal(chamadas[0].url, "/api/cupons?codigo=maes%2015");
  });

  it("checkout: cupom inválido mostra a mensagem do servidor; rede caída mostra aviso de conexão", async () => {
    simular(() => json(404, { success: false, message: "Cupom inválido ou não encontrado." }));
    assert.equal((await falha(cupons.consultarCupomDoCheckout("X"))).message, "Cupom inválido ou não encontrado.");
    simular(() => Promise.reject(new TypeError("offline")));
    assert.match((await falha(cupons.consultarCupomDoCheckout("X"))).message, /Sem conexão/);
  });
});
