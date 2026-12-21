# Cursos

## Purpose

Consultar as inscrições de curso na ficha do membro, oferecer turmas no cadastro e na edição, gravar situação e conclusão, e mostrar na ficha a frequência de aula de curso já gravada.

## Requirements

### Requirement: Cursos na ficha e no cadastro do membro
O sistema SHALL apresentar cursos na ficha e no formulário de cadastro ou edição do membro. O menu MUST NOT oferecer área própria de Cursos. Líder e auxiliar MUST encontrar esses fluxos em Membros. O líder MUST encontrá-los também no detalhe da célula.

#### Scenario: Menu sem área de Cursos
- **GIVEN** líder ou auxiliar autenticado
- **WHEN** o menu principal é apresentado
- **THEN** não aparece área de Cursos
- **AND** aparecem as áreas já previstas para o perfil

#### Scenario: Ficha em Membros
- **GIVEN** líder ou auxiliar com a ficha de um membro aberta
- **WHEN** a ficha é apresentada
- **THEN** aparece a aba Cursos EMP
- **AND** aparece a aba Frequência

#### Scenario: Formulário de cadastro
- **GIVEN** líder ou auxiliar no formulário Novo membro ou na edição
- **WHEN** o formulário é apresentado
- **THEN** aparece a aba Cursos

#### Scenario: Ficha no detalhe da célula
- **GIVEN** líder no detalhe de uma célula com a ficha de um membro aberta
- **WHEN** a ficha é apresentada
- **THEN** aparecem as mesmas abas de cursos e de frequência

### Requirement: Consultar inscrições na ficha do membro
A aba Cursos EMP da ficha SHALL listar um cartão por inscrição visível. Cada cartão MUST mostrar o curso, a turma, a situação e a data de conclusão ou o período da turma. Sem inscrição visível, MUST informar que nenhum curso foi encontrado. A aba MUST ser somente leitura.

#### Scenario: Membro com inscrição visível
- **GIVEN** ficha de membro com inscrição visível
- **WHEN** a pessoa abre a aba Cursos EMP
- **THEN** aparece um cartão com o nome do curso e o nome da turma
- **AND** o cartão mostra a situação Não Iniciado, Em Andamento ou Concluído

#### Scenario: Curso concluído com data
- **GIVEN** inscrição visível concluída com data de conclusão
- **WHEN** o cartão é apresentado
- **THEN** o cartão mostra Concluído em e a data

#### Scenario: Curso sem data de conclusão
- **GIVEN** inscrição visível sem data de conclusão e com período da turma
- **WHEN** o cartão é apresentado
- **THEN** o cartão mostra o período da turma

#### Scenario: Membro sem inscrição visível
- **GIVEN** ficha de membro sem inscrição visível
- **WHEN** a pessoa abre a aba Cursos EMP
- **THEN** o sistema informa que nenhum curso foi encontrado

#### Scenario: Aba somente leitura
- **GIVEN** aba Cursos EMP aberta
- **WHEN** os cartões são apresentados
- **THEN** não aparece ação para alterar a inscrição

#### Scenario: Situação ausente ou desconhecida
- **GIVEN** inscrição visível com situação vazia ou fora das três situações da tela
- **WHEN** o cartão é apresentado
- **THEN** a situação aparece como Não Iniciado

#### Scenario: Turma ou curso excluído
- **GIVEN** inscrição cuja turma ou curso foi excluído
- **WHEN** a aba Cursos EMP é apresentada
- **THEN** essa inscrição não aparece na lista

#### Scenario: Falha ao carregar os cursos da ficha
- **GIVEN** ficha aberta
- **WHEN** a consulta das inscrições falha
- **THEN** a aba Cursos EMP mostra a mensagem de erro

### Requirement: Oferecer turmas no cadastro e na edição
A aba Cursos do formulário SHALL oferecer as turmas não excluídas cujo curso exista e também não esteja excluído. Cada cartão MUST mostrar curso, turma e período quando houver. A lista atual MUST NOT recortar por EMP, curso ativo ou situação da turma. Sem turma, MUST informar que nenhum curso EMP está disponível.

#### Scenario: Abrir a aba Cursos no cadastro novo
- **GIVEN** formulário Novo membro com turmas disponíveis
- **WHEN** a pessoa abre a aba Cursos
- **THEN** cada turma aparece com o nome do curso, o nome da turma e o período quando houver
- **AND** a situação inicial é Não iniciado

#### Scenario: Abrir a aba Cursos na edição
- **GIVEN** edição de membro com inscrições visíveis
- **WHEN** a aba Cursos é apresentada
- **THEN** as turmas do catálogo mostram a situação já gravada quando houver inscrição
- **AND** inscrição de turma fora do catálogo também aparece na lista

#### Scenario: Catálogo vazio
- **GIVEN** formulário de cadastro ou edição sem turma disponível
- **WHEN** a aba Cursos termina de carregar
- **THEN** o sistema informa que nenhum curso EMP está disponível para este cadastro

#### Scenario: Falha ao carregar o catálogo ou as inscrições
- **GIVEN** formulário de cadastro ou edição
- **WHEN** a carga do catálogo ou das inscrições falha
- **THEN** o formulário segue como se a lista correspondente estivesse vazia

#### Scenario: Sem tela de manutenção
- **GIVEN** líder ou auxiliar autenticado
- **WHEN** a pessoa usa o Pastoreio
- **THEN** não aparece tela para criar ou editar curso ou turma

### Requirement: Inscrever o membro ao criar o cadastro
Ao salvar um cadastro novo, o sistema SHALL inscrever o membro em cada turma marcada como Em andamento ou Concluído. Turma deixada em Não iniciado MUST NOT gerar inscrição. A tela MUST permitir marcar mais de uma turma do mesmo curso.

#### Scenario: Cadastro com turma em andamento
- **GIVEN** cadastro novo com uma turma marcada como Em andamento
- **WHEN** a pessoa salva o membro
- **THEN** a ficha passa a mostrar essa inscrição como Em Andamento

#### Scenario: Cadastro com turma concluída
- **GIVEN** cadastro novo com uma turma marcada como Concluído e com data
- **WHEN** a pessoa salva o membro
- **THEN** a ficha mostra essa inscrição como Concluído
- **AND** mostra a data de conclusão

#### Scenario: Turma deixada em não iniciado
- **GIVEN** cadastro novo com turma em Não iniciado
- **WHEN** a pessoa salva o membro
- **THEN** essa turma não aparece na aba Cursos EMP da ficha

#### Scenario: Duas turmas do mesmo curso
- **GIVEN** catálogo com duas turmas do mesmo curso
- **WHEN** a pessoa marca as duas como Em andamento e salva
- **THEN** a ficha mostra as duas inscrições

### Requirement: Alterar a situação da inscrição na edição
Na edição, o sistema SHALL gravar a situação escolhida em cada turma da aba Cursos. A pessoa MUST poder passar entre Não iniciado, Em andamento e Concluído. A gravação MUST ocorrer junto com o salvamento do membro.

#### Scenario: Passar de não iniciado para em andamento
- **GIVEN** edição de membro com turma em Não iniciado
- **WHEN** a pessoa marca Em andamento e salva
- **THEN** a ficha mostra essa inscrição como Em Andamento

#### Scenario: Voltar de concluído para em andamento
- **GIVEN** edição de membro com turma Concluído
- **WHEN** a pessoa marca Em andamento e salva
- **THEN** a ficha mostra Em Andamento
- **AND** deixa de mostrar a data de conclusão

#### Scenario: Salvar sem mudar a situação
- **GIVEN** edição de membro com inscrições já carregadas
- **WHEN** a pessoa salva sem alterar a aba Cursos
- **THEN** as inscrições visíveis permanecem com a mesma situação

#### Scenario: Carga das inscrições falhou na edição
- **GIVEN** edição em que as inscrições não carregaram e o catálogo carregou
- **WHEN** a pessoa salva a aba Cursos sem remarcar as turmas
- **THEN** as turmas seguem como Não iniciado
- **AND** as inscrições anteriores deixam de aparecer na ficha

### Requirement: Registrar conclusão de curso com data
Ao marcar Concluído, o sistema SHALL pedir a data de conclusão. Confirmar MUST exigir a data. Cancelar MUST manter a situação anterior. Depois de salvar, a ficha MUST mostrar a data quando ela existir. O seletor MUST NOT limitar a data ao período da turma.

#### Scenario: Confirmar conclusão com data
- **GIVEN** cartão da aba Cursos no formulário
- **WHEN** a pessoa escolhe Concluído, informa a data e confirma
- **THEN** o cartão fica como Concluído
- **AND** a data permanece no formulário até salvar

#### Scenario: Confirmar sem data
- **GIVEN** diálogo de confirmação de conclusão aberto
- **WHEN** a data ainda não foi informada
- **THEN** Confirmar permanece indisponível

#### Scenario: Cancelar a conclusão
- **GIVEN** cartão com situação anterior
- **WHEN** a pessoa abre a conclusão e cancela
- **THEN** o cartão mantém a situação anterior

#### Scenario: Ficha depois de salvar a conclusão
- **GIVEN** inscrição salva como Concluído com data
- **WHEN** a ficha abre a aba Cursos EMP
- **THEN** o cartão mostra Concluído
- **AND** mostra Concluído em com a data

### Requirement: Retirar a inscrição ao marcar a turma como não iniciada
Na edição, marcar Não iniciado em turma já inscrita e salvar SHALL retirar essa inscrição da ficha. Não MUST haver consulta das inscrições retiradas. Nova marcação como Em andamento ou Concluído MUST voltar a mostrar a inscrição.

#### Scenario: Marcar não iniciado e salvar
- **GIVEN** edição de membro com inscrição visível
- **WHEN** a pessoa marca Não iniciado e salva
- **THEN** a aba Cursos EMP da ficha deixa de mostrar essa inscrição

#### Scenario: Sem histórico das retiradas
- **GIVEN** inscrição retirada ao marcar Não iniciado
- **WHEN** a pessoa consulta a ficha
- **THEN** não aparece histórico dessa inscrição

#### Scenario: Inscrever de novo depois de retirar
- **GIVEN** turma cuja inscrição foi retirada
- **WHEN** a pessoa marca Em andamento ou Concluído e salva
- **THEN** a ficha volta a mostrar a inscrição dessa turma

### Requirement: Consultar frequência de aula de curso na ficha
Quando houver frequência de aula de curso gravada, a aba Frequência SHALL mostrar o evento Curso com o tema da aula ou Aula, a presença e a justificativa quando houver. A ficha MUST NOT lançar essa frequência. O indicador de falta justificada MUST NOT aparecer à parte.

#### Scenario: Frequência de curso no calendário
- **GIVEN** ficha de membro com frequência de aula de curso gravada
- **WHEN** a pessoa abre a aba Frequência
- **THEN** o calendário mostra o evento Curso
- **AND** o detalhe mostra presente ou ausente e o tema da aula ou Aula

#### Scenario: Justificativa no detalhe
- **GIVEN** frequência de curso com texto de justificativa
- **WHEN** a pessoa abre o detalhe do dia
- **THEN** o texto da justificativa aparece
- **AND** não aparece um indicador separado de falta justificada

#### Scenario: Sem lançamento na ficha
- **GIVEN** aba Frequência aberta
- **WHEN** o calendário é apresentado
- **THEN** não aparece ação para lançar frequência de aula de curso

### Requirement: Leitura e gravação de cursos pelo membro informado
As consultas e gravações de cursos SHALL usar o membro informado. No código atual, essas operações MUST NOT ser descritas como recusando outro identificador: não conferem o perfil nem a célula da sessão.

#### Scenario: Ficha consulta as inscrições do membro aberto
- **GIVEN** ficha de um membro aberta
- **WHEN** a aba Cursos EMP é apresentada
- **THEN** o sistema consulta as inscrições desse membro

#### Scenario: Formulário consulta o catálogo
- **GIVEN** formulário de cadastro ou edição aberto
- **WHEN** a aba Cursos é carregada
- **THEN** o sistema consulta as turmas oferecidas para o cadastro

### Requirement: Trajetória com nome de curso independente da inscrição
Marcar um passo de trajetória cujo nome começa por Curso SHALL NOT criar inscrição. Inscrever o membro em turma SHALL NOT marcar esse passo.

#### Scenario: Marcar passo de trajetória
- **GIVEN** formulário com passo de trajetória cujo nome começa por Curso
- **WHEN** a pessoa marca o passo e salva
- **THEN** a aba Cursos EMP não ganha inscrição por causa desse passo

#### Scenario: Inscrever em turma
- **GIVEN** cadastro ou edição com turma marcada como Em andamento ou Concluído
- **WHEN** a pessoa salva
- **THEN** o passo de trajetória com nome de curso permanece como estava

### Requirement: Desvínculo da célula e inscrição de curso
Desvincular o membro da célula SHALL NOT alterar as inscrições de curso dessa pessoa.

#### Scenario: Desvincular membro inscrito
- **GIVEN** membro com inscrição de curso visível
- **WHEN** a pessoa é desvinculada da célula
- **THEN** a inscrição permanece gravada
- **AND** o desvínculo não retira o curso
