# Tasks

"Verificação padrão" significa `npm run lint` e `npx tsc --noEmit` sem erros novos. "Script temporário" é um script com repositories simulados, que não entra no repositório.

## 1. Banco de dados

- [x] 1.1 Conferir no ambiente os valores de `grupos.tipo` e `grupo_pai`, as células ligadas a grupos excluídos e se uma sessão da Secretaria consegue inserir e atualizar em `grupos`. Verificar: resultado registrado na seção Context de `design.md` e registros de teste removidos; se a gravação for bloqueada ou houver conflito de dados, parar e decidir com o responsável antes de 1.2.
- [x] 1.2 Escrever `migrations/diagnostico_grupos_secretaria.sql`, só com consultas, conforme a seção Migração de dados de `design.md`. Só criar `migrations/08-gerenciamento_grupos_secretaria.sql` se houver alteração de estrutura; esse arquivo não pode conter `INSERT`, `UPDATE` nem `DELETE`. Depende de 1.1. Verificar: o diagnóstico lista os conflitos plantados sem alterar dados; a migration, se existir, aplica em banco de teste sem mudar linhas existentes.

## 2. Regras e operações de grupo

- [x] 2.1 Domain: criar `tipo-grupo.ts` e `hierarquia-grupo.ts` em `modules/celulas/domain` e tipar `Grupo.tipo` com `TipoGrupo` (seis níveis). Verificar com script temporário: os cenários de `secretaria: [Grupos] Tipos e ordem dos grupos` e `secretaria: [Grupos] Prevenção de ciclos`; a árvore mantém visível um grupo com superior ausente.
- [x] 2.2 Infra: criar `GrupoRepository`, com `grupo.types.ts` e `grupo.mapper.ts`, para listar, obter, inserir, atualizar e excluir logicamente; mover `findGrupos` para ele; em `CelulaRepository`, incluir `grupoId` na listagem, a gravação do grupo de várias células em um único `update` e a consulta de células por grupo. Depende de 2.1. Verificar: verificação padrão e nenhuma referência a `grupos` como tabela em `CelulaRepository`, exceto no `select` com o nome do grupo.
- [x] 2.3 Application: criar `GrupoService` com as operações da decisão 4 e a conferência da decisão 5 de `design.md`, e os DTOs correspondentes. Depende de 2.2. Verificar com script temporário: os cenários de `secretaria: [Grupos] Continuidade da hierarquia`, `[Grupos] Exclusão de grupo` e `[Grupos] Realocação de células`; quando possível, restaurar o superior anterior, o grupo anterior de cada célula e o grupo excluído. Se a origem foi excluída ou uma restauração falhou, tentar as demais e informar a operação incompleta.
- [x] 2.4 Application: em `CelulaService`, validar o grupo por `GrupoRepository`, recusar a retirada do grupo e conferir o grupo depois de criar ou editar a célula. Depende de 2.2. Verificar com script temporário: retirar o grupo é recusado; trocar de grupo e criar sem grupo são aceitos; célula ligada a grupo excluído pode ser corrigida; se o novo grupo for excluído durante a edição, restaurar os dados anteriores quando seguro e informar a operação incompleta se não for possível.
- [x] 2.5 Adapter: criar `actions/secretaria/grupos` com `exigirPerfil` em todas as operações, mover `listGrupos` para lá, ajustar a montagem do `CelulaService` em `actions/secretaria/celulas` e atualizar `src/app/actions/README.md`. Depende de 2.3 e 2.4. Verificar: verificação padrão; com conta de líder, consulta e movimentação são recusadas e nada muda.

## 3. Tela de estrutura

- [x] 3.1 Navegação: incluir `/secretaria/grupos` em `navigation.ts` e `MenuItems.tsx`, criar a página com `ProtectedRoute` e as duas abas, e o hook que carrega a estrutura. Depende de 2.5. Verificar no navegador: Secretaria e Administrador da Igreja veem o item e abrem a página; a Secretaria continua entrando em células; líder não vê o item e é recusado pela URL. No mobile, conferir o menu e as abas.
- [x] 3.2 UI: criar a lista em árvore, com busca, e o detalhe do grupo, com caminho, subgrupos e células. Depende de 3.1. Verificar no navegador: a árvore respeita os seis níveis até a Sede, a busca por um Setor mantém os superiores visíveis e o link da célula abre o detalhe dela; sem grupos, aparece o estado vazio. No mobile, conferir a lista ou o detalhe por vez e o "Voltar".
- [x] 3.3 UI: criar `ModalGrupo` para criação, edição e movimentação, ligado a "Novo grupo", "Novo subgrupo" e "Editar". Depende de 3.2. Verificar no navegador: criar a cadeia Sede → Rede → Campus → Distrito → Área → Setor; mover um Distrito com descendentes para outro Campus e ver tudo acompanhar; tipo bloqueado quando há subgrupos; superior oferecido só no tipo exigido; Sede sem campo de superior. No mobile, conferir o modal e seus botões.
- [x] 3.4 UI: criar `ModalVincularCelulas`. Depende de 3.2. Verificar no navegador: vincular ao mesmo tempo uma célula sem grupo e outra de outro grupo; as duas aparecem no destino e a segunda sai da origem. No mobile, conferir a seleção e a confirmação.
- [x] 3.5 UI: ligar "Excluir", com confirmação e motivo quando indisponível. Depende de 3.2. Verificar no navegador: grupo com subgrupo ou célula, inclusive inativa, não pode ser excluído; depois da realocação, a exclusão conclui e o grupo sai da lista e do cadastro de célula. No mobile, conferir o motivo e a confirmação.
- [x] 3.6 UI: em `ModalCadastroCelula`, usar `listGrupos` da nova action, mostrar o caminho do grupo e retirar "Não informado" na edição de célula com grupo. Depende de 2.5. Verificar no navegador: criar célula sem grupo, vinculá-la pela edição, trocar o grupo e confirmar que não há como retirá-lo. No mobile, conferir o campo com um caminho longo.

## 4. Organograma da igreja

- [x] 4.1 UI: criar a função pura de layout da árvore, com células em coluna e bloco de células sem grupo. Depende de 2.3. Verificar com script temporário: nenhum cartão se sobrepõe com várias Sedes ou Redes, grupos sem células e ramos profundos com células ao mesmo tempo.
- [x] 4.2 UI: criar o organograma na segunda aba, somente leitura, com nome e tipo do grupo e nome, status e líderes da célula. Depende de 3.2 e 4.1. Verificar no navegador: a estrutura corresponde à da aba Estrutura, células sem grupo aparecem à parte, os cliques abrem os detalhes e uma movimentação aparece ao voltar à aba; o Organograma da célula, com conta de líder, continua igual. No mobile, conferir enquadramento, zoom e arraste.

## 5. Integração

- [x] 5.1 Percorrer com a conta da Secretaria: montar a cadeia completa até um Setor, vincular células, mover um Distrito entre Campi, realocar células, excluir grupos vazios de baixo para cima e aprovar uma multiplicação de célula com grupo. Depende dos blocos 3 e 4. Verificar: cada passo aparece igual na estrutura, no organograma e no detalhe da célula, e a nova célula nasce no grupo da origem.
- [x] 5.2 Atualizar `README.md`, com a rota, as actions e a migration, e `docs/baseline/pendencias.md`, retirando a decisão pendente sobre grupos e registrando o que ficou fora de escopo. Verificar: os dois arquivos correspondem ao que foi entregue.
- [x] 5.3 Rodar `npm run lint`, `npx tsc --noEmit` e `npm run build`. Verificar: os três terminam sem erro.

## Workflow follow-up

- Rodar o diagnóstico, corrigir os dados manualmente e, se houver migration de estrutura, aplicá-la em cada ambiente antes de publicar o app.
- Ao arquivar, ampliar o Purpose de `secretaria/spec.md`, que hoje cita só células, para incluir a estrutura de grupos.