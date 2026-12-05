"use client";

import { useCallback, useEffect, useState } from "react";
import { mensagemDoErro } from "@/lib/apiClient";
import { obterCupom, type CupomPainel } from "@/lib/cuponsClient";

/**
 * Estado da tela de detalhe de um cupom (Etapa 08): busca o cupom pelo id (GET /api/cupons/:id).
 *
 *  carregando → a busca está em andamento
 *  erro       → texto do erro (null quando deu certo); `recarregar()` tenta de novo
 *
 * Quem usa deve renderizar o componente com `key={id}`: ao trocar de cupom o componente nasce de novo
 * e este estado começa limpo (sem precisar zerar nada dentro do efeito).
 */
export function useCupomDetalhe(id: string) {
  const [cupom, setCupom] = useState<CupomPainel | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let descartado = false; // se a tela fechar antes da resposta, ela é ignorada
    obterCupom(id)
      .then((c) => {
        if (!descartado) setCupom(c);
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

  /** Botão "Tentar novamente". */
  const recarregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    setTentativa((n) => n + 1);
  }, []);

  return { cupom, carregando, erro, recarregar };
}
