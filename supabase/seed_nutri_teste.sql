-- =========================================================================
-- CONTA DA NUTRICIONISTA NO BANCO DE TESTES
--
-- 1) No Supabase: Authentication > Users > Add user > Create new user
--    e-mail: metodonutrindoemcasa@gmail.com   senha: (uma senha de teste)   marque "Auto Confirm User".
-- 2) Rode este SQL no SQL Editor. Ele marca a conta como nutricionista (papel guardado em app_metadata,
--    que o usuário não consegue editar sozinho) e cria o perfil dela.
-- =========================================================================
UPDATE auth.users
   SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role": "nutri"}'::jsonb
 WHERE email = 'metodonutrindoemcasa@gmail.com';

INSERT INTO public.profiles (email, nome, status_assinatura)
VALUES ('metodonutrindoemcasa@gmail.com', 'Dra. Laís Leles', 'ATIVO')
ON CONFLICT (email) DO NOTHING;

-- Conferência: deve listar 1 linha com role = nutri
SELECT email, raw_app_meta_data ->> 'role' AS role FROM auth.users WHERE email = 'metodonutrindoemcasa@gmail.com';
