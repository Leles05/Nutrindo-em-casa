"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Plus, Edit3 } from "lucide-react";
import type { DadosDoCupom } from "@/lib/cuponsClient";
import type { ResultadoAcao } from "@/hooks/useCupons";
import {
  formularioAlterado,
  validarFormulario,
  type CampoFormulario,
  type ErrosFormulario,
  type ValoresFormulario,
} from "@/lib/cuponsFormulario";

interface Props {
  /** "novo" cadastra, "editar" altera um cupom que já existe. O resto do formulário é igual. */
  modo: "novo" | "editar";
  valoresIniciais: ValoresFormulario;
  /** Envia os dados já validados e devolve o resultado (o formulário mostra a mensagem se falhar). */
  onEnviar: (dados: DadosDoCupom) => Promise<ResultadoAcao>;
  salvando: boolean;
  onCancelar?: () => void;
}

const CLASSE_CAMPO =
  "w-full h-10 px-3 bg-white border rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4C6C54]/50";

/** Rótulo + campo + mensagem de erro do campo. Reutilizado pelos quatro campos do formulário. */
function Campo({ id, rotulo, erro, children }: { id: string; rotulo: string; erro?: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 block">
        {rotulo}
      </label>
      {children}
      {erro && (
        <p id={`${id}-erro`} role="alert" className="text-[11px] text-rose-600 font-bold">
          {erro}
        </p>
      )}
    </div>
  );
}

/**
 * Formulário de cupom, usado para CADASTRAR e para EDITAR.
 * Estado local: os textos digitados, os erros de cada campo e o erro devolvido pelo servidor.
 * O pai (CuponsPainel) só recebe os dados prontos em `onEnviar`.
 */
export default function CupomFormulario({ modo, valoresIniciais, onEnviar, salvando, onCancelar }: Props) {
  const prefixo = useId();
  const [valores, setValores] = useState<ValoresFormulario>(valoresIniciais);
  const [erros, setErros] = useState<ErrosFormulario>({});
  const [erroServidor, setErroServidor] = useState("");

  const editando = modo === "editar";
  const alterado = formularioAlterado(valores, valoresIniciais);

  function mudar<K extends keyof ValoresFormulario>(campo: K, valor: ValoresFormulario[K]) {
    setValores((v) => ({ ...v, [campo]: valor }));
    // o erro do campo some assim que a pessoa volta a digitar nele
    if (campo in erros) setErros((e) => ({ ...e, [campo as CampoFormulario]: undefined }));
    setErroServidor("");
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErroServidor("");
    const r = validarFormulario(valores);
    if (!r.ok) {
      setErros(r.erros);
      return;
    }
    setErros({});
    const resposta = await onEnviar(r.dados);
    if (!resposta.ok) {
      setErroServidor(resposta.mensagem);
    } else if (!editando) {
      setValores(valoresIniciais); // cadastro feito: formulário limpo para o próximo
    }
  }

  const idDe = (campo: string) => `${prefixo}-${campo}`;
  const aria = (campo: CampoFormulario) => ({
    "aria-invalid": erros[campo] ? true : undefined,
    "aria-describedby": erros[campo] ? `${idDe(campo)}-erro` : undefined,
  });
  const borda = (campo: CampoFormulario) => (erros[campo] ? "border-rose-400" : "border-slate-200");

  return (
    <form onSubmit={enviar} noValidate className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4" aria-label={editando ? "Editar cupom" : "Cadastrar novo cupom"}>
      <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
        {editando ? <Edit3 className="h-4 w-4 text-[#4C6C54]" /> : <Plus className="h-4 w-4 text-[#4C6C54]" />}
        <span>{editando ? "Editar Cupom" : "Cadastrar Novo Cupom"}</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Campo id={idDe("codigo")} rotulo="Código do Cupom *" erro={erros.codigo}>
          <input
            id={idDe("codigo")}
            type="text"
            value={valores.codigo}
            onChange={(e) => mudar("codigo", e.target.value.toUpperCase())}
            placeholder="Ex: MAES15"
            className={`${CLASSE_CAMPO} ${borda("codigo")} uppercase`}
            {...aria("codigo")}
          />
        </Campo>

        <Campo id={idDe("percentual")} rotulo="Desconto (%) *" erro={erros.percentual}>
          <div className="relative">
            <input
              id={idDe("percentual")}
              type="number"
              min={1}
              max={99}
              value={valores.percentual}
              onChange={(e) => mudar("percentual", e.target.value)}
              placeholder="Ex: 15"
              className={`${CLASSE_CAMPO} ${borda("percentual")} pr-8`}
              {...aria("percentual")}
            />
            <span className="absolute right-3 top-2.5 text-xs font-extrabold text-slate-400">%</span>
          </div>
        </Campo>

        <Campo id={idDe("dataValidade")} rotulo="Data de Validade (Opcional)" erro={erros.dataValidade}>
          <input
            id={idDe("dataValidade")}
            type="date"
            value={valores.dataValidade}
            onChange={(e) => mudar("dataValidade", e.target.value)}
            className={`${CLASSE_CAMPO} ${borda("dataValidade")} font-medium text-slate-700`}
            {...aria("dataValidade")}
          />
        </Campo>

        <Campo id={idDe("limiteUsos")} rotulo="Limite de Usos (Opcional)" erro={erros.limiteUsos}>
          <input
            id={idDe("limiteUsos")}
            type="number"
            min={1}
            value={valores.limiteUsos}
            onChange={(e) => mudar("limiteUsos", e.target.value)}
            placeholder="Vazio = Ilimitado"
            className={`${CLASSE_CAMPO} ${borda("limiteUsos")} font-medium text-slate-700`}
            {...aria("limiteUsos")}
          />
        </Campo>
      </div>

      {editando && (
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={valores.ativo}
            onChange={(e) => mudar("ativo", e.target.checked)}
            className="h-4 w-4 accent-[#4C6C54]"
          />
          <span>Cupom ativo (pode ser usado no checkout)</span>
        </label>
      )}

      {erroServidor && (
        <p role="alert" className="text-xs text-rose-600 font-bold">
          {erroServidor}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        {onCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            disabled={salvando}
            className="py-2.5 px-4 text-slate-600 hover:bg-slate-100 font-extrabold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={salvando || (editando && !alterado)}
          className="py-2.5 px-5 bg-[#4C6C54] hover:bg-[#3a5340] text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Criar Cupom de Desconto"}
        </button>
      </div>
    </form>
  );
}
