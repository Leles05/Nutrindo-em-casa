import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, FileText } from "lucide-react";
import { DOCUMENTOS_ACEITE, type DocumentoLegal } from "@/lib/documentosLegais";
import { TERMOS_DATA, TERMOS_VERSAO } from "@/lib/termos";

/** Texto com trechos **em negrito**. */
function comNegrito(texto: string): ReactNode[] {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((parte, i) =>
    parte.startsWith("**") && parte.endsWith("**") ? <strong key={i}>{parte.slice(2, -2)}</strong> : parte
  );
}

/** Página de leitura de um documento legal (mesmo visual dos Termos de Uso). */
export default function DocumentoLegalPagina({ doc }: { doc: DocumentoLegal }) {
  return (
    <div className="min-h-screen bg-[#F0EAE1] text-slate-800 font-sans flex flex-col justify-between selection:bg-[#4C6C54]/20">
      <header className="w-full bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao Início</span>
          </Link>
          <Link href="/" className="relative h-9 w-28 block">
            <Image src="/logo-transparente.png" alt="Nutrindo em Casa" fill sizes="112px" className="object-contain" priority />
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1 w-full space-y-8">
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#4C6C54]/10 text-[#4C6C54] border border-[#4C6C54]/20">
            <FileText className="h-3.5 w-3.5" />
            <span>{doc.selo}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3D5A45] tracking-tight">{doc.titulo}</h1>
          {doc.introducao?.map((p, i) => (
            <p key={i} className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {comNegrito(p)}
            </p>
          ))}
          <p className="text-[11px] text-slate-400">
            Última atualização: {TERMOS_DATA} • Versão {TERMOS_VERSAO}
          </p>
        </div>

        <div className="space-y-6">
          {doc.secoes.map((s) => (
            <section key={s.titulo} className="p-6 sm:p-8 rounded-3xl border shadow-2xs space-y-3 bg-white border-slate-200/80">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">{s.titulo}</h2>
              {s.blocos.map((b, i) =>
                typeof b === "string" ? (
                  <p key={i} className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {comNegrito(b)}
                  </p>
                ) : (
                  <ul key={i} className="text-xs sm:text-sm text-slate-600 space-y-1.5 list-disc pl-5 leading-relaxed">
                    {b.map((item, j) => (
                      <li key={j}>{comNegrito(item)}</li>
                    ))}
                  </ul>
                )
              )}
            </section>
          ))}
          {doc.rodape && (
            <p className="text-xs text-slate-500 leading-relaxed bg-white/60 border border-slate-200/80 rounded-2xl p-4">{doc.rodape}</p>
          )}
        </div>
      </main>

      <footer className="w-full bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 Nutrindo em Casa • Dra. Laís Leles • CRN-8 18878</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {DOCUMENTOS_ACEITE.map((d) => (
              <Link key={d.id} href={d.href} className="hover:text-slate-800 transition-colors">
                {d.titulo}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
