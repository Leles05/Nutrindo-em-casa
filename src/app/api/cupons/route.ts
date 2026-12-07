import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { ehResposta, exigirNutri, ipDaRequisicao } from "@/lib/auth";
import { limitar } from "@/lib/rateLimit";
import { buscarCupom, mensagemDoStatus, statusDoCupom } from "@/lib/cupons";
import { criarCupom, listarCupons, type RespostaApi } from "@/lib/cuponsServico";

export const dynamic = "force-dynamic";

// Recurso "cupom" (Etapas 06/07):
//   /api/cupons        coleção: GET (lista, ou consulta pública ?codigo= do checkout) e POST
//   /api/cupons/[id]   item:    GET, PUT, PATCH e DELETE  (src/app/api/cupons/[id]/route.ts)
// A regra de cada operação fica em src/lib/cuponsServico.ts; aqui só entram autenticação e HTTP.

const json = (r: RespostaApi) => {
  // 201 Created aponta para o novo recurso (cabeçalho Location)
  const cupom = r.corpo.cupom as { id?: string } | undefined;
  const headers = r.status === 201 && cupom?.id ? { Location: `/api/cupons/${cupom.id}` } : undefined;
  return NextResponse.json(r.corpo, { status: r.status, headers });
};

/** Lê o corpo JSON; corpo ausente ou quebrado vira `undefined` (a validação responde 400). */
async function lerJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

const naoConfigurado = () =>
  NextResponse.json({ success: false, message: "Banco de dados não configurado." }, { status: 503 });

// GET /api/cupons?codigo=XYZ  -> valida um cupom no checkout (público, com limite de tentativas)
// GET /api/cupons             -> lista completa (somente nutricionista)
export async function GET(request: Request) {
  try {
    if (!isSupabaseConfigured()) return naoConfigurado();
    const { searchParams } = new URL(request.url);
    const codigoQuery = searchParams.get("codigo");
    const supabaseAdmin = getSupabaseAdmin();

    if (codigoQuery) {
      // Evita adivinhação de códigos por força bruta
      const rl = limitar(`cupom:${ipDaRequisicao(request)}`, 20, 10 * 60 * 1000);
      if (!rl.permitido) {
        return NextResponse.json(
          { success: false, message: "Muitas tentativas. Aguarde alguns minutos." },
          { status: 429 }
        );
      }

      const cupom = await buscarCupom(supabaseAdmin, codigoQuery);
      if (!cupom) {
        return NextResponse.json({ success: false, message: "Cupom inválido ou não encontrado." }, { status: 404 });
      }

      const status = statusDoCupom(cupom);
      if (status !== "ativo") {
        return NextResponse.json({ success: false, message: mensagemDoStatus(cupom, status) }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        cupom: {
          id: cupom.id,
          codigo: cupom.codigo,
          percentual: cupom.percentual,
          dataValidade: cupom.data_validade,
          limiteUsos: cupom.limite_usos,
          usosAtuais: cupom.usos_atuais,
          ativo: cupom.ativo,
        },
      });
    }

    // Listagem completa: painel da nutricionista
    const ctx = await exigirNutri(request);
    if (ehResposta(ctx)) return ctx;
    return json(await listarCupons(supabaseAdmin));
  } catch (err) {
    console.error("Erro inesperado em GET /api/cupons:", err);
    return NextResponse.json({ success: false, message: "Erro interno" }, { status: 500 });
  }
}

// POST /api/cupons (cria um novo cupom) — somente nutricionista
export async function POST(request: Request) {
  try {
    const ctx = await exigirNutri(request);
    if (ehResposta(ctx)) return ctx;
    if (!isSupabaseConfigured()) return naoConfigurado();
    return json(await criarCupom(getSupabaseAdmin(), await lerJson(request), ctx.email));
  } catch (err) {
    console.error("Erro em POST /api/cupons:", err);
    return NextResponse.json({ success: false, message: "Erro interno" }, { status: 500 });
  }
}
