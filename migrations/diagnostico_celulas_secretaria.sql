-- Diagnóstico somente leitura para o change gerenciamento-celulas-secretaria.
-- Não altera dados. Corrija os conflitos listados antes de aplicar
-- migrations/gerenciamento_celulas_secretaria.sql.
-- Célula com mais de um líder é válida e não impede a migration.

-- 1. Pessoas membros de duas células (papel ausente ou inválido conta como membro)
SELECT
  mc.membro_id,
  COUNT(*) AS vinculos_membro,
  ARRAY_AGG(mc.celula_id ORDER BY mc.celula_id) AS celulas
FROM public.membros_celula mc
JOIN public.celulas c ON c.id = mc.celula_id
WHERE mc.deletado = false
  AND mc.data_saida IS NULL
  AND c.deletado = false
  AND (
    mc.papel_celula IS NULL
    OR UPPER(TRIM(mc.papel_celula)) NOT IN (
      'LIDER_CELULA',
      'AUXILIAR_CELULA',
      'VISITANTE'
    )
  )
GROUP BY mc.membro_id
HAVING COUNT(*) > 1
ORDER BY mc.membro_id;

-- 2. Pessoas líderes ou auxiliares em duas células
SELECT
  mc.membro_id,
  COUNT(*) AS vinculos_lideranca,
  ARRAY_AGG(mc.celula_id ORDER BY mc.celula_id) AS celulas,
  ARRAY_AGG(UPPER(TRIM(mc.papel_celula)) ORDER BY mc.celula_id) AS papeis
FROM public.membros_celula mc
JOIN public.celulas c ON c.id = mc.celula_id
WHERE mc.deletado = false
  AND mc.data_saida IS NULL
  AND c.deletado = false
  AND UPPER(TRIM(mc.papel_celula)) IN ('LIDER_CELULA', 'AUXILIAR_CELULA')
GROUP BY mc.membro_id
HAVING COUNT(*) > 1
ORDER BY mc.membro_id;

-- 3. Vínculos repetidos na mesma célula
SELECT
  mc.celula_id,
  mc.membro_id,
  COUNT(*) AS vinculos,
  ARRAY_AGG(mc.id ORDER BY mc.id) AS vinculo_ids
FROM public.membros_celula mc
JOIN public.celulas c ON c.id = mc.celula_id
WHERE mc.deletado = false
  AND mc.data_saida IS NULL
  AND c.deletado = false
GROUP BY mc.celula_id, mc.membro_id
HAVING COUNT(*) > 1
ORDER BY mc.celula_id, mc.membro_id;

-- 4. Células com mais de um líder (informativo: isso é válido e não impede a migration)
SELECT
  mc.celula_id,
  COUNT(*) AS lideres,
  ARRAY_AGG(mc.membro_id ORDER BY mc.membro_id) AS membro_ids
FROM public.membros_celula mc
JOIN public.celulas c ON c.id = mc.celula_id
WHERE mc.deletado = false
  AND mc.data_saida IS NULL
  AND c.deletado = false
  AND UPPER(TRIM(mc.papel_celula)) = 'LIDER_CELULA'
GROUP BY mc.celula_id
HAVING COUNT(*) > 1
ORDER BY mc.celula_id;

-- 5. Solicitações em análise repetidas na mesma célula de origem
SELECT
  m.celula_origem_id,
  COUNT(*) AS solicitacoes,
  ARRAY_AGG(m.id ORDER BY m.id) AS multiplicacao_ids
FROM public.multiplicacao m
WHERE m.deletado = false
  AND (
    m.status_multiplicacao IN ('Em análise', 'Autorizada', 'EM_ANDAMENTO')
    OR UPPER(TRIM(m.status_multiplicacao)) IN ('EM ANALISE', 'EM ANÁLISE', 'AUTORIZADA', 'EM_ANDAMENTO')
  )
GROUP BY m.celula_origem_id
HAVING COUNT(*) > 1
ORDER BY m.celula_origem_id;

-- 6. Células ativas sem líder
SELECT
  c.id AS celula_id,
  c.nome
FROM public.celulas c
WHERE c.deletado = false
  AND c.ativa = true
  AND NOT EXISTS (
    SELECT 1
    FROM public.membros_celula mc
    WHERE mc.celula_id = c.id
      AND mc.deletado = false
      AND mc.data_saida IS NULL
      AND UPPER(TRIM(mc.papel_celula)) = 'LIDER_CELULA'
  )
ORDER BY c.id;

-- ---------------------------------------------------------------------------
-- Bloco separado: rode depois da migration.
-- Lista operações interrompidas descritas nos riscos de design.md.
-- ---------------------------------------------------------------------------

-- 7. Célula Em multiplicação sem solicitação em análise
SELECT
  c.id AS celula_id,
  c.nome,
  c.status
FROM public.celulas c
WHERE c.deletado = false
  AND c.status = 'EM_MULTIPLICACAO'
  AND NOT EXISTS (
    SELECT 1
    FROM public.multiplicacao m
    WHERE m.celula_origem_id = c.id
      AND m.deletado = false
      AND m.status_multiplicacao IN ('Em análise', 'Autorizada')
  )
ORDER BY c.id;

-- 8. Solicitação em análise com célula de origem que não está Em multiplicação
SELECT
  m.id AS multiplicacao_id,
  m.celula_origem_id,
  c.status AS status_celula,
  m.status_multiplicacao
FROM public.multiplicacao m
JOIN public.celulas c ON c.id = m.celula_origem_id
WHERE m.deletado = false
  AND m.status_multiplicacao IN ('Em análise', 'Autorizada')
  AND (c.deletado = true OR c.status IS DISTINCT FROM 'EM_MULTIPLICACAO')
ORDER BY m.id;

-- 9. Multiplicação não finalizada com célula de destino já preenchida
SELECT
  m.id AS multiplicacao_id,
  m.celula_origem_id,
  m.celula_destino_id,
  m.status_multiplicacao
FROM public.multiplicacao m
WHERE m.deletado = false
  AND m.celula_destino_id IS NOT NULL
  AND m.status_multiplicacao IS DISTINCT FROM 'Finalizada'
ORDER BY m.id;
