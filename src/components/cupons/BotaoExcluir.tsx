"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

interface Props {
  /** Chamado só depois da confirmação. */
  onConfirmar: () => unknown;
  /** Mostra o texto "Excluir" ao lado do ícone (no detalhe); na lista fica só o ícone. */
  comTexto?: boolean;
}

/**
 * Botão de exclusão com confirmação no próprio lugar (sem janela do navegador).
 * É reutilizado na lista e no detalhe: o estado "esperando confirmação" fica dentro dele.
 */
export default function BotaoExcluir({ onConfirmar, comTexto = false }: Props) {
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  async function confirmar() {
    setExcluindo(true);
    try {
      await onConfirmar();
    } finally {
      setExcluindo(false);
      setConfirmando(false);
    }
  }

  if (confirmando) {
    return (
      <span className="inline-flex items-center gap-1.5" role="group" aria-label="Confirmar exclusão">
        <button
          type="button"
          onClick={confirmar}
          disabled={excluindo}
          className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer disabled:opacity-50"
        >
          {excluindo ? "Excluindo..." : "Confirmar exclusão"}
        </button>
        <button
          type="button"
          onClick={() => setConfirmando(false)}
          disabled={excluindo}
          className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          Cancelar
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirmando(true)}
      className="inline-flex items-center gap-1.5 text-[11px] font-extrabold p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
      title="Excluir cupom"
      aria-label="Excluir cupom"
    >
      <Trash2 className="h-3.5 w-3.5" />
      {comTexto && <span>Excluir</span>}
    </button>
  );
}
