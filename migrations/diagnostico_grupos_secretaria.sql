-- Somente leitura. Cada linha aponta um conflito para correção manual antes da publicação.
WITH tipos (tipo, tipo_superior) AS (
  VALUES
    ('SEDE', NULL::text),
    ('REDE', 'SEDE'),
    ('CAMPUS', 'REDE'),
    ('DISTRITO', 'CAMPUS'),
    ('AREA', 'DISTRITO'),
    ('SETOR', 'AREA')
),
grupos_ativos AS (
  SELECT g.id, g.tipo, g.grupo_pai, t.tipo AS tipo_reconhecido,
         t.tipo_superior, p.tipo AS tipo_pai, p.deletado AS pai_excluido
  FROM public.grupos AS g
  LEFT JOIN tipos AS t ON t.tipo = g.tipo
  LEFT JOIN public.grupos AS p ON p.id = g.grupo_pai
  WHERE g.deletado = false
)
SELECT 'GRUPO_TIPO_NAO_RECONHECIDO' AS conflito, id AS grupo_id,
       grupo_pai, NULL::bigint AS celula_id, tipo, tipo_superior
FROM grupos_ativos
WHERE tipo_reconhecido IS NULL

UNION ALL

SELECT 'GRUPO_FORA_DA_ORDEM', id, grupo_pai, NULL, tipo, tipo_superior
FROM grupos_ativos
WHERE tipo_reconhecido IS NOT NULL
  AND (
    (tipo_superior IS NULL AND grupo_pai IS NOT NULL)
    OR (tipo_superior IS NOT NULL AND tipo_pai IS DISTINCT FROM tipo_superior)
  )

UNION ALL

SELECT 'SUPERIOR_EXCLUIDO', id, grupo_pai, NULL, tipo, tipo_superior
FROM grupos_ativos
WHERE pai_excluido = true

UNION ALL

SELECT 'CELULA_EM_GRUPO_EXCLUIDO', g.id, g.grupo_pai, c.id, g.tipo, NULL
FROM public.celulas AS c
JOIN public.grupos AS g ON g.id = c.grupo_id
WHERE c.deletado = false AND g.deletado = true

ORDER BY conflito, grupo_id, celula_id;
