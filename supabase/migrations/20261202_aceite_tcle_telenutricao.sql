-- =========================================================================
-- MIGRAÇÃO: aceite individual do TCLE de Telenutrição na trilha de auditoria
-- Idempotente, só ADICIONA uma coluna e NÃO apaga dados. Executar no SQL Editor do Supabase.
-- (O site funciona sem ela, mas só grava o aceite do TCLE por documento depois que ela existir.)
-- =========================================================================
ALTER TABLE public.aceites_termos ADD COLUMN IF NOT EXISTS tcle_telenutricao boolean NOT NULL DEFAULT false;
