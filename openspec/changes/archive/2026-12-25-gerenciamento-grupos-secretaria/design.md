# Design

## Context

Motivação e escopo em `proposal.md`; comportamento em `specs/`. Estado atual que condiciona a solução:

- A tabela `grupos` já existe (`id`, `nome`, `grupo_pai`, `tipo`, auditoria e `deletado`). `grupo_pai` é chave estrangeira para a própria tabela, e `tipo` é texto livre que aceita nulo.
- `celulas.grupo_id` é opcional e referencia `grupos`. A exclusão é lógica, então a chave estrangeira não impede excluir um grupo em uso.
- `Grupo` está em `modules/celulas/domain/grupo.ts`. A leitura está em `CelulaRepository.findGrupos` e só alimenta o campo Grupo de `ModalCadastroCelula`.
- `CelulaService.update` aceita `grupoId` nulo e, com isso, retira a célula do grupo.
- O cliente Supabase não abre transação entre chamadas. O change anterior decidiu manter as regras nos services, sem functions nem triggers no banco, com `executarComCompensacao` para desfazer etapas.
- O levantamento anterior confirmou a leitura de `grupos`, mas não testou a gravação.
- O `reactflow` já é usado no Organograma da célula. Não há biblioteca de layout de árvore nem suíte de testes automatizados.

**Levantamento no ambiente (25/12/2026), task 1.1:**

- Hierarquia de tipos corrigida em **25/12/2026**: do mais específico ao mais amplo — Setor → Área → Distrito → Campus → Rede → Sede (só a Sede no topo).
- **Seed v2** no Supabase (`seed-grupos-secretaria-v2`): **Sede** → **Rede Principal** → **Campus Centro** → **Distrito 1** → **Área Centro** → **Setor Berlando e Jéssica** (ids 5–10 no ambiente de 25/12/2026). O seed de três níveis anterior foi excluído logicamente.
- **Diagnóstico no ambiente de desenvolvimento:** os seis grupos não excluídos têm tipos reconhecidos e superiores na ordem esperada. A célula `3` (`EM_MULTIPLICACAO`) apontava para o Setor excluído `4`. Com aprovação do responsável, o vínculo foi corrigido manualmente para o Setor ativo de mesmo nome (`10`), sem alterar o status da célula. A consulta repetida não encontrou células não excluídas vinculadas a grupos excluídos.
- **Gravação com sessão da Secretaria:** a conta de teste, com perfil `SECRETARIA` confirmado em `user_profiles`, inseriu e atualizou um grupo pela Data API com sua própria sessão. O registro de teste foi removido e a consulta de limpeza não retornou resíduos. No ambiente de desenvolvimento, a tabela `grupos` não tem RLS habilitada; as operações do aplicativo continuam sujeitas à autorização descrita na decisão 6.

## Goals / Non-Goals

**Goals:**

- Garantir as regras no servidor, nos services, e não só na tela.
- Fazer de cada movimentação uma gravação única, atômica por natureza.
- Usar uma só leitura da estrutura para a lista, o detalhe e o organograma.

**Non-Goals:**

- Criar functions, procedures ou triggers no banco.
- Definir ou corrigir policies de RLS.
- Permitir edição pelo organograma.

## Decisions

### 1. Grupos continuam no módulo `celulas`

`grupo.service.ts` e `grupo.repository.ts` entram em `modules/celulas`, ao lado da entidade que já está lá. `findGrupos` sai de `CelulaRepository` e passa para `GrupoRepository`.

*Alternativa:* um módulo `grupos` separado. Descartado porque excluir um grupo depende das células, e editar uma célula depende dos grupos: os dois módulos dependeriam um do outro.

### 2. Hierarquia por referência ao pai

`grupos.grupo_pai` continua como única fonte da hierarquia. Mover um grupo altera uma linha. Os descendentes e as células apontam para o `id` do grupo, que não muda, e por isso acompanham a movimentação sem nenhuma gravação. Isso atende `secretaria: [Grupos] Continuidade da hierarquia`.

*Alternativa:* guardar o caminho completo em cada grupo aceleraria consultas em árvores grandes, mas exigiria regravar todos os descendentes a cada movimentação. O volume de grupos de uma igreja não justifica.

### 3. Regras da hierarquia em funções puras no domínio

- `tipo-grupo.ts`: enum `TipoGrupo` (`SEDE`, `REDE`, `CAMPUS`, `DISTRITO`, `AREA`, `SETOR`), ordem fixa, rótulos, parser e o superior exigido de cada tipo: `SEDE` → nenhum; `REDE` → `SEDE`; `CAMPUS` → `REDE`; `DISTRITO` → `CAMPUS`; `AREA` → `DISTRITO`; `SETOR` → `AREA`.
- `hierarquia-grupo.ts`: valida a posição de um grupo (superior existente, ordem dos tipos, ciclo e mudança de tipo com subgrupos), lista descendentes e monta a árvore. Recebe a lista de grupos e não acessa banco.

Com a ordem obrigatória, um ciclo já violaria a ordem dos tipos. Mesmo assim, a verificação de ciclo é explícita: a mensagem fica clara e a regra continua valendo se a ordem dos tipos mudar no futuro.

A montagem da árvore coloca no topo o grupo cujo superior não esteja na lista, para nenhum grupo sumir da tela, e trata como sem grupo a célula ligada a um grupo que não esteja na lista.

### 4. Operações do `GrupoService`

| Operação | Regras antes de gravar | Gravação |
|---|---|---|
| `getEstrutura` | — | — |
| `listOpcoes` | — | — |
| `create` | nome, tipo e posição | uma linha em `grupos` |
| `update` (nome, tipo e superior) | nome, tipo e posição, com os subgrupos atuais | uma linha em `grupos` |
| `vincularCelulas` | grupo existente, lista não vazia e células não excluídas | um `update` em `celulas` para todos os ids |
| `excluir` | nenhum subgrupo nem célula não excluída | exclusão lógica de uma linha |

`getEstrutura` devolve a árvore com raízes em `sedes` (subgrupos e células aninhados) e `celulasSemGrupo`, e atende a lista, o detalhe e o organograma. Usa `CelulaRepository.findAll`, que já traz status e líderes e passa a incluir o `grupoId`. `listOpcoes` atende o formulário de célula e devolve o caminho do grupo, como "Sede › Rede Norte › Campus Centro › … › Setor 2", porque nomes podem se repetir.

`CelulaService.update` recusa `grupoId` nulo quando a célula já tem um grupo não excluído. Assim, uma célula ligada a um grupo já excluído, caso legado, ainda pode ser corrigida.

### 5. Conferência depois de gravar, para ações simultâneas

Validar antes de gravar não cobre duas pessoas agindo ao mesmo tempo: uma exclui o grupo enquanto a outra vincula uma célula a ele. As operações que criam ou desfazem dependência passam a ter duas etapas em `executarComCompensacao`:

1. Gravar. Se a etapa seguinte falhar, o valor anterior é restaurado.
2. Conferir de novo no banco e lançar erro se a regra não valer mais.

| Operação | O que a segunda etapa confere |
|---|---|
| Criar ou editar grupo | o superior continua ativo e a posição continua válida |
| Vincular células | o grupo continua ativo e todas as células foram gravadas |
| Criar ou editar célula com grupo | o grupo continua ativo |
| Excluir grupo | continua sem subgrupos e sem células |

A gravação inicial é única, mas conferência e restauração não fazem parte da mesma transação. Por exemplo: duas células saem de A para B, A é excluído enquanto está vazio e uma das células é excluída. A conferência da realocação falha e a restauração não pode devolver a outra célula ao grupo A.

Antes de restaurar, conferir se o superior ou grupo de origem ainda está ativo. Na vinculação, tentar restaurar as origens disponíveis em lotes, inclusive a origem sem grupo, sem gravar em um destino detectado como excluído. Se uma origem não estiver disponível ou uma restauração falhar, continuar tentando as demais e informar que a operação ficou incompleta e que os vínculos devem ser revisados. Usar a mesma regra ao restaurar o superior de um grupo ou o grupo anterior de uma célula. Não prometer atomicidade entre chamadas nem consistência forte sob concorrência.

*Alternativa:* uma transação com bloqueio de linhas evitaria a janela entre gravação, conferência e restauração. A decisão é manter a compensação na aplicação e explicitar essa limitação.

### 6. Autorização

`actions/secretaria/grupos` segue o padrão de `actions/secretaria/celulas`: `getUser()`, `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` e só então o service, em consultas e alterações. `listGrupos` passa a ser exposta ali. As alterações revalidam `/secretaria/grupos` e `/secretaria/celulas`.

### 7. Rota e telas

Uma rota, `/secretaria/grupos`, com `ProtectedRoute` e duas abas. No menu, "Gerenciar grupos" entra na seção Secretaria, depois de células, com `IconHierarchy`. A tela inicial da Secretaria continua sendo a gestão de células.

**Aba Estrutura** (lista e detalhe, conforme o guia visual)

- Lista: árvore recuada por nível, com tipo e total de células de cada grupo, busca por nome e botão de novo grupo. A busca mantém visíveis os superiores do grupo encontrado.
- Detalhe: tipo, caminho, subgrupos e células, com link para `/secretaria/celulas/[id]`. Ações: "Editar", "Novo subgrupo" (exceto em Setor, o nível mais específico), "Vincular células" e "Excluir", desabilitada com o motivo quando há dependentes.
- `ModalGrupo` atende criação e edição. O campo do superior só mostra grupos do tipo exigido e some para Sede. O tipo fica desabilitado, com o motivo, quando há subgrupos. Ao trocar o superior, o modal informa quantos subgrupos e células vão junto.
- `ModalVincularCelulas`: seleção múltipla, com busca e o grupo atual de cada célula.

**Aba Organograma**

- Componente próprio com `reactflow`, somente leitura, com zoom, arraste da visão e `fitView`. O `OrganogramaFlow` atual é específico de pessoas e não muda.
- O layout é uma função pura: cada grupo fica centralizado sobre os subgrupos, e as células ficam empilhadas em coluna sob o grupo, para a árvore não crescer demais na largura. As células sem grupo formam um bloco separado, sem ligação.
- Clicar em um grupo abre o detalhe na aba Estrutura; clicar em uma célula abre o detalhe dela.

*Alternativa para o layout:* adicionar `dagre`. Com seis níveis de grupo, o layout manual em função pura ainda é aceitável; se a árvore ficar larga demais, revisar `dagre` em change futuro.

**Formulário de célula:** o campo Grupo mostra o caminho. Na edição de uma célula com grupo, a opção "Não informado" não aparece.

## Migração de dados

A migration deste change, se existir, contém só alteração de estrutura. Padronizar `grupos.tipo`, corrigir superior ou desvincular célula de grupo excluído é correção manual, fora da migration.

Arquivos:

- `migrations/diagnostico_grupos_secretaria.sql`: só consultas. Lista, entre os não excluídos, grupo sem tipo reconhecido, grupo fora da ordem dos tipos, superior excluído ou célula ligada a grupo excluído.
- `migrations/08-gerenciamento_grupos_secretaria.sql`: só estrutura. Este change não cria `CHECK` de tipo nem de topo.

**Impacto nos dados existentes**

- Conflitos do diagnóstico são corrigidos por pessoas, com `UPDATE` manual, antes de publicar. A migration não altera linhas.
- Células sem grupo não mudam e aparecem à parte no organograma.
- As tabelas `metas` e `grupo_metas` não mudam.

## Risks / Trade-offs

- [As policies do ambiente podem bloquear gravações em `grupos`] → A primeira task testa inserção e atualização com uma sessão da Secretaria antes do restante.
- [Ações simultâneas ou interrupção entre gravação e conferência podem deixar vínculos parcialmente aplicados] → Se a restauração incompleta for detectada, avisar a Secretaria para revisar os vínculos. A árvore mostra um grupo com superior ausente no topo e uma célula com grupo ausente entre as sem grupo, para permitir a correção pela tela.
- [Escrita direta pela Data API contorna os services] → Tipo, topo e hierarquia ficam nos services. O restante depende de RLS, já registrado como pendência.
- [A Sede não pode ser movida, porque não tem superior] → Consequência da ordem obrigatória. Para reorganizar ramos amplos, movem-se os filhos (Redes, Campi, etc.) e exclui-se o grupo vazio que sobrou.
- [Árvore grande fica difícil de ler no celular] → Zoom e arraste da visão. A aba Estrutura mostra os mesmos dados em lista.
- [Sem suíte de testes] → As funções de domínio e os services são verificados com um script temporário e repositories simulados, inclusive com falha na conferência.

## Migration Plan

1. Rodar o diagnóstico no ambiente e corrigir os conflitos manualmente, incluindo o tipo dos grupos já registrados.
2. Fazer backup. Se houver alteração de estrutura, aplicar a migration. A versão atual do app continua funcionando, porque só lê `grupos`.
3. Publicar o app.

**Volta:** publicar a versão anterior. Os grupos criados continuam disponíveis no cadastro de célula.
