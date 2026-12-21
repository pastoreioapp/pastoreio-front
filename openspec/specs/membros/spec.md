# Membros

## Purpose

Consultar e buscar as pessoas da célula, abrir a ficha, ver trajetória, discipulado e históricos, e disparar cadastro, edição e desvínculo a partir de Membros.

## Requirements

### Requirement: Consultar a lista de pessoas da célula
O líder e o auxiliar SHALL consultar em Membros as pessoas com vínculo ativo na célula da sessão, inclusive liderança. Cada item MUST mostrar foto ou inicial, os dois primeiros nomes e o papel. A lista MUST informar a quantidade de pessoas. A ordem atual MUST seguir o papel na célula. Cadastro inativo com vínculo ativo MUST continuar visível.

#### Scenario: Líder abre Membros com célula
- **GIVEN** líder autenticado com célula na sessão
- **WHEN** a pessoa abre Membros
- **THEN** o sistema apresenta a lista das pessoas com vínculo ativo dessa célula
- **AND** cada item mostra foto ou inicial, os dois primeiros nomes e o papel
- **AND** a lista informa a quantidade de pessoas

#### Scenario: Auxiliar abre Membros com célula
- **GIVEN** auxiliar autenticado com célula na sessão
- **WHEN** a pessoa abre Membros
- **THEN** o sistema apresenta a mesma lista da célula da sessão

#### Scenario: Liderança aparece na lista
- **GIVEN** célula da sessão com líder, auxiliar, membro e visitante em vínculo ativo
- **WHEN** a lista de Membros é apresentada
- **THEN** as quatro pessoas aparecem na lista

### Requirement: Buscar pessoas da célula pelo nome
A busca de Membros SHALL filtrar a lista já carregada pelo nome, sem diferenciar maiúsculas. Com busca ativa, o contador MUST mostrar quantas pessoas restaram do total. A busca MUST considerar só o nome.

#### Scenario: Busca por trecho do nome
- **GIVEN** lista de Membros carregada
- **WHEN** a pessoa digita um trecho do nome em Pesquisar membros
- **THEN** a lista mostra só quem contém esse trecho no nome
- **AND** o contador mostra a quantidade filtrada e o total

#### Scenario: Busca sem resultado
- **GIVEN** lista de Membros carregada
- **WHEN** nenhum nome contém o texto pesquisado
- **THEN** a lista fica vazia
- **AND** o contador mostra zero do total

### Requirement: Informar que não há célula vinculada em Membros
Quando Membros não tiver célula na sessão, a tela SHALL informar que nenhuma célula vinculada foi encontrada para o usuário logado. A lista MUST NOT ser apresentada nesse caso.

#### Scenario: Membros sem célula na sessão
- **GIVEN** líder ou auxiliar autenticado sem célula na sessão
- **WHEN** a pessoa abre Membros
- **THEN** o sistema informa que nenhuma célula vinculada foi encontrada para o usuário logado
- **AND** a lista de pessoas não é apresentada

### Requirement: Abrir a ficha individual
O líder e o auxiliar SHALL abrir a ficha ao escolher uma pessoa da lista de Membros. Novo clique na mesma pessoa MUST desmarcar a seleção. Sem seleção, a área da ficha MUST pedir para selecionar um membro. Membros com pessoa indicada MUST tentar abrir essa ficha depois de carregar a lista.

#### Scenario: Selecionar pessoa na lista
- **GIVEN** lista de Membros carregada
- **WHEN** a pessoa escolhe um item da lista
- **THEN** o sistema apresenta a ficha dessa pessoa

#### Scenario: Desmarcar a pessoa selecionada
- **GIVEN** ficha aberta em Membros
- **WHEN** a pessoa escolhe de novo o mesmo item da lista
- **THEN** a seleção é desfeita
- **AND** a área da ficha pede para selecionar um membro

#### Scenario: Nenhuma pessoa selecionada
- **GIVEN** lista de Membros carregada sem seleção
- **WHEN** a área da ficha é apresentada
- **THEN** o sistema pede para selecionar um membro para visualizar suas informações

#### Scenario: Atalho com pessoa da lista
- **GIVEN** líder ou auxiliar que chega a Membros com uma pessoa da lista indicada
- **WHEN** a lista termina de carregar
- **THEN** o sistema abre a ficha dessa pessoa

#### Scenario: Pessoa indicada fora da lista
- **GIVEN** líder ou auxiliar que chega a Membros com uma pessoa que não está na lista
- **WHEN** a lista termina de carregar
- **THEN** nenhuma ficha é aberta
- **AND** a área da ficha pede para selecionar um membro

### Requirement: Visualizar identificação, papel e dados da ficha
A ficha SHALL mostrar foto, nome e papel, e os grupos de dados pessoais, familiares e ministeriais. Valor ausente MUST aparecer como travessão. A ficha MUST oferecer as abas Trajetória, Cursos EMP e Frequência. A ficha MUST NOT oferecer exclusão do cadastro. Líder e auxiliar MUST ver o mesmo conjunto de campos e as mesmas ações da ficha.

#### Scenario: Ficha com pessoa selecionada
- **GIVEN** líder ou auxiliar com uma pessoa selecionada em Membros
- **WHEN** a ficha é apresentada
- **THEN** aparecem foto, nome e papel
- **AND** aparecem telefone, e-mail, nascimento, endereço, estado civil, cônjuge, filhos e ministério
- **AND** aparecem as abas Trajetória, Cursos EMP e Frequência

#### Scenario: Campo sem valor
- **GIVEN** ficha de pessoa sem um dos campos apresentados
- **WHEN** o grupo correspondente é apresentado
- **THEN** o campo mostra travessão

#### Scenario: Aba de cursos na ficha
- **GIVEN** ficha aberta em Membros
- **WHEN** a pessoa abre a aba Cursos EMP
- **THEN** a ficha apresenta os cursos da pessoa
- **AND** a consulta das inscrições permanece na capability de cursos

### Requirement: Visualizar a relação de discipulado na ficha
A ficha SHALL mostrar, nos dados ministeriais, os textos Discípulo de e Discipulando. Esses campos MUST ser os textos já gravados no cadastro da pessoa.

#### Scenario: Discipulado preenchido
- **GIVEN** ficha de pessoa com discipulador e discipulando gravados
- **WHEN** os dados ministeriais são apresentados
- **THEN** aparecem Discípulo de e Discipulando com esses textos

#### Scenario: Discipulado vazio
- **GIVEN** ficha de pessoa sem discipulador e sem discipulando
- **WHEN** os dados ministeriais são apresentados
- **THEN** Discípulo de e Discipulando mostram travessão

### Requirement: Visualizar a trajetória e o progresso dos passos
A aba Trajetória da ficha SHALL mostrar a trajetória ativa, os grupos e os passos, com o progresso de cada grupo. Passo com data de conclusão MUST aparecer como concluído. Os passos MUST permanecer só para consulta. Sem trajetória ativa, a aba MUST informar que nenhuma trajetória ativa foi encontrada.

#### Scenario: Trajetória ativa na ficha
- **GIVEN** ficha de pessoa com trajetória ativa e grupos
- **WHEN** a aba Trajetória é apresentada
- **THEN** aparecem os grupos, o progresso e os passos
- **AND** os passos concluídos aparecem marcados
- **AND** a pessoa não altera os passos nessa aba

#### Scenario: Sem trajetória ativa
- **GIVEN** ficha aberta sem trajetória ativa
- **WHEN** a aba Trajetória é apresentada
- **THEN** o sistema informa que nenhuma trajetória ativa foi encontrada

#### Scenario: Passos sem grupo
- **GIVEN** trajetória ativa com passos sem grupo
- **WHEN** a aba Trajetória da ficha é apresentada
- **THEN** esses passos aparecem em um cartão com o nome da trajetória

### Requirement: Marcar passos da trajetória no formulário
No formulário aberto a partir de Membros, o líder e o auxiliar SHALL marcar ou desmarcar passos na aba Trajetória. A tela MUST permitir marcar só a fase atual depois que a fase anterior estiver completa. A ficha MUST continuar só consultando o progresso.

#### Scenario: Marcar passo da fase atual
- **GIVEN** formulário com trajetória ativa e a fase anterior completa
- **WHEN** a pessoa marca um passo da fase atual
- **THEN** o passo fica marcado nessa aba

#### Scenario: Fase seguinte ainda bloqueada
- **GIVEN** formulário em que a fase anterior ainda não está completa
- **WHEN** a aba Trajetória é apresentada
- **THEN** os passos da fase seguinte permanecem indisponíveis para marcação

#### Scenario: Fases fixas sem trajetória com grupos
- **GIVEN** formulário aberto sem trajetória ativa com grupos
- **WHEN** a aba Trajetória é apresentada
- **THEN** aparecem as fases Pastoreio 1, Pastoreio 2, Discipulado e Líder de Célula

### Requirement: Gravar os passos marcados da trajetória
Ao salvar o formulário, o sistema SHALL gravar os passos marcados que tenham identificador. No cadastro, o passo MUST nascer concluído na data do dia. Na edição, o sistema MUST incluir passos novos e retirar os desmarcados. Marca sem identificador MUST ser ignorada. Na edição, se a trajetória da pessoa não carregar, o salvamento MUST seguir sem alterar os passos já gravados.

#### Scenario: Cadastro grava passos marcados
- **GIVEN** cadastro novo com passos da trajetória ativa marcados
- **WHEN** a pessoa salva o formulário
- **THEN** esses passos ficam concluídos para a pessoa nova

#### Scenario: Edição sincroniza passos
- **GIVEN** edição com passos marcados e desmarcados
- **WHEN** a pessoa salva o formulário
- **THEN** os passos novos marcados passam a concluídos
- **AND** os passos desmarcados deixam de constar como concluídos

#### Scenario: Fases fixas não gravam passos
- **GIVEN** formulário que mostrou as fases fixas sem identificador de passo
- **WHEN** a pessoa marca itens e salva
- **THEN** o sistema não grava esses itens como passos da trajetória

#### Scenario: Edição sem carga da trajetória
- **GIVEN** edição em que a trajetória da pessoa não carregou
- **WHEN** a pessoa salva o formulário
- **THEN** os passos já gravados permanecem como estavam

### Requirement: Visualizar o histórico de frequência da pessoa
A aba Frequência da ficha SHALL reunir a presença da célula, a frequência de curso já gravada e o acompanhamento pastoral, em calendário mensal. Sem registros, MUST informar que nenhuma frequência foi registrada. Presente e ausente MUST seguir o indicador de presença. Falta justificada com presença falsa MUST aparecer como ausente. A justificativa MUST aparecer no detalhe quando houver. A aba MUST NOT lançar frequência.

#### Scenario: Calendário com registros
- **GIVEN** ficha de pessoa com frequências gravadas
- **WHEN** a aba Frequência é apresentada
- **THEN** o sistema mostra o calendário mensal
- **AND** a legenda distingue Célula, Curso e Acomp. Pastoral
- **AND** presente e ausente aparecem de formas diferentes

#### Scenario: Sem frequência registrada
- **GIVEN** ficha de pessoa sem frequências gravadas
- **WHEN** a aba Frequência é apresentada
- **THEN** o sistema informa que nenhuma frequência foi registrada

#### Scenario: Detalhe do dia
- **GIVEN** calendário da ficha com registro em um dia
- **WHEN** a pessoa escolhe o dia ou o evento
- **THEN** o detalhe mostra o tipo, o título e se a pessoa esteve presente ou ausente
- **AND** mostra a justificativa quando ela existir

#### Scenario: Falta justificada no calendário
- **GIVEN** frequência de célula com falta justificada e presença falsa
- **WHEN** o calendário da ficha é apresentado
- **THEN** o registro aparece como ausente
- **AND** o detalhe pode mostrar a justificativa

### Requirement: Visualizar acompanhamentos pastorais no histórico da ficha
O acompanhamento pastoral já gravado SHALL aparecer no calendário da ficha como Acomp. Pastoral, sempre como presente. O título MUST ser o tipo gravado ou Acompanhamento. As observações MUST aparecer como descrição quando houver. Membros MUST NOT oferecer registro de acompanhamento.

#### Scenario: Acompanhamento no calendário
- **GIVEN** ficha de pessoa com acompanhamento pastoral gravado
- **WHEN** a aba Frequência é apresentada
- **THEN** o calendário mostra o evento Acomp. Pastoral como presente
- **AND** o detalhe mostra o tipo ou Acompanhamento e as observações quando houver

#### Scenario: Sem ação de registro em Membros
- **GIVEN** líder ou auxiliar em Membros
- **WHEN** a ficha ou a lista é apresentada
- **THEN** não aparece ação para registrar acompanhamento pastoral

### Requirement: Iniciar o cadastro a partir de Membros
O líder e o auxiliar SHALL iniciar o cadastro de uma nova pessoa pelo botão de registrar em Membros, quando a lista da célula estiver disponível. O sistema MUST abrir o formulário Novo membro com as abas Dados, Trajetória e Cursos. As regras do cadastro da pessoa MUST permanecer na secretaria.

#### Scenario: Abrir o cadastro em Membros
- **GIVEN** líder ou auxiliar com a lista de Membros carregada
- **WHEN** a pessoa escolhe registrar
- **THEN** o sistema abre o formulário Novo membro
- **AND** oferece as abas Dados, Trajetória e Cursos

#### Scenario: Cadastro indisponível sem lista
- **GIVEN** Membros sem célula na sessão
- **WHEN** a tela é apresentada
- **THEN** o botão de registrar não aparece

### Requirement: Iniciar a edição a partir da ficha
O líder e o auxiliar SHALL iniciar a edição pela ação Editar da ficha, qualquer que seja o papel da pessoa selecionada. O sistema MUST abrir o formulário Editar membro com os dados já apresentados. As regras da alteração cadastral MUST permanecer na secretaria.

#### Scenario: Editar a partir da ficha
- **GIVEN** ficha aberta em Membros
- **WHEN** a pessoa escolhe Editar
- **THEN** o sistema abre o formulário Editar membro com os dados da pessoa

#### Scenario: Editar liderança pela ficha
- **GIVEN** ficha de líder ou de auxiliar
- **WHEN** a ficha é apresentada
- **THEN** a ação Editar aparece

### Requirement: Iniciar o desvínculo a partir da ficha
A ficha em Membros SHALL oferecer desvincular da célula somente para membro e visitante. A confirmação MUST informar que a pessoa sai da lista atual e que o histórico do vínculo permanece. Depois do sucesso, a lista MUST ser recarregada. A regra do vínculo MUST permanecer em células.

#### Scenario: Confirmar desvínculo na ficha
- **GIVEN** ficha de membro ou visitante em Membros
- **WHEN** a pessoa confirma o desvínculo
- **THEN** o sistema informa que o membro foi desvinculado
- **AND** a lista de Membros é recarregada
- **AND** a pessoa deixa de aparecer na lista atual

#### Scenario: Ficha de liderança sem desvínculo
- **GIVEN** ficha de líder ou de auxiliar em Membros
- **WHEN** a ficha é apresentada
- **THEN** a ação de desvincular da célula não aparece

#### Scenario: Cancelar o desvínculo
- **GIVEN** confirmação de desvínculo aberta na ficha
- **WHEN** a pessoa cancela
- **THEN** o vínculo permanece
- **AND** a pessoa continua na lista

### Requirement: Consultar na tela só pessoas da lista da célula
A tela de Membros SHALL montar a lista e a ficha com as pessoas da célula da sessão já carregada. Só MUST ser possível selecionar quem está nessa lista.

#### Scenario: Seleção a partir da lista carregada
- **GIVEN** lista de Membros da célula da sessão
- **WHEN** a pessoa escolhe um item
- **THEN** a ficha usa os dados dessa pessoa da lista

#### Scenario: Pessoa fora da lista carregada
- **GIVEN** Membros carregado com a lista da célula da sessão
- **WHEN** a pessoa indicada não está nessa lista
- **THEN** a ficha permanece sem seleção

### Requirement: Alternar lista e ficha no celular
No celular, Membros SHALL mostrar a lista ou a ficha. Com pessoa selecionada, a ficha MUST oferecer Voltar para devolver a lista. No desktop, lista e ficha MUST aparecer lado a lado.

#### Scenario: Celular mostra a lista
- **GIVEN** Membros no celular sem pessoa selecionada
- **WHEN** a tela é apresentada
- **THEN** a lista aparece
- **AND** a ficha não aparece ao mesmo tempo

#### Scenario: Celular abre a ficha e volta
- **GIVEN** Membros no celular
- **WHEN** a pessoa escolhe um item da lista
- **THEN** a ficha aparece
- **AND** Voltar desfaz a seleção e devolve a lista

#### Scenario: Desktop mostra lista e ficha
- **GIVEN** Membros no desktop
- **WHEN** a tela é apresentada
- **THEN** a lista e a área da ficha aparecem lado a lado
