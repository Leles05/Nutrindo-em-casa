/**
 * Textos que a tela mostra para um cupom (Etapa 08). Funções puras, usadas na lista e no detalhe,
 * para os dois mostrarem exatamente a mesma coisa.
 */
import type { CupomPainel, StatusCupomPainel } from "@/lib/cuponsClient";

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
