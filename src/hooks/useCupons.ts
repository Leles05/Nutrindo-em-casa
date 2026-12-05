"use client";

import { useCallback, useEffect, useState } from "react";
import { mensagemDoErro } from "@/lib/apiClient";
import {
  atualizarCupom as apiAtualizarCupom,
  criarCupom as apiCriarCupom,
  definirCupomAtivo,
  excluirCupom as apiExcluirCupom,
  listarCupons,
  type CupomPainel,
  type DadosDoCupom,
  type NovoCupom,
} from "@/lib/cuponsClient";

/** Resultado de uma ação: a tela só precisa mostrar `mensagem` (sucesso ou erro). */
export interface ResultadoAcao {
  ok: boolean;
  mensagem: string;
}

/**
 * Estado e ações da tela de cupons (Etapas 05 e 08).
 *
 *  carregando → a lista está sendo buscada
 *  salvando   → um cadastro está sendo enviado
 *  erro       → texto do erro da busca (null quando deu certo); `carregar()` tenta de novo
 */
export function useCupons() {
  const [cupons, setCupons] = useState<CupomPainel[]>([]);
  const [carregando, setCarregando] = useState(true); // a primeira busca começa assim que a tela abre
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  /** Busca a lista e atualiza o estado com o resultado (sucesso ou erro). */
  const buscar = useCallback(async () => {
    try {
      setCupons(await listarCupons());
      setErro(null);
    } catch (e) {
      setErro(mensagemDoErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  /** Busca de novo (botão "Tentar novamente", ou depois de cadastrar). */
  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    await buscar();
  }, [buscar]);

  // Primeira busca, ao abrir a tela. Se a tela fechar antes da resposta, o resultado é descartado.
  useEffect(() => {
    let descartado = false;
    listarCupons()
      .then((lista) => {
        if (!descartado) setCupons(lista);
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
  }, []);

  const criar = useCallback(
    async (novo: NovoCupom): Promise<ResultadoAcao> => {
      setSalvando(true);
      try {
        const r = await apiCriarCupom(novo);
        await carregar();
        return { ok: true, mensagem: r.message || `Cupom ${novo.codigo} criado com sucesso!` };
      } catch (e) {
        return { ok: false, mensagem: mensagemDoErro(e) };
      } finally {
        setSalvando(false);
      }
    },
    [carregar]
  );

  /** Altera o cupom inteiro (PUT) e troca a linha da lista pelo que o servidor devolveu. */
  const editar = useCallback(async (id: string, dados: DadosDoCupom): Promise<ResultadoAcao> => {
    setSalvando(true);
    try {
      const r = await apiAtualizarCupom(id, dados);
      setCupons((lista) => lista.map((c) => (c.id === id ? r.cupom : c)));
      return { ok: true, mensagem: r.message || `Cupom ${r.cupom.codigo} atualizado com sucesso.` };
    } catch (e) {
      return { ok: false, mensagem: mensagemDoErro(e) };
    } finally {
      setSalvando(false);
    }
  }, []);

  const alternarAtivo = useCallback(async (cupom: CupomPainel): Promise<ResultadoAcao> => {
    try {
      await definirCupomAtivo(cupom.id, !cupom.ativo);
      setCupons((lista) =>
        lista.map((c) => (c.id === cupom.id ? { ...c, ativo: !cupom.ativo, status: !cupom.ativo ? "ativo" : "desativado" } : c))
      );
      return { ok: true, mensagem: `Cupom ${cupom.codigo} ${cupom.ativo ? "desativado" : "ativado"}.` };
    } catch (e) {
      return { ok: false, mensagem: mensagemDoErro(e) };
    }
  }, []);

  const excluir = useCallback(async (cupom: CupomPainel): Promise<ResultadoAcao> => {
    try {
      await apiExcluirCupom(cupom.id);
      setCupons((lista) => lista.filter((c) => c.id !== cupom.id));
      return { ok: true, mensagem: `Cupom ${cupom.codigo} excluído com sucesso.` };
    } catch (e) {
      return { ok: false, mensagem: mensagemDoErro(e) };
    }
  }, []);

  return { cupons, carregando, salvando, erro, carregar, criar, editar, alternarAtivo, excluir };
}
