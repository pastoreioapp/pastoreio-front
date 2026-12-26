BEGIN;

ALTER TABLE public.grupos_trajetoria
  ALTER COLUMN trajetoria_id SET NOT NULL,
  ALTER COLUMN ordem SET NOT NULL;

ALTER TABLE public.passos
  ALTER COLUMN trajetoria_id SET NOT NULL,
  ALTER COLUMN ordem SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_trajetoria_ativa
  ON public.trajetoria ((true))
  WHERE ativa = true AND deletado = false;

COMMIT;