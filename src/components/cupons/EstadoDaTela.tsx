import type { ReactNode } from "react";

/**
 * Os três estados que toda tela que consulta a API precisa mostrar: carregando, erro (com "Tentar novamente") e vazio.
 * É reutilizado pela lista e pelo detalhe de cupons.
 */
export function Carregando({ texto }: { texto: string }) {
  return (
    <div className="py-12 text-center text-xs text-slate-400" role="status" aria-live="polite">
      {texto}
    </div>
  );
}

export function ErroComTentarNovamente({ titulo, detalhe, onTentarNovamente }: { titulo: string; detalhe: string; onTentarNovamente: () => void }) {
  return (
    <div className="py-10 px-4 text-center space-y-3 bg-rose-50/60 rounded-2xl border border-rose-200" role="alert">
      <p className="text-xs font-bold text-rose-700">{titulo}</p>
      <p className="text-xs text-rose-600">{detalhe}</p>
      <button
        type="button"
        onClick={onTentarNovamente}
        className="text-[11px] font-extrabold px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
      >
        Tentar novamente
      </button>
    </div>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return (
    <div className="py-12 text-center text-xs text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
      {children}
    </div>
  );
}
