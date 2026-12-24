# Secretaria

## Purpose

O escopo atual da Secretaria se limita à gestão administrativa das células da igreja.

## Requirements

### Requirement: Cadastro de célula

A Secretaria SHALL cadastrar, consultar, editar e excluir células. Nome e categoria são obrigatórios; grupo, líder, local, dia e horário são opcionais.

- Categorias: Jovens, Adultos, Casais e Crianças. O grupo é escolhido entre os já registrados.
- Com ao menos um líder, a célula nasce Ativa por padrão. Sem líder, nasce Inativa. O cadastro pode indicar um ou mais líderes.
- Editar os dados ou o status não altera os vínculos.
- Só é possível excluir uma célula Inativa e sem vínculos ativos. A exclusão preserva o histórico.

#### Scenario: Cadastro com liderança
- **WHEN** a Secretaria cria uma célula indicando uma pessoa elegível
- **THEN** a célula nasce Ativa e a pessoa indicada recebe o vínculo de líder.

#### Scenario: Cadastro com dois líderes
- **WHEN** a Secretaria cria uma célula indicando duas pessoas elegíveis como líderes
- **THEN** a célula nasce Ativa e as duas recebem o vínculo de líder.

#### Scenario: Exclusão com vínculos
- **WHEN** a Secretaria tenta excluir uma célula Inativa que ainda tem um visitante
- **THEN** o sistema recusa e informa que há vínculos a transferir ou encerrar.

### Requirement: Status da célula

Toda célula MUST estar Ativa, Em multiplicação ou Inativa. A Secretaria alterna entre Ativa e Inativa. Em multiplicação resulta somente do envio de uma solicitação e termina com a decisão ou a exclusão dela.

#### Scenario: Solicitação pendente
- **WHEN** a Secretaria tenta inativar uma célula Em multiplicação
- **THEN** o sistema recusa a mudança até que a solicitação seja decidida.

### Requirement: Liderança obrigatória

Toda célula em funcionamento, isto é, Ativa ou Em multiplicação, MUST ter ao menos um líder. Uma célula pode ter vários líderes ao mesmo tempo. Nenhuma operação pode ativar uma célula sem líder nem deixá-la sem líder enquanto funciona. Uma célula Inativa pode ficar sem líder.

#### Scenario: Ativação sem líder
- **WHEN** a Secretaria tenta ativar uma célula sem líder
- **THEN** o sistema recusa a ativação e a célula permanece Inativa.

#### Scenario: Saída do último líder de célula ativa
- **WHEN** a Secretaria tenta desvincular, transferir ou mudar o papel do único líder de uma célula Ativa sem designar outro líder
- **THEN** o sistema recusa a operação e a liderança permanece.

#### Scenario: Saída de um colíder
- **WHEN** a Secretaria remove um dos líderes de uma célula Ativa que ainda tem outro líder
- **THEN** o líder removido deixa a liderança e a célula continua em funcionamento.

#### Scenario: Saída do líder de célula inativa
- **WHEN** a Secretaria desvincula o último líder de uma célula Inativa
- **THEN** o vínculo é encerrado e a célula fica sem líder.

### Requirement: Designação e troca de líder

O sistema SHALL permitir que a Secretaria acrescente um líder, remova um líder e substitua um líder específico.

- Pode liderar quem tem cadastro ativo e não é líder nem auxiliar de outra célula, inclusive no cadastro da célula. Ser membro ou visitante de outra não impede.
- Acrescentar um líder não retira os líderes atuais.
- Na substituição, o líder escolhido permanece na célula como auxiliar ou membro, conforme a escolha da Secretaria. Se for membro de outra célula, só pode ficar como auxiliar.
- Cada pessoa continua líder ou auxiliar de no máximo uma célula.

#### Scenario: Acréscimo de colíder
- **WHEN** a Secretaria designa um membro como líder de uma célula que já tem líder
- **THEN** a célula passa a ter os dois como líderes.

#### Scenario: Substituição
- **WHEN** a Secretaria substitui um líder específico por um membro da célula
- **THEN** o novo líder assume e o anterior fica com o papel escolhido, sem alterar os demais líderes.

#### Scenario: Membro de outra célula
- **WHEN** a Secretaria designa como líder alguém que é membro de outra célula
- **THEN** a pessoa assume a liderança e continua membro da outra.

#### Scenario: Auxiliar de outra célula
- **WHEN** a Secretaria tenta designar como líder o auxiliar de outra célula
- **THEN** o sistema recusa e a liderança atual permanece.

### Requirement: Papéis na célula

O sistema SHALL permitir que a Secretaria consulte o papel de cada pessoa vinculada e alterne entre auxiliar, membro e visitante. O papel de líder só é atribuído pela designação de líder.

#### Scenario: Promoção a auxiliar
- **WHEN** a Secretaria altera um membro para auxiliar
- **THEN** o novo papel passa a constar no vínculo da pessoa.

#### Scenario: Visitante com célula própria
- **GIVEN** um visitante que é membro de outra célula
- **WHEN** a Secretaria tenta alterá-lo para membro
- **THEN** o sistema recusa e indica a necessidade de transferência.

### Requirement: Cadastro de pessoas pela Secretaria

O sistema SHALL permitir que a Secretaria cadastre e edite pessoas no detalhe de qualquer célula não excluída, com as mesmas exigências aplicadas à liderança. A pessoa cadastrada é vinculada à célula consultada.

- A edição abrange qualquer papel, inclusive o líder, sem alterar sua liderança.
- O cadastro e a edição incluem o progresso na trajetória, com a mesma ordem entre fases exigida da liderança.

#### Scenario: Cadastro no detalhe
- **WHEN** a Secretaria cadastra uma pessoa no detalhe de uma célula
- **THEN** a pessoa passa a integrar essa célula com o papel informado.

#### Scenario: Registro da trajetória
- **WHEN** a Secretaria marca um passo disponível ao editar uma pessoa no detalhe da célula
- **THEN** o passo passa a constar como concluído na ficha.

### Requirement: Vínculo de pessoa já cadastrada

O sistema SHALL permitir que a Secretaria vincule a uma célula não excluída uma pessoa com cadastro ativo, como auxiliar, membro ou visitante.

- A seleção apresenta somente o nome da pessoa, as células que integra e o papel em cada uma.
- Quem é membro de outra célula não pode entrar como membro sem transferência. Quem é líder ou auxiliar de outra não pode entrar como auxiliar.
- A mesma pessoa não tem dois vínculos ativos na mesma célula.

#### Scenario: Pessoa sem célula
- **WHEN** a Secretaria vincula como membro uma pessoa sem célula
- **THEN** a pessoa passa a integrar a célula sem novo cadastro.

#### Scenario: Membro de outra célula
- **WHEN** a Secretaria tenta vincular como membro alguém que é membro de outra célula
- **THEN** o sistema recusa o vínculo e indica a transferência.

#### Scenario: Líder de outra célula
- **WHEN** a Secretaria vincula como membro alguém que lidera outra célula
- **THEN** o vínculo é criado e a liderança permanece.

### Requirement: Transferência entre células

O sistema SHALL permitir que a Secretaria transfira um auxiliar ou membro para outra célula não excluída, como auxiliar ou membro. O encerramento na origem e a entrada no destino MUST ocorrer juntos ou não ocorrer.

- A origem conserva o histórico do vínculo encerrado.
- Se a pessoa já integra o destino em outro papel, esse vínculo é substituído. Quem lidera o destino não pode ser transferido para ele.

#### Scenario: Transferência concluída
- **WHEN** a Secretaria transfere um membro da célula A para a célula B
- **THEN** ele deixa de integrar a célula A e passa a integrar a B na mesma data.

#### Scenario: Falha na transferência
- **WHEN** a entrada no destino não pode ser concluída
- **THEN** a pessoa permanece na célula de origem.

### Requirement: Desvínculo pela Secretaria

O sistema SHALL permitir que a Secretaria encerre, mediante confirmação, o vínculo de auxiliares, membros e visitantes. O cadastro e o histórico do vínculo são preservados.

#### Scenario: Desvínculo de auxiliar
- **WHEN** a Secretaria confirma o desvínculo de um auxiliar
- **THEN** ele fica sem vínculo ativo nessa célula e seu cadastro permanece.

### Requirement: Análise das solicitações de multiplicação

O sistema SHALL apresentar à Secretaria as multiplicações em análise de todas as células, com origem, nome da nova célula, líderes indicados, participantes, data prevista e observações.

#### Scenario: Planejamento não enviado
- **WHEN** a Secretaria consulta as solicitações
- **THEN** multiplicações ainda em planejamento não são apresentadas.

### Requirement: Aprovação da multiplicação

A aprovação pela Secretaria MUST efetivar a multiplicação por inteiro. Se uma etapa falhar, o sistema desfaz as anteriores.

- A nova célula nasce Ativa, com o nome planejado, os líderes indicados e a categoria e o grupo da origem.
- Os participantes deixam a origem e entram na nova célula com seus papéis.
- A origem volta a Ativa e a multiplicação fica finalizada.
- A efetivação é imediata, mesmo com data prevista futura.

#### Scenario: Aprovação concluída
- **WHEN** a Secretaria aprova uma multiplicação com cinco participantes
- **THEN** os cinco passam a integrar a nova célula, com os líderes indicados
- **AND** quem não participou permanece na origem.

#### Scenario: Participante fora da origem
- **GIVEN** um participante que deixou a célula de origem após o envio
- **WHEN** a Secretaria tenta aprovar
- **THEN** o sistema recusa, identifica o participante e nada é alterado.

#### Scenario: Líder indicado com função em outra célula
- **GIVEN** um líder indicado que visita a origem e é auxiliar de outra célula
- **WHEN** a Secretaria tenta aprovar
- **THEN** o sistema recusa e nada é alterado.

#### Scenario: Dois líderes indicados
- **WHEN** a Secretaria aprova uma multiplicação com dois líderes indicados
- **THEN** a nova célula nasce Ativa com os dois como líderes.

### Requirement: Rejeição da multiplicação

A Secretaria SHALL poder rejeitar uma multiplicação em análise informando o motivo. A multiplicação volta ao planejamento, a célula de origem volta a Ativa e nenhum vínculo muda.

#### Scenario: Rejeição com motivo
- **WHEN** a Secretaria rejeita uma solicitação e informa o motivo
- **THEN** a liderança da origem vê o motivo e pode ajustar e reenviar a proposta.

#### Scenario: Rejeição sem motivo
- **WHEN** a Secretaria tenta rejeitar sem informar o motivo
- **THEN** a solicitação permanece em análise.

### Requirement: Decisão humana sobre a multiplicação

O sistema MUST NOT impedir o envio ou a aprovação de uma multiplicação por tempo de existência, quantidade de membros ou frequência da célula.

#### Scenario: Célula recente
- **WHEN** a Secretaria aprova a multiplicação de uma célula criada há poucas semanas e com poucos membros
- **THEN** a multiplicação é efetivada sem bloqueio por esses critérios.

## Limitação atual

A consulta de células inclui inativas marcadas como excluídas.
