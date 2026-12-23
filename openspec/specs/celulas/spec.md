# Células

## Purpose

Definir como líder e auxiliar mantêm os cadastros e vínculos das pessoas, registram encontros, conduzem multiplicações e acompanham a saúde pastoral da célula.

## Requirements

### Requirement: Cadastro de pessoas pela liderança

O sistema SHALL permitir que líder e auxiliar cadastrem e editem pessoas em Membros no âmbito da célula da sessão. O líder também pode fazê-lo no detalhe da célula consultada.

- A edição abrange qualquer papel, inclusive líder e auxiliar.
- A manutenção cadastral não permite excluir, inativar ou reativar a pessoa.

#### Scenario: Edição de liderança
- **WHEN** um auxiliar atualiza o ministério do líder da sua célula em Membros
- **THEN** o cadastro do líder passa a refletir o novo ministério.

#### Scenario: Cadastro sem célula na sessão
- **WHEN** um líder ou auxiliar acessa Membros sem célula na sessão
- **THEN** não pode iniciar o cadastro nessa área.

### Requirement: Cadastro independente da conta

Toda pessoa cadastrada pela liderança MUST iniciar com cadastro ativo e sem conta vinculada. A edição preserva a associação existente.

- Coincidência de nome ou e-mail não impede outro cadastro.
- Não há associação manual de conta a cadastro preexistente nem associação automática por e-mail.

#### Scenario: Conta posterior ao cadastro
- **GIVEN** uma pessoa cadastrada pela liderança sem conta vinculada
- **WHEN** alguém entra com uma conta de mesmo e-mail
- **THEN** o cadastro anterior permanece sem conta.

### Requirement: Dados necessários para a manutenção cadastral

O cadastro pela liderança MUST exigir nome, nascimento, e-mail, telefone, endereço, cargo e ministério. Na edição, apenas o nome continua obrigatório. Quando informado, o e-mail precisa ser válido.

#### Scenario: Atualização de cadastro incompleto
- **WHEN** a liderança corrige o nome de uma pessoa sem data de nascimento registrada
- **THEN** a ausência dessa data não impede a correção.

### Requirement: Dados ministeriais e familiares

A liderança SHALL administrar o ministério e as relações de discipulado no cadastro da pessoa.

- Ministérios: Louvor, Paz Kids, Mídia, Atmosfera e Intercessão. O padrão é Nenhum.
- Discipulador e discípulo são textos livres, sem exigência de vínculo com outro cadastro.
- O cadastro começa com estado civil solteiro e sem filhos. Só pessoas casadas admitem indicação de cônjuge.

#### Scenario: Discipulador sem cadastro
- **WHEN** a liderança informa o nome de um discipulador não cadastrado
- **THEN** a relação consta na ficha sem criar outra pessoa.

### Requirement: Vínculo e papel na célula

O sistema MUST considerar ativo o vínculo sem exclusão nem data de saída, inclusive para a liderança.

- O cadastro em Membros vincula a pessoa à célula da sessão. No detalhe de uma célula, vale a célula consultada. Sem célula informada, não há vínculo.
- Papéis iniciais: auxiliar, membro ou visitante. O padrão é membro.
- Na edição, líder só é opção para quem já ocupa o papel. Um papel inválido é tratado como membro.

#### Scenario: Alteração de papel em vínculo encerrado
- **WHEN** a liderança tenta alterar o papel de alguém que já saiu da célula
- **THEN** o sistema recusa a alteração.

### Requirement: Exclusividade de liderança

Quem lidera ativamente uma célula MUST permanecer impedido de assumir qualquer vínculo em outra. A restrição inclui a promoção a líder em outra célula, mas não impede manter a liderança da própria célula.

#### Scenario: Tentativa de ingresso em outro papel
- **GIVEN** uma pessoa que lidera uma célula
- **WHEN** a liderança tenta vinculá-la como visitante em outra
- **THEN** o sistema recusa o vínculo.

### Requirement: Desvínculo da célula

A liderança SHALL desvincular apenas membros e visitantes mediante confirmação. O encerramento preserva o cadastro e o histórico do vínculo.

#### Scenario: Saída confirmada
- **WHEN** a liderança confirma a saída de um visitante
- **THEN** ele deixa de integrar o conjunto de vínculos ativos da célula.

#### Scenario: Tentativa de desvincular liderança
- **WHEN** alguém tenta desvincular um líder ou auxiliar pelo mesmo processo
- **THEN** o vínculo permanece ativo.

### Requirement: Participantes do organograma, da multiplicação e da atenção pastoral

O organograma, a seleção para multiplicação e a avaliação de atenção pastoral MUST considerar membros e visitantes da célula da sessão, sem líderes nem auxiliares.

#### Scenario: Auxiliar no organograma
- **WHEN** a liderança consulta o organograma de uma célula com auxiliares e visitantes
- **THEN** os visitantes integram o organograma, mas os auxiliares não.

### Requirement: Encontros da célula

Líder e auxiliar SHALL consultar e registrar encontros da célula da sessão. O registro exige tema, data, horário, local, anfitrião e preletor. Pode incluir supervisão, conversões e observações.

- O último encontro é o de data mais recente.
- O lançamento de frequência pela Central considera a semana ISO atual.

#### Scenario: Lançamento semanal
- **WHEN** a liderança inicia o lançamento pela Central
- **THEN** retoma a frequência do encontro da semana ou inicia um encontro se não houver registro na semana.

#### Scenario: Registro sem célula
- **WHEN** um líder ou auxiliar tenta salvar um encontro sem célula na sessão
- **THEN** o sistema recusa o registro.

### Requirement: Frequência na data do encontro

A frequência MUST considerar as pessoas vinculadas na data do encontro, inclusive a liderança. Cada participante começa com falta e pode receber presença, falta justificada ou falta.

#### Scenario: Saída posterior ao encontro
- **WHEN** a liderança lança a frequência de um encontro anterior à saída de uma pessoa então vinculada
- **THEN** essa pessoa participa da chamada.

#### Scenario: Justificativa ausente
- **WHEN** a liderança marca uma falta como justificada sem informar o motivo
- **THEN** o encontro não é salvo.

### Requirement: Frequências vinculadas ao encontro

Líder e auxiliar SHALL poder corrigir o encontro e suas frequências a partir dos registros existentes. A edição preserva justificativas mantidas, atualiza os participantes e retira da consulta os que saíram da chamada.

#### Scenario: Exclusão confirmada
- **WHEN** a liderança confirma a exclusão permanente do encontro
- **THEN** o encontro e todas as suas frequências deixam de constar nas consultas da célula.

### Requirement: Planejamento da multiplicação

Líder e auxiliar SHALL planejar a multiplicação da célula da sessão. O registro começa em planejamento e exige nome da nova célula, ao menos um participante e um líder entre os selecionados. Data e observações são opcionais.

- Somente em planejamento é possível editar a proposta ou enviá-la para análise.
- O envio muda o estado para em análise. A aplicação não oferece a autorização.

#### Scenario: Líder fora da seleção
- **WHEN** a liderança tenta criar um planejamento sem indicar um dos participantes como líder
- **THEN** o sistema recusa a criação.

#### Scenario: Planejamento enviado
- **WHEN** a liderança envia o planejamento para análise
- **THEN** a proposta deixa de admitir edição e novo envio.

### Requirement: Finalização da multiplicação

Somente uma multiplicação autorizada MUST admitir finalização pelo líder ou auxiliar. A célula de destino nasce ativa com o nome planejado ou, na ausência dele, “Nova celula”.

#### Scenario: Multiplicação autorizada
- **WHEN** a liderança finaliza uma multiplicação autorizada
- **THEN** o sistema cria a célula de destino e marca a multiplicação como finalizada
- **AND** preserva os vínculos da célula de origem.

#### Scenario: Multiplicação sem autorização
- **WHEN** a multiplicação está em planejamento ou em análise
- **THEN** a liderança não pode finalizá-la.

### Requirement: Exclusão da multiplicação

Líder e auxiliar SHALL poder excluir definitivamente uma multiplicação da célula da sessão em qualquer estado, mediante confirmação.

#### Scenario: Exclusão após a finalização
- **WHEN** a liderança exclui uma multiplicação que já gerou uma célula
- **THEN** a célula de destino deixa de constar entre as células ativas.

### Requirement: Desempenho de presença

A Central SHALL considerar até os cinco encontros mais recentes da célula da sessão. O último fornece os totais de presenças, faltas justificadas e faltas não justificadas. Sem frequência registrada, os três totais são zero.

#### Scenario: Histórico suficiente para tendência
- **WHEN** há pelo menos três encontros no período considerado
- **THEN** a tendência compara a média dos dois mais recentes com a dos demais.

### Requirement: Classificação de atenção pastoral

A Central MUST avaliar faltas consecutivas não justificadas nos últimos seis encontros e dias sem pastoreio. Sem encontros, ninguém é destacado.

- Crítico: 4 faltas ou 90 dias.
- Alerta: 3 faltas ou 60 dias.
- Observação: 2 faltas ou 30 dias.
- Um encontro sem registro de frequência para a pessoa conta como falta.

#### Scenario: Interrupção da sequência
- **WHEN** uma pessoa com faltas consecutivas tem falta justificada no encontro mais recente
- **THEN** a justificativa interrompe a sequência de faltas.

### Requirement: Metas vigentes

A Central SHALL consultar as metas já registradas cujo período inclua a data atual no fuso de São Paulo. O progresso compara o valor alcançado ao esperado e tem limite de 100%.

#### Scenario: Meta superada
- **WHEN** a célula alcança 12 de uma meta de 10
- **THEN** o valor alcançado permanece 12 e o progresso é 100%.

### Requirement: Índice de saúde da célula

A Central MUST calcular a saúde com pesos de 50% para presença, 30% para pastoreio e 20% para metas.

- Sem frequência no último encontro ou sem metas vigentes, o respectivo pilar vale 100.
- O pastoreio usa como denominador o total de frequências do último encontro. Cada pessoa em estado crítico reduz o numerador.
- Faixas: florescendo a partir de 85, saudável de 70 até abaixo de 85, atenção de 50 até abaixo de 70 e crítica abaixo de 50.

#### Scenario: Limite entre faixas
- **WHEN** a saúde da célula atinge exatamente 70 pontos
- **THEN** a classificação é saudável.

## Limitação atual

- O organograma, a seleção para multiplicação e a atenção pastoral podem incluir pessoas com data de saída registrada.
