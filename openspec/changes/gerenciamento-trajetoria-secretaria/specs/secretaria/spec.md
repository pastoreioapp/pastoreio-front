# Spec Delta

## ADDED Requirements

### Requirement: [Trajetória] Exclusão de fase

A Secretaria SHALL excluir uma fase mesmo que tenha passos. Os passos MUST ir para o fim dos passos sem fase, na mesma ordem e com as conclusões das pessoas.

- Se a exclusão falhar no meio, nenhum passo some da trajetória e ela pode ser repetida.

#### Scenario: Fase com passos
- **GIVEN** uma fase com cinco passos, alguns já concluídos por pessoas
- **WHEN** a Secretaria exclui essa fase
- **THEN** os cinco passos passam a constar sem fase, depois dos que já estavam lá
- **AND** as conclusões continuam na ficha das pessoas.

#### Scenario: Fase sem passos
- **WHEN** a Secretaria exclui uma fase vazia
- **THEN** ela deixa de constar na trajetória e as demais mantêm a ordem.

### Requirement: [Trajetória] Exclusão de passo

A Secretaria SHALL excluir um passo mesmo que pessoas já o tenham concluído, depois de ser informada de quantas são. O passo deixa de constar na ficha, no registro do progresso e no cálculo por fase.

- As conclusões do passo excluído MUST ser conservadas, mesmo que o cadastro da pessoa seja salvo depois.
- Outro passo com o mesmo nome começa sem conclusões.

#### Scenario: Passo com conclusões
- **GIVEN** um passo concluído por 29 pessoas
- **WHEN** a Secretaria pede a exclusão
- **THEN** o sistema informa que 29 pessoas o concluíram e só exclui após a confirmação.

#### Scenario: Cadastro salvo após a exclusão
- **GIVEN** uma pessoa que concluiu um passo já excluído
- **WHEN** a liderança salva o cadastro dela
- **THEN** a conclusão do passo excluído permanece registrada, sem aparecer na ficha.

#### Scenario: Progresso após a exclusão
- **GIVEN** uma pessoa com apenas um passo pendente em uma fase
- **WHEN** a Secretaria exclui esse passo
- **THEN** a fase passa a constar como concluída para essa pessoa.

### Requirement: [Trajetória] Fases e passos

A Secretaria SHALL criar, renomear e ordenar as fases e os passos da trajetória da igreja, que MUST ser única e valer para todas as células.

- Cada passo pertence a uma fase ou fica sem fase, e pode trocar de posição ou de fase.
- Renomear, ordenar ou trocar de fase preserva as conclusões das pessoas.
- Item novo ou que troca de fase entra no fim do destino.

#### Scenario: Passo novo
- **WHEN** a Secretaria cria um passo em uma fase
- **THEN** ele passa a constar, como pendente, na trajetória das pessoas de todas as células.

#### Scenario: Fase concluída que recebe um passo
- **GIVEN** uma pessoa que concluiu todos os passos de uma fase
- **WHEN** a Secretaria acrescenta um passo a essa fase
- **THEN** a fase deixa de constar como concluída para essa pessoa e as conclusões anteriores permanecem.

#### Scenario: Troca de fase
- **WHEN** a Secretaria move para outra fase um passo já concluído por pessoas
- **THEN** o passo passa ao fim da fase de destino e continua concluído para elas.

#### Scenario: Ordenação sobre lista desatualizada
- **GIVEN** que outra pessoa da Secretaria criou uma fase
- **WHEN** alguém reordena as fases sem ter essa nova fase na lista
- **THEN** o sistema recusa, pede a atualização e a ordem não muda.
