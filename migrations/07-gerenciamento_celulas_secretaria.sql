BEGIN;

-- Garantir data_saida e desvinculado_por
ALTER TABLE public.membros_celula
  ADD COLUMN IF NOT EXISTS data_saida date DEFAULT NULL;
ALTER TABLE public.membros_celula
  ADD COLUMN IF NOT EXISTS desvinculado_por text DEFAULT NULL;

COMMENT ON COLUMN public.membros_celula.data_saida IS
  'Data em que o membro foi desvinculado da célula. NULL = vínculo ativo.';
COMMENT ON COLUMN public.membros_celula.desvinculado_por IS
  'Identificador de quem realizou a desvinculação (email ou user id).';

-- Criar celulas.status e manter ativa em sincronia
ALTER TABLE public.celulas
  ADD COLUMN IF NOT EXISTS status varchar;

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
