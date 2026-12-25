# Secretaria

## ADDED Requirements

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

## MODIFIED Requirements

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
