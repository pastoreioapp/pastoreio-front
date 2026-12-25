-- Diagnóstico do gerenciamento de usuários pela Secretaria.
-- Somente consultas: não altera dados. As contas são identificadas apenas por user_id.
-- Funciona antes e depois da migration 08: enquanto a coluna "ativo" não existir,
-- to_jsonb(p) ->> 'ativo' devolve NULL e a conta é considerada ativa.

-- 1. Contas em auth.users sem linha em user_profiles
SELECT u.id AS user_id
FROM auth.users u
LEFT JOIN public.user_profiles p ON p.user_id = u.id
WHERE p.user_id IS NULL
ORDER BY u.id;

-- 2. Linhas de user_profiles com profile nulo ou vazio
SELECT p.user_id
FROM public.user_profiles p
WHERE p.profile IS NULL
   OR cardinality(p.profile) = 0
ORDER BY p.user_id;

-- 3. Linhas de user_profiles órfãs (sem conta em auth.users)
SELECT p.user_id
FROM public.user_profiles p
LEFT JOIN auth.users u ON u.id = p.user_id
WHERE u.id IS NULL
ORDER BY p.user_id;

-- 4. Contas ativas sem papel (sem perfil ou com profile vazio)
SELECT u.id AS user_id
FROM auth.users u
LEFT JOIN public.user_profiles p ON p.user_id = u.id
WHERE COALESCE((to_jsonb(p) ->> 'ativo')::boolean, true)
  AND COALESCE(cardinality(array_remove(p.profile, NULL)), 0) = 0
ORDER BY u.id;

-- 5. Papéis desconhecidos (fora do enum Perfil)
SELECT p.user_id, papel
FROM public.user_profiles p
CROSS JOIN LATERAL unnest(p.profile) AS papel
WHERE papel IS NULL
   OR papel NOT IN (
     'ADMINISTRADOR_SISTEMA',
     'ADMINISTRADOR_IGREJA',
     'SECRETARIA',
     'LIDER_CELULA',
     'AUXILIAR_CELULA',
     'MEMBRO'
   )
ORDER BY p.user_id, papel;
