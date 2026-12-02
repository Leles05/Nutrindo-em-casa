"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { DOCUMENTOS_ACEITE, type IdDocumento } from "@/lib/documentosLegais";
import { encerrarSessao } from "@/hooks/useAuthGuard";

// Páginas abertas ao público: a janela de aceite só aparece para quem está logado
const ROTAS_PUBLICAS = ["/login", "/termos", "/privacidade", "/tcle-telenutricao", "/consentimento-dados", "/pagamento", "/criar-senha", "/esqueci-senha", "/redefinir-senha", "/auth"];

function ehRotaPublica(caminho: string) {
  return caminho === "/" || ROTAS_PUBLICAS.some((r) => caminho === r || caminho.startsWith(r + "/"));
}

/**
 * Tela de boas-vindas com o aceite OBRIGATÓRIO dos quatro documentos (Termos de Uso e Contratação, Política de Privacidade,
 * TCLE de Telenutrição e Consentimento para dados da criança).
 * Aparece por cima de todo o sistema assim que o cliente entra (e de novo sempre que a versão dos documentos mudar).
 * Só fecha depois de TODAS as caixas marcadas e do aceite registrado no servidor; a única outra saída é sair da conta.
 */
export default function TermosGate() {
  const caminho = usePathname();
  const [versao, setVersao] = useState<string | null>(null);
  const [marcados, setMarcados] = useState<Record<IdDocumento, boolean>>({ termos: false, privacidade: false, tcle: false, consentimento: false });
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (ehRotaPublica(caminho)) {
      setVersao(null);
      return;
    }
    let cancelado = false;
    const token = localStorage.getItem("nutrindo_auth_token");
    const papel = localStorage.getItem("nutrindo_user_role");
    if (!token || papel === "nutri") return;

    fetch("/api/termos")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelado && d?.precisaAceitar) setVersao(d.versaoAtual);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [caminho]);

  // Trava a rolagem da página de trás enquanto a janela estiver aberta
  useEffect(() => {
    if (!versao) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [versao]);

  if (!versao) return null;

  const todosMarcados = DOCUMENTOS_ACEITE.every((d) => marcados[d.id]);

  const alternar = (id: IdDocumento) => setMarcados((m) => ({ ...m, [id]: !m[id] }));

  const aceitar = async () => {
    if (!todosMarcados) return;
    setErro("");
    setEnviando(true);
    try {
      const res = await fetch("/api/termos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versao, aceites: marcados }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErro(data.message || "Não foi possível registrar o aceite. Tente novamente.");
        return;
      }
      setVersao(null);
      setMarcados({ termos: false, privacidade: false, tcle: false, consentimento: false });
    } catch {
      setErro("Falha de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="termos-titulo"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-3 sm:p-6"
    >
      <div className="w-full max-w-xl max-h-[94vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-slate-200 p-5 sm:p-8">
        <h2 id="termos-titulo" className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Bem-vindo(a) ao Nutrindo em Casa! 💛
        </h2>
        <p className="mt-3 text-sm text-slate-500 leading-relaxed">
          Antes de começar, precisamos que você leia e confirme alguns documentos importantes para a utilização da plataforma e o acompanhamento nutricional.
        </p>

        <div className="mt-5">
          {DOCUMENTOS_ACEITE.map((d, i) => (
            <div key={d.id} className={`py-4 ${i > 0 ? "border-t border-slate-200" : ""}`}>
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={marcados[d.id]}
                  aria-labelledby={`aceite-${d.id}`}
                  onClick={() => alternar(d.id)}
                  className={`mt-1 h-6 w-6 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors cursor-pointer ${
                    marcados[d.id] ? "bg-[#4C6C54] border-[#4C6C54] text-white" : "bg-white border-slate-300 hover:border-[#4C6C54]"
                  }`}
                >
                  {marcados[d.id] && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    id={`aceite-${d.id}`}
                    onClick={() => alternar(d.id)}
                    className="text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug cursor-pointer"
                  >
                    Li e concordo com {d.frase}.
                  </p>
                  <p className="mt-1 text-xs sm:text-[13px] text-slate-500 leading-relaxed">{d.descricao}</p>
                  <div className="mt-2 text-right">
                    <Link
                      href={d.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] text-slate-700 underline underline-offset-2 hover:text-[#3D5A45]"
                    >
                      Visualizar documento <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {erro && (
          <p className="mb-3 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 text-center" role="alert">
            {erro}
          </p>
        )}

        <div className="border-t border-slate-200 pt-5 space-y-2">
          <button
            type="button"
            onClick={aceitar}
            disabled={!todosMarcados || enviando}
            className="w-full h-12 rounded-full bg-[#4C6C54] hover:bg-[#3a5340] disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {enviando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Registrando...</span>
              </>
            ) : (
              <span>Confirmar e continuar</span>
            )}
          </button>
          <p className="text-center text-xs sm:text-[13px] text-slate-500 leading-relaxed">
            É necessário confirmar a leitura e concordância dos documentos obrigatórios. Versão {versao}.
          </p>
          <button
            type="button"
            onClick={() => encerrarSessao()}
            disabled={enviando}
            className="w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            Não aceito (sair da conta)
          </button>
        </div>
      </div>
    </div>
  );
}
