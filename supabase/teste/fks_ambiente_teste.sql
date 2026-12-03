-- =====================================================================================================
-- Nutrindo em Casa - Etapa 07: chaves estrangeiras (FKs) - SOMENTE AMBIENTE DE TESTE
-- =====================================================================================================
-- O banco de producao NAO recebe este arquivo. Nele o relacionamento entre as tabelas e "logico":
-- todas ligam a profiles pelo e-mail, mas o banco nao o impoe. Aqui, no banco de testes usado na avaliacao,
-- o relacionamento passa a ser declarado e imposto pelo proprio PostgreSQL (integridade referencial).
--
-- Como usar (SQL Editor do projeto "nutrindo-em-casa-testes"):
--   1. rode supabase/setup_completo.sql (cria as tabelas e marca o banco como "ambiente: teste");
--   2. rode este arquivo. Pode ser rodado mais de uma vez: FK que ja existe e ignorada.
--
-- Trava de seguranca: se o banco nao tiver a marca "ambiente: teste", o arquivo para com erro e nao altera nada.
-- Para marcar um banco de testes ja criado:  COMMENT ON SCHEMA public IS 'ambiente: teste';
-- =====================================================================================================

DO $$
BEGIN
  IF coalesce(obj_description('public'::regnamespace, 'pg_namespace'), '') <> 'ambiente: teste' THEN
    RAISE EXCEPTION 'Este script e exclusivo do ambiente de testes. Este banco nao tem a marca "ambiente: teste"; nada foi alterado.';
  END IF;
END $$;

-- Regras de exclusao (ON DELETE) e troca de e-mail (ON UPDATE CASCADE em todas):
--   CASCADE   conteudo do proprio paciente (diario, chat, anamnese, prescricao, devolutivas, agenda):
--             se o perfil for apagado (ex.: pedido de eliminacao de dados na LGPD), leva junto o que e dele.
--   RESTRICT  faturas e aceites_termos: registros fiscais e de prova de consentimento nao somem em cascata;
--             o banco recusa apagar o perfil enquanto eles existirem.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('anamneses',            'CASCADE'),
      ('mensagens_chat',       'CASCADE'),
      ('diario_refeicoes',     'CASCADE'),
      ('agendamentos',         'CASCADE'),
      ('devolutivas_semanais', 'CASCADE'),
      ('prescricoes_plano',    'CASCADE'),
      ('faturas',              'RESTRICT'),
      ('aceites_termos',       'RESTRICT')
    ) AS t(tabela, ao_apagar)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conname = 'fk_' || r.tabela || '_perfil' AND conrelid = ('public.' || r.tabela)::regclass
    ) THEN
      EXECUTE format(
        'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (user_email) REFERENCES public.profiles (email) ON UPDATE CASCADE ON DELETE %s',
        r.tabela, 'fk_' || r.tabela || '_perfil', r.ao_apagar
      );
    END IF;
  END LOOP;
END $$;

-- Conferencia: deve listar 8 chaves estrangeiras.
SELECT conrelid::regclass AS tabela, conname AS chave, confdeltype AS ao_apagar  -- c = CASCADE, r = RESTRICT
FROM pg_constraint
WHERE contype = 'f' AND connamespace = 'public'::regnamespace
ORDER BY 1;
