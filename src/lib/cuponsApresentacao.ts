/**
 * Textos que a tela mostra para um cupom (Etapa 08). Funções puras, usadas na lista e no detalhe,
 * para os dois mostrarem exatamente a mesma coisa.
 */
import type { CupomPainel, LinhaDoHistorico, StatusCupomPainel } from "@/lib/cuponsClient";

export const ROTULO_STATUS: Record<StatusCupomPainel, string> = {
  ativo: "Ativo",
  expirado: "Expirado",
  esgotado: "Esgotado",
  desativado: "Desativado",
};

/** "2026-12-31" → "31/12/2026" (sem passar por fuso horário, que poderia mudar o dia). */
export function formatarData(dataYmd: string | null): string {
  if (!dataYmd) return "Sem validade";
  const [ano, mes, dia] = dataYmd.split("T")[0].split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : dataYmd;
}

/** "3 / 10" quando há limite, "3 (ilimitado)" quando não há. */
export function textoDeUsos(c: Pick<CupomPainel, "usosAtuais" | "limiteUsos">): string {
  return c.limiteUsos && c.limiteUsos > 0 ? `${c.usosAtuais} / ${c.limiteUsos}` : `${c.usosAtuais} (ilimitado)`;
}

/** Quanto do limite já foi usado, de 0 a 100; `null` quando o cupom não tem limite. */
export function percentualDeUso(c: Pick<CupomPainel, "usosAtuais" | "limiteUsos">): number | null {
  if (!c.limiteUsos || c.limiteUsos <= 0) return null;
  return Math.min(100, Math.round((c.usosAtuais / c.limiteUsos) * 100));
}

/** "2026-12-03T13:10:04+00:00" → "03/12/2026". */
export function formatarCriacao(iso: string): string {
  return formatarData(iso);
}

/* ------------------------------------------------------------------ histórico do cupom */

const ROTULO_CAMPO: Record<string, string> = {
  codigo: "Código",
  percentual: "Desconto",
  dataValidade: "Validade",
  limiteUsos: "Limite de usos",
  ativo: "Situação",
};

/** Como cada valor aparece no texto do histórico ("sem limite", "15%", "Ativo"...). */
function textoDoValor(campo: string, valor: unknown): string {
  if (campo === "percentual") return `${valor}%`;
  if (campo === "dataValidade") return formatarData(typeof valor === "string" ? valor : null);
  if (campo === "limiteUsos") return valor ? String(valor) : "sem limite";
  if (campo === "ativo") return valor ? "Habilitado" : "Desativado";
  return String(valor ?? "-");
}

const reais = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** "2026-12-07T17:32:10+00:00" → "07/12/2026 às 14:32" (horário de Brasília). */
export function formatarDataEHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const partes = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const p = (tipo: string) => partes.find((x) => x.type === tipo)?.value ?? "";
  return `${p("day")}/${p("month")}/${p("year")} às ${p("hour")}:${p("minute")}`;
}

/** Texto de uma linha do histórico: um título curto e as linhas de detalhe (quem, o quê mudou, onde foi usado). */
export function descreverEvento(l: Pick<LinhaDoHistorico, "evento" | "por" | "detalhes">): { titulo: string; linhas: string[] } {
  const d = l.detalhes || {};
  const quem = l.por === "checkout" ? "Compra no site" : `Por ${l.por}`;
  switch (l.evento) {
    case "criado":
      return {
        titulo: "Cupom criado",
        linhas: [
          quem,
          `${textoDoValor("percentual", d.percentual)} de desconto · validade: ${textoDoValor("dataValidade", d.dataValidade)} · limite: ${textoDoValor("limiteUsos", d.limiteUsos)}`,
        ],
      };
    case "alterado": {
      const mudancas = (d.mudancas || {}) as Record<string, { de: unknown; para: unknown }>;
      const linhas = Object.entries(mudancas).map(([campo, m]) => `${ROTULO_CAMPO[campo] || campo}: ${textoDoValor(campo, m.de)} → ${textoDoValor(campo, m.para)}`);
      return { titulo: "Cupom alterado", linhas: [quem, ...linhas] };
    }
    case "ativado":
      return { titulo: "Cupom ativado", linhas: [quem] };
    case "desativado":
      return { titulo: "Cupom desativado", linhas: [quem] };
    case "excluido":
      return { titulo: "Cupom excluído", linhas: [quem, `Tinha ${Number(d.usosAtuais) || 0} uso(s) registrado(s)`] };
    case "usado": {
      const partes = [`Plano ${d.plano ?? "?"}`, String(d.forma ?? "")];
      if (Number(d.parcelas) > 1) partes.push(`${d.parcelas}x`);
      const valor = typeof d.valorFinal === "number" ? ` · total ${reais(d.valorFinal)}` : "";
      return { titulo: "Usado em uma compra", linhas: [`${partes.filter(Boolean).join(" · ")}${valor}`, `${d.percentual ?? "?"}% de desconto aplicado`] };
    }
  }
}
