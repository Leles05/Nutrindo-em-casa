import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { ehResposta, exigirNutri } from "@/lib/auth";
import { atualizarCupom, excluirCupom, obterCupom, type RespostaApi } from "@/lib/cuponsServico";

export const dynamic = "force-dynamic";

type Contexto = { params: Promise<{ id: string }> };

const json = (r: RespostaApi) => NextResponse.json(r.corpo, { status: r.status });
const erroInterno = (rota: string, err: unknown) => {
  console.error(`Erro inesperado em ${rota}:`, err);
  return NextResponse.json({ success: false, message: "Erro interno" }, { status: 500 });
};

/** Autentica a nutricionista e confere o banco; devolve o cliente do banco ou a resposta de erro. */
async function preparar(request: Request) {
  const ctx = await exigirNutri(request);
  if (ehResposta(ctx)) return ctx;
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: false, message: "Banco de dados não configurado." }, { status: 503 });
  }
  return getSupabaseAdmin();
}

/** Lê o corpo JSON; corpo ausente ou quebrado vira `undefined` (a validação responde 400). */
async function lerJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

// GET /api/cupons/:id — consulta individual (somente nutricionista)
export async function GET(request: Request, { params }: Contexto) {
  try {
    const admin = await preparar(request);
    if (ehResposta(admin)) return admin;
    return json(await obterCupom(admin, (await params).id));
  } catch (err) {
    return erroInterno("GET /api/cupons/:id", err);
  }
}

// PUT /api/cupons/:id — substitui o cupom inteiro (somente nutricionista)
export async function PUT(request: Request, { params }: Contexto) {
  try {
    const admin = await preparar(request);
    if (ehResposta(admin)) return admin;
    return json(await atualizarCupom(admin, (await params).id, await lerJson(request), "PUT"));
  } catch (err) {
    return erroInterno("PUT /api/cupons/:id", err);
  }
}

// PATCH /api/cupons/:id — altera só os campos enviados (somente nutricionista)
export async function PATCH(request: Request, { params }: Contexto) {
  try {
    const admin = await preparar(request);
    if (ehResposta(admin)) return admin;
    return json(await atualizarCupom(admin, (await params).id, await lerJson(request), "PATCH"));
  } catch (err) {
    return erroInterno("PATCH /api/cupons/:id", err);
  }
}

// DELETE /api/cupons/:id — exclui (somente nutricionista)
export async function DELETE(request: Request, { params }: Contexto) {
  try {
    const admin = await preparar(request);
    if (ehResposta(admin)) return admin;
    return json(await excluirCupom(admin, (await params).id));
  } catch (err) {
    return erroInterno("DELETE /api/cupons/:id", err);
  }
}
