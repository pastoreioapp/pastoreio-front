# Secretaria

## Purpose

Definir a gestão administrativa das células da igreja pelos perfis autorizados em `controle-de-acesso: [Perfis] Permissões por perfil`. Para pessoas já cadastradas, valem `celulas: [Vínculos] Vínculo de pessoa já cadastrada` e `celulas: [Vínculos] Desvínculo da célula`.

## Requirements

### Requirement: [Células] Cadastro de célula

O cadastro pela Secretaria MUST exigir nome e categoria (Jovens, Adultos, Casais ou Crianças). Grupo, líderes, local, dia e horário são opcionais. O grupo deve existir.

- Com liderança indicada conforme `[Vínculos] Designação e troca de líder`, a célula nasce Ativa por padrão. Sem líder, nasce Inativa.
- Editar os dados ou o status não altera os vínculos.

#### Scenario: Cadastro sem liderança
- **WHEN** a Secretaria cria uma célula sem indicar líder
- **THEN** a célula nasce Inativa.

#### Scenario: Cadastro com dois líderes
- **WHEN** a Secretaria cria uma célula indicando duas pessoas elegíveis como líderes
- **THEN** a célula nasce Ativa e as duas recebem o vínculo de líder.

### Requirement: [Células] Exclusão de célula

A Secretaria SHALL excluir apenas células Inativas e sem vínculos ativos, conforme `celulas: [Vínculos] Vínculo ativo`. A exclusão preserva o histórico.

#### Scenario: Exclusão com vínculos
- **WHEN** a Secretaria tenta excluir uma célula Inativa que ainda tem um visitante
- **THEN** o sistema recusa e informa que há vínculos a transferir ou encerrar.

### Requirement: [Células] Liderança obrigatória

Toda célula Ativa ou Em multiplicação MUST ter ao menos um líder em qualquer operação. Uma célula pode ter vários líderes. Apenas uma célula Inativa pode ficar sem líder.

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

### Requirement: [Células] Status da célula

Toda célula MUST estar Ativa, Em multiplicação ou Inativa. A Secretaria só alterna entre Ativa e Inativa, respeitando `[Células] Liderança obrigatória`. O estado Em multiplicação é regido por `celulas: [Multiplicação] Envio para análise`.

#### Scenario: Solicitação pendente
- **WHEN** a Secretaria tenta inativar uma célula Em multiplicação
- **THEN** o sistema recusa a mudança enquanto a solicitação estiver em análise.

### Requirement: [Membros] Cadastro pela Secretaria

A Secretaria SHALL cadastrar e editar pessoas no detalhe de qualquer célula não excluída, conforme `celulas: [Membros] Cadastro de pessoa`. O novo cadastro recebe vínculo com a célula consultada.

- A edição abrange qualquer papel, inclusive o de líder.
- No cadastro e na edição, a Secretaria registra o progresso conforme `celulas: [Trajetória] Progressão entre fases`.

#### Scenario: Cadastro no detalhe
- **WHEN** a Secretaria cadastra uma pessoa no detalhe de uma célula
- **THEN** a pessoa passa a integrar essa célula com o papel informado.

#### Scenario: Registro da trajetória
- **WHEN** a Secretaria marca um passo disponível ao editar uma pessoa no detalhe da célula
- **THEN** o passo passa a constar como concluído na ficha.

### Requirement: [Multiplicação] Análise das solicitações

A Secretaria SHALL consultar as solicitações em análise de todas as células, com a origem e os dados de `celulas: [Multiplicação] Planejamento`. O efeito da decisão na origem segue `celulas: [Multiplicação] Envio para análise`.

#### Scenario: Planejamento não enviado
- **WHEN** a Secretaria consulta as solicitações
- **THEN** multiplicações ainda em planejamento não são apresentadas.

### Requirement: [Multiplicação] Aprovação

A aprovação pela Secretaria MUST efetivar toda a multiplicação de imediato, mesmo com data futura. Qualquer falha desfaz as etapas anteriores.

- A nova célula nasce Ativa com o nome e os líderes indicados e a categoria e o grupo da origem.
- Os participantes passam da origem à nova célula com seus papéis, respeitando `celulas: [Vínculos] Exclusividade de vínculo`.
- A multiplicação fica finalizada.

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

### Requirement: [Multiplicação] Decisão humana

O sistema MUST NOT impedir o envio ou a aprovação de uma multiplicação por tempo de existência, quantidade de membros ou frequência da célula.

#### Scenario: Célula recente
- **WHEN** a Secretaria aprova a multiplicação de uma célula criada há poucas semanas e com poucos membros
- **THEN** a multiplicação é efetivada sem bloqueio por esses critérios.

### Requirement: [Multiplicação] Rejeição

A Secretaria SHALL rejeitar uma multiplicação em análise somente com motivo. A proposta volta ao planejamento sem alterar vínculos.

#### Scenario: Rejeição com motivo
- **WHEN** a Secretaria rejeita uma solicitação e informa o motivo
- **THEN** a liderança da origem vê o motivo e pode ajustar e reenviar a proposta.

#### Scenario: Rejeição sem motivo
- **WHEN** a Secretaria tenta rejeitar sem informar o motivo
- **THEN** a solicitação permanece em análise.

### Requirement: [Vínculos] Designação e troca de líder

Só a Secretaria SHALL designar, remover ou substituir líderes, respeitando `[Células] Liderança obrigatória`. A designação exige cadastro ativo e segue `celulas: [Vínculos] Exclusividade de vínculo`, inclusive na criação da célula.

- Acrescentar um líder preserva os atuais.
- Na substituição, apenas o líder substituído passa a auxiliar ou membro, conforme escolha da Secretaria.

#### Scenario: Acréscimo de colíder
- **WHEN** a Secretaria designa um membro como líder de uma célula que já tem líder
- **THEN** a célula passa a ter os dois como líderes.

#### Scenario: Substituição de líder que é membro de outra célula
- **WHEN** a Secretaria substitui um líder que já é membro de outra célula
- **THEN** o novo líder assume e o anterior só pode ficar como auxiliar.

#### Scenario: Auxiliar de outra célula
- **WHEN** a Secretaria tenta designar como líder o auxiliar de outra célula
- **THEN** o sistema recusa e a liderança atual permanece.

### Requirement: [Vínculos] Papéis na célula

A Secretaria SHALL consultar o papel de cada pessoa e alternar entre auxiliar, membro e visitante, conforme `celulas: [Vínculos] Exclusividade de vínculo`. Para líderes, vale `[Vínculos] Designação e troca de líder`.

#### Scenario: Promoção a auxiliar
- **WHEN** a Secretaria altera um membro para auxiliar
- **THEN** o novo papel passa a constar no vínculo da pessoa.

#### Scenario: Visitante com célula própria
- **GIVEN** um visitante que é membro de outra célula
- **WHEN** a Secretaria tenta alterá-lo para membro
- **THEN** o sistema recusa e indica a necessidade de transferência.

### Requirement: [Vínculos] Transferência entre células

Só a Secretaria SHALL transferir auxiliares ou membros para outra célula não excluída, como auxiliares ou membros. A saída e a entrada ocorrem juntas ou não ocorrem.

- A origem conserva o histórico do vínculo encerrado.
- Se a pessoa já integra o destino em outro papel, esse vínculo é substituído. Quem lidera o destino não pode ser transferido para ele.

#### Scenario: Transferência concluída
- **WHEN** a Secretaria transfere um membro da célula A para a célula B
- **THEN** ele deixa de integrar a célula A e passa a integrar a B na mesma data.

#### Scenario: Falha na transferência
- **WHEN** a entrada no destino não pode ser concluída
- **THEN** a pessoa permanece na célula de origem.

## Limitação atual

A consulta de células inclui inativas marcadas como excluídas.
