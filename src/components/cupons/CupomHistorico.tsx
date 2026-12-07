"use client";

import { History } from "lucide-react";
import { useCupomHistorico } from "@/hooks/useCupomHistorico";
import { descreverEvento, formatarDataEHora } from "@/lib/cuponsApresentacao";
import type { EventoHistorico } from "@/lib/cuponsClient";
import { Carregando, ErroComTentarNovamente, Vazio } from "@/components/cupons/EstadoDaTela";

const COR_DO_EVENTO: Record<EventoHistorico, string> = {
  criado: "bg-emerald-500",
  alterado: "bg-sky-500",
  ativado: "bg-emerald-500",
  desativado: "bg-slate-400",
  excluido: "bg-rose-500",
  usado: "bg-amber-500",
};

/**
 * Histórico de um cupom: quem criou, alterou, ativou, desativou ou excluiu, e onde ele foi usado
 * (plano e forma de pagamento; nunca dados do cliente). Do mais recente para o mais antigo.
 */
export default function CupomHistorico({ id }: { id: string }) {
  const { historico, disponivel, carregando, erro, recarregar } = useCupomHistorico(id);

  return (
    <section className="space-y-3" aria-labelledby={`historico-${id}`}>
      <h3 id={`historico-${id}`} className="flex items-center gap-2 text-sm font-black text-slate-800">
        <History className="h-4 w-4 text-slate-500" />
        <span>Histórico</span>
      </h3>

      {carregando ? (
        <Carregando texto="Carregando o histórico..." />
      ) : erro ? (
        <ErroComTentarNovamente titulo="Não foi possível carregar o histórico." detalhe={erro} onTentarNovamente={recarregar} />
      ) : !disponivel ? (
        <Vazio>O histórico ainda não está ativado neste banco de dados (falta rodar a atualização do banco).</Vazio>
      ) : historico.length === 0 ? (
        <Vazio>Nenhum registro ainda. As próximas alterações e usos deste cupom aparecem aqui.</Vazio>
      ) : (
        <ol className="space-y-3">
          {historico.map((l) => {
            const { titulo, linhas } = descreverEvento(l);
            return (
              <li key={l.id} className="flex gap-3 p-3 rounded-xl bg-white border border-slate-200/80">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${COR_DO_EVENTO[l.evento]}`} aria-hidden="true" />
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-extrabold text-slate-800">
                    {titulo} <span className="font-semibold text-slate-400">· {formatarDataEHora(l.criadoEm)}</span>
                  </p>
                  {linhas.map((t, i) => (
                    <p key={i} className="text-[11px] text-slate-500 font-semibold break-words">
                      {t}
                    </p>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
