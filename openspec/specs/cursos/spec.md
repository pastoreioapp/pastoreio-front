# Cursos

## Purpose

Definir a elegibilidade das turmas e o ciclo das inscrições de cada pessoa, independentemente da trajetória e da célula.

## Requirements

### Requirement: [Cursos] Conclusão de curso

A conclusão MUST exigir uma data, mesmo que fora do período da turma. Cancelar a conclusão preserva a situação anterior.

#### Scenario: Retorno ao curso
- **WHEN** a liderança altera uma inscrição de Concluído para Em andamento
- **THEN** a inscrição permanece visível sem data de conclusão.

### Requirement: [Cursos] Elegibilidade das turmas

O catálogo MUST incluir turmas não excluídas de cursos existentes e não excluídos, independentemente da classificação EMP, da atividade do curso ou da situação da turma.

- Inscrições de cursos ou turmas excluídos não aparecem na ficha.
- A edição inclui inscrições visíveis mesmo quando a turma não consta no catálogo.

#### Scenario: Curso inativo
- **WHEN** a liderança consulta as turmas de um curso inativo, mas não excluído
- **THEN** as turmas não excluídas continuam disponíveis para inscrição.

### Requirement: [Cursos] Gestão de inscrições

A liderança e a Secretaria SHALL gerir inscrições no cadastro e na edição da pessoa, nos respectivos escopos de `celulas: [Membros] Cadastro pela liderança` e `secretaria: [Membros] Cadastro pela Secretaria`.

- A gestão de inscrições não inclui criar ou editar cursos e turmas.
- Na ficha, as inscrições são apenas para consulta, pela data de conclusão ou, na falta dela, pelo período da turma. Para frequências, vale `celulas: [Membros] Histórico individual`.

#### Scenario: Alteração pela liderança
- **WHEN** um auxiliar registra uma inscrição ao editar uma pessoa da célula da sessão
- **THEN** a inscrição passa a constar na ficha dessa pessoa.

#### Scenario: Alteração pela Secretaria
- **WHEN** a Secretaria registra uma inscrição ao editar uma pessoa no detalhe da célula
- **THEN** a inscrição passa a constar na ficha dessa pessoa.

### Requirement: [Cursos] Independência da trajetória e da célula

As inscrições MUST permanecer associadas à pessoa após o desvínculo da célula. Inscrever a pessoa não conclui passos de trajetória, e concluir passos não gera inscrições.

#### Scenario: Curso homônimo na trajetória
- **WHEN** a liderança conclui um passo com o nome de um curso
- **THEN** as inscrições da pessoa permanecem inalteradas.

### Requirement: [Cursos] Inscrição em turma

O sistema SHALL controlar a situação por pessoa e turma ao salvar o cadastro, inclusive para várias turmas do mesmo curso.

- Em andamento ou Concluído cria, atualiza ou restabelece a inscrição.
- Não iniciado é o padrão. Não cria inscrição e retira a existente da ficha, sem histórico consultável de retiradas.
- Uma situação ausente ou desconhecida é interpretada na consulta como Não iniciado.

#### Scenario: Retirada de apenas uma inscrição
- **GIVEN** uma pessoa inscrita em duas turmas do mesmo curso
- **WHEN** a liderança salva uma delas como Não iniciado
- **THEN** apenas a outra inscrição permanece visível.

## Limitação atual

Se o catálogo carregar, mas a consulta das inscrições falhar, salvar a edição sem remarcar as turmas pode retirar da ficha inscrições anteriores.
