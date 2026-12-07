-- =========================================================================
-- NUTRINDO EM CASA — BANCO COMPLETO (PostgreSQL / Supabase) — Etapa 07
--
-- Cria o banco do zero: tabelas, índices, regras de segurança (RLS) e funções.
-- Equivale a rodar supabase/schema.sql e depois cada arquivo de supabase/migrations/, na ordem abaixo.
--
-- COMO USAR (num projeto Supabase NOVO e VAZIO):
--   Supabase > SQL Editor > New query > cole este arquivo inteiro > Run.
--   Rode UMA vez só. (Uma segunda rodada falha de propósito no índice do Asaas, que a migração 20261122 já renomeou.)
--   Se der erro no meio, o jeito mais simples é criar outro projeto vazio e rodar de novo.
--
-- NÃO rode em um projeto que já tem dados (produção): ele foi feito para o banco de testes.
-- O fim do arquivo marca o banco como "ambiente: teste". Depois, rode supabase/teste/fks_ambiente_teste.sql para declarar as chaves estrangeiras.
--
-- Ordem: schema.sql, 20261116_seguranca_cupons_e_tabelas_proprias.sql, 20261117_parcelamento_e_renovacao.sql, 20261118_termos_de_uso_e_aceites.sql, 20261119_agenda_google_nutri.sql, 20261120_cupons_ate_99.sql, 20261121_acesso_email_unico.sql, 20261122_saida_do_asaas.sql, 20261202_aceite_tcle_telenutricao.sql, 20261207_historico_de_cupons.sql
-- =========================================================================

-- ##########################################################################
-- PARTE 0 — ESQUEMA BASE  (supabase/schema.sql)
-- ##########################################################################
-- =========================================================================
-- ESQUEMA POSTGRESQL NUTRINDO EM CASA (SUPABASE)
-- Arquitetura de Produção Escalável para Alto Volume de Assinantes
-- =========================================================================

-- Habilita extensão para geração de UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------------------------
-- 1. TABELA PROFILES (Dados dos Responsáveis, Crianças e Assinatura)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    nome TEXT,
    cpf TEXT,
    telefone TEXT,
    nome_crianca TEXT,
    idade_crianca TEXT,
    alimentos_conforto TEXT,
    principais_recusas TEXT,
    plano TEXT, -- 'mensal', 'trimestral', 'anual'
    status_assinatura TEXT DEFAULT 'AGUARDANDO_PAGAMENTO', -- 'ATIVO', 'AGUARDANDO_PAGAMENTO', 'CANCELADO', 'INADIMPLENTE'
    asaas_customer_id TEXT,
    asaas_subscription_id TEXT,
    notificacoes_email BOOLEAN DEFAULT true,
    anamnese_concluida BOOLEAN DEFAULT false,
    consulta_agendada BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices de Alta Performance para Profiles
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (email);
CREATE INDEX IF NOT EXISTS idx_profiles_asaas_customer ON public.profiles (asaas_customer_id);
CREATE INDEX IF NOT EXISTS idx_profiles_asaas_subscription ON public.profiles (asaas_subscription_id);
CREATE INDEX IF NOT EXISTS idx_profiles_status_assinatura ON public.profiles (status_assinatura);

-- -------------------------------------------------------------------------
-- 2. TABELA FATURAS (Histórico de Pagamentos e Cobranças Asaas)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.faturas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT NOT NULL,
    asaas_payment_id TEXT UNIQUE,
    descricao TEXT,
    valor NUMERIC(10, 2),
    forma_pagamento TEXT, -- 'PIX', 'CREDIT_CARD', 'BOLETO'
    status TEXT DEFAULT 'Pendente', -- 'Pago', 'Pendente', 'Vencido', 'Cancelado'
    data_emissao TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para Faturas
CREATE INDEX IF NOT EXISTS idx_faturas_user_email ON public.faturas (user_email);
CREATE INDEX IF NOT EXISTS idx_faturas_asaas_payment ON public.faturas (asaas_payment_id);
CREATE INDEX IF NOT EXISTS idx_faturas_data_emissao ON public.faturas (data_emissao DESC);

-- -------------------------------------------------------------------------
-- 3. TABELA ANAMNESES (Respostas Completas das 56 Perguntas da Dra. Laís)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.anamneses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT UNIQUE NOT NULL,
    respostas JSONB NOT NULL DEFAULT '{}'::jsonb,
    concluida BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índice GIN para busca ágil dentro do payload JSONB da Anamnese
CREATE INDEX IF NOT EXISTS idx_anamneses_user_email ON public.anamneses (user_email);
CREATE INDEX IF NOT EXISTS idx_anamneses_respostas_gin ON public.anamneses USING gin (respostas);

-- -------------------------------------------------------------------------
-- 4. TABELA MENSAGENS_CHAT (Comunicação Direta com a Equipe Dra. Laís)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mensagens_chat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT NOT NULL,
    remetente TEXT NOT NULL CHECK (remetente IN ('usuario', 'nutri')),
    texto TEXT NOT NULL,
    horario TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para Chat
CREATE INDEX IF NOT EXISTS idx_mensagens_user_email ON public.mensagens_chat (user_email);
CREATE INDEX IF NOT EXISTS idx_mensagens_created_at ON public.mensagens_chat (user_email, created_at ASC);

-- -------------------------------------------------------------------------
-- 5. TABELA DIARIO_REFEICOES (Registro dos Degraus da Escada Sensorial)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.diario_refeicoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT NOT NULL,
    alimento TEXT NOT NULL,
    refeicao TEXT NOT NULL,
    degrau TEXT NOT NULL CHECK (degrau IN ('tolerou', 'cheirou', 'tocou', 'provou', 'comeu')),
    observacoes TEXT,
    foto TEXT,
    data_registro TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Suporte retroativo caso a tabela já tenha sido criada anteriormente sem a coluna foto:
ALTER TABLE public.diario_refeicoes ADD COLUMN IF NOT EXISTS foto TEXT;

-- Índices para Diário
CREATE INDEX IF NOT EXISTS idx_diario_user_email ON public.diario_refeicoes (user_email);
CREATE INDEX IF NOT EXISTS idx_diario_data_registro ON public.diario_refeicoes (user_email, data_registro DESC);

-- -------------------------------------------------------------------------
-- 6. TABELA AGENDAMENTOS (Consultas, Metas e Lembretes Sincronizados)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.agendamentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT NOT NULL,
    titulo TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('consulta', 'meta', 'mentoria', 'lembrete')),
    data TEXT NOT NULL, -- Formato YYYY-MM-DD
    horario TEXT NOT NULL,
    plataforma TEXT DEFAULT 'Google Meet',
    link TEXT,
    concluido BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para Agendamentos
CREATE INDEX IF NOT EXISTS idx_agendamentos_user_email ON public.agendamentos (user_email);
CREATE INDEX IF NOT EXISTS idx_agendamentos_data ON public.agendamentos (data ASC);

-- -------------------------------------------------------------------------
-- SEGURANÇA E ROW LEVEL SECURITY (RLS)
-- -------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anamneses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensagens_chat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diario_refeicoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agendamentos ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read profiles' AND tablename = 'profiles') THEN
        CREATE POLICY "Allow individual read profiles" ON public.profiles FOR SELECT USING (auth.jwt() ->> 'email' = email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual update profiles' AND tablename = 'profiles') THEN
        CREATE POLICY "Allow individual update profiles" ON public.profiles FOR UPDATE USING (auth.jwt() ->> 'email' = email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read faturas' AND tablename = 'faturas') THEN
        CREATE POLICY "Allow individual read faturas" ON public.faturas FOR SELECT USING (auth.jwt() ->> 'email' = user_email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read/write anamneses' AND tablename = 'anamneses') THEN
        CREATE POLICY "Allow individual read/write anamneses" ON public.anamneses FOR ALL USING (auth.jwt() ->> 'email' = user_email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read/write chat' AND tablename = 'mensagens_chat') THEN
        CREATE POLICY "Allow individual read/write chat" ON public.mensagens_chat FOR ALL USING (auth.jwt() ->> 'email' = user_email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read/write diario' AND tablename = 'diario_refeicoes') THEN
        CREATE POLICY "Allow individual read/write diario" ON public.diario_refeicoes FOR ALL USING (auth.jwt() ->> 'email' = user_email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read/write agendamentos' AND tablename = 'agendamentos') THEN
        CREATE POLICY "Allow individual read/write agendamentos" ON public.agendamentos FOR ALL USING (auth.jwt() ->> 'email' = user_email);
    END IF;
END $$;

-- -------------------------------------------------------------------------
-- 7. TABELA DEVOLUTIVAS_SEMANAIS (Parecer Clínico, Alimentos-Alvo e Metas)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.devolutivas_semanais (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT NOT NULL,
    semana_ref TEXT,
    parecer_clinico TEXT NOT NULL,
    alimentos_alvo JSONB DEFAULT '[]'::jsonb,
    metas_semana JSONB DEFAULT '[]'::jsonb,
    profissional TEXT DEFAULT 'Dra. Laís Leles • CRN-8 18878',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para Devolutivas Semanais
CREATE INDEX IF NOT EXISTS idx_devolutivas_user_email ON public.devolutivas_semanais (user_email);
CREATE INDEX IF NOT EXISTS idx_devolutivas_created_at ON public.devolutivas_semanais (user_email, created_at DESC);

-- -------------------------------------------------------------------------
-- 8. TABELA PRESCRICOES_PLANO (Prato Seguro, Orientações e Receitas Recomendadas)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.prescricoes_plano (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT UNIQUE NOT NULL,
    orientacao_prato_seguro TEXT,
    composicao_prato JSONB DEFAULT '{"conforto": 70, "ponte": 20, "desafio": 10}'::jsonb,
    refeicoes_estruturadas JSONB DEFAULT '[]'::jsonb,
    receitas_recomendadas_ids JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para Prescrições do Plano
CREATE INDEX IF NOT EXISTS idx_prescricoes_user_email ON public.prescricoes_plano (user_email);

-- -------------------------------------------------------------------------
-- 9. TABELA RESPOSTAS_RAPIDAS_NUTRI (Banco Clínico Personalizado da Nutricionista)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.respostas_rapidas_nutri (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    categoria TEXT NOT NULL,
    titulo TEXT NOT NULL,
    texto TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS para as Novas Tabelas
ALTER TABLE public.devolutivas_semanais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescricoes_plano ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.respostas_rapidas_nutri ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read/write devolutivas' AND tablename = 'devolutivas_semanais') THEN
        CREATE POLICY "Allow individual read/write devolutivas" ON public.devolutivas_semanais FOR ALL USING (auth.jwt() ->> 'email' = user_email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow individual read/write prescricoes' AND tablename = 'prescricoes_plano') THEN
        CREATE POLICY "Allow individual read/write prescricoes" ON public.prescricoes_plano FOR ALL USING (auth.jwt() ->> 'email' = user_email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow read all respostas rapidas' AND tablename = 'respostas_rapidas_nutri') THEN
        CREATE POLICY "Allow read all respostas rapidas" ON public.respostas_rapidas_nutri FOR ALL USING (true);
    END IF;
END $$;

-- ##########################################################################
-- PARTE 1 — MIGRAÇÃO 20261116_seguranca_cupons_e_tabelas_proprias  (supabase/migrations/20261116_seguranca_cupons_e_tabelas_proprias.sql)
-- ##########################################################################
-- =========================================================================
-- MIGRAÇÃO: segurança (RLS), colunas faltantes e tabelas próprias
-- Idempotente: pode ser executada mais de uma vez sem efeitos colaterais.
-- NÃO APAGA NENHUM DADO EXISTENTE (cupons/cursos antigos são COPIADOS).
-- Executar no Supabase: SQL Editor > New query > colar > Run.
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1) COLUNAS QUE O CÓDIGO USA E O BANCO REAL NÃO TINHA
--    (as gravações nelas falhavam em silêncio: onboarding e foto de perfil)
-- -------------------------------------------------------------------------
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS anamnese_concluida boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS consulta_agendada  boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url         text;
-- Fim do período já pago quando o cliente cancela (acesso mantido até lá)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS acesso_ate         timestamptz;

-- Quem já tem anamnese concluída / consulta marcada fica coerente
UPDATE public.profiles p SET anamnese_concluida = true
 WHERE EXISTS (SELECT 1 FROM public.anamneses a WHERE a.user_email = p.email AND a.concluida = true)
   AND COALESCE(p.anamnese_concluida, false) = false;

UPDATE public.profiles p SET consulta_agendada = true
 WHERE EXISTS (SELECT 1 FROM public.agendamentos g WHERE g.user_email = p.email AND g.tipo = 'consulta')
   AND COALESCE(p.consulta_agendada, false) = false;

-- CPF é usado no login: guardar sempre só dígitos e não permitir duplicidade
UPDATE public.profiles SET cpf = regexp_replace(cpf, '\D', '', 'g') WHERE cpf ~ '\D';
CREATE INDEX IF NOT EXISTS idx_profiles_cpf ON public.profiles (cpf);

-- -------------------------------------------------------------------------
-- 2) TABELA PRÓPRIA DE CUPONS (antes: JSON dentro de respostas_rapidas_nutri)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cupons (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo        text    NOT NULL,
    percentual    integer NOT NULL CHECK (percentual BETWEEN 1 AND 90),
    data_validade date,
    limite_usos   integer CHECK (limite_usos IS NULL OR limite_usos > 0),
    usos_atuais   integer NOT NULL DEFAULT 0 CHECK (usos_atuais >= 0),
    ativo         boolean NOT NULL DEFAULT true,
    created_at    timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE UNIQUE INDEX IF NOT EXISTS cupons_codigo_unico ON public.cupons (upper(codigo));

-- Copia os cupons já existentes (mantém os originais intactos)
INSERT INTO public.cupons (codigo, percentual, data_validade, limite_usos, usos_atuais, ativo, created_at)
SELECT upper(trim(COALESCE(j->>'codigo', r.titulo))),
       LEAST(GREATEST(COALESCE(NULLIF(j->>'percentual','')::numeric, 1)::int, 1), 90),
       NULLIF(left(COALESCE(j->>'dataValidade',''), 10), '')::date,
       NULLIF(NULLIF(j->>'limiteUsos','')::numeric::int, 0),
       COALESCE(NULLIF(j->>'usosAtuais','')::numeric::int, 0),
       COALESCE((j->>'ativo')::boolean, true),
       r.created_at
  FROM public.respostas_rapidas_nutri r
  CROSS JOIN LATERAL (SELECT CASE WHEN r.categoria = 'CUPOM_DESCONTO' THEN r.texto::jsonb END AS j) x
 WHERE r.categoria = 'CUPOM_DESCONTO'
ON CONFLICT DO NOTHING;

-- Uso de cupom ATÔMICO: valida (ativo/validade/limite) e incrementa numa única instrução.
-- Evita estourar o limite com duas compras simultâneas. Retorna o cupom consumido ou nada.
CREATE OR REPLACE FUNCTION public.consumir_cupom(p_codigo text)
RETURNS TABLE (id uuid, codigo text, percentual integer)
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
    UPDATE public.cupons c
       SET usos_atuais = c.usos_atuais + 1
     WHERE upper(c.codigo) = upper(trim(p_codigo))
       AND c.ativo
       AND (c.data_validade IS NULL OR c.data_validade >= (now() AT TIME ZONE 'America/Sao_Paulo')::date)
       AND (c.limite_usos IS NULL OR c.usos_atuais < c.limite_usos)
    RETURNING c.id, c.codigo, c.percentual;
$$;

-- Devolve um uso (ex.: cobrança que falhou depois de consumir o cupom)
CREATE OR REPLACE FUNCTION public.devolver_cupom(p_codigo text)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
    UPDATE public.cupons SET usos_atuais = GREATEST(usos_atuais - 1, 0)
     WHERE upper(codigo) = upper(trim(p_codigo));
$$;

-- -------------------------------------------------------------------------
-- 3) CURSOS: estrutura e materiais de aula em tabelas próprias
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.curso_estrutura (
    id          smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),   -- registro único
    modulos     jsonb NOT NULL DEFAULT '[]'::jsonb,
    updated_at  timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);

INSERT INTO public.curso_estrutura (id, modulos)
SELECT 1, CASE WHEN r.categoria = 'ESTRUTURA_CURSO' THEN r.texto::jsonb END
  FROM public.respostas_rapidas_nutri r
 WHERE r.categoria = 'ESTRUTURA_CURSO'
 ORDER BY r.created_at DESC
 LIMIT 1
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.materiais_aulas (
    aula_id        integer PRIMARY KEY,
    titulo         text,
    descricao      text,
    video_url      text,
    material_anexo jsonb,
    atualizado_em  timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);

INSERT INTO public.materiais_aulas (aula_id, titulo, descricao, video_url, material_anexo, atualizado_em)
SELECT (j->>'aula_id')::int, j->>'titulo', j->>'descricao', j->>'video_url',
       CASE WHEN j->'material_anexo' = 'null'::jsonb THEN NULL ELSE j->'material_anexo' END,
       COALESCE(NULLIF(j->>'atualizado_em','')::timestamptz, r.created_at)
  FROM public.respostas_rapidas_nutri r
  CROSS JOIN LATERAL (SELECT CASE WHEN r.categoria = 'CURSO_MATERIAL_AULA' THEN r.texto::jsonb END AS j) x
 WHERE r.categoria = 'CURSO_MATERIAL_AULA' AND (j->>'aula_id') IS NOT NULL
ON CONFLICT (aula_id) DO NOTHING;

-- -------------------------------------------------------------------------
-- 4) IDEMPOTÊNCIA DO WEBHOOK DO ASAAS
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.asaas_eventos (
    id          text PRIMARY KEY,                 -- id do evento enviado pelo Asaas
    evento      text,
    payment_id  text,
    recebido_em timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);

-- -------------------------------------------------------------------------
-- 5) SEGURANÇA: o app só acessa o banco pelo servidor (service_role).
--    O navegador nunca usa o banco direto, então anon/authenticated ficam SEM acesso.
--    RLS ligado em tudo = defesa em profundidade (sem políticas = nega tudo).
-- -------------------------------------------------------------------------
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles','faturas','anamneses','mensagens_chat','diario_refeicoes','agendamentos',
    'devolutivas_semanais','prescricoes_plano','respostas_rapidas_nutri',
    'cupons','curso_estrutura','materiais_aulas','asaas_eventos'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
  END LOOP;
END $$;

-- Remove políticas antigas (incluindo a "USING (true)" que deixava qualquer pessoa ler/editar)
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname FROM pg_policies
     WHERE schemaname = 'public'
       AND tablename IN ('profiles','faturas','anamneses','mensagens_chat','diario_refeicoes','agendamentos',
                         'devolutivas_semanais','prescricoes_plano','respostas_rapidas_nutri')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END $$;

-- Funções de cupom: só o servidor (service_role) pode chamar
REVOKE ALL ON FUNCTION public.consumir_cupom(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.devolver_cupom(text)  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consumir_cupom(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.devolver_cupom(text)  TO service_role;

-- service_role mantém acesso total às tabelas novas
GRANT ALL ON public.cupons, public.curso_estrutura, public.materiais_aulas, public.asaas_eventos TO service_role;

-- =========================================================================
-- VERIFICAÇÃO (rode depois, opcional): deve listar 13 tabelas com rls = true
--   SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname='public' ORDER BY 1;
--   SELECT count(*) FROM public.cupons;  -- deve incluir o cupom que já existia (TESTE)
-- =========================================================================

-- ##########################################################################
-- PARTE 2 — MIGRAÇÃO 20261117_parcelamento_e_renovacao  (supabase/migrations/20261117_parcelamento_e_renovacao.sql)
-- ##########################################################################
-- =========================================================================
-- MIGRAÇÃO: parcelamento no cartão + renovação automática
-- Idempotente e SEM apagar dados. Executar no SQL Editor do Supabase.
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1) Campos de renovação no perfil (nenhum é sensível)
-- -------------------------------------------------------------------------
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS parcelas                  integer DEFAULT 1;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS asaas_installment_id      text;    -- compra parcelada atual
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS proxima_cobranca          date;    -- fim do período = data da renovação
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS renovacao_automatica      boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS renovacao_falhas          integer DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS renovacao_ultima_tentativa date;   -- no máx. 1 tentativa por dia
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS renovacao_aviso_ciclo     date;    -- ciclo (proxima_cobranca) já avisado por e-mail

CREATE INDEX IF NOT EXISTS idx_profiles_installment ON public.profiles (asaas_installment_id);
CREATE INDEX IF NOT EXISTS idx_profiles_proxima_cobranca ON public.profiles (proxima_cobranca) WHERE renovacao_automatica;

-- -------------------------------------------------------------------------
-- 2) Cartão salvo para a renovação — TABELA SEPARADA e trancada.
--    O token só funciona com a chave de API do Asaas, mas mesmo assim nunca deve
--    trafegar para o navegador (várias rotas devolvem o perfil inteiro).
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cartoes_salvos (
    user_email  text PRIMARY KEY,
    token       text NOT NULL,          -- creditCardToken do Asaas (não é o número do cartão)
    ultimos4    text,
    bandeira    text,
    ip_compra   text,                   -- IP do comprador na 1ª compra (o Asaas exige remoteIp)
    updated_at  timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);

-- -------------------------------------------------------------------------
-- 3) Faturas: uma linha por parcela
-- -------------------------------------------------------------------------
ALTER TABLE public.faturas ADD COLUMN IF NOT EXISTS parcela_numero         integer;
ALTER TABLE public.faturas ADD COLUMN IF NOT EXISTS parcelas_total         integer;
ALTER TABLE public.faturas ADD COLUMN IF NOT EXISTS asaas_installment_id   text;
CREATE INDEX IF NOT EXISTS idx_faturas_installment ON public.faturas (asaas_installment_id);

-- -------------------------------------------------------------------------
-- 4) Segurança: só o servidor (service_role) acessa
-- -------------------------------------------------------------------------
ALTER TABLE public.cartoes_salvos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cartoes_salvos FROM anon, authenticated;
GRANT ALL ON public.cartoes_salvos TO service_role;

-- =========================================================================
-- VERIFICAÇÃO (opcional):
--   SELECT column_name FROM information_schema.columns
--    WHERE table_name='profiles' AND column_name IN ('parcelas','proxima_cobranca','renovacao_automatica');
-- =========================================================================

-- ##########################################################################
-- PARTE 3 — MIGRAÇÃO 20261118_termos_de_uso_e_aceites  (supabase/migrations/20261118_termos_de_uso_e_aceites.sql)
-- ##########################################################################
-- =========================================================================
-- MIGRAÇÃO: aceite dos Termos de Uso / consentimento LGPD (com trilha de auditoria)
-- Idempotente e SEM apagar dados. Executar no SQL Editor do Supabase.
-- =========================================================================

-- 1) Situação atual do aceite no perfil (consulta rápida a cada login)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS termos_versao          text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS termos_aceito_em       timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS consentimento_saude_em timestamptz;

-- 2) Trilha de auditoria: cada aceite vira uma linha que NUNCA é alterada (prova do consentimento)
CREATE TABLE IF NOT EXISTS public.aceites_termos (
    id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email            text    NOT NULL,
    versao                text    NOT NULL,            -- versão dos Termos/Política aceita
    termos                boolean NOT NULL DEFAULT true,
    privacidade           boolean NOT NULL DEFAULT true,
    consentimento_saude   boolean NOT NULL DEFAULT false,  -- dados de saúde da criança (LGPD art. 11 e 14)
    renovacao_automatica  boolean NOT NULL DEFAULT false,  -- ciente da renovação automática no cartão
    origem                text    NOT NULL,            -- 'checkout' ou 'app'
    ip                    text,
    user_agent            text,
    created_at            timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_aceites_email ON public.aceites_termos (user_email, created_at DESC);

-- 3) Segurança: só o servidor (service_role) acessa
ALTER TABLE public.aceites_termos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aceites_termos FROM anon, authenticated;
GRANT ALL ON public.aceites_termos TO service_role;

-- ##########################################################################
-- PARTE 4 — MIGRAÇÃO 20261119_agenda_google_nutri  (supabase/migrations/20261119_agenda_google_nutri.sql)
-- ##########################################################################
-- ============================================================================
-- Agenda sincronizada com o Google Agenda da nutricionista
-- Rode este arquivo inteiro no SQL Editor do Supabase (pode rodar mais de uma vez).
-- ============================================================================

-- 1) Conexão com o Google da nutricionista (uma única linha, id = 'nutri').
--    O refresh_token fica SÓ no servidor: a tabela é inacessível para anon/authenticated.
CREATE TABLE IF NOT EXISTS public.google_integracao (
  id             text PRIMARY KEY DEFAULT 'nutri' CHECK (id = 'nutri'),
  usuario_email  text NOT NULL,              -- e-mail da conta da nutri no sistema
  google_email   text,                       -- conta Google conectada (pode ser outra)
  refresh_token  text NOT NULL,
  access_token   text,
  expira_em      timestamptz,
  escopos        text,
  calendario_id  text NOT NULL DEFAULT 'primary',
  conectado_em   timestamptz NOT NULL DEFAULT now(),
  atualizado_em  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.google_integracao ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.google_integracao FROM anon, authenticated;

-- 2) Ligação de cada consulta com o evento criado no Google Agenda
ALTER TABLE public.agendamentos ADD COLUMN IF NOT EXISTS google_event_id        text;
ALTER TABLE public.agendamentos ADD COLUMN IF NOT EXISTS google_sincronizado_em timestamptz;
CREATE INDEX IF NOT EXISTS idx_agendamentos_google_event ON public.agendamentos (google_event_id)
  WHERE google_event_id IS NOT NULL;

-- 3) Dois pacientes não podem ficar com a mesma consulta (data + horário)
--    (a regra já existia no código; agora o banco também garante, mesmo com cliques simultâneos)
DO $$
BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_agendamentos_consulta_data_horario
    ON public.agendamentos (data, horario)
    WHERE tipo = 'consulta';
EXCEPTION WHEN unique_violation THEN
  RAISE NOTICE 'Já existem consultas duplicadas no mesmo dia e horário: corrija-as e rode este bloco de novo.';
END $$;

-- ##########################################################################
-- PARTE 5 — MIGRAÇÃO 20261120_cupons_ate_99  (supabase/migrations/20261120_cupons_ate_99.sql)
-- ##########################################################################
-- Cupons passam a poder ter de 1% até 99% de desconto (antes o limite era 90%).
-- Rode no SQL Editor do Supabase (pode rodar mais de uma vez).
DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname FROM pg_constraint
     WHERE conrelid = 'public.cupons'::regclass
       AND contype = 'c'
       AND pg_get_constraintdef(oid) ILIKE '%percentual%'
  LOOP
    EXECUTE format('ALTER TABLE public.cupons DROP CONSTRAINT %I', c.conname);
  END LOOP;
  ALTER TABLE public.cupons
    ADD CONSTRAINT cupons_percentual_check CHECK (percentual BETWEEN 1 AND 99);
END $$;

-- ##########################################################################
-- PARTE 6 — MIGRAÇÃO 20261121_acesso_email_unico  (supabase/migrations/20261121_acesso_email_unico.sql)
-- ##########################################################################
-- Evita e-mails de boas-vindas repetidos (checkout + avisos do Asaas chegando juntos).
-- Rode no SQL Editor do Supabase (pode rodar mais de uma vez).
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS acesso_enviado_em timestamptz;

-- ##########################################################################
-- PARTE 7 — MIGRAÇÃO 20261122_saida_do_asaas  (supabase/migrations/20261122_saida_do_asaas.sql)
-- ##########################################################################
-- Saída definitiva do Asaas: nomes neutros e remoção do que só existia por causa dele.
-- Rode no SQL Editor do Supabase (pode rodar mais de uma vez).
-- Atenção: renomeia colunas usadas pelo código. Aplique junto com o deploy desta versão.

DO $$
BEGIN
  -- perfis
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='asaas_customer_id') THEN
    ALTER TABLE public.profiles RENAME COLUMN asaas_customer_id TO gateway_cliente_id;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='asaas_subscription_id') THEN
    ALTER TABLE public.profiles RENAME COLUMN asaas_subscription_id TO gateway_assinatura_id;
  END IF;
  -- faturas
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='faturas' AND column_name='asaas_payment_id') THEN
    ALTER TABLE public.faturas RENAME COLUMN asaas_payment_id TO gateway_pagamento_id;
  END IF;
  -- eventos de webhook já processados (evita processar o mesmo aviso duas vezes)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='asaas_eventos') THEN
    ALTER TABLE public.asaas_eventos RENAME TO gateway_eventos;
  END IF;
END $$;

-- Parcelamento por fatura e cartão salvo eram específicos do Asaas
ALTER TABLE public.profiles DROP COLUMN IF EXISTS asaas_installment_id;
ALTER TABLE public.faturas  DROP COLUMN IF EXISTS asaas_installment_id;
DROP TABLE IF EXISTS public.cartoes_salvos;

-- Índices com nomes neutros (só estética)
ALTER INDEX IF EXISTS public.idx_profiles_asaas_customer     RENAME TO idx_profiles_gateway_cliente;
ALTER INDEX IF EXISTS public.idx_profiles_asaas_subscription RENAME TO idx_profiles_gateway_assinatura;
ALTER INDEX IF EXISTS public.idx_faturas_asaas_payment       RENAME TO idx_faturas_gateway_pagamento;
DROP INDEX IF EXISTS public.idx_profiles_installment;
DROP INDEX IF EXISTS public.idx_faturas_installment;

-- ##########################################################################
-- PARTE 8 — MIGRAÇÃO 20261202_aceite_tcle_telenutricao  (supabase/migrations/20261202_aceite_tcle_telenutricao.sql)
-- ##########################################################################
-- =========================================================================
-- MIGRAÇÃO: aceite individual do TCLE de Telenutrição na trilha de auditoria
-- Idempotente, só ADICIONA uma coluna e NÃO apaga dados. Executar no SQL Editor do Supabase.
-- (O site funciona sem ela, mas só grava o aceite do TCLE por documento depois que ela existir.)
-- =========================================================================
ALTER TABLE public.aceites_termos ADD COLUMN IF NOT EXISTS tcle_telenutricao boolean NOT NULL DEFAULT false;

-- ##########################################################################
-- PARTE 9 — MIGRAÇÃO 20261207_historico_de_cupons  (supabase/migrations/20261207_historico_de_cupons.sql)
-- ##########################################################################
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

-- ##########################################################################
-- PARTE FINAL — PERMISSÕES DO SERVIDOR
-- A API do projeto acessa o banco com a chave secreta (papel service_role). Garante o acesso mesmo se o projeto
-- estiver configurado para NÃO expor tabelas novas automaticamente. Os clientes (papéis anon e authenticated)
-- continuam sem acesso direto: as tabelas têm RLS ligado e nenhuma política liberando leitura.
-- ##########################################################################
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- ##########################################################################
-- CONFERÊNCIA (opcional): rode depois e compare com a lista de tabelas esperadas
--   select table_name from information_schema.tables where table_schema = 'public' order by 1;
-- ##########################################################################

-- Marca este banco como ambiente de testes. A trava de supabase/teste/fks_ambiente_teste.sql le esta marca.
-- NAO rode este COMMENT no banco de producao.
COMMENT ON SCHEMA public IS 'ambiente: teste';
