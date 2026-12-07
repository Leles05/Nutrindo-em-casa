"use client";

import { useCallback, useEffect, useState } from "react";
import { mensagemDoErro } from "@/lib/apiClient";
import { obterHistoricoDoCupom, type LinhaDoHistorico } from "@/lib/cuponsClient";

/**
 * Estado do histórico de um cupom (GET /api/cupons/:id/historico).
 *
 *  carregando  → a busca está em andamento
 *  erro        → texto do erro (null quando deu certo); `recarregar()` tenta de novo
 *  disponivel  → false quando a tabela do histórico ainda não existe no banco (migração pendente)
 *
 * Como em useCupomDetalhe: quem usa renderiza o componente com `key={id}`.
 */
export function useCupomHistorico(id: string) {
  const [historico, setHistorico] = useState<LinhaDoHistorico[]>([]);
  const [disponivel, setDisponivel] = useState(true);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let descartado = false;
    obterHistoricoDoCupom(id)
      .then((r) => {
        if (descartado) return;
        setHistorico(r.historico);
        setDisponivel(r.disponivel);
      })
      .catch((e) => {
        if (!descartado) setErro(mensagemDoErro(e));
      })
      .finally(() => {
        if (!descartado) setCarregando(false);
      });
    return () => {
      descartado = true;
    };
  }, [id, tentativa]);

  const recarregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    setTentativa((n) => n + 1);
  }, []);

  return { historico, disponivel, carregando, erro, recarregar };
}
