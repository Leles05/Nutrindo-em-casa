/**
 * Regras do formulário de cupom no navegador (Etapa 08).
 * Funções puras, sem React: por isso são testadas em tests/cuponsFormulario.test.ts.
 *
 * O formulário guarda tudo como TEXTO (é o que um <input> devolve). Aqui o texto é validado campo a campo,
 * com as mesmas regras do servidor (leitores de src/lib/cuponsValidacao.ts), e convertido para os dados da API.
 */
import { lerCodigo, lerLimite, lerPercentual, lerValidade } from "@/lib/cuponsValidacao";
import type { CupomPainel, DadosDoCupom } from "@/lib/cuponsClient";

export interface ValoresFormulario {
  codigo: string;
  percentual: string;
  dataValidade: string;
  limiteUsos: string;
  ativo: boolean;
}

export type CampoFormulario = "codigo" | "percentual" | "dataValidade" | "limiteUsos";
export type ErrosFormulario = Partial<Record<CampoFormulario, string>>;

export type ResultadoFormulario = { ok: true; dados: DadosDoCupom } | { ok: false; erros: ErrosFormulario };

/** Valores de um formulário de cadastro novo. */
export const FORMULARIO_VAZIO: ValoresFormulario = {
  codigo: "",
  percentual: "15",
  dataValidade: "",
  limiteUsos: "",
  ativo: true,
};

/** Preenche o formulário de edição com o cupom que veio da API. */
export function valoresDoCupom(c: CupomPainel): ValoresFormulario {
  return {
    codigo: c.codigo,
    percentual: String(c.percentual),
    dataValidade: c.dataValidade || "",
    limiteUsos: c.limiteUsos === null ? "" : String(c.limiteUsos),
    ativo: c.ativo,
  };
}

/** Valida todos os campos e devolve um erro POR CAMPO (para mostrar a mensagem junto de cada campo). */
export function validarFormulario(v: ValoresFormulario): ResultadoFormulario {
  const codigo = lerCodigo(v.codigo);
  const percentual = lerPercentual(v.percentual);
  const limite = lerLimite(v.limiteUsos.trim());
  const validade = lerValidade(v.dataValidade.trim());

  const erros: ErrosFormulario = {};
  if (!codigo.ok) erros.codigo = codigo.mensagem;
  if (!percentual.ok) erros.percentual = percentual.mensagem;
  if (!limite.ok) erros.limiteUsos = limite.mensagem;
  if (!validade.ok) erros.dataValidade = validade.mensagem;
  if (!codigo.ok || !percentual.ok || !limite.ok || !validade.ok) return { ok: false, erros };

  return {
    ok: true,
    dados: { codigo: codigo.dados, percentual: percentual.dados, limiteUsos: limite.dados, dataValidade: validade.dados, ativo: v.ativo },
  };
}

/** Diz se o formulário foi alterado em relação ao valor inicial (para só habilitar "Salvar" quando há mudança). */
export function formularioAlterado(atual: ValoresFormulario, inicial: ValoresFormulario): boolean {
  return (Object.keys(inicial) as (keyof ValoresFormulario)[]).some((campo) => atual[campo] !== inicial[campo]);
}
