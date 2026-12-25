# Controle de acesso

## MODIFIED Requirements

### Requirement: [Perfis] Permissões por perfil

O sistema MUST permitir o acesso a uma área quando pelo menos um perfil da conta a autorizar, inclusive no acesso direto.

- Somente líder e auxiliar têm acesso à Central da célula, Membros, Organograma, Encontros e Multiplicação.
- Somente Secretaria e Administrador da Igreja têm acesso à gestão de células, à gestão de grupos, com o organograma da igreja, e à deliberação das multiplicações, em todas as células e grupos.
- O perfil Membro, isoladamente, não concede essas permissões.

#### Scenario: Permissões acumuladas
- **WHEN** uma pessoa com os perfis Líder e Secretaria consulta o detalhe de uma célula
- **THEN** o perfil Secretaria autoriza a consulta, independentemente da ordem dos perfis.

#### Scenario: Liderança sem permissão administrativa
- **WHEN** um líder ou auxiliar sem perfil Secretaria nem Administrador da Igreja tenta acessar a gestão de células ou de grupos
- **THEN** o sistema recusa o acesso.

#### Scenario: Secretaria sem perfil de liderança
- **WHEN** uma pessoa apenas com o perfil Secretaria tenta abrir a Central da célula pelo endereço
- **THEN** a Central não é exibida e ela é levada à gestão de células.

#### Scenario: Administrador da Igreja
- **WHEN** um Administrador da Igreja acessa as solicitações de multiplicação
- **THEN** ele pode aprová-las ou rejeitá-las.

### Requirement: [Perfis] Verificação nas operações da Secretaria

O sistema MUST conferir `[Perfis] Permissões por perfil` em cada consulta e alteração da gestão de células, da gestão de grupos e da deliberação de multiplicações, inclusive em operações diretas.

#### Scenario: Operação sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a transferência de um membro
- **THEN** o sistema recusa a operação e nenhum vínculo muda.

#### Scenario: Movimentação de grupo sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a movimentação de um grupo
- **THEN** o sistema recusa a operação e a hierarquia não muda.
