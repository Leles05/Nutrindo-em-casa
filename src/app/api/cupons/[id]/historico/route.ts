import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { ehResposta, exigirNutri } from "@/lib/auth";
import { obterHistoricoDoCupom } from "@/lib/cuponsServico";

export const dynamic = "force-dynamic";

type Contexto = { params: Promise<{ id: string }> };

// GET /api/cupons/:id/historico — quem mexeu no cupom e onde ele foi usado (somente nutricionista)
export async function GET(request: Request, { params }: Contexto) {
  try {
    const ctx = await exigirNutri(request);
    if (ehResposta(ctx)) return ctx;
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ success: false, message: "Banco de dados não configurado." }, { status: 503 });
    }
    const r = await obterHistoricoDoCupom(getSupabaseAdmin(), (await params).id);
    return NextResponse.json(r.corpo, { status: r.status });
  } catch (err) {
    console.error("Erro inesperado em GET /api/cupons/:id/historico:", err);
    return NextResponse.json({ success: false, message: "Erro interno" }, { status: 500 });
  }
}
