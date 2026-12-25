# Métricas OpenSpec + Cursor

Instrumentação **local** para medir tempo, progresso de `tasks.md`, orquestração de subagents e consumo (via CSV do Cursor) por **change** do OpenSpec.

## Uso

```bash
# Relatório de um change (ativo ou arquivado)
npm run metrics -- gerenciamento-celulas-secretaria

# Incluir CSV exportado em https://cursor.com/dashboard/usage
npm run metrics -- meu-change --csv C:\Users\...\usage.csv

# Sem hooks: atribuir todas as linhas do CSV a este change
npm run metrics -- meu-change --csv C:\Users\...\usage.csv --all-rows

# Histórico consolidado
npm run metrics:history

# Testes
npm run metrics:test
```

Retomada de apply sem comando explícito no prompt (quando há mais de um change ativo):

```
[metrics:nome-do-change]
```

## Coleta automática (hooks)

Arquivo [`.cursor/hooks.json`](../../.cursor/hooks.json) chama `scripts/metrics/collector.mjs` nos eventos:

- `beforeSubmitPrompt` — inicia turno em apply (`/openspec-apply-change`, `/opsx:apply`, `openspec apply`, skill anexada) e continua o mesmo change nos prompts seguintes da conversa
- `subagentStart` / `subagentStop` — orquestração
- `preCompact` — compactações do agente principal
- `stop` — encerra o turno

Dados em `/.metrics/` (ignorado pelo Git).

### Validar no Windows

1. Salve `hooks.json` e reinicie o Cursor se os hooks não aparecerem.
2. Abra **Settings → Hooks** (ou canal de saída **Hooks**).
3. Envie um prompt de apply com um único change ativo ou `[metrics:<change>]`.
4. Confirme arquivos em `.metrics/turns/*.jsonl`.

**Pendente na implementação da Secretaria:** esse change já está arquivado; o relatório mostra **40/40** em `tasks.md`, mas tempo/custo/subagents retroativos só existirão após applies instrumentados ou importação de CSV alinhada ao período real.

## Limitações

- O CSV do Cursor **não** traz `conversation_id`; custo/tokens são **estimativa** por intervalo UTC + modelos observados.
- Os horários do CSV vêm em **UTC** (`...Z`), 3 horas à frente do horário de Brasília. O relatório converte para o fuso local.
- Quando `Cost` vem `Included`, o cobrado adicional é US$ 0; o relatório estima o **valor de uso pela tabela** de preços.
- Sem arquivos em `.metrics/turns/`, o CSV ainda pode ser somado (`--all-rows` ou ausência de intervalo de hooks).
- Conversas simultâneas no mesmo período podem distorcer a atribuição.
- Tokens de contexto (`preCompact`) ≠ tokens faturados.
- `subagentStop` pode não trazer `subagent_id`; inícios e términos são contados separadamente.
- Retrabalho pós-apply e bugs posteriores: anotação manual.

## Exportar CSV

1. [Cursor Usage](https://cursor.com/dashboard/usage) → exportar CSV.
2. Colunas esperadas: `Date`, `Model`, `Total Tokens`, `Cost` (formatos v1–v3).

Não calcule preço por tabela fixa; use o `Cost` do CSV.