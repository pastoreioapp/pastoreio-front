# Server Actions

Server Actions são **adapters finos** entre a UI e os Services (use cases) dos módulos. Nenhuma regra de negócio deve existir aqui.

## Estrutura

```
actions/
├── membros/
│   └── index.ts       # listMembros, createMembro, updateMembro, deleteMembro
├── encontros/
│   └── index.ts       # listEncontros, createEncontro, ...
├── celulas/
│   └── index.ts       # listMembrosDaCelula, listTodosMembrosDaCelula,
│                      # listMembrosAcompanhados, listCandidatosVinculo,
│                      # vincularMembroExistente, alterarPapelMembroDaCelula,
│                      # desvincularMembroDaCelula, ...
├── multiplicacao/
│   └── index.ts       # listMultiplicacoesDaCelula, createMultiplicacao,
│                      # updateMultiplicacao, solicitarAnaliseMultiplicacao,
│                      # deleteMultiplicacao
├── secretaria/
│   ├── celulas/
│   │   └── index.ts   # listCelulas, getCelula, createCelula, updateCelula,
│   │                  # vincularMembroCelula, transferirMembroCelula,
│   │                  # alterarPapelMembroCelula, acrescentarLiderCelula,
│   │                  # trocarLiderCelula, removerLiderCelula,
│   │                  # desvincularMembroCelula, listCandidatosVinculo,
│   │                  # listLideresElegiveis, ...
│   ├── grupos/
│   │   └── index.ts   # getEstruturaGrupos, listGrupos, createGrupo,
│   │                  # updateGrupo, vincularCelulasAoGrupo, excluirGrupo
│   ├── multiplicacoes/
│   │   └── index.ts   # listMultiplicacoesEmAnalise, aprovarMultiplicacao,
│   │                  # rejeitarMultiplicacao
│   ├── trajetoria/
│   │   └── index.ts   # getEstruturaTrajetoria, contarConclusoesPasso,
│   │                  # criarFase, renomearFase, reordenarFases, excluirFase,
│   │                  # criarPasso, editarPasso, reordenarPassos, excluirPasso
│   └── usuarios/
│       └── index.ts   # listUsuarios, getUsuario, createUsuario, updateUsuario,
│                      # updatePapeisUsuario, inativarUsuario, reativarUsuario
└── README.md
```

Cada feature tem **uma pasta** com um **`index.ts`** que exporta todas as actions.

## Regras

1. Toda action começa com `"use server";` na primeira linha.
2. Toda action chama um **Service** — nunca acessa repositórios ou Supabase diretamente.
3. Use o client Supabase de `@/shared/supabase/server` (server-side, async).
4. Imports usam **sempre** o alias `@/` (nunca relativos).
5. **Não** adicione try/catch — erros propagam naturalmente via Next.js.
6. Para auditoria (`criado_por`, `atualizado_por`), obtenha o `user.id` via `getAuditUserId()`.
7. As actions em `secretaria/celulas` obtêm o usuário com `getUser()`, chamam `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` e só então o service. Conta de líder é recusada.
8. As actions de Membros em `celulas` para listar candidatos, vincular pessoa existente, alterar papel e desvincular chamam `AutorizacaoService.exigirLiderancaCelula` e usam a célula devolvida por essa verificação. Não aceitam id de célula enviado pela tela. Vínculo de outra célula é recusado. A liderança só desvincula membro ou visitante.
9. `listMembrosAcompanhados` devolve os vínculos ativos da célula, exceto os líderes. Organograma e o detalhe da célula continuam usando `listTodosMembrosDaCelula`.
10. A Secretaria pode acrescentar um líder sem retirar os atuais, substituir um líder específico e remover um líder se restar outro ou a célula estiver inativa.
11. As actions em `secretaria/multiplicacoes` obtêm o usuário com `getUser()`, chamam `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` e só então o service. Conta de líder é recusada ao listar, aprovar ou rejeitar.
12. O envio e a exclusão em `actions/multiplicacao` chamam `AutorizacaoService.exigirLiderancaCelula` e recusam multiplicação de outra célula. A finalização pelo líder (`finalizarMultiplicacao`) deixou de existir. A proposta indica um ou mais líderes entre os participantes.
13. Todas as actions em `secretaria/grupos` validam `getUser()` e `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` antes do service. As mutações devolvem um `ResultadoMutacaoVinculoDto`: trate `success: false` e mostre `error`, incluindo o aviso `OPERACAO_INCOMPLETA`, após o qual a estrutura deve ser recarregada. O mesmo contrato está disponível em `createCelulaComResultado` e `updateCelulaComResultado`; as actions antigas de célula mantêm seu contrato temporariamente.

14. Todas as actions em `secretaria/usuarios` validam `getUser()` e `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` antes de montar o service, e passam o `user.id` autenticado para as regras de continuidade. Só depois disso criam o client administrativo (`@/shared/supabase/admin`, chave `SUPABASE_SERVICE_ROLE_KEY`, somente servidor), usado para as contas da Auth e para `user_profiles`. Conta de líder é recusada em consultas e alterações.
15. Todas as actions em `secretaria/trajetoria`, inclusive a consulta e a contagem de conclusões, validam `getUser()` e `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` antes do service. As alterações e a contagem devolvem um `ResultadoTrajetoriaDto`: trate `success: false`, mostre `error` e recarregue a estrutura, inclusive após uma exceção, porque a reordenação e a exclusão de fase podem parar no meio. `getEstruturaTrajetoria` devolve `null` quando não há trajetória ativa. As actions em `actions/trajetoria` continuam atendendo líder, auxiliar e Secretaria.

## Template

```typescript
"use server";

import type { Entidade } from "@/modules/<feature>/domain/entidade";
import type { CreateEntidadeDto } from "@/modules/<feature>/application/dtos";
import { EntidadeService } from "@/modules/<feature>/application/entidade.service";
import { EntidadeRepository } from "@/modules/<feature>/infra/entidade.repository";
import { createClient } from "@/shared/supabase/server";

async function getService(): Promise<EntidadeService> {
    const supabase = await createClient();
    const repo = new EntidadeRepository(supabase);
    return new EntidadeService(repo);
}

async function getAuditUserId(): Promise<string> {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? "";
}

export async function listEntidades(): Promise<Entidade[]> {
    const service = await getService();
    return service.list();
}

export async function createEntidade(dto: CreateEntidadeDto): Promise<Entidade> {
    const [service, userId] = await Promise.all([getService(), getAuditUserId()]);
    return service.create(dto, userId);
}

export async function deleteEntidade(id: number): Promise<void> {
    const service = await getService();
    return service.delete(id);
}
```

## Convenções de nomes

- Funções: `camelCase` com verbo + entidade no plural quando listar (`listMembros`, `createMembro`, `deleteMembro`).
- Retornos: sempre tipar explicitamente (`Promise<Membro[]>`, `Promise<MembroListItemDto>`).
