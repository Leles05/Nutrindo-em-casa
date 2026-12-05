"use client";

import { useState } from "react";
import { Plus, Tag } from "lucide-react";
import { useCupons, type ResultadoAcao } from "@/hooks/useCupons";
import type { CupomPainel, DadosDoCupom } from "@/lib/cuponsClient";
import { FORMULARIO_VAZIO, valoresDoCupom } from "@/lib/cuponsFormulario";
import CupomLista from "@/components/cupons/CupomLista";
import CupomDetalhe from "@/components/cupons/CupomDetalhe";
import CupomFormulario from "@/components/cupons/CupomFormulario";
import { Carregando, ErroComTentarNovamente, Vazio } from "@/components/cupons/EstadoDaTela";

/** Em qual tela do painel a nutricionista está. Só uma de cada vez. */
type Tela =
  | { nome: "lista" }
  | { nome: "novo" }
  | { nome: "detalhe"; id: string }
  | { nome: "editar"; cupom: CupomPainel };

interface Props {
  /** Avisos curtos (toast) para o resto da página mostrar. */
  onMensagem: (texto: string) => void;
}

/**
 * Painel de cupons da nutricionista (Etapa 08): jornada consultar → visualizar → criar → editar → excluir.
 *
 * É o componente "contêiner": guarda o estado compartilhado (a lista, no hook useCupons, e a tela atual)
 * e entrega dados e funções aos componentes de apresentação por props:
 *
 *   CuponsPainel ─ useCupons (lista, carregando, erro, salvando, ações)
 *      ├─ CupomLista ─ CupomLinha ─ CupomStatus, BotaoExcluir
 *      ├─ CupomFormulario   (cadastrar e editar: o mesmo componente)
 *      └─ CupomDetalhe ─ useCupomDetalhe, CupomStatus, BotaoExcluir
 */
export default function CuponsPainel({ onMensagem }: Props) {
  const { cupons, carregando, salvando, erro, carregar, criar, editar, alternarAtivo, excluir } = useCupons();
  const [tela, setTela] = useState<Tela>({ nome: "lista" });

  const voltarParaLista = () => setTela({ nome: "lista" });

  /** Mostra o resultado de uma ação num aviso e devolve o resultado (quem chamou decide para onde ir). */
  function avisar(r: ResultadoAcao, falha: string): ResultadoAcao {
    onMensagem(r.ok ? r.mensagem : `${falha}: ${r.mensagem}`);
    return r;
  }

  async function aoCriar(dados: DadosDoCupom): Promise<ResultadoAcao> {
    const r = await criar({ codigo: dados.codigo, percentual: dados.percentual, dataValidade: dados.dataValidade, limiteUsos: dados.limiteUsos });
    if (r.ok) {
      onMensagem(r.mensagem);
      voltarParaLista();
    }
    return r; // se falhou, o formulário mostra a mensagem junto dos campos
  }

  async function aoEditar(id: string, dados: DadosDoCupom): Promise<ResultadoAcao> {
    const r = await editar(id, dados);
    if (r.ok) {
      onMensagem(r.mensagem);
      setTela({ nome: "detalhe", id });
    }
    return r;
  }

  async function aoAlternarAtivo(c: CupomPainel): Promise<ResultadoAcao> {
    const r = await alternarAtivo(c);
    return avisar(r, "Não foi possível alterar o cupom");
  }

  async function aoExcluir(c: CupomPainel): Promise<ResultadoAcao> {
    const r = await excluir(c);
    avisar(r, "Não foi possível excluir o cupom");
    if (r.ok) voltarParaLista(); // se estava no detalhe, esse cupom não existe mais
    return r;
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4C6C54] mb-1">
            <Tag className="h-4 w-4" />
            <span>Campanhas Promocionais & Parcerias</span>
          </div>
          <h2 className="text-lg font-black text-slate-900">Gestão de Cupons de Desconto</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Crie cupons promocionais com porcentagem de desconto, data de validade e limite de utilizações para o checkout.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            {cupons.length} Cupom(ns) Cadastrado(s)
          </span>
          {tela.nome === "lista" && (
            <button
              type="button"
              onClick={() => setTela({ nome: "novo" })}
              className="inline-flex items-center gap-1.5 py-1.5 px-3 bg-[#4C6C54] hover:bg-[#3a5340] text-white font-extrabold text-xs rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Novo cupom</span>
            </button>
          )}
        </div>
      </div>

      {tela.nome === "novo" && (
        <CupomFormulario modo="novo" valoresIniciais={FORMULARIO_VAZIO} onEnviar={aoCriar} salvando={salvando} onCancelar={voltarParaLista} />
      )}

      {tela.nome === "editar" && (
        <CupomFormulario
          key={tela.cupom.id}
          modo="editar"
          valoresIniciais={valoresDoCupom(tela.cupom)}
          onEnviar={(dados) => aoEditar(tela.cupom.id, dados)}
          salvando={salvando}
          onCancelar={() => setTela({ nome: "detalhe", id: tela.cupom.id })}
        />
      )}

      {tela.nome === "detalhe" && (
        <CupomDetalhe
          key={tela.id}
          id={tela.id}
          onVoltar={voltarParaLista}
          onEditar={(c) => setTela({ nome: "editar", cupom: c })}
          onAlternarAtivo={aoAlternarAtivo}
          onExcluir={aoExcluir}
        />
      )}

      {tela.nome === "lista" &&
        (carregando ? (
          <Carregando texto="Carregando cupons cadastrados..." />
        ) : erro ? (
          <ErroComTentarNovamente titulo="Não foi possível carregar os cupons." detalhe={erro} onTentarNovamente={() => carregar()} />
        ) : cupons.length === 0 ? (
          <Vazio>Nenhum cupom de desconto cadastrado no momento. Use o botão &quot;Novo cupom&quot; para criar o primeiro!</Vazio>
        ) : (
          <CupomLista
            cupons={cupons}
            onVer={(c) => setTela({ nome: "detalhe", id: c.id })}
            onEditar={(c) => setTela({ nome: "editar", cupom: c })}
            onAlternarAtivo={aoAlternarAtivo}
            onExcluir={aoExcluir}
          />
        ))}
    </div>
  );
}
