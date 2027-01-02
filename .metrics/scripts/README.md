# Métricas OpenSpec + Cursor

Instrumentação local para medir tempo, progresso de `tasks.md`, tamanho da implementação (Git), qualidade por cenário e consumo (via CSV) por **change** do OpenSpec.

## Uso

```bash
# Relatório de um change (ativo ou arquivado)
npm run metrics -- gerenciamento-celulas-secretaria

# Incluir CSV exportado em https://cursor.com/dashboard/usage
npm run metrics -- meu-change --csv usage.csv

# CSV inteiro só com pedido explícito
npm run metrics -- meu-change --csv usage.csv --all-rows

# Forçar o intervalo Git do tamanho da implementação
npm run metrics -- meu-change --from main --to feat/meu-change

# Histórico consolidado
npm run metrics:history

# Relatório HTML a partir dos agregados, sem reexecutar o coletor
npm run metrics:html

# Testes
npm run metrics:test
```

Retomada de apply sem comando explícito no prompt:

```
[metrics:nome-do-change]
```

Encerrar a atribuição:

```
[metrics:end]
```

Registrar correção posterior em separado:

```
[metrics:nome-do-change:correcao]
```

## Coleta automática (hooks)

Arquivo [`.cursor/hooks.json`](../../.cursor/hooks.json) chama `.metrics/scripts/collector.mjs` nos eventos:

- `beforeSubmitPrompt` — inicia turno em apply (`/openspec-apply-change`, `/opsx:apply`, `/opsx-apply`, `openspec apply`, skill anexada ou `[metrics:slug]`). A conversa continua o mesmo change só enquanto o apply estiver aberto. Ao concluir todas as tasks, ou com `[metrics:end]`, a atribuição termina. Correções usam fase própria.
- `subagentStart` / `subagentStop` — orquestração
- `preCompact` — compactações do agente principal
- `stop` — encerra o turno

O coletor **não** grava o prompt. Dados locais ficam em `.metrics/turns/`, `.metrics/active-turns.json` e `.metrics/git-baselines.json` (ignorados pelo Git). Scripts e agregados (`history.json`, `summaries/`) permanecem versionados.

Na primeira apply do change grava o HEAD em `.metrics/git-baselines.json`.

### Validar no Windows

1. Salve `hooks.json` e reinicie o Cursor se os hooks não aparecerem.
2. Abra **Settings → Hooks** (ou canal de saída **Hooks**).
3. Envie um prompt de apply com um único change ativo ou `[metrics:<change>]`.
4. Confirme arquivos em `.metrics/turns/*.jsonl`.

## Atribuição de consumo

- Sem `--all-rows`, o CSV é filtrado pela **união dos intervalos fechados** dos turnos e pelos modelos normalizados.
- Linha fora do intervalo, modelo divergente ou ausência de coleta fica **não atribuída**.
- CSV inteiro só entra com `--all-rows`.
- Custo, tokens e duração usam as **mesmas linhas**.
- Sobreposição e falta de `conversation_id` são **estimativa**, nunca custo exato por agente.
- Ausência de coleta aparece como N/D, não como zero.
- Tempos de hooks e de CSV ficam separados.

## Tarifas e custos

Tarifas versionadas em `lib/list-price.mjs` (`2026-12-31`, fonte oficial de Models & pricing). Fast desligado, Fast ligado e nível de esforço são distinguidos. Modelo sem tarifa comprovada fica N/D.

O relatório separa:

- cobrança adicional
- uso incluído (`Cost=Included`, adicional US$ 0)
- estimativa de tabela **sem** multiplicador de contexto longo
- simulação de contexto longo, quando o CSV não separa chamadas
- valores desconhecidos ou CSV sem composição (não viram zero)

Os cinco resumos históricos permanecem legíveis e não são recalculados em silêncio. Reimportar o mesmo CSV não duplica o histórico.

## Qualidade

Quando existe `verificacao.json`, o relatório conta cenários únicos planejados, aprovados, bloqueados, reprovados e não executados, aprovação na primeira tentativa, defeitos e retrabalho. Correções ligadas ao change entram até sete dias após o aceite, sem duplicar intervalos sobrepostos. Campo ausente = N/D.

Indicador principal: **(implementação + validação + correções em sete dias) / cenários únicos aprovados**. Sem denominador, tarifa completa ou evidência suficiente, a economia financeira **não** é declarada. Janela ainda aberta fica provisória. Tokens por 100 linhas continuam métrica secundária. Marcações históricas de tasks **não** viram testes aprovados.

## Relatório HTML

`npm run metrics:html` gera `.metrics/dist/relatorio-openspec.html` a partir dos agregados. O arquivo local `.metrics/relatorio-openspec.html` não é sobrescrito. O HTML não usa rede, escapa os dados e permite filtrar período, risco, porte e cobertura. Há impressão e comparação; entregas com comparação financeira incompleta ficam fora do ranking.

## Tamanho da implementação

Ordem de resolução do intervalo:

1. `--from` e `--to`, se informados
2. Branch `feat/<change>` (ou outra branch cujo nome termina com o slug) contra `main`
3. Baseline gravado no início da apply até o `HEAD` atual, incluindo working tree
4. Branch atual, se o nome contém o slug

**Produto** = `src/` + `migrations/`.

## Tipos de token

O CSV v3 separa cache write, input, cache read e output. CSV antigo sem essas colunas fica com composição N/D.

## Próxima coleta

1. Confirme hooks ativos e rode o apply com um único change, ou `[metrics:<slug>]`.
2. Encerre com `[metrics:end]` se o apply não fechar sozinho.
3. Exporte o CSV do período e importe com `--csv`, sem `--all-rows` se houver turnos.
4. Atualize `verificacao.json` com o resultado observado por cenário.
5. Rode `npm run metrics -- <slug> --csv <arquivo>`, depois `npm run metrics:html`.
6. Compare **dois pares futuros** de porte e risco semelhantes, com os mesmos modelos, critérios e método de atribuição.
7. Só recomende otimização se cair o consumo ou o custo por cenário aprovado **sem** piorar aceites críticos, regressões ou retrabalho.
8. Não prometa percentual de economia com a amostra atual (cinco entregas históricas, 119/120 tasks marcadas, qualidade de cenário ainda N/D).

## Limitações

- O CSV do Cursor **não** traz `conversation_id`.
- Horários do CSV estão em UTC.
- Conversas simultâneas distorcem a atribuição; o resultado permanece estimativa.
- Tokens de contexto (`preCompact`) ≠ tokens faturados.
- Sem tarifa comprovada, o valor fica N/D e a entrega sai do ranking financeiro.
