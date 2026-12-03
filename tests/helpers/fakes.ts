/**
 * Duplos de teste: banco em memória (com a parte da API do Supabase que o webhook usa) e Mercado Pago simulado.
 * Servem para provar regras que o ambiente de teste do Mercado Pago não consegue reproduzir
 * (estorno de assinatura, avisos repetidos ou adiantados, avisos perdidos).
 */
type Linha = Record<string, unknown>;

export interface OpcoesBancoFalso {
  /** ids gerados no insert são UUIDs (como no Postgres) em vez de números */
  uuid?: boolean;
  /** valores padrão das colunas, por tabela (como os DEFAULT do SQL) */
  padroes?: Record<string, Linha>;
  /** simula falha do banco: devolva o erro (com o código do Postgres) para a operação, ou null para seguir normal */
  falhaEm?: (tabela: string, op: string) => { message: string; code?: string } | null;
}

export function bancoFalso(tabelas: Record<string, Linha[]>, opcoes: OpcoesBancoFalso = {}) {
  let seq = 1000;
  const from = (tabela: string) => {
    tabelas[tabela] ||= [];
    const q: { op: "select" | "update" | "insert" | "delete"; dados: Linha | null; filtros: Array<(r: Linha) => boolean>; devolve: boolean } = {
      op: "select",
      dados: null,
      filtros: [],
      devolve: false,
    };
    const casa = (r: Linha) => q.filtros.every((f) => f(r));
    let ordem: { coluna: string; asc: boolean } | null = null;
    const executar = (): { data: Linha[] | null; error: { message: string; code?: string } | null } => {
      const falha = opcoes.falhaEm?.(tabela, q.op);
      if (falha) return { data: null, error: falha };
      const linhas = tabelas[tabela];
      if (q.op === "insert") {
        const lote = Array.isArray(q.dados) ? (q.dados as Linha[]) : [q.dados as Linha];
        const novas = lote.map((d) => ({ id: opcoes.uuid ? crypto.randomUUID() : seq++, ...(opcoes.padroes?.[tabela] || {}), ...d }));
        linhas.push(...novas);
        return { data: q.devolve ? novas.map((r) => ({ ...r })) : null, error: null };
      }
      if (q.op === "update") {
        const alvo = linhas.filter(casa);
        for (const r of alvo) Object.assign(r, q.dados);
        return { data: q.devolve ? alvo.map((r) => ({ ...r })) : null, error: null };
      }
      if (q.op === "delete") {
        tabelas[tabela] = linhas.filter((r) => !casa(r));
        return { data: null, error: null };
      }
      const achadas = linhas.filter(casa).map((r) => ({ ...r }));
      if (ordem) {
        const { coluna, asc } = ordem;
        achadas.sort((a, b) => (String(a[coluna] ?? "") < String(b[coluna] ?? "") ? -1 : 1) * (asc ? 1 : -1));
      }
      return { data: achadas, error: null };
    };
    const b: Record<string, unknown> = {
      select: () => {
        if (q.op === "update" || q.op === "insert") q.devolve = true;
        return b;
      },
      order: (coluna: string, o?: { ascending?: boolean }) => {
        ordem = { coluna, asc: o?.ascending !== false };
        return b;
      },
      ilike: (c: string, v: string) => {
        q.filtros.push((r) => String(r[c] ?? "").toLowerCase() === v.toLowerCase());
        return b;
      },
      update: (d: Linha) => {
        q.op = "update";
        q.dados = d;
        return b;
      },
      insert: (d: Linha) => {
        q.op = "insert";
        q.dados = d;
        return b;
      },
      delete: () => {
        q.op = "delete";
        return b;
      },
      eq: (c: string, v: unknown) => {
        q.filtros.push((r) => r[c] === v);
        return b;
      },
      lt: (c: string, v: string) => {
        q.filtros.push((r) => String(r[c] ?? "") < v);
        return b;
      },
      or: () => b, // a reserva de envio de e-mail: nos testes sempre libera
      not: () => b,
      is: () => b,
      limit: () => b,
      maybeSingle: async () => {
        const r = executar();
        return { data: r.data?.[0] ?? null, error: r.error };
      },
      single: async () => {
        const r = executar();
        if (r.error) return { data: null, error: r.error };
        return r.data?.[0] ? { data: r.data[0], error: null } : { data: null, error: { message: "0 linhas", code: "PGRST116" } };
      },
      then: (ok: (v: unknown) => unknown, err: (e: unknown) => unknown) => Promise.resolve(executar()).then(ok, err),
    };
    return b;
  };
  const convites: string[] = [];
  const admin = {
    from,
    auth: { admin: { inviteUserByEmail: async (email: string) => (convites.push(email), { error: null }) } },
  };
  return { admin, tabelas, convites };
}

export interface MercadoPagoFalso {
  ordens: Record<string, Linha>;
  cobrancas: Record<string, Linha>;
  assinaturas: Record<string, Linha>;
  chamadas: Array<{ metodo: string; url: string; corpo?: unknown }>;
  emails: Array<{ para: string; assunto: string }>;
  restaurar: () => void;
}

/** Substitui o fetch global: responde como o Mercado Pago (e o Resend) com os dados informados. */
export function mercadoPagoFalso(dados: Partial<Pick<MercadoPagoFalso, "ordens" | "cobrancas" | "assinaturas">>): MercadoPagoFalso {
  const original = globalThis.fetch;
  const mp: MercadoPagoFalso = {
    ordens: dados.ordens || {},
    cobrancas: dados.cobrancas || {},
    assinaturas: dados.assinaturas || {},
    chamadas: [],
    emails: [],
    restaurar: () => {
      globalThis.fetch = original;
    },
  };
  const resposta = (status: number, corpo: unknown) =>
    new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json" } });

  globalThis.fetch = (async (entrada: string | URL | Request, init?: RequestInit) => {
    const url = String(entrada instanceof Request ? entrada.url : entrada);
    const metodo = (init?.method || "GET").toUpperCase();
    const corpo = init?.body ? JSON.parse(String(init.body)) : undefined;

    if (url.startsWith("https://api.resend.com")) {
      mp.emails.push({ para: corpo.to[0], assunto: corpo.subject });
      return resposta(200, { id: "email-falso" });
    }
    mp.chamadas.push({ metodo, url: url.replace("https://api.mercadopago.com", ""), corpo });
    const rota = url.replace("https://api.mercadopago.com", "");
    let m: RegExpMatchArray | null;
    if ((m = rota.match(/^\/v1\/orders\/([^/]+)$/)) && metodo === "GET") return mp.ordens[m[1]] ? resposta(200, mp.ordens[m[1]]) : resposta(404, {});
    if ((m = rota.match(/^\/authorized_payments\/search\?preapproval_id=([^&]+)$/)) && metodo === "GET") {
      // como o Mercado Pago de verdade: a busca NÃO devolve o "id" da cobrança, só o pagamento
      const lista = Object.values(mp.cobrancas)
        .filter((c) => c.preapproval_id === decodeURIComponent(m![1]))
        .map((c) => {
          const { id: _id, ...resto } = c;
          void _id;
          return resto;
        });
      return resposta(200, { results: lista });
    }
    if ((m = rota.match(/^\/authorized_payments\/([^/]+)$/)) && metodo === "GET") return mp.cobrancas[m[1]] ? resposta(200, mp.cobrancas[m[1]]) : resposta(404, {});
    if ((m = rota.match(/^\/preapproval\/([^/]+)$/))) {
      const a = mp.assinaturas[m[1]];
      if (!a) return resposta(404, {});
      if (metodo === "PUT") {
        const novo = corpo as Linha;
        if (novo.status) a.status = novo.status;
        if (novo.auto_recurring) a.auto_recurring = { ...(a.auto_recurring as Linha), ...(novo.auto_recurring as Linha) };
      }
      return resposta(200, a);
    }
    return resposta(404, { message: "rota não simulada: " + rota });
  }) as typeof fetch;
  return mp;
}
