# Células

## Purpose

Definir o acompanhamento pastoral da célula e as regras de cadastro e vínculo compartilhadas com a Secretaria. A liderança atua no escopo de `controle-de-acesso: [Sessão] Célula da sessão`, conforme `controle-de-acesso: [Perfis] Permissões por perfil`.

## Requirements

### Requirement: [Central] Atenção pastoral

A Central MUST avaliar faltas consecutivas não justificadas nos últimos seis encontros e dias sem pastoreio para o grupo definido em `[Vínculos] Participantes sem função de liderança`. Sem encontros, ninguém é destacado.

- Crítico: 4 faltas ou 90 dias.
- Alerta: 3 faltas ou 60 dias.
- Observação: 2 faltas ou 30 dias.
- Um encontro sem registro de frequência para a pessoa conta como falta.

#### Scenario: Interrupção da sequência
- **WHEN** uma pessoa com faltas consecutivas tem falta justificada no encontro mais recente
- **THEN** a justificativa interrompe a sequência de faltas.

### Requirement: [Central] Desempenho de presença

A Central SHALL considerar até os cinco encontros mais recentes da célula da sessão. O último fornece os totais de presenças, faltas justificadas e faltas não justificadas. Sem frequência registrada, os três totais são zero.

#### Scenario: Histórico suficiente para tendência
- **WHEN** há pelo menos três encontros no período considerado
- **THEN** a tendência compara a média dos dois mais recentes com a dos demais.

### Requirement: [Central] Índice de saúde

A Central MUST calcular a saúde com pesos de 50% para presença, 30% para pastoreio e 20% para metas.

- Sem frequência no último encontro ou sem metas vigentes, o respectivo pilar vale 100.
- O pastoreio usa como denominador o total de frequências do último encontro. Cada pessoa em estado crítico reduz o numerador.
- Faixas: florescendo a partir de 85, saudável de 70 até abaixo de 85, atenção de 50 até abaixo de 70 e crítica abaixo de 50.

#### Scenario: Limite entre faixas
- **WHEN** a saúde da célula atinge exatamente 70 pontos
- **THEN** a classificação é saudável.

### Requirement: [Central] Metas vigentes

A Central SHALL consultar as metas já registradas cujo período inclua a data atual no fuso de São Paulo. O progresso compara o valor alcançado ao esperado e tem limite de 100%.

#### Scenario: Meta superada
- **WHEN** a célula alcança 12 de uma meta de 10
- **THEN** o valor alcançado permanece 12 e o progresso é 100%.

### Requirement: [Encontros] Registro de encontro

Líder e auxiliar SHALL consultar e registrar encontros da célula da sessão. O registro exige tema, data, horário, local, anfitrião e preletor. Pode incluir supervisão, conversões e observações.

- O último encontro é o de data mais recente.
- O lançamento de frequência pela Central considera a semana ISO atual.

#### Scenario: Lançamento semanal
- **WHEN** a liderança inicia o lançamento pela Central
- **THEN** retoma a frequência do encontro da semana ou inicia um encontro se não houver registro na semana.

#### Scenario: Registro sem célula
- **WHEN** um líder ou auxiliar tenta salvar um encontro sem célula na sessão
- **THEN** o sistema recusa o registro.

### Requirement: [Encontros] Registro de frequência

A frequência MUST considerar as pessoas vinculadas na data do encontro, inclusive a liderança. Cada participante começa com falta e pode receber presença, falta justificada ou falta.

#### Scenario: Saída posterior ao encontro
- **WHEN** a liderança lança a frequência de um encontro anterior à saída de uma pessoa então vinculada
- **THEN** essa pessoa participa da chamada.

#### Scenario: Justificativa ausente
- **WHEN** a liderança marca uma falta como justificada sem informar o motivo
- **THEN** o encontro não é salvo.

### Requirement: [Encontros] Revisão e exclusão de encontro

Líder e auxiliar SHALL poder corrigir o encontro e suas frequências a partir dos registros existentes. A edição preserva justificativas mantidas, atualiza os participantes e retira da consulta os que saíram da chamada.

#### Scenario: Exclusão confirmada
- **WHEN** a liderança confirma a exclusão permanente do encontro
- **THEN** o encontro e todas as suas frequências deixam de constar nas consultas da célula.

### Requirement: [Membros] Cadastro de pessoa

O cadastro MUST exigir nome, nascimento, e-mail, telefone, endereço, cargo e ministério. Na edição, só o nome é obrigatório. Quando informado, o e-mail precisa ser válido.

- Valem `[Membros] Cadastro independente da conta` e `[Membros] Dados ministeriais e familiares`.
- Sem célula informada, não há vínculo. Com célula, vale `[Vínculos] Papel inicial`.

#### Scenario: Atualização de cadastro incompleto
- **WHEN** a liderança corrige o nome de uma pessoa sem data de nascimento registrada
- **THEN** a ausência dessa data não impede a correção.

### Requirement: [Membros] Cadastro independente da conta

O cadastro de pessoa pela célula MUST começar ativo e sem conta vinculada. A edição preserva a associação existente.

- Coincidência de nome ou e-mail não impede outro cadastro.
- Não há associação manual de conta a cadastro preexistente nem associação automática por e-mail.

#### Scenario: Conta posterior ao cadastro
- **GIVEN** uma pessoa cadastrada pela liderança sem conta vinculada
- **WHEN** alguém entra com uma conta de mesmo e-mail
- **THEN** o cadastro anterior permanece sem conta.

### Requirement: [Membros] Cadastro pela liderança

Líder e auxiliar SHALL cadastrar pessoas em Membros conforme `[Membros] Cadastro de pessoa`, vinculando-as à célula da sessão. A edição se limita a `[Membros] Pessoas acompanhadas pela célula`. A manutenção cadastral não permite excluir, inativar ou reativar a pessoa.

#### Scenario: Edição de auxiliar
- **WHEN** o líder atualiza o ministério de um auxiliar da sua célula em Membros
- **THEN** o cadastro do auxiliar passa a refletir o novo ministério.

#### Scenario: Cadastro sem célula na sessão
- **WHEN** alguém com perfil Líder ou Auxiliar acessa Membros sem célula na sessão
- **THEN** o sistema informa a ausência de célula vinculada e não permite iniciar o cadastro nessa área.

### Requirement: [Membros] Dados ministeriais e familiares

O cadastro SHALL permitir registrar ministério, discipulado e relações familiares.

- Ministérios: Louvor, Paz Kids, Mídia, Atmosfera e Intercessão. O padrão é Nenhum.
- Discipulador e discípulo são textos livres, sem exigência de vínculo com outro cadastro.
- O cadastro começa com estado civil solteiro e sem filhos. Só pessoas casadas admitem indicação de cônjuge.

#### Scenario: Discipulador sem cadastro
- **WHEN** a liderança informa o nome de um discipulador não cadastrado
- **THEN** a relação consta na ficha sem criar outra pessoa.

### Requirement: [Membros] Histórico individual

A ficha SHALL reunir, apenas para consulta, frequências de encontros e aulas de cursos e acompanhamentos pastorais. Membros não registra acompanhamentos pastorais.

- A presença registrada determina se a pessoa esteve presente ou ausente. A justificativa acompanha o registro sem converter falta em presença.
- Todo acompanhamento pastoral conta como presença e mantém o tipo e as observações disponíveis.

#### Scenario: Falta justificada
- **WHEN** a liderança consulta um encontro em que a pessoa faltou com justificativa
- **THEN** o histórico indica ausência e permite consultar a justificativa.

#### Scenario: Consulta de aula
- **WHEN** a liderança consulta a frequência de uma aula na ficha
- **THEN** pode verificar presença e justificativa, mas não lançar frequência.

### Requirement: [Membros] Pessoas acompanhadas pela célula

Em Membros, líder e auxiliar SHALL consultar as mesmas pessoas e ter as mesmas ações na ficha. A inclusão exige `[Vínculos] Vínculo ativo` com a célula da sessão, independentemente da situação cadastral.

- Inclui auxiliares, membros e visitantes. Os líderes da célula não são listados.
- A ficha reúne dados pessoais, familiares, ministeriais, discipulado, trajetória, cursos e histórico pastoral.

#### Scenario: Cadastro inativo com vínculo ativo
- **WHEN** a liderança consulta uma pessoa com cadastro inativo e vínculo ativo na célula
- **THEN** a ficha continua disponível.

#### Scenario: Pessoa fora da célula
- **WHEN** um atalho indica uma pessoa ausente do conjunto de vínculos ativos da célula da sessão
- **THEN** Membros não abre a ficha indicada.

#### Scenario: Líderes da célula
- **WHEN** o líder ou um auxiliar acessa Membros
- **THEN** nenhum líder da célula consta na lista e a ficha de um líder não abre nem por atalho.

### Requirement: [Multiplicação] Envio para análise

O envio MUST exigir uma célula Ativa e submeter a proposta à análise da Secretaria. Cada célula admite no máximo uma proposta em análise. Vale `secretaria: [Multiplicação] Decisão humana`.

- Apenas o envio coloca a origem Em multiplicação.
- A origem volta a Ativa com a aprovação, rejeição ou exclusão da solicitação.

#### Scenario: Solicitação enviada
- **WHEN** a liderança envia o planejamento de uma célula Ativa
- **THEN** a célula fica Em multiplicação e a solicitação consta para a Secretaria.

#### Scenario: Segunda solicitação
- **GIVEN** uma célula com multiplicação em análise
- **WHEN** a liderança tenta enviar outro planejamento
- **THEN** o sistema recusa o envio.

### Requirement: [Multiplicação] Exclusão da proposta

Líder e auxiliar SHALL poder excluir definitivamente uma multiplicação da célula da sessão em planejamento ou em análise, mediante confirmação. Uma multiplicação finalizada não pode ser excluída.

#### Scenario: Exclusão durante a análise
- **WHEN** a liderança exclui uma multiplicação em análise
- **THEN** a solicitação deixa de constar para a Secretaria e a célula volta a Ativa.

#### Scenario: Exclusão após a finalização
- **WHEN** a liderança tenta excluir uma multiplicação que já gerou uma célula
- **THEN** o sistema recusa e a nova célula permanece com seus vínculos.

### Requirement: [Multiplicação] Planejamento

Líder e auxiliar SHALL planejar a multiplicação da célula da sessão. A proposta começa em planejamento e exige nome da nova célula, ao menos um participante e um ou mais líderes entre os selecionados. Data e observações são opcionais.

- A seleção segue `[Vínculos] Participantes sem função de liderança`.
- Só em planejamento é possível editar ou enviar a proposta para análise.

#### Scenario: Líder fora da seleção
- **WHEN** a liderança tenta criar um planejamento sem indicar ao menos um dos participantes como líder
- **THEN** o sistema recusa a criação.

#### Scenario: Casal indicado como liderança
- **WHEN** a liderança cria um planejamento indicando dois participantes como líderes da nova célula
- **THEN** o planejamento é gravado com os dois líderes.

#### Scenario: Planejamento enviado
- **WHEN** a liderança envia o planejamento para análise
- **THEN** a proposta deixa de admitir edição e novo envio.

#### Scenario: Reenvio após rejeição
- **WHEN** a liderança ajusta e reenvia uma proposta rejeitada
- **THEN** ela volta para análise.

### Requirement: [Trajetória] Progressão entre fases

O líder e o auxiliar SHALL registrar o progresso no cadastro ou na edição da pessoa em Membros. A ficha permite apenas consultar a trajetória ativa, inclusive passos sem grupo e progresso por grupo.

- A data de conclusão identifica um passo concluído, conforme `[Trajetória] Registro das conclusões`.
- Para marcar passos de uma fase, a fase anterior precisa estar completa.

#### Scenario: Avanço entre fases
- **WHEN** a pessoa conclui o último passo pendente da fase anterior
- **THEN** a liderança pode marcar os passos da fase seguinte.

#### Scenario: Fase anterior incompleta
- **WHEN** a liderança tenta avançar com passos pendentes na fase anterior
- **THEN** a marcação da fase seguinte permanece bloqueada.

### Requirement: [Trajetória] Registro das conclusões

O sistema MUST registrar apenas passos identificados da trajetória. No cadastro, passos marcados recebem a data do dia. Na edição, novas marcações concluem passos e desmarcações retiram as respectivas conclusões.

- Sem trajetória ativa com grupos, as fases de referência são Pastoreio 1, Pastoreio 2, Discipulado e Líder de Célula. Marcações sem passo identificado não geram progresso.

#### Scenario: Trajetória indisponível durante a edição
- **GIVEN** que não foi possível carregar a trajetória da pessoa
- **WHEN** a liderança salva outras alterações cadastrais
- **THEN** as conclusões anteriores permanecem intactas.

### Requirement: [Vínculos] Desvínculo da célula

O desvínculo MUST exigir confirmação e preservar o cadastro e o histórico do vínculo. A liderança pode desvincular apenas membros e visitantes da célula da sessão. A Secretaria também pode desvincular auxiliares.

#### Scenario: Saída confirmada
- **WHEN** a liderança confirma a saída de um visitante
- **THEN** ele deixa de integrar o conjunto de vínculos ativos da célula.

#### Scenario: Tentativa de desvincular liderança
- **WHEN** a liderança tenta desvincular um líder ou auxiliar pelo mesmo processo
- **THEN** o vínculo permanece ativo.

#### Scenario: Desvínculo de auxiliar pela Secretaria
- **WHEN** a Secretaria confirma o desvínculo de um auxiliar
- **THEN** ele fica sem vínculo ativo nessa célula e seu cadastro permanece.

### Requirement: [Vínculos] Exclusividade de vínculo

Considerando todas as células, cada pessoa MUST ser membro de no máximo uma e exercer liderança, como líder ou auxiliar, em no máximo uma.

- Só pode haver um vínculo ativo por pessoa na mesma célula.
- Quem lidera ou auxilia uma célula pode ser membro ou visitante de outra. Visitas não têm limite.
- A troca de célula como membro exige `secretaria: [Vínculos] Transferência entre células`.
- A regra vale para cadastro, vínculo e mudança de papel, em qualquer área.

#### Scenario: Líder como membro de outra célula
- **GIVEN** uma pessoa que lidera uma célula e não é membro de nenhuma
- **WHEN** a Secretaria a vincula como membro a outra célula
- **THEN** o vínculo é criado e a liderança permanece.

#### Scenario: Líder como auxiliar de outra célula
- **GIVEN** uma pessoa que lidera uma célula
- **WHEN** alguém tenta vinculá-la como auxiliar a outra
- **THEN** o sistema recusa o vínculo.

#### Scenario: Líder como visitante
- **GIVEN** uma pessoa que lidera uma célula
- **WHEN** o líder ou o auxiliar de outra célula a vincula como visitante
- **THEN** o vínculo é criado e a liderança permanece.

#### Scenario: Segundo vínculo como membro
- **GIVEN** um visitante da célula que é membro de outra
- **WHEN** a liderança tenta alterar seu papel para membro
- **THEN** o sistema recusa a alteração.

### Requirement: [Vínculos] Papel inicial

Ao cadastrar ou vincular uma pessoa, o sistema MUST admitir auxiliar, membro ou visitante, respeitando `[Vínculos] Exclusividade de vínculo`. O padrão é membro, inclusive para papel inválido. A edição cadastral não atribui nem retira o papel de líder; vale `secretaria: [Vínculos] Designação e troca de líder`.

#### Scenario: Papel não informado
- **WHEN** a liderança cadastra uma pessoa na célula sem indicar papel
- **THEN** a pessoa entra como membro.

### Requirement: [Vínculos] Participantes sem função de liderança

O organograma, a seleção para multiplicação e a avaliação de atenção pastoral MUST considerar membros e visitantes da célula da sessão, sem líderes nem auxiliares.

#### Scenario: Auxiliar no organograma
- **WHEN** a liderança consulta o organograma de uma célula com auxiliares e visitantes
- **THEN** os visitantes integram o organograma, mas os auxiliares não.

### Requirement: [Vínculos] Vínculo ativo

O sistema MUST considerar ativo o vínculo sem exclusão nem data de saída, inclusive para a liderança.

#### Scenario: Alteração de papel em vínculo encerrado
- **WHEN** a liderança tenta alterar o papel de alguém que já saiu da célula
- **THEN** o sistema recusa a alteração.

### Requirement: [Vínculos] Vínculo de pessoa já cadastrada

O sistema SHALL vincular pessoas com cadastro ativo sem criar novo cadastro, conforme `[Vínculos] Papel inicial`. Em Membros, líder e auxiliar vinculam à célula da sessão. A Secretaria vincula a qualquer célula não excluída.

- A seleção apresenta somente o nome da pessoa, as células que integra e o papel em cada uma.

#### Scenario: Pessoa sem célula
- **WHEN** um auxiliar vincula como membro uma pessoa cadastrada que não tem célula
- **THEN** ela passa a integrar a célula da sessão com o cadastro que já possuía.

#### Scenario: Membro de outra célula
- **WHEN** a liderança ou a Secretaria tenta vincular como membro alguém que é membro de outra célula
- **THEN** o sistema recusa o vínculo e informa que a transferência cabe à Secretaria.

## Limitação atual

- O organograma, a seleção para multiplicação e a atenção pastoral podem incluir pessoas com data de saída registrada.
