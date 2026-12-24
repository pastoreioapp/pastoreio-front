# Spec Delta

## MODIFIED Requirements

### Requirement: Cadastro de pessoas pela liderança

O sistema SHALL permitir que líder e auxiliar cadastrem e editem pessoas em Membros no âmbito da célula da sessão.

- A edição abrange auxiliares, membros e visitantes, mas não os líderes da célula.
- A manutenção cadastral não permite excluir, inativar ou reativar a pessoa.

#### Scenario: Edição de liderança
- **WHEN** o líder atualiza o ministério de um auxiliar da sua célula em Membros
- **THEN** o cadastro do auxiliar passa a refletir o novo ministério.

#### Scenario: Cadastro sem célula na sessão
- **WHEN** alguém com perfil Líder ou Auxiliar, mas sem vínculo ativo de líder ou auxiliar em uma célula, acessa Membros
- **THEN** o sistema informa a ausência de célula vinculada e não permite iniciar o cadastro nessa área.

### Requirement: Vínculo e papel na célula

O sistema MUST considerar ativo o vínculo sem exclusão nem data de saída, inclusive para a liderança.

- O cadastro em Membros vincula a pessoa à célula da sessão. No detalhe de uma célula, vale a célula consultada. Sem célula informada, não há vínculo.
- Papéis iniciais: auxiliar, membro ou visitante. O padrão é membro.
- A edição do cadastro não atribui nem retira o papel de líder. A liderança só muda pela designação da Secretaria.
- Um papel inválido é tratado como membro.

#### Scenario: Alteração de papel em vínculo encerrado
- **WHEN** a liderança tenta alterar o papel de alguém que já saiu da célula
- **THEN** o sistema recusa a alteração.

### Requirement: Planejamento da multiplicação

Líder e auxiliar SHALL planejar a multiplicação da célula da sessão. O registro começa em planejamento e exige nome da nova célula, ao menos um participante e um ou mais líderes entre os selecionados. Data e observações são opcionais.

- Somente em planejamento é possível editar a proposta ou enviá-la para análise.
- O envio muda o estado para em análise. A decisão cabe à Secretaria.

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

### Requirement: Exclusão da multiplicação

Líder e auxiliar SHALL poder excluir definitivamente uma multiplicação da célula da sessão em planejamento ou em análise, mediante confirmação. Uma multiplicação finalizada não pode ser excluída.

#### Scenario: Exclusão durante a análise
- **WHEN** a liderança exclui uma multiplicação em análise
- **THEN** a solicitação deixa de constar para a Secretaria e a célula volta a Ativa.

#### Scenario: Exclusão após a finalização
- **WHEN** a liderança tenta excluir uma multiplicação que já gerou uma célula
- **THEN** o sistema recusa e a nova célula permanece com seus vínculos.

## ADDED Requirements

### Requirement: Pessoas acompanhadas pela célula

Em Membros, líder e auxiliar SHALL consultar as mesmas pessoas e ter as mesmas ações na ficha. O vínculo ativo com a célula da sessão determina a inclusão, independentemente da situação cadastral.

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

### Requirement: Progressão na trajetória

O líder e o auxiliar SHALL registrar o progresso no cadastro ou na edição da pessoa em Membros. A ficha permite apenas consultar a trajetória ativa, inclusive passos sem grupo e progresso por grupo.

- A data de conclusão identifica um passo concluído.
- Para marcar passos de uma fase, a fase anterior precisa estar completa.

#### Scenario: Avanço entre fases
- **WHEN** a pessoa conclui o último passo pendente da fase anterior
- **THEN** a liderança pode marcar os passos da fase seguinte.

#### Scenario: Fase anterior incompleta
- **WHEN** a liderança tenta avançar com passos pendentes na fase anterior
- **THEN** a marcação da fase seguinte permanece bloqueada.

### Requirement: Registro das conclusões

O sistema MUST registrar apenas passos identificados da trajetória. No cadastro, passos marcados recebem a data do dia. Na edição, novas marcações concluem passos e desmarcações retiram as respectivas conclusões.

- Sem trajetória ativa com grupos, as fases de referência são Pastoreio 1, Pastoreio 2, Discipulado e Líder de Célula. Marcações sem passo identificado não geram progresso.

#### Scenario: Trajetória indisponível durante a edição
- **GIVEN** que não foi possível carregar a trajetória da pessoa
- **WHEN** a liderança salva outras alterações cadastrais
- **THEN** as conclusões anteriores permanecem intactas.

### Requirement: Histórico individual

A ficha SHALL reunir, apenas para consulta, frequências de encontros e aulas de cursos e acompanhamentos pastorais. Membros não registra acompanhamentos pastorais.

- A presença registrada determina se a pessoa esteve presente ou ausente. A justificativa acompanha o registro sem converter falta em presença.
- Todo acompanhamento pastoral conta como presença e mantém o tipo e as observações disponíveis.

#### Scenario: Falta justificada
- **WHEN** a liderança consulta um encontro em que a pessoa faltou com justificativa
- **THEN** o histórico indica ausência e permite consultar a justificativa.

### Requirement: Exclusividade de vínculo

Considerando todas as células, cada pessoa MUST ser membro de no máximo uma e exercer liderança, como líder ou auxiliar, em no máximo uma.

- Quem lidera ou auxilia uma célula pode ser membro ou visitante de outra. Visitas não têm limite.
- Um membro só passa a ser membro de outra célula por transferência, feita pela Secretaria.
- A regra vale para cadastro, vínculo e mudança de papel, em qualquer área.

#### Scenario: Líder como membro de outra célula
- **GIVEN** uma pessoa que lidera uma célula e não é membro de nenhuma
- **WHEN** ela é vinculada como membro a outra célula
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

### Requirement: Vínculo de pessoa já cadastrada pela liderança

O sistema SHALL permitir que líder e auxiliar vinculem à célula da sessão, em Membros, uma pessoa com cadastro ativo, sem criar novo cadastro.

- A pessoa pode entrar como auxiliar, membro ou visitante, respeitada a exclusividade de vínculo.
- A seleção apresenta somente o nome da pessoa, as células que integra e o papel em cada uma.
- A mesma pessoa não tem dois vínculos ativos na mesma célula.

#### Scenario: Pessoa sem célula
- **WHEN** um auxiliar vincula como membro uma pessoa cadastrada que não tem célula
- **THEN** ela passa a integrar a célula da sessão com o cadastro que já possuía.

#### Scenario: Membro de outra célula
- **WHEN** um líder tenta vincular como membro alguém que é membro de outra célula
- **THEN** o sistema recusa o vínculo e informa que a transferência cabe à Secretaria.

### Requirement: Célula durante a análise da multiplicação

O envio de uma multiplicação MUST exigir uma célula Ativa e colocá-la Em multiplicação até a decisão da Secretaria ou a exclusão da solicitação. Cada célula tem no máximo uma multiplicação em análise.

#### Scenario: Solicitação enviada
- **WHEN** a liderança envia o planejamento de uma célula Ativa
- **THEN** a célula fica Em multiplicação e a solicitação consta para a Secretaria.

#### Scenario: Segunda solicitação
- **GIVEN** uma célula com multiplicação em análise
- **WHEN** a liderança tenta enviar outro planejamento
- **THEN** o sistema recusa o envio.

## REMOVED Requirements

### Requirement: Exclusividade de liderança

**Reason**: A restrição impedia quem lidera de ter qualquer vínculo em outra célula. "Exclusividade de vínculo" permite que seja membro ou visitante de outra e limita cada pessoa a uma célula como membro e a uma como líder ou auxiliar.

**Migration**: Quem for membro de mais de uma célula, ou líder ou auxiliar em mais de uma, precisa ter os vínculos excedentes encerrados ou com papel alterado antes da vigência da regra.

### Requirement: Finalização da multiplicação

**Reason**: A aprovação da Secretaria passa a efetivar a multiplicação em uma única etapa. A finalização pelo líder criava uma célula vazia e não movia os participantes.

**Migration**: Multiplicações autorizadas e não finalizadas voltam para em análise e aguardam a decisão da Secretaria. As já finalizadas permanecem como estão.
