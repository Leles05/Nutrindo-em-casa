import DocumentoLegalPagina from "@/components/DocumentoLegalPagina";
import { TCLE_TELENUTRICAO } from "@/lib/documentosLegais";

export const metadata = {
  title: TCLE_TELENUTRICAO.tituloPagina,
  description: TCLE_TELENUTRICAO.descricaoPagina,
};

export default function PaginaTcleTelenutricao() {
  return <DocumentoLegalPagina doc={TCLE_TELENUTRICAO} />;
}
