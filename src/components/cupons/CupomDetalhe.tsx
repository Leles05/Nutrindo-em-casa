"use client";

import { ArrowLeft, Edit3 } from "lucide-react";
import type { ResultadoAcao } from "@/hooks/useCupons";
import { useCupomDetalhe } from "@/hooks/useCupomDetalhe";
import type { CupomPainel } from "@/lib/cuponsClient";
import { formatarCriacao, formatarData, percentualDeUso, textoDeUsos } from "@/lib/cuponsApresentacao";
import CupomStatus from "@/components/cupons/CupomStatus";
import BotaoExcluir from "@/components/cupons/BotaoExcluir";
import CupomHistorico from "@/components/cupons/CupomHistorico";
import { Carregando, ErroComTentarNovamente } from "@/components/cupons/EstadoDaTela";

interface Props {
  id: string;
  onVoltar: () => void;
  onEditar: (cupom: CupomPainel) => void;
  onAlternarAtivo: (cupom: CupomPainel) => Promise<ResultadoAcao>;
  onExcluir: (cupom: CupomPainel) => Promise<ResultadoAcao>;
}

function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{rotulo}</dt>
      <dd className="text-sm font-bold text-slate-800">{children}</dd>
    </div>
  );
}

/**
 * Tela de um cupom só (GET /api/cupons/:id). O cupom vem do hook useCupomDetalhe, que cuida de
 * carregando e erro; as ações (editar, ativar, excluir) são do pai, que sabe atualizar a lista.
 */
export default function CupomDetalhe({ id, onVoltar, onEditar, onAlternarAtivo, onExcluir }: Props) {
  const { cupom, carregando, erro, recarregar } = useCupomDetalhe(id);

  const voltar = (
    <button
      type="button"
      onClick={onVoltar}
      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 hover:text-slate-900 cursor-pointer"
    >
      <ArrowLeft className="h-4 w-4" />
      <span>Voltar para a lista</span>
    </button>
  );

  if (carregando) {
    return (
      <div className="space-y-3">
        {voltar}
        <Carregando texto="Carregando o cupom..." />
      </div>
    );
  }
  if (erro || !cupom) {
    return (
      <div className="space-y-3">
        {voltar}
        <ErroComTentarNovamente titulo="Não foi possível carregar o cupom." detalhe={erro || "Cupom não encontrado."} onTentarNovamente={recarregar} />
      </div>
    );
  }

  const uso = percentualDeUso(cupom);

  async function alternar(c: CupomPainel) {
    const r = await onAlternarAtivo(c);
    if (r.ok) recarregar(); // busca de novo para mostrar a situação real (ativo, esgotado, expirado...)
  }

  return (
    <div className="space-y-5">
      {voltar}

      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono font-black text-lg px-3 py-1 rounded-xl bg-white border border-slate-200 text-slate-900">{cupom.codigo}</span>
            <CupomStatus status={cupom.status} />
          </div>
          <span className="text-2xl font-black text-emerald-700">{cupom.percentual}% OFF</span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Dado rotulo="Validade">{formatarData(cupom.dataValidade)}</Dado>
          <Dado rotulo="Usos">{textoDeUsos(cupom)}</Dado>
          <Dado rotulo="Criado em">{formatarCriacao(cupom.criadoEm)}</Dado>
          <Dado rotulo="Situação">{cupom.ativo ? "Habilitado no checkout" : "Desativado"}</Dado>
        </dl>

        {uso !== null && (
          <div className="space-y-1">
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uso} aria-label="Uso do limite">
              <div className="h-full bg-[#4C6C54]" style={{ width: `${uso}%` }} />
            </div>
            <p className="text-[11px] text-slate-500 font-semibold">{uso}% do limite de usos já utilizado</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onEditar(cupom)}
          className="inline-flex items-center gap-1.5 py-2 px-4 bg-[#4C6C54] hover:bg-[#3a5340] text-white font-extrabold text-xs rounded-xl transition-colors cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Editar</span>
        </button>
        <button
          type="button"
          onClick={() => alternar(cupom)}
          className="py-2 px-4 text-xs font-extrabold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          {cupom.ativo ? "Desativar" : "Ativar"}
        </button>
        <BotaoExcluir comTexto onConfirmar={() => onExcluir(cupom)} />
      </div>

      <CupomHistorico key={cupom.id} id={cupom.id} />
    </div>
  );
}
