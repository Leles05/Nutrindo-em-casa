-- =========================================================================
-- MIGRAÇÃO: histórico (log) dos cupons
-- Idempotente: só CRIA uma tabela nova e NÃO mexe em nenhum dado existente.
-- Executar no SQL Editor do Supabase.
-- (O site funciona sem ela: o painel só passa a mostrar o histórico depois que ela existir.)
--
-- Cada linha é um fato que aconteceu com um cupom:
--   criado / alterado / ativado / desativado / excluido  -> feitos pela nutricionista no painel (campo `por` = e-mail dela)
--   usado                                                -> compra concluída no checkout (campo `por` = 'checkout')
-- `cupom_id` NÃO é chave estrangeira de propósito: o histórico de um cupom excluído continua guardado.
-- Não guarda nome, CPF nem e-mail de cliente: o uso registra só plano, forma de pagamento e valores.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.cupons_historico (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  cupom_id   uuid        NOT NULL,
  codigo     text        NOT NULL,
  evento     text        NOT NULL CHECK (evento IN ('criado', 'alterado', 'ativado', 'desativado', 'excluido', 'usado')),
  por        text        NOT NULL,
  detalhes   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cupons_historico_cupom_idx ON public.cupons_historico (cupom_id, created_at DESC);

-- Segurança: RLS ligado e nenhuma política = nenhum cliente (anon/authenticated) lê ou grava.
-- Só o servidor do site (papel service_role) acessa, como nas outras tabelas.
ALTER TABLE public.cupons_historico ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cupons_historico FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.cupons_historico TO service_role;
