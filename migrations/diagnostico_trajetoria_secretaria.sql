-- Diagnóstico antes de migrations/09-gerenciamento_trajetoria_secretaria.sql.
-- Somente SELECT: corrija manualmente o que retornar linhas antes de aplicar a migration.

-- Campos nulos em grupos_trajetoria (impedem NOT NULL em trajetoria_id e ordem)
SELECT id, nome, trajetoria_id, ordem, deletado
FROM public.grupos_trajetoria
WHERE trajetoria_id IS NULL
   OR ordem IS NULL;

-- Campos nulos em passos (impedem NOT NULL em trajetoria_id e ordem)
SELECT id, nome, grupo_id, trajetoria_id, ordem, deletado
FROM public.passos
WHERE trajetoria_id IS NULL
   OR ordem IS NULL;

-- Mais de uma trajetória ativa (impede o índice ux_trajetoria_ativa)
SELECT id, nome, ativa, deletado
FROM public.trajetoria
WHERE ativa = true
  AND deletado = false
ORDER BY id;

-- Passos ativos ligados a fase excluída (corrigir antes da gestão; não bloqueia a migration)
SELECT p.id AS passo_id,
       p.nome AS passo_nome,
       p.grupo_id,
       g.id AS fase_id,
       g.nome AS fase_nome,
       g.deletado AS fase_deletada
FROM public.passos p
INNER JOIN public.grupos_trajetoria g ON g.id = p.grupo_id
WHERE p.deletado = false
  AND g.deletado = true
ORDER BY p.id;