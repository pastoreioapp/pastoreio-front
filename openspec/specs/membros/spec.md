# Membros

## Purpose

Delimitar o acompanhamento individual na célula e as regras de progresso na trajetória e de consulta ao histórico pastoral.

## Requirements

### Requirement: Pessoas acompanhadas pela célula

Em Membros, líder e auxiliar SHALL consultar as mesmas pessoas e ter as mesmas ações na ficha. O vínculo ativo com a célula da sessão determina a inclusão, independentemente da situação cadastral.

- Inclui líderes, auxiliares, membros e visitantes.
- A ficha reúne dados pessoais, familiares, ministeriais, discipulado, trajetória, cursos e histórico pastoral.

#### Scenario: Cadastro inativo com vínculo ativo
- **WHEN** a liderança consulta uma pessoa com cadastro inativo e vínculo ativo na célula
- **THEN** a ficha continua disponível.

#### Scenario: Pessoa fora da célula
- **WHEN** um atalho indica uma pessoa ausente do conjunto de vínculos ativos da célula da sessão
- **THEN** Membros não abre a ficha indicada.

### Requirement: Progressão na trajetória

O líder e o auxiliar SHALL registrar o progresso no cadastro ou na edição da pessoa. A ficha permite apenas consultar a trajetória ativa, inclusive passos sem grupo e progresso por grupo.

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
