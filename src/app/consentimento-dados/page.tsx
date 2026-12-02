import DocumentoLegalPagina from "@/components/DocumentoLegalPagina";
import { CONSENTIMENTO_DADOS } from "@/lib/documentosLegais";

export const metadata = {
  title: CONSENTIMENTO_DADOS.tituloPagina,
  description: CONSENTIMENTO_DADOS.descricaoPagina,
};

export default function PaginaConsentimentoDados() {
  return <DocumentoLegalPagina doc={CONSENTIMENTO_DADOS} />;
}
