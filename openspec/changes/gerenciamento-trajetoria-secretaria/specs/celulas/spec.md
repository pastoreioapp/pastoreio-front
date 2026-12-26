# Spec Delta

## MODIFIED Requirements

### Requirement: [Trajetória] Progressão entre fases

O líder e o auxiliar SHALL registrar o progresso no cadastro ou na edição da pessoa em Membros. A ficha permite apenas consultar a trajetória definida em `secretaria: [Trajetória] Fases e passos`, com o progresso por fase.

- A data de conclusão identifica um passo concluído, conforme `[Trajetória] Registro das conclusões`.
- Os passos podem ser marcados em qualquer ordem, mesmo com fases anteriores incompletas.
- Passos sem fase constam à parte, depois das fases. Fase sem passos não consta.

#### Scenario: Avanço entre fases
- **WHEN** a pessoa conclui o último passo pendente de uma fase
- **THEN** a fase consta como concluída e as demais mantêm o próprio progresso.

#### Scenario: Fase anterior incompleta
- **GIVEN** uma pessoa com passos pendentes na primeira fase
- **WHEN** a liderança marca um passo da terceira fase
- **THEN** o passo consta como concluído e os da primeira fase continuam pendentes.

#### Scenario: Passo sem fase no cadastro
- **GIVEN** que a trajetória tem um passo sem fase
- **WHEN** a liderança cadastra uma pessoa e marca esse passo
- **THEN** ele consta como concluído na ficha, fora das fases.

### Requirement: [Trajetória] Registro das conclusões

O sistema MUST alterar só as conclusões dos passos marcados ou desmarcados naquele cadastro ou edição. Passo marcado recebe a data do dia; desmarcado, perde a conclusão. As demais mantêm a data original.

- Alterar um passo já excluído não tem efeito nem impede salvar os demais dados. Vale `secretaria: [Trajetória] Exclusão de passo`.
- Se a trajetória não tiver passos ou não carregar, o sistema informa a situação.

#### Scenario: Trajetória indisponível durante a edição
- **GIVEN** que não foi possível carregar a trajetória da pessoa
- **WHEN** a liderança salva outras alterações cadastrais
- **THEN** as conclusões anteriores permanecem intactas.

#### Scenario: Edição sem mudança na trajetória
- **WHEN** a liderança altera só o telefone de uma pessoa com passos concluídos
- **THEN** todas as conclusões permanecem com as datas originais.

#### Scenario: Desmarcação de um passo
- **WHEN** a liderança desmarca um dos passos concluídos e salva
- **THEN** só a conclusão desse passo é retirada.

#### Scenario: Passo excluído durante a edição
- **GIVEN** a liderança com a edição de uma pessoa aberta
- **WHEN** a Secretaria exclui um passo e, depois, a liderança salva a edição com esse passo marcado
- **THEN** os demais dados são salvos e o passo excluído não recebe conclusão.

#### Scenario: Trajetória sem passos
- **WHEN** a liderança abre o cadastro e a trajetória não tem passos
- **THEN** o sistema informa que não há passos e permite cadastrar a pessoa.
