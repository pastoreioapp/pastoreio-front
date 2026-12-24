-- Migração do change gerenciamento-celulas-secretaria.
-- Rode migrations/diagnostico_celulas_secretaria.sql antes.
-- Tudo ocorre em uma transação: conflito no diagnóstico interrompe sem alteração parcial.

BEGIN;

-- 1. Garantir data_saida e desvinculado_por
ALTER TABLE public.membros_celula
  ADD COLUMN IF NOT EXISTS data_saida date DEFAULT NULL;

ALTER TABLE public.membros_celula
  ADD COLUMN IF NOT EXISTS desvinculado_por text DEFAULT NULL;

COMMENT ON COLUMN public.membros_celula.data_saida IS
  'Data em que o membro foi desvinculado da célula. NULL = vínculo ativo.';
COMMENT ON COLUMN public.membros_celula.desvinculado_por IS
  'Identificador de quem realizou a desvinculação (email ou user id).';

-- 2. Normalizar papel_celula quando corresponder a um papel válido
UPDATE public.membros_celula
SET papel_celula = UPPER(TRIM(papel_celula))
WHERE papel_celula IS NOT NULL
  AND UPPER(TRIM(papel_celula)) IN (
    'LIDER_CELULA',
    'AUXILIAR_CELULA',
    'MEMBRO',
    'VISITANTE'
  )
  AND papel_celula IS DISTINCT FROM UPPER(TRIM(papel_celula));

-- 3. Encerrar vínculos ainda ativos em células já excluídas
UPDATE public.membros_celula mc
SET
  data_saida = CURRENT_DATE,
  desvinculado_por = COALESCE(mc.desvinculado_por, 'migracao-celulas-secretaria'),
  atualizado_em = NOW(),
  atualizado_por = COALESCE(mc.atualizado_por, 'migracao-celulas-secretaria')
FROM public.celulas c
WHERE c.id = mc.celula_id
  AND c.deletado = true
  AND mc.deletado = false
  AND mc.data_saida IS NULL;

-- 4. Criar celulas.status e manter ativa em sincronia
ALTER TABLE public.celulas
  ADD COLUMN IF NOT EXISTS status varchar;

UPDATE public.celulas
SET status = CASE WHEN ativa = false THEN 'INATIVA' ELSE 'ATIVA' END
WHERE status IS NULL;

ALTER TABLE public.celulas
  ALTER COLUMN status SET NOT NULL;

ALTER TABLE public.celulas
  DROP CONSTRAINT IF EXISTS celulas_status_check;

ALTER TABLE public.celulas
  ADD CONSTRAINT celulas_status_check
  CHECK (status IN ('ATIVA', 'EM_MULTIPLICACAO', 'INATIVA'));

ALTER TABLE public.celulas
  DROP CONSTRAINT IF EXISTS celulas_ativa_status_check;

ALTER TABLE public.celulas
  ADD CONSTRAINT celulas_ativa_status_check
  CHECK (ativa = (status <> 'INATIVA'));

COMMENT ON COLUMN public.celulas.status IS
  'Status da célula: ATIVA, EM_MULTIPLICACAO ou INATIVA.';

-- 5. Colunas de decisão da multiplicação e conversão de status legado
ALTER TABLE public.multiplicacao
  ADD COLUMN IF NOT EXISTS motivo_rejeicao text;

ALTER TABLE public.multiplicacao
  ADD COLUMN IF NOT EXISTS decidido_em timestamp;

ALTER TABLE public.multiplicacao
  ADD COLUMN IF NOT EXISTS decidido_por varchar;

UPDATE public.multiplicacao
SET status_multiplicacao = CASE
  WHEN status_multiplicacao IN ('Autorizada', 'AUTORIZADA') THEN 'Em análise'
  WHEN status_multiplicacao IN ('PLANEJADA', 'CANCELADA') THEN 'Em planejamento'
  WHEN status_multiplicacao = 'EM_ANDAMENTO' THEN 'Em análise'
  WHEN status_multiplicacao = 'CONCLUIDA' THEN 'Finalizada'
  WHEN LOWER(TRIM(status_multiplicacao)) IN ('em planejamento', 'planejada') THEN 'Em planejamento'
  WHEN LOWER(TRIM(status_multiplicacao)) IN ('em análise', 'em analise', 'autorizada') THEN 'Em análise'
  WHEN LOWER(TRIM(status_multiplicacao)) IN ('finalizada', 'concluida', 'concluída') THEN 'Finalizada'
  ELSE status_multiplicacao
END
WHERE status_multiplicacao IS NOT NULL;

-- 6. Marcar EM_MULTIPLICACAO nas células ativas com multiplicação em análise
UPDATE public.celulas c
SET
  status = 'EM_MULTIPLICACAO',
  ativa = true
WHERE c.deletado = false
  AND c.status = 'ATIVA'
  AND EXISTS (
    SELECT 1
    FROM public.multiplicacao m
    WHERE m.celula_origem_id = c.id
      AND m.deletado = false
      AND m.status_multiplicacao = 'Em análise'
  );

-- 7. Renomear rede para categoria
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'celulas'
      AND column_name = 'rede'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'celulas'
      AND column_name = 'categoria'
  ) THEN
    ALTER TABLE public.celulas RENAME COLUMN rede TO categoria;
  END IF;
END $$;

COMMENT ON COLUMN public.celulas.categoria IS
  'Categoria da célula: Jovens, Adultos, Casais ou Crianças.';

-- 8. Diagnóstico: interromper com a lista de ids se houver conflito
DO $$
DECLARE
  conflitos text := '';
  ids text;
BEGIN
  SELECT STRING_AGG(membro_id::text, ', ' ORDER BY membro_id)
  INTO ids
  FROM (
    SELECT mc.membro_id
    FROM public.membros_celula mc
    JOIN public.celulas c ON c.id = mc.celula_id
    WHERE mc.deletado = false
      AND mc.data_saida IS NULL
      AND c.deletado = false
      AND (
        mc.papel_celula IS NULL
        OR mc.papel_celula NOT IN ('LIDER_CELULA', 'AUXILIAR_CELULA', 'VISITANTE')
      )
    GROUP BY mc.membro_id
    HAVING COUNT(*) > 1
  ) t;
  IF ids IS NOT NULL THEN
    conflitos := conflitos || ' pessoas membros de duas células: ' || ids || ';';
  END IF;

  SELECT STRING_AGG(membro_id::text, ', ' ORDER BY membro_id)
  INTO ids
  FROM (
    SELECT mc.membro_id
    FROM public.membros_celula mc
    JOIN public.celulas c ON c.id = mc.celula_id
    WHERE mc.deletado = false
      AND mc.data_saida IS NULL
      AND c.deletado = false
      AND mc.papel_celula IN ('LIDER_CELULA', 'AUXILIAR_CELULA')
    GROUP BY mc.membro_id
    HAVING COUNT(*) > 1
  ) t;
  IF ids IS NOT NULL THEN
    conflitos := conflitos || ' pessoas líderes ou auxiliares em duas células: ' || ids || ';';
  END IF;

  SELECT STRING_AGG(celula_id::text || '/' || membro_id::text, ', ')
  INTO ids
  FROM (
    SELECT mc.celula_id, mc.membro_id
    FROM public.membros_celula mc
    JOIN public.celulas c ON c.id = mc.celula_id
    WHERE mc.deletado = false
      AND mc.data_saida IS NULL
      AND c.deletado = false
    GROUP BY mc.celula_id, mc.membro_id
    HAVING COUNT(*) > 1
  ) t;
  IF ids IS NOT NULL THEN
    conflitos := conflitos || ' vínculos repetidos na mesma célula: ' || ids || ';';
  END IF;

  SELECT STRING_AGG(celula_origem_id::text, ', ' ORDER BY celula_origem_id)
  INTO ids
  FROM (
    SELECT m.celula_origem_id
    FROM public.multiplicacao m
    WHERE m.deletado = false
      AND m.status_multiplicacao = 'Em análise'
    GROUP BY m.celula_origem_id
    HAVING COUNT(*) > 1
  ) t;
  IF ids IS NOT NULL THEN
    conflitos := conflitos || ' solicitações em análise repetidas: ' || ids || ';';
  END IF;

  IF conflitos <> '' THEN
    RAISE EXCEPTION 'Migração interrompida por conflito de dados:%', conflitos;
  END IF;
END $$;

-- 9. Índices únicos parciais
CREATE UNIQUE INDEX IF NOT EXISTS ux_membros_celula_membro
  ON public.membros_celula (membro_id)
  WHERE deletado = false
    AND data_saida IS NULL
    AND (
      papel_celula IS NULL
      OR papel_celula NOT IN ('LIDER_CELULA', 'AUXILIAR_CELULA', 'VISITANTE')
    );

CREATE UNIQUE INDEX IF NOT EXISTS ux_membros_celula_lideranca
  ON public.membros_celula (membro_id)
  WHERE deletado = false
    AND data_saida IS NULL
    AND papel_celula IN ('LIDER_CELULA', 'AUXILIAR_CELULA');

CREATE UNIQUE INDEX IF NOT EXISTS ux_membros_celula_par
  ON public.membros_celula (celula_id, membro_id)
  WHERE deletado = false
    AND data_saida IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_multiplicacao_em_analise
  ON public.multiplicacao (celula_origem_id)
  WHERE deletado = false
    AND status_multiplicacao = 'Em análise';

-- A proposta pode indicar mais de um líder para a nova célula.
DROP INDEX IF EXISTS public.ux_multiplicacao_membros_um_lider;

CREATE INDEX IF NOT EXISTS idx_membros_celula_ativos
  ON public.membros_celula (celula_id)
  WHERE data_saida IS NULL AND deletado = false;

COMMIT;
