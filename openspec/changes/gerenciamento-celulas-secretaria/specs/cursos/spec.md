# Spec Delta

## MODIFIED Requirements

### Requirement: Gestão de inscrições pelo cadastro da pessoa

Líder e auxiliar SHALL gerir inscrições ao cadastrar ou editar a pessoa em Membros. A Secretaria pode fazê-lo no detalhe da célula. A ficha permite apenas consultar inscrições e frequências já registradas.

- A gestão de inscrições não inclui criar ou editar cursos e turmas.
- A consulta considera a data de conclusão, quando houver, ou o período da turma.

#### Scenario: Alteração pela liderança
- **WHEN** um auxiliar registra uma inscrição ao editar uma pessoa da célula da sessão
- **THEN** a inscrição passa a constar na ficha dessa pessoa.

#### Scenario: Alteração pela Secretaria
- **WHEN** a Secretaria registra uma inscrição ao editar uma pessoa no detalhe da célula
- **THEN** a inscrição passa a constar na ficha dessa pessoa.

#### Scenario: Consulta de aula
- **WHEN** a liderança consulta a frequência de uma aula na ficha
- **THEN** pode verificar presença e justificativa, mas não lançar frequência.
