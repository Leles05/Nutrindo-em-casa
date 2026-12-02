import DocumentoLegalPagina from "@/components/DocumentoLegalPagina";
import { POLITICA_PRIVACIDADE } from "@/lib/documentosLegais";

export const metadata = {
  title: POLITICA_PRIVACIDADE.tituloPagina,
  description: POLITICA_PRIVACIDADE.descricaoPagina,
};

export default function PaginaPrivacidade() {
  return <DocumentoLegalPagina doc={POLITICA_PRIVACIDADE} />;
}
