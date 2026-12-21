# Celulas

## Purpose

Registrar células, liderança, vínculos e papéis, encontros e presença da célula, organograma, multiplicação, metas já gravadas e os indicadores da Central da célula.

## Requirements

### Requirement: Listar, pesquisar e filtrar células
O líder SHALL consultar a listagem de células com nome, líder, rede, status e total de membros. A listagem MUST permitir pesquisa por nome, líder ou rede, filtro de status e de rede, e paginação de 10 células. A consulta atual MUST incluir células ativas e inativas, inclusive inativas marcadas como deletadas. Sem resultado, a tela MUST informar que nenhuma célula foi encontrada.

#### Scenario: Líder abre a listagem
- **GIVEN** líder autenticado
- **WHEN** a pessoa abre a área Células
- **THEN** o sistema apresenta a listagem de células
- **AND** cada linha mostra nome, líder, rede, status e total de membros

#### Scenario: Pesquisa e filtros
- **GIVEN** líder na listagem de células
- **WHEN** a pessoa pesquisa por nome, líder ou rede, ou filtra status ou rede
- **THEN** a listagem mostra só as células que atendem ao critério
- **AND** a paginação considera o resultado filtrado

#### Scenario: Listagem sem resultado
- **GIVEN** líder na listagem de células
- **WHEN** nenhum registro atende à pesquisa ou ao filtro
- **THEN** o sistema informa que nenhuma célula foi encontrada

#### Scenario: Célula inativa na listagem
- **GIVEN** célula inativa devolvida pela consulta atual da listagem
- **WHEN** o líder abre a área Células
- **THEN** a célula inativa aparece na listagem com o status Inativa

### Requirement: Cadastrar célula
O líder SHALL cadastrar célula com nome e rede obrigatórios. As redes oferecidas MUST ser Jovens, Adultos, Casais e Crianças. Dia da semana, horário, local, status ativa ou inativa e líder MUST ser opcionais. A célula nova MUST nascer sem grupo.

#### Scenario: Cadastro com nome e rede
- **GIVEN** líder na listagem de células
- **WHEN** a pessoa informa nome e rede e confirma a criação
- **THEN** o sistema cria a célula
- **AND** informa que a célula foi criada com sucesso
- **AND** a célula passa a aparecer na listagem

#### Scenario: Cadastro sem nome
- **GIVEN** líder no cadastro de nova célula
- **WHEN** a pessoa tenta criar sem informar o nome
- **THEN** o sistema pede o nome da célula
- **AND** a célula não é criada

#### Scenario: Cadastro sem rede
- **GIVEN** líder no cadastro de nova célula
- **WHEN** a pessoa tenta criar sem informar a rede
- **THEN** o sistema pede a rede da célula
- **AND** a célula não é criada

#### Scenario: Redes oferecidas no cadastro
- **GIVEN** líder no cadastro de nova célula
- **WHEN** o campo Rede é apresentado
- **THEN** as opções são Jovens, Adultos, Casais e Crianças

### Requirement: Consultar detalhes de uma célula
O líder SHALL consultar o detalhe de uma célula com líder, rede, status, total de membros, dia da semana, horário e local. Identificador inválido ou célula não encontrada MUST mostrar o erro e oferecer volta à listagem.

#### Scenario: Líder abre o detalhe
- **GIVEN** líder na listagem de células
- **WHEN** a pessoa escolhe ver detalhes de uma célula
- **THEN** o sistema apresenta líder, rede, status, total de membros, dia da semana, horário e local

#### Scenario: Célula não encontrada
- **GIVEN** líder autenticado
- **WHEN** a pessoa abre o detalhe de um identificador inválido ou de uma célula não encontrada
- **THEN** o sistema mostra o erro
- **AND** oferece voltar à listagem

### Requirement: Atribuir líder no cadastro da célula
O líder SHALL poder escolher um líder ao cadastrar a célula. A lista de candidatos MUST trazer membros ativos que ainda não são líderes ativos. Quando um líder é escolhido, o sistema MUST vinculá-lo à célula nova com o papel de líder. A célula MUST poder nascer sem líder. O vínculo de liderança MUST gravar o papel na célula.

#### Scenario: Cadastro com líder
- **GIVEN** líder no cadastro de nova célula
- **WHEN** a pessoa escolhe um candidato disponível e cria a célula
- **THEN** a célula é criada
- **AND** a pessoa escolhida fica vinculada como líder dessa célula

#### Scenario: Cadastro sem líder
- **GIVEN** líder no cadastro de nova célula
- **WHEN** a pessoa cria a célula sem escolher líder
- **THEN** a célula é criada
- **AND** o detalhe pode mostrar o líder como ausente

#### Scenario: Candidatos a líder
- **GIVEN** líder no cadastro de nova célula
- **WHEN** o campo Líder é aberto
- **THEN** aparecem membros ativos que ainda não lideram uma célula
- **AND** quem já é líder ativo não aparece como candidato

### Requirement: Consultar membros com vínculo ativo na célula
O sistema SHALL considerar com vínculo ativo as pessoas cujo vínculo não está deletado e não tem data de saída, inclusive liderança. O detalhe da célula MUST listar esse conjunto. Sem resultado de pesquisa nesse conjunto, a tela MUST informar que nenhum membro foi encontrado.

#### Scenario: Detalhe lista vínculos ativos
- **GIVEN** líder no detalhe de uma célula
- **WHEN** a lista de membros da célula é apresentada
- **THEN** aparecem as pessoas com vínculo ativo, inclusive o líder e o auxiliar
- **AND** quem já tem data de saída não aparece nessa lista

#### Scenario: Pesquisa de membros no detalhe
- **GIVEN** líder no detalhe de uma célula com membros vinculados
- **WHEN** a pessoa pesquisa na lista de membros
- **THEN** a lista mostra só as pessoas que atendem ao termo
- **AND** o líder permanece destacado quando estiver no resultado

### Requirement: Vincular pessoa à célula no cadastro
Quando o cadastro da pessoa informa a célula, o sistema SHALL vincular a pessoa a essa célula com o cargo escolhido. O cargo inicial do formulário MUST ser membro. As opções novas MUST ser auxiliar, membro e visitante. Sem célula informada, o vínculo MUST NOT ocorrer.

#### Scenario: Cadastro no detalhe da célula
- **GIVEN** líder no detalhe de uma célula
- **WHEN** a pessoa cadastra um novo membro com um cargo
- **THEN** a pessoa fica vinculada a essa célula com o cargo escolhido
- **AND** passa a aparecer na lista de vínculos ativos

#### Scenario: Cadastro em Membros com célula da sessão
- **GIVEN** líder ou auxiliar autenticado com célula na sessão
- **WHEN** a pessoa cadastra um novo membro em Membros
- **THEN** a pessoa fica vinculada à célula da sessão com o cargo escolhido

#### Scenario: Cargo inicial do cadastro
- **GIVEN** formulário de cadastro de membro aberto
- **WHEN** os dados são apresentados
- **THEN** o cargo inicial é membro
- **AND** as opções novas são auxiliar, membro e visitante

### Requirement: Alterar papel da pessoa na célula
Na edição do cadastro, o sistema SHALL atualizar o papel da pessoa no vínculo ativo. Papel inválido MUST ser gravado como membro. Vínculo já encerrado MUST ser recusado. A promoção a líder MUST recusar quem já lidera outra célula. O formulário MUST oferecer o papel de líder somente quando esse já for o cargo atual. A alteração de papel MUST gravar o papel no vínculo da célula.

#### Scenario: Troca de membro para auxiliar
- **GIVEN** pessoa com vínculo ativo de membro
- **WHEN** a edição grava o cargo auxiliar
- **THEN** o papel no vínculo passa a ser auxiliar

#### Scenario: Líder permanece no cargo atual
- **GIVEN** edição de pessoa cujo cargo atual é líder
- **WHEN** o campo Cargo é apresentado
- **THEN** o papel de líder aparece como opção
- **AND** as demais opções continuam auxiliar, membro e visitante

#### Scenario: Vínculo já encerrado
- **GIVEN** vínculo com data de saída
- **WHEN** há tentativa de alterar o papel
- **THEN** o sistema recusa
- **AND** informa que o membro já foi desvinculado desta célula

### Requirement: Desvincular membro ou visitante da célula
A tela SHALL oferecer o desvínculo para membro e visitante, com confirmação. Depois da confirmação, o sistema MUST encerrar o vínculo, manter o cadastro da pessoa e retirar a pessoa da lista atual. No detalhe da célula, a ação sobre líder ou auxiliar MUST informar que líderes e auxiliares não podem ser desvinculados por aqui. Na ficha, a ação de desvincular MUST aparecer somente para membro e visitante.

#### Scenario: Desvínculo de membro no detalhe
- **GIVEN** líder no detalhe da célula com um membro vinculado
- **WHEN** a pessoa confirma o desvínculo
- **THEN** o sistema informa que o membro foi desvinculado
- **AND** a pessoa deixa de aparecer na lista atual
- **AND** o cadastro da pessoa permanece

#### Scenario: Tentativa de desvincular liderança no detalhe
- **GIVEN** líder no detalhe da célula
- **WHEN** a pessoa aciona a exclusão de um líder ou de um auxiliar
- **THEN** o sistema informa que líderes e auxiliares não podem ser desvinculados por aqui
- **AND** o vínculo permanece ativo

#### Scenario: Ficha oferece desvínculo de visitante
- **GIVEN** ficha de um visitante com vínculo ativo
- **WHEN** a ficha é apresentada
- **THEN** aparece a ação de desvincular da célula

#### Scenario: Ficha omite desvínculo de auxiliar
- **GIVEN** ficha de um auxiliar com vínculo ativo
- **WHEN** a ficha é apresentada
- **THEN** a ação de desvincular da célula não aparece

### Requirement: Impedir que líder ativo seja vinculado a outra célula
O sistema SHALL recusar vincular a outra célula quem já é líder ativo, qualquer que seja o papel pedido. A promoção a líder MUST recusar quem já lidera outra célula, com exceção da própria célula. A mensagem MUST informar que o membro já é líder de uma célula e não pode ser adicionado a outra.

#### Scenario: Líder ativo no cadastro de nova célula
- **GIVEN** pessoa que já lidera uma célula
- **WHEN** há tentativa de vinculá-la como líder de outra célula
- **THEN** o sistema recusa
- **AND** informa que o membro já é líder de uma célula e não pode ser adicionado a outra

#### Scenario: Líder ativo no cadastro de membro
- **GIVEN** pessoa que já lidera uma célula
- **WHEN** o cadastro tenta vinculá-la a outra célula
- **THEN** o sistema recusa o vínculo
- **AND** informa que o membro já é líder de uma célula e não pode ser adicionado a outra

#### Scenario: Promoção a líder de quem já lidera outra célula
- **GIVEN** pessoa com vínculo ativo em uma célula e liderança ativa em outra
- **WHEN** a edição tenta gravar o papel de líder
- **THEN** o sistema recusa
- **AND** informa que o membro já é líder de uma célula e não pode ser adicionado a outra

### Requirement: Listar e consultar encontros da célula
O líder e o auxiliar SHALL consultar os encontros da célula da sessão, do mais recente para o mais antigo. A pesquisa MUST considerar o tema. O detalhe MUST mostrar tema, preletor, anfitrião, observações, data, local, número de presentes, supervisão, conversões e a frequência. Sem célula na sessão, a tela MUST informar que nenhuma célula vinculada foi encontrada. O atalho para ver o último encontro MUST selecionar o encontro de data mais recente.

#### Scenario: Líder abre Encontros
- **GIVEN** líder autenticado com célula na sessão
- **WHEN** a pessoa abre Encontros
- **THEN** o sistema lista os encontros da célula da sessão
- **AND** a ordem começa pelo encontro mais recente

#### Scenario: Auxiliar abre Encontros
- **GIVEN** auxiliar autenticado com célula na sessão
- **WHEN** a pessoa abre Encontros
- **THEN** a mesma lista e as mesmas ações de consulta do líder são apresentadas

#### Scenario: Pesquisa por tema
- **GIVEN** lista de encontros carregada
- **WHEN** a pessoa pesquisa um tema
- **THEN** a lista mostra só os encontros cujo tema contém o termo

#### Scenario: Detalhe do encontro
- **GIVEN** encontro selecionado
- **WHEN** o detalhe é apresentado
- **THEN** aparecem tema, preletor, anfitrião, observações, data, local, número de presentes, supervisão, conversões e a aba de frequência

#### Scenario: Encontros sem célula na sessão
- **GIVEN** líder ou auxiliar autenticado sem célula na sessão
- **WHEN** a pessoa abre Encontros
- **THEN** o sistema informa que nenhuma célula vinculada foi encontrada para o usuário logado
- **AND** os encontros não são carregados

#### Scenario: Atalho do último encontro
- **GIVEN** Central da célula com encontros registrados
- **WHEN** a pessoa escolhe ver detalhes do encontro
- **THEN** Encontros abre com o encontro de data mais recente selecionado

### Requirement: Registrar encontro com presença e justificativas
O líder e o auxiliar SHALL registrar encontro em duas etapas, com presença, justificativa ou falta. Sem célula na sessão, o salvamento MUST recusar. O atalho Lançar frequência da Central MUST usar a semana ISO atual.

#### Scenario: Registro completo do encontro
- **GIVEN** líder ou auxiliar em Encontros com célula na sessão
- **WHEN** a pessoa preenche tema, data, horário, local, anfitrião e preletor, informa supervisão e conversões, lança a frequência e salva
- **THEN** o sistema informa que o encontro e a frequência foram registrados
- **AND** o encontro passa a aparecer na lista
- **AND** as observações podem ficar em branco

#### Scenario: Campos obrigatórios do encontro
- **GIVEN** modal de novo encontro
- **WHEN** a pessoa tenta avançar sem tema, data, horário, local, anfitrião ou preletor
- **THEN** o sistema pede o preenchimento dos campos obrigatórios
- **AND** a etapa de frequência não é concluída

#### Scenario: Justificativa obrigatória
- **GIVEN** etapa de frequência com uma pessoa marcada como justificada
- **WHEN** a pessoa tenta salvar sem o texto da justificativa
- **THEN** o sistema pede a justificativa dessa pessoa
- **AND** o encontro não é salvo

#### Scenario: Lista da frequência na data
- **GIVEN** dados obrigatórios do encontro preenchidos
- **WHEN** a pessoa avança para a frequência
- **THEN** a lista traz as pessoas vinculadas na data do encontro, inclusive liderança
- **AND** cada pessoa começa como falta
- **AND** a pessoa pode marcar presente, justificado ou faltou, inclusive para todos de uma vez

#### Scenario: Abertura do modal de encontro
- **GIVEN** modal de encontro aberto
- **WHEN** a primeira carga de pessoas ocorre
- **THEN** a lista inicial omite liderança
- **AND** ao avançar para a frequência a lista passa a ser a da data do encontro

#### Scenario: Atalho da Central com encontro na semana
- **GIVEN** célula da sessão com encontro na semana ISO atual
- **WHEN** a pessoa escolhe Lançar frequência na Central
- **THEN** Encontros abre a edição desse encontro na etapa de frequência

#### Scenario: Atalho da Central sem encontro na semana
- **GIVEN** célula da sessão sem encontro na semana ISO atual
- **WHEN** a pessoa escolhe Lançar frequência na Central
- **THEN** Encontros abre o cadastro de um encontro novo

#### Scenario: Salvamento sem célula na sessão
- **GIVEN** líder ou auxiliar sem célula na sessão
- **WHEN** há tentativa de salvar o encontro
- **THEN** o sistema recusa
- **AND** informa que nenhuma célula vinculada foi encontrada para o usuário logado

### Requirement: Editar encontro e frequência já registrados
O líder e o auxiliar SHALL reabrir o encontro selecionado com os dados e as frequências já gravados. O salvamento MUST atualizar o encontro e sincronizar a frequência: atualiza linhas existentes, inclui linhas novas e retira da consulta as linhas que saíram da lista.

#### Scenario: Edição do encontro selecionado
- **GIVEN** encontro selecionado em Encontros
- **WHEN** a pessoa escolhe editar, altera os dados ou a frequência e salva
- **THEN** o sistema informa que o encontro e a frequência foram atualizados
- **AND** o detalhe passa a mostrar os dados gravados

#### Scenario: Frequência existente na edição
- **GIVEN** encontro com frequência já lançada
- **WHEN** a edição é aberta
- **THEN** cada pessoa aparece com a situação já registrada
- **AND** a justificativa já gravada permanece quando a situação é justificado

### Requirement: Excluir encontro e as frequências vinculadas
O líder e o auxiliar SHALL excluir o encontro selecionado depois de confirmar. O diálogo MUST informar que o encontro e as frequências vinculadas serão removidos permanentemente. Depois da confirmação, o encontro e as frequências MUST deixar de aparecer nas consultas da célula.

#### Scenario: Exclusão confirmada
- **GIVEN** encontro selecionado em Encontros
- **WHEN** a pessoa confirma a exclusão
- **THEN** o sistema informa que o encontro foi excluído
- **AND** o encontro deixa de aparecer na lista
- **AND** as frequências desse encontro deixam de aparecer na consulta

#### Scenario: Texto do diálogo de exclusão
- **GIVEN** encontro selecionado em Encontros
- **WHEN** a pessoa pede para excluir
- **THEN** o diálogo informa que o encontro e as frequências vinculadas serão removidos permanentemente

### Requirement: Visualizar organograma da célula
O líder e o auxiliar SHALL ver o organograma da célula da sessão. A consulta atual MUST trazer membros e visitantes e MUST omitir liderança. Sem célula na sessão, a tela MUST informar que nenhuma célula vinculada foi encontrada.

#### Scenario: Organograma com membros e visitantes
- **GIVEN** líder ou auxiliar com célula na sessão e pessoas na consulta do organograma
- **WHEN** a pessoa abre Organograma
- **THEN** o sistema apresenta os nós de membro e de visitante
- **AND** os níveis de líder e de auxiliar ficam sem nós dessa consulta
- **AND** a consulta atual pode incluir pessoa que já tem data de saída

#### Scenario: Organograma vazio
- **GIVEN** célula da sessão sem pessoas na consulta do organograma
- **WHEN** a pessoa abre Organograma
- **THEN** o sistema informa que nenhum membro está disponível para exibir no organograma

#### Scenario: Organograma sem célula na sessão
- **GIVEN** líder ou auxiliar autenticado sem célula na sessão
- **WHEN** a pessoa abre Organograma
- **THEN** o sistema informa que nenhuma célula vinculada foi encontrada para o usuário logado

#### Scenario: Atalho da ficha no organograma
- **GIVEN** nó de membro ou visitante no organograma
- **WHEN** a pessoa escolhe ver a ficha do membro
- **THEN** o sistema abre Membros com essa pessoa indicada

### Requirement: Planejar multiplicação da célula
O líder e o auxiliar SHALL planejar a multiplicação da célula da sessão. O registro MUST exigir nome da nova célula, ao menos um membro e um líder entre os selecionados, e MUST nascer em planejamento. Sem célula na sessão, a tela MUST informar que nenhuma célula vinculada foi encontrada.

#### Scenario: Planejamento registrado
- **GIVEN** líder ou auxiliar em Multiplicação com pessoas na lista
- **WHEN** a pessoa informa o nome da nova célula, seleciona membros, escolhe o líder entre eles e salva
- **THEN** o sistema informa que a multiplicação foi registrada
- **AND** o registro aparece em planejamento

#### Scenario: Planejamento sem líder selecionado
- **GIVEN** modal de nova multiplicação com membros selecionados
- **WHEN** a pessoa tenta salvar sem escolher o líder entre os selecionados
- **THEN** o sistema pede o líder da nova célula
- **AND** o registro não é criado

#### Scenario: Botão indisponível sem pessoas
- **GIVEN** Multiplicação carregada sem pessoas na lista
- **WHEN** a tela é apresentada
- **THEN** o botão de nova multiplicação permanece indisponível

#### Scenario: Multiplicação sem célula na sessão
- **GIVEN** líder ou auxiliar autenticado sem célula na sessão
- **WHEN** a pessoa abre Multiplicação
- **THEN** o sistema informa que nenhuma célula vinculada foi encontrada para o usuário logado
- **AND** o botão de nova multiplicação permanece indisponível

#### Scenario: Auxiliar abre Multiplicação
- **GIVEN** auxiliar autenticado com célula na sessão
- **WHEN** a pessoa abre Multiplicação
- **THEN** a área de Multiplicação é apresentada com as mesmas ações visíveis do líder

#### Scenario: Lista de pessoas da multiplicação
- **GIVEN** Multiplicação carregada com célula na sessão
- **WHEN** o modal de nova multiplicação é aberto
- **THEN** a lista traz membros e visitantes da consulta atual
- **AND** a liderança não aparece nessa lista
- **AND** a consulta atual pode incluir pessoa que já tem data de saída
- **AND** data e observações podem ficar em branco

#### Scenario: Falha ao listar multiplicações
- **GIVEN** Multiplicação com célula na sessão
- **WHEN** a listagem de multiplicações falha
- **THEN** a tela apresenta a lista de multiplicações vazia

### Requirement: Editar multiplicação em planejamento
O líder e o auxiliar SHALL editar uma multiplicação somente enquanto ela estiver em planejamento. A edição MUST permitir alterar nome, líder, data, observações e a lista de membros. Fora de planejamento, a edição MUST ser recusada.

#### Scenario: Edição em planejamento
- **GIVEN** multiplicação em planejamento
- **WHEN** a pessoa edita nome, líder, data, observações ou membros e salva
- **THEN** o sistema informa que a multiplicação foi atualizada
- **AND** o registro passa a mostrar os dados gravados

#### Scenario: Edição fora de planejamento
- **GIVEN** multiplicação que já não está em planejamento
- **WHEN** a tela apresenta as ações do registro
- **THEN** o botão Editar permanece indisponível

### Requirement: Enviar multiplicação para análise
O líder e o auxiliar SHALL enviar para análise uma multiplicação em planejamento. O sistema MUST gravar o status em análise. A tela MUST NOT apresentar notificação, fila ou área de análise depois desse envio.

#### Scenario: Solicitação de análise
- **GIVEN** multiplicação em planejamento
- **WHEN** a pessoa escolhe solicitar análise
- **THEN** o sistema informa que a multiplicação foi enviada para análise
- **AND** o status passa a em análise

#### Scenario: Análise só em planejamento
- **GIVEN** multiplicação em análise
- **WHEN** o registro é apresentado
- **THEN** o botão Solicitar análise não aparece

### Requirement: Finalizar multiplicação e criar a célula destino
O líder e o auxiliar SHALL finalizar a multiplicação somente quando o status já for autorizada. A finalização MUST criar a célula destino, marcar o registro como finalizado e manter os vínculos da origem. Esta aplicação MUST NOT oferecer ação para gravar o status autorizada.

#### Scenario: Finalização de multiplicação autorizada
- **GIVEN** multiplicação já no status autorizada
- **WHEN** a pessoa escolhe Multiplicar
- **THEN** o sistema cria a célula destino
- **AND** a multiplicação passa a finalizada
- **AND** informa que a multiplicação foi finalizada e a nova célula criada
- **AND** os vínculos da célula de origem permanecem

#### Scenario: Multiplicar só quando autorizada
- **GIVEN** multiplicação em planejamento ou em análise
- **WHEN** o registro é apresentado
- **THEN** o botão Multiplicar não aparece

#### Scenario: Célula destino com o nome planejado
- **GIVEN** multiplicação autorizada com nome da nova célula
- **WHEN** a finalização é concluída
- **THEN** a célula destino nasce com esse nome e status ativa

#### Scenario: Célula destino sem nome
- **GIVEN** multiplicação autorizada sem nome da nova célula
- **WHEN** a finalização é concluída
- **THEN** a célula destino nasce com o nome Nova celula

### Requirement: Excluir multiplicação
O líder e o auxiliar SHALL excluir uma multiplicação visível, em qualquer status, depois de confirmar. O diálogo MUST informar que o planejamento será excluído permanentemente. Depois da confirmação, a multiplicação MUST deixar de aparecer na lista. Quando já existir célula destino, essa célula MUST deixar de aparecer como célula ativa da listagem.

#### Scenario: Exclusão de planejamento
- **GIVEN** multiplicação em planejamento
- **WHEN** a pessoa confirma a exclusão
- **THEN** o sistema informa que a multiplicação foi excluída
- **AND** o registro deixa de aparecer na lista

#### Scenario: Exclusão com célula destino
- **GIVEN** multiplicação finalizada com célula destino
- **WHEN** a pessoa confirma a exclusão
- **THEN** a multiplicação deixa de aparecer na lista
- **AND** a célula destino deixa de aparecer como célula ativa

#### Scenario: Texto do diálogo de exclusão da multiplicação
- **GIVEN** multiplicação visível
- **WHEN** a pessoa pede para excluir
- **THEN** o diálogo informa que o planejamento de multiplicação será excluído permanentemente

### Requirement: Abrir a Central da célula
O líder e o auxiliar SHALL abrir a Central da célula da sessão e ver saúde, metas, membros em atenção e desempenho. Sem célula na sessão, a Central MUST informar que nenhuma célula vinculada foi encontrada e MUST NOT carregar esses indicadores. Os botões da Central MUST ser os mesmos para líder e auxiliar.

#### Scenario: Líder abre a Central com célula
- **GIVEN** líder autenticado com célula na sessão
- **WHEN** a Central da célula é apresentada
- **THEN** o sistema mostra saúde, metas, membros em atenção e desempenho da célula da sessão

#### Scenario: Auxiliar abre a Central com célula
- **GIVEN** auxiliar autenticado com célula na sessão
- **WHEN** a Central da célula é apresentada
- **THEN** os mesmos indicadores e os mesmos botões do líder são apresentados

#### Scenario: Central sem célula na sessão
- **GIVEN** líder ou auxiliar autenticado sem célula na sessão
- **WHEN** a pessoa abre a Central da célula
- **THEN** o sistema informa que nenhuma célula vinculada foi encontrada para o usuário logado
- **AND** os indicadores da célula não são carregados

### Requirement: Consultar desempenho de presença da célula
A Central SHALL mostrar o cartão Desempenho da semana com os últimos cinco encontros da célula. Sem encontros, o cartão MUST informar que ainda não há encontros registrados. Com encontros, o cartão MUST mostrar presentes, faltas justificadas e faltas do último encontro. A tendência MUST comparar a média dos dois encontros mais recentes com a dos anteriores e MUST exigir pelo menos três encontros no recorte. Ver detalhes do encontro MUST abrir Encontros no último encontro.

#### Scenario: Desempenho com encontros
- **GIVEN** Central carregada com encontros da célula
- **WHEN** o cartão Desempenho da semana é apresentado
- **THEN** aparecem presentes, faltas justificadas e faltas do último encontro
- **AND** o gráfico usa até os cinco encontros mais recentes

#### Scenario: Desempenho sem encontros
- **GIVEN** Central carregada sem encontros da célula
- **WHEN** o cartão Desempenho da semana é apresentado
- **THEN** o sistema informa que ainda não há encontros registrados
- **AND** oferece lançar o primeiro encontro

#### Scenario: Último encontro sem frequência
- **GIVEN** último encontro sem linhas de frequência
- **WHEN** o cartão Desempenho da semana é apresentado
- **THEN** presentes, faltas justificadas e faltas aparecem zerados

### Requirement: Destacar membros que precisam de atenção
A Central SHALL destacar pessoas da consulta atual de atenção, com membros e visitantes e sem liderança. O cálculo MUST usar os últimos seis encontros e os limiares de faltas e de dias sem pastoreio. Sem encontros, a lista MUST ficar vazia.

#### Scenario: Pessoa em atenção por faltas
- **GIVEN** Central com encontros e pessoa da consulta de atenção com faltas consecutivas no limiar
- **WHEN** o cartão de atenção é apresentado
- **THEN** a pessoa aparece com a severidade correspondente
- **AND** o motivo cita as faltas não justificadas seguidas
- **AND** crítico vale com 4 faltas ou 90 dias sem pastoreio, alerta com 3 faltas ou 60 dias, e observação com 2 faltas ou 30 dias

#### Scenario: Falta justificada interrompe a sequência
- **GIVEN** pessoa da consulta de atenção com falta justificada no encontro mais recente da janela
- **WHEN** o cartão de atenção é calculado
- **THEN** a sequência de faltas consecutivas é interrompida

#### Scenario: Encontro sem registro conta como falta
- **GIVEN** pessoa da consulta de atenção sem registro de frequência em um encontro da janela
- **WHEN** o cartão de atenção é calculado
- **THEN** esse encontro conta como falta para essa pessoa

#### Scenario: Consulta de atenção inclui saída e omite liderança
- **GIVEN** Central com célula na sessão
- **WHEN** o cartão de atenção é montado
- **THEN** a consulta traz membros e visitantes
- **AND** omite liderança
- **AND** pode incluir pessoa que já tem data de saída

#### Scenario: Sem encontros, lista de atenção vazia
- **GIVEN** Central da célula sem encontros
- **WHEN** o cartão de atenção é apresentado
- **THEN** o sistema informa que não há membros destacados para atenção neste momento

#### Scenario: Ver ficha a partir da atenção
- **GIVEN** pessoa destacada no cartão de atenção
- **WHEN** a pessoa autenticada escolhe ver ficha
- **THEN** o sistema abre Membros com essa pessoa indicada

#### Scenario: Mensagem sem telefone
- **GIVEN** pessoa destacada sem telefone cadastrado
- **WHEN** a pessoa autenticada escolhe enviar mensagem
- **THEN** o sistema informa que o telefone não está cadastrado para este membro

#### Scenario: Mensagem com telefone
- **GIVEN** pessoa destacada com telefone cadastrado
- **WHEN** a pessoa autenticada escolhe enviar mensagem
- **THEN** o sistema abre o WhatsApp com o telefone em dígitos

### Requirement: Consultar metas da célula no período vigente
A Central SHALL listar as metas da célula cujo período contém a data de hoje no fuso de São Paulo. Cada meta MUST mostrar valor alcançado, valor esperado e percentual limitado a 100%. Sem metas no período, o cartão MUST informar que nenhuma meta está cadastrada. A Central MUST apresentar as metas já gravadas para consulta.

#### Scenario: Metas do período atual
- **GIVEN** Central com metas da célula no período vigente
- **WHEN** o cartão Metas da célula é apresentado
- **THEN** cada meta mostra o valor alcançado, o valor esperado e o percentual

#### Scenario: Célula sem metas no período
- **GIVEN** Central sem metas da célula no período vigente
- **WHEN** o cartão Metas da célula é apresentado
- **THEN** o sistema informa que nenhuma meta está cadastrada

### Requirement: Consultar índice de saúde da célula
A Central SHALL mostrar o índice de saúde da célula com presença, pastoreio e metas. Sem frequência ou sem metas, o pilar correspondente MUST valer 100. O cartão MUST mostrar a faixa, o versículo do dia e os detalhes dos três pilares.

#### Scenario: Saúde com histórico
- **GIVEN** Central carregada com célula na sessão
- **WHEN** o cartão Saúde da célula é apresentado
- **THEN** aparecem a mensagem da faixa, o versículo do dia e a ação Ver detalhes

#### Scenario: Detalhes da saúde
- **GIVEN** indicadores da Central já carregados
- **WHEN** a pessoa escolhe Ver detalhes
- **THEN** o sistema apresenta os pilares Presença, Pastoreio e Metas
- **AND** os pesos são 50%, 30% e 20%

#### Scenario: Saúde sem frequência e sem metas
- **GIVEN** célula sem frequência no último encontro e sem metas no período
- **WHEN** o índice de saúde é calculado
- **THEN** os pilares de presença e de metas valem 100

#### Scenario: Faixas da saúde
- **GIVEN** índice de saúde calculado
- **WHEN** o cartão Saúde da célula é apresentado
- **THEN** a faixa é florescendo a partir de 85, saudável a partir de 70, atenção a partir de 50, e crítica abaixo disso

#### Scenario: Denominador de pastoreio
- **GIVEN** último encontro com linhas de frequência
- **WHEN** o pilar de pastoreio é calculado
- **THEN** o total usado é a quantidade de frequências desse encontro
- **AND** cada pessoa em estado crítico reduz o numerador
