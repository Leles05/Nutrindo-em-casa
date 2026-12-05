"use client";

import { Eye, Edit3 } from "lucide-react";
import type { CupomPainel } from "@/lib/cuponsClient";
import { formatarData, textoDeUsos } from "@/lib/cuponsApresentacao";
import CupomStatus from "@/components/cupons/CupomStatus";
import BotaoExcluir from "@/components/cupons/BotaoExcluir";

interface Props {
  cupons: CupomPainel[];
  onVer: (cupom: CupomPainel) => void;
  onEditar: (cupom: CupomPainel) => void;
  onAlternarAtivo: (cupom: CupomPainel) => void;
  onExcluir: (cupom: CupomPainel) => unknown;
}

/** Linha da tabela: mostra um cupom e dispara as ações para o pai (não guarda estado, não fala com a API). */
function CupomLinha({ cupom, onVer, onEditar, onAlternarAtivo, onExcluir }: Omit<Props, "cupons"> & { cupom: CupomPainel }) {
  return (
    <tr className="hover:bg-slate-50/70 transition-colors">
      <td className="py-3 px-3">
        <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-900">{cupom.codigo}</span>
      </td>
      <td className="py-3 px-3 font-extrabold text-emerald-700">{cupom.percentual}% OFF</td>
      <td className="py-3 px-3 text-slate-600 font-semibold">{textoDeUsos(cupom)}</td>
      <td className="py-3 px-3 text-slate-500 font-medium">{formatarData(cupom.dataValidade)}</td>
      <td className="py-3 px-3">
        <CupomStatus status={cupom.status} />
      </td>
      <td className="py-3 px-3 text-right">
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => onVer(cupom)}
            className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={`Ver detalhes do cupom ${cupom.codigo}`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Ver</span>
          </button>
          <button
            type="button"
            onClick={() => onEditar(cupom)}
            className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={`Editar o cupom ${cupom.codigo}`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Editar</span>
          </button>
          <button
            type="button"
            onClick={() => onAlternarAtivo(cupom)}
            className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              cupom.ativo ? "text-slate-600 hover:bg-slate-100" : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
            }`}
          >
            {cupom.ativo ? "Desativar" : "Ativar"}
          </button>
          <BotaoExcluir onConfirmar={() => onExcluir(cupom)} />
        </div>
      </td>
    </tr>
  );
}

/** Tabela de cupons. Recebe a lista por props (comunicação de cima para baixo) e avisa o pai por funções (de baixo para cima). */
export default function CupomLista({ cupons, ...acoes }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200/80 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
            <th className="py-3 px-3">Código</th>
            <th className="py-3 px-3">Desconto</th>
            <th className="py-3 px-3">Usos</th>
            <th className="py-3 px-3">Validade</th>
            <th className="py-3 px-3">Status</th>
            <th className="py-3 px-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {cupons.map((c) => (
            <CupomLinha key={c.id} cupom={c} {...acoes} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
