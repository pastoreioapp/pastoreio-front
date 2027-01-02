# Testes do Pastoreio

Política e comandos da suíte automatizada. Os testes ficam fora de `src/` para não misturar produto e verificação.

## Pré-requisitos

- Node 22.18, npm e o lockfile do repositório.
- Docker ativo para integração, E2E e `npm run check`. Os unitários não exigem Docker.
- CLI do Supabase e do OpenSpec nas versões fixadas em `package.json`. Use os binários locais (`npx supabase`, `npx openspec`).

Não use `.env.local` nem o ambiente hospedado para testes. O orquestrador injeta URL e chaves da instância local no processo.

## Comandos

| Comando | O que cobre |
|---------|-------------|
| `npm run test:unit` | Domínio e serviços com repositórios simulados |
| `npm run test:integration` | Repositórios e constraints no Supabase local |
| `npm run test:e2e` | Jornadas Playwright no Chromium contra `next start` |
| `npm run typecheck` | TypeScript estrito |
| `npm run check:specs` | `openspec validate --all --strict` |
| `npm run check:fast` | Lint, tipos, unitários e specs |
| `npm run check:change -- <slug>` | Tasks obrigatórias e evidências por cenário, sem alterar arquivos |
| `npm run check:archive` | Registro de aceite nos changes arquivados novos |
| `npm run check` | `check:fast`, ambiente descartável, integração, build e E2E |

Filtro por arquivo:

```bash
npm run test:unit -- tests/unit/secretaria/domain/contato-cadastro.test.ts
npm run test:integration -- tests/integration/secretaria/membro.repository.test.ts
npm run test:e2e -- tests/e2e/login.spec.ts
```

Ausência de testes obrigatórios falha a suíte. `passWithNoTests` está desligado.

## Pastas

- `tests/unit/` — regras puras e serviços isolados
- `tests/integration/` — persistência, constraints e concorrência
- `tests/e2e/` — jornadas entre telas e perfis
- `tests/support/` — fixtures fictícias e clientes de teste
- `.metrics/scripts/*.test.mjs` — continua em `node:test` (`npm run metrics:test`)
- `npm run metrics:html` — gera `.metrics/dist/relatorio-openspec.html` a partir dos agregados, sem reexecutar o coletor


## Política

Teste no nível mais simples que prove o risco:

- Domínio puro e serviços com repositórios simulados: unitário
- Persistência, constraints e concorrência: banco real
- Jornadas entre telas e perfis: E2E
- Responsividade e usabilidade: verificação visual
- Componente: só interação complexa que um nível mais simples não cobre
- Correção reproduzível: teste de regressão versionado

Não há meta de cobertura nem teste por linha de código. Specs vigentes são o oráculo, inclusive recusas. Divergência entre spec e implementação deve ser registrada; o teste não transforma defeito em comportamento esperado.

Não altere regra de produto, arquivo arquivado, ambiente hospedado nem dado histórico para fazer um teste passar.

## Ambiente local

O Supabase de teste usa portas próprias e não se vincula a projeto remoto. Schema: SQLs numerados de `migrations/`, em ordem. Preparação e limpeza de dados fictícios ficam fora de `migrations/`. Destino não local é recusado antes de gravar. Sem Docker, a suíte falha de forma explícita.

Credenciais, sessões e dados pessoais não entram em logs, relatórios nem no repositório.

## Conclusão de change

Changes novos gravam `openspec/changes/<slug>/verificacao.json`. Cada cenário tem identificador estável, tasks, risco, nível, estado, tentativa e evidência. `npm run check:change -- <slug>` recusa pendente, bloqueado, reprovado, não executado ou evidência ausente. Os cinco changes históricos arquivados não exigem esse registro.

O workflow `.github/workflows/qualidade.yml` repete a mesma sequência em Linux descartável. CI remoto só conta como verificado depois de uma execução real.
