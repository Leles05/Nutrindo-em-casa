import type { StatusCupomPainel } from "@/lib/cuponsClient";
import { ROTULO_STATUS } from "@/lib/cuponsApresentacao";

const ESTILO: Record<StatusCupomPainel, string> = {
  ativo: "bg-emerald-100 text-emerald-800 border-emerald-200",
  expirado: "bg-amber-100 text-amber-800 border-amber-200",
  esgotado: "bg-rose-100 text-rose-800 border-rose-200",
  desativado: "bg-slate-100 text-slate-500 border-slate-200",
};

/** Selo com a situação do cupom. Componente de apresentação: recebe o status por props e não tem estado. */
export default function CupomStatus({ status }: { status: StatusCupomPainel }) {
  return (
    <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${ESTILO[status]}`}>
      {ROTULO_STATUS[status]}
    </span>
  );
}
