# Secretaria

## Purpose

Definir a gestão administrativa das células da igreja pelos perfis autorizados em `controle-de-acesso: [Perfis] Permissões por perfil`. Para pessoas já cadastradas, valem `celulas: [Vínculos] Vínculo de pessoa já cadastrada` e `celulas: [Vínculos] Desvínculo da célula`.

## Requirements

### Requirement: [Células] Cadastro de célula

O cadastro pela Secretaria MUST exigir nome e categoria (Jovens, Adultos, Casais ou Crianças). Grupo, líderes, local, dia e horário são opcionais. O grupo deve existir.

- Com liderança indicada conforme `[Vínculos] Designação e troca de líder`, a célula nasce Ativa por padrão. Sem líder, nasce Inativa.
- Editar os dados ou o status não altera os vínculos.
- Depois de vinculada a um grupo, a célula pode trocar de grupo, mas não ficar sem grupo.

#### Scenario: Cadastro sem liderança
- **WHEN** a Secretaria cria uma célula sem indicar líder
- **THEN** a célula nasce Inativa.

#### Scenario: Cadastro com dois líderes
- **WHEN** a Secretaria cria uma célula indicando duas pessoas elegíveis como líderes
- **THEN** a célula nasce Ativa e as duas recebem o vínculo de líder.

#### Scenario: Retirada do grupo
- **WHEN** a Secretaria edita uma célula vinculada a um Setor e tenta deixá-la sem grupo
- **THEN** o sistema recusa e a célula permanece no Setor.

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

### Requirement: [Grupos] Continuidade da hierarquia

Subgrupos e células MUST acompanhar o grupo movido, respeitando `[Grupos] Tipos e ordem dos grupos`. Se detectar conflito após mover ou excluir um grupo ou alterar vínculos de células, o sistema MUST tentar restaurar o estado anterior. A restauração não é transacional sob concorrência. Se não puder concluir, o sistema MUST avisar que a operação ficou incompleta e pedir à Secretaria que revise os vínculos.

#### Scenario: Distrito movido para outro campus
- **GIVEN** um Distrito com duas Áreas, os respectivos Setores e cinco células
- **WHEN** a Secretaria troca o Campus desse Distrito
- **THEN** o Distrito passa a integrar o novo Campus com as mesmas Áreas, Setores e células.

#### Scenario: Falha na movimentação
- **WHEN** a movimentação de um grupo não pode ser concluída e o superior anterior permanece disponível para restauração
- **THEN** o grupo, seus subgrupos e suas células permanecem onde estavam.

#### Scenario: Destino excluído durante a movimentação
- **GIVEN** que o superior anterior permanece disponível para restauração
- **WHEN** a Secretaria tenta mover um grupo para um superior que acabou de ser excluído
- **THEN** o sistema recusa e o grupo permanece no superior anterior.

### Requirement: [Grupos] Exclusão de grupo

A Secretaria SHALL excluir apenas grupos sem subgrupos e sem células. Células inativas também impedem a exclusão; registros já excluídos não impedem.

#### Scenario: Grupo com dependentes
- **WHEN** a Secretaria tenta excluir uma Área que tem um Setor ou uma célula
- **THEN** o sistema recusa, informa quantos subgrupos e células precisam ser realocados e nada muda.

#### Scenario: Grupo vazio
- **WHEN** a Secretaria exclui um grupo cujos dependentes já foram realocados
- **THEN** o grupo deixa de constar na estrutura e de ser oferecido às células.

### Requirement: [Grupos] Organograma da igreja

A Secretaria SHALL consultar a hierarquia completa da igreja, com todos os grupos e as células não excluídas ligadas a cada um. De cada célula, constam o nome, o status e os líderes.

- Células sem grupo aparecem à parte, sem integrar a hierarquia.

#### Scenario: Estrutura completa
- **WHEN** a Secretaria consulta o organograma
- **THEN** cada célula aparece sob o seu grupo, e cada nível sob o seu superior, até a Sede.

#### Scenario: Célula sem grupo
- **WHEN** existe uma célula que nunca foi vinculada a um grupo
- **THEN** ela consta entre as células sem grupo.

### Requirement: [Grupos] Prevenção de ciclos

A hierarquia de grupos MUST ser acíclica. Um grupo não pode ficar subordinado a si mesmo nem a um de seus descendentes, diretos ou indiretos.

#### Scenario: Grupo como superior de si mesmo
- **WHEN** alguém tenta definir um grupo como o próprio superior
- **THEN** o sistema recusa e a hierarquia não muda.

#### Scenario: Descendente como superior
- **WHEN** alguém tenta subordinar uma Área a um Setor que pertence a ela
- **THEN** o sistema recusa e a hierarquia não muda.

### Requirement: [Grupos] Realocação de células

A Secretaria SHALL vincular ou realocar uma ou mais células não excluídas para um grupo de qualquer tipo. Cada célula pertence a no máximo um grupo, e o novo vínculo substitui o anterior.

- Uma realocação confirmada inclui todas as células escolhidas. Se a operação falhar depois de alterar vínculos, aplica-se a restauração e a comunicação de falha de `[Grupos] Continuidade da hierarquia`.
- A realocação não altera status, liderança nem vínculos de pessoas.

#### Scenario: Células de grupos diferentes
- **WHEN** a Secretaria realoca para um Setor uma célula sem grupo e outra que pertence a uma Área
- **THEN** as duas passam a pertencer ao Setor e a segunda deixa de constar na Área.

#### Scenario: Célula excluída durante a realocação
- **GIVEN** que os grupos anteriores das demais células continuam disponíveis para restauração
- **WHEN** uma das células escolhidas é excluída antes de a realocação terminar
- **THEN** o sistema recusa e as demais permanecem nos grupos em que estavam.

#### Scenario: Origem excluída antes da restauração
- **WHEN** a realocação falha depois de gravar os novos vínculos e um grupo de origem foi excluído antes da restauração
- **THEN** o sistema não volta a vincular células à origem que detectou como excluída, tenta restaurar os demais vínculos e informa que a operação ficou incompleta.

### Requirement: [Grupos] Tipos e ordem dos grupos

Todo grupo MUST ter nome e um dos tipos Setor, Área, Distrito, Campus, Rede ou Sede, ligado ao superior imediato dessa cadeia. Só a Sede fica no topo, sem superior.

- Vários grupos do mesmo tipo são permitidos.
- Grupo com subgrupos não muda de tipo.

#### Scenario: Setor sem área superior
- **WHEN** a Secretaria tenta criar um Setor sem indicar a Área
- **THEN** o sistema recusa a criação.

#### Scenario: Nível pulado na hierarquia
- **WHEN** a Secretaria tenta criar um Setor subordinado a uma Rede
- **THEN** o sistema recusa e informa o tipo de superior exigido para o Setor.

#### Scenario: Rede sem sede
- **WHEN** a Secretaria tenta criar uma Rede sem indicar a Sede
- **THEN** o sistema recusa a criação.

#### Scenario: Sede com superior
- **WHEN** a Secretaria tenta definir um grupo superior para uma Sede
- **THEN** o sistema recusa e a Sede permanece no topo.

#### Scenario: Mudança de tipo com subgrupos
- **WHEN** a Secretaria tenta transformar em Setor uma Área que tem Setores
- **THEN** o sistema recusa e a Área permanece como está.

#### Scenario: Mudança de tipo sem subgrupos
- **WHEN** a Secretaria transforma em Setor uma Área sem subgrupos e indica a Área superior
- **THEN** o grupo passa a ser um Setor dessa Área e mantém as suas células.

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
