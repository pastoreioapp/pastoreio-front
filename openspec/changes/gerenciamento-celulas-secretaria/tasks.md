# Tasks

"Verificação padrão" significa `npm run lint` e `npx tsc --noEmit` sem erros novos.

## 1. Banco de dados e base comum

- [ ] 1.1 Levantar no ambiente as colunas de `celulas`, `membros_celula`, `multiplicacao`, `grupos` e `user_profiles`, suas policies e grants, e se uma conta comum consegue alterar o próprio `profile`. Verificar: resultado registrado na seção Context de `design.md`; se a conta puder alterar o próprio perfil, ou faltar policy para as novas operações, parar e decidir com o responsável antes de 1.3.
- [ ] 1.2 Escrever `migrations/diagnostico_celulas_secretaria.sql`, só com consultas, para listar pessoas membros de duas células, pessoas líderes ou auxiliares em duas, vínculos repetidos na mesma célula, células com dois líderes, solicitações em análise repetidas e células ativas sem líder. Incluir, em bloco separado para rodar depois da migration, as operações interrompidas descritas nos riscos de `design.md`. Verificar: roda no ambiente sem alterar dados, e os conflitos encontrados são entregues ao responsável.
- [ ] 1.3 Escrever em `migrations/gerenciamento_celulas_secretaria.sql` os passos 1 a 8 da migração de dados, incluindo o rename de `rede` para `categoria`, e os índices únicos de `design.md`. Verificar: em banco de teste, aplica sem erro com dados válidos, preserva os valores de `categoria` e é interrompida, sem alteração parcial, com um conflito plantado; líder de uma célula é aceito como membro de outra e recusado como auxiliar.
- [ ] 1.4 Comprovar em banco de teste, com o cliente Supabase e a sessão de um usuário, que um único `upsert` em `membros_celula` atualiza vínculos existentes e insere novos, na ordem enviada, sem gravar nada se uma linha violar um índice. Verificar: os casos de troca de líder e transferência passam; se o lote não se comportar assim, parar e rever a decisão 2 de `design.md`.
- [ ] 1.5 Shared: criar `executarComCompensacao` em `src/shared/lib/compensacao.ts`. Verificar: com falha simulada em cada etapa, as anteriores são desfeitas em ordem inversa e o erro original é relançado; se a compensação falhar, o erro informa que a operação ficou incompleta.

## 2. Perfil e acesso da Secretaria

- [ ] 2.1 Domain: incluir `Perfil.SECRETARIA`, `SECRETARIA_ROLES` e as rotas `/secretaria/celulas` e `/secretaria/multiplicacoes` em `controleacesso/domain`, removendo `/celulas` e `LIDER_ONLY_ROLES`. Verificar: nenhuma referência restante a `LIDER_ONLY_ROLES`.
- [ ] 2.2 Application: criar `AutorizacaoService.exigirPerfil`, com consulta de perfis em `UserProfileRepository` que não cria perfil. Verificar: verificação padrão; conta sem perfil da Secretaria recebe erro em português.
- [ ] 2.3 UI: mover as telas de `app/(private)/celulas` para `app/(private)/secretaria/celulas`, ajustar links e `revalidatePath`, e redirecionar `/celulas` e `/celulas/:id` em `next.config.js`. Verificar: as URLs antigas chegam às novas no navegador.
- [ ] 2.4 UI: atualizar menu, ícones, rótulo do perfil Secretaria e o destino de quem não acessa `/dashboard` em `ProtectedRoute`. Verificar no navegador, em desktop e mobile: líder e auxiliar entram na Central; Secretaria entra direto na gestão de células e, ao abrir `/dashboard` pela URL, volta para ela sem ver a Central; quem acumula Líder e Secretaria entra na Central; líder não vê o menu da Secretaria e é recusado pela URL; Membro não vê a Central e continua em acesso não autorizado.

## 3. Ciclo de vida da célula

- [ ] 3.1 Domain: criar `status-celula.ts` (enum, lista, parser e "em funcionamento") e `grupo.ts`; incluir `status` em `Celula`; renomear `rede-celula.ts` para `categoria-celula.ts` e `rede` para `categoria` no domínio, nos DTOs, na infra e nas telas. Verificar: nenhum import de framework no domínio, e nenhuma referência restante a `rede` em `src/modules/celulas` e nas telas de células.
- [ ] 3.2 Application: em `CelulaService`, ajustar `create` e adicionar `update`, `alterarStatus`, `excluir` e `listGrupos`, com os DTOs correspondentes, incluindo status, grupo e id do líder no detalhe; `create` usa `executarComCompensacao`. Verificar: criação ativa sem líder, nome vazio e categoria inválida são recusados com mensagem clara; ativar sem líder, inativar com solicitação pendente e excluir com vínculos são recusados; falha simulada ao vincular o líder não deixa célula criada.
- [ ] 3.3 Infra: implementar em `CelulaRepository` o `update` dos dados, a mudança de status condicionada ao status atual, a exclusão lógica, a leitura de `grupos` e o filtro `deletado = false`; atualizar tipos e mappers; traduzir as violações de índice. Verificar: verificação padrão; célula excluída não aparece na listagem nem abre pelo id.
- [ ] 3.4 Adapter: criar `actions/secretaria/celulas` com as operações de célula, todas passando por `exigirPerfil`, e remover as equivalentes de `actions/celulas`. Verificar: chamada com conta de líder é recusada; atualizar `src/app/actions/README.md`.
- [ ] 3.5 UI: na listagem, remover "Editar" e exibir os três status no selo e no filtro. Verificar no navegador, em desktop e mobile: filtros combinados e paginação.
- [ ] 3.6 UI: adaptar `ModalCadastroCelula` para criação e edição, com seleção de grupo, e ligar "Editar dados" no detalhe. Verificar no navegador, em desktop e mobile: criar com e sem líder, editar todos os campos e abrir o formulário sem grupos registrados.
- [ ] 3.7 UI: adicionar ao detalhe "Ativar/Inativar" e "Excluir célula", com confirmação e motivo quando indisponíveis. Verificar no navegador, em desktop e mobile: ativar sem líder, inativar, excluir com vínculos e excluir vazia.

## 4. Membros, papéis e liderança

- [ ] 4.1 Application: em `MembrosCelulaService`, substituir `assertNaoELiderAtivo` pela regra de exclusividade (uma célula como membro e uma como líder ou auxiliar), proteger o líder em `atualizarPapel` e `desvincular`, e adicionar `trocarLider`, `transferir` e `listCandidatosVinculo`. Verificar: líder pode ser membro ou visitante de outra célula, mas não auxiliar nem líder; membro de uma célula não pode ser membro de outra.
- [ ] 4.2 Application: em `CadastroMembroService`, não alterar o papel quando o vínculo é de líder. Verificar: editar os dados do líder no detalhe da célula grava os dados e preserva a liderança.
- [ ] 4.3 Infra: implementar em `MembrosCelulaRepository` a gravação de vínculos em lote e a consulta de candidatos só com id, nome, células que a pessoa integra e papel em cada uma; filtrar `data_saida` em `findMembrosByCelulaId`. Verificar: pessoa desvinculada não aparece na seleção da multiplicação nem na atenção pastoral.
- [ ] 4.4 Adapter: expor em `actions/secretaria/celulas` vincular, transferir, alterar papel, trocar líder, desvincular e listar candidatos e líderes elegíveis, com `exigirPerfil`. Verificar: chamada com conta de líder é recusada.
- [ ] 4.5 UI: exibir a coluna "Papel" e a ação de alterar papel no detalhe; deixar o cargo do líder somente leitura no formulário de membro. Verificar no navegador, em desktop e mobile: alternar entre os três papéis, tentar tornar membro um visitante que é membro de outra célula e tentar tornar auxiliar quem lidera outra.
- [ ] 4.6 UI: criar o modal "Vincular membro existente", com busca por nome, células atuais e só os papéis permitidos para a pessoa escolhida. Verificar no navegador, em desktop e mobile: pessoa sem célula admite os três papéis; membro de outra não admite membro; líder ou auxiliar de outra não admite auxiliar.
- [ ] 4.7 UI: criar os modais "Transferir" e "Trocar líder", este com o papel do líder anterior e o aviso sobre o perfil de acesso. Verificar no navegador, em desktop e mobile: transferência aparece nas duas células; troca deixa um único líder; membro de outra célula pode ser designado líder, e auxiliar de outra não; líder de célula ativa não pode ser transferido.
- [ ] 4.8 UI: passar a ação de desvínculo por prop em `Informacao` e permitir à Secretaria desvincular auxiliar, e líder de célula inativa. Verificar no navegador: em Membros, a ficha de um auxiliar continua sem a ação de desvínculo.
- [ ] 4.9 Application, adapter e UI: criar `listMembrosAcompanhados` em `MembrosCelulaService`, com os vínculos ativos exceto o do líder, expor em `actions/celulas` e usar em `useMembros`. Verificar no navegador, em desktop e mobile: em Membros, o líder não aparece na lista nem abre por `?membroId=`, e auxiliares continuam listados; no Organograma e no detalhe da célula, o líder continua visível.
- [ ] 4.10 Application e adapter: criar `AutorizacaoService.exigirLiderancaCelula` e expor em `actions/celulas` listar candidatos e vincular pessoa existente, sempre na célula devolvida por essa verificação; aplicar a mesma verificação ao desvínculo e à mudança de papel feitos em Membros. Verificar: conta sem vínculo ativo de liderança é recusada; vínculo de outra célula é recusado; membro de outra célula não entra como membro; líder ou auxiliar de outra não entra como auxiliar; atualizar `src/app/actions/README.md`.
- [ ] 4.11 UI: em Membros, adicionar "Vincular membro existente" com o modal da 4.6, recebendo as actions por prop. Verificar no navegador, em desktop e mobile, com contas de líder e de auxiliar: vincular pessoa sem célula em cada papel, vincular o líder de outra célula como membro e como visitante, e confirmar que o papel de membro não é oferecido a quem é membro de outra.

## 5. Deliberação da multiplicação

- [ ] 5.1 Domain: remover `AUTORIZADA`, tratar o valor legado como Em análise e incluir motivo e dados da decisão em `Multiplicacao`. Verificar: nenhuma referência restante a `StatusMultiplicacao.AUTORIZADA`.
- [ ] 5.2 Application: em `MultiplicacaoService`, remover `finalizar`, ajustar `solicitarAnalise` e `delete`, e adicionar `listEmAnalise`, `aprovar` e `rejeitar`, com as etapas e a compensação da decisão 2 de `design.md`. Verificar: rejeição sem motivo, segunda solicitação e exclusão de finalizada são recusadas; na aprovação, participante fora da origem e líder indicado que é auxiliar de outra célula são recusados sem gravar nada, e líder que é membro de outra é aceito; falha simulada em cada etapa devolve os dados ao estado anterior; de duas aprovações simultâneas, só uma é efetivada; nenhuma regra usa tempo, quantidade ou frequência.
- [ ] 5.3 Infra: condicionar as mudanças de status da multiplicação ao status atual, incluir a célula de origem na consulta e remover `createCelula` e `softDeleteCelula`, que passam a ser de `CelulaRepository`. Verificar: verificação padrão.
- [ ] 5.4 Adapter: criar `actions/secretaria/multiplicacoes` com listar, aprovar e rejeitar, protegidas por `exigirPerfil`; remover `finalizarMultiplicacao` e aplicar `exigirLiderancaCelula` ao envio e à exclusão. Verificar: conta de líder não aprova nem rejeita, e não envia nem exclui multiplicação de outra célula; atualizar `src/app/actions/README.md`.
- [ ] 5.5 UI: criar `/secretaria/multiplicacoes` com estado vazio, detalhes da proposta, aprovação com confirmação e rejeição com motivo; ligar a partir do detalhe da célula Em multiplicação. Verificar no navegador, em desktop e mobile: aprovar, rejeitar e ver a mensagem quando um participante saiu da origem.
- [ ] 5.6 UI: na tela de Multiplicação, remover "Multiplicar", reduzir as etapas a três, exibir o motivo da rejeição e ocultar "Excluir" nas finalizadas. Verificar no navegador, em desktop e mobile: rejeição, ajuste e reenvio.

## 6. Integração

- [ ] 6.1 Percorrer no navegador, com contas distintas de Secretaria e líder, o fluxo completo: criar célula, vincular, promover, transferir, trocar líder, planejar, enviar, rejeitar, reenviar, aprovar, inativar, esvaziar e excluir. Verificar: cada resultado corresponde aos cenários das specs, em desktop e mobile.
- [ ] 6.2 Conferir que Central, Membros, Encontros e Organograma da célula de origem e da nova refletem a multiplicação aprovada. Verificar: frequências anteriores permanecem na origem.
- [ ] 6.3 Atualizar `README.md` e `docs/baseline/pendencias.md` com o que foi resolvido e o que continua pendente. Verificar: os itens de edição de célula, autorização e efeito da multiplicação e troca de liderança deixam de constar como pendentes.
- [ ] 6.4 Rodar `npm run lint`, `npx tsc --noEmit` e `npm run build`. Verificar: os três terminam sem erro.

## Workflow follow-up

- Antes de publicar, atribuir o perfil Secretaria ou Administrador da Igreja a pelo menos uma conta.
- Ao arquivar, confirmar que `membros/spec.md` foi removida (`retire_capabilities` em `.openspec.yaml`) e ajustar o Purpose de `celulas/spec.md`, que passa a cobrir a trajetória e o histórico individual.
- Ao arquivar, remover de `secretaria/spec.md` a limitação sobre inativas excluídas e revisar em `controle-de-acesso/spec.md` a limitação sobre operações sem conferência de perfil.
