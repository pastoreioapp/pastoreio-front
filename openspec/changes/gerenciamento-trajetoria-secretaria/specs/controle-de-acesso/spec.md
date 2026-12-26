# Spec Delta

## MODIFIED Requirements

### Requirement: [Perfis] Escopo do papel Secretaria

O papel Secretaria MUST conceder acesso completo às funcionalidades e telas do módulo de Secretaria. Sem outro papel que autorize outra área, esse acesso fica restrito a esse módulo.

#### Scenario: Secretaria em todas as áreas do módulo
- **WHEN** uma pessoa apenas com o papel Secretaria acessa a gestão de células, a gestão de grupos, a gestão da trajetória, as solicitações de multiplicação e a gestão de usuários
- **THEN** o sistema autoriza as cinco áreas.

#### Scenario: Secretaria sem acesso à célula
- **WHEN** uma pessoa apenas com o papel Secretaria tenta abrir Membros ou Encontros pelo endereço
- **THEN** o sistema recusa o acesso.

### Requirement: [Perfis] Permissões por perfil

O sistema MUST permitir o acesso a uma área quando pelo menos um perfil da conta a autorizar, inclusive no acesso direto.

- Somente líder e auxiliar têm acesso à Central da célula, Membros, Organograma, Encontros e Multiplicação.
- Somente Secretaria e Administrador da Igreja têm acesso à gestão de células, grupos e organograma da igreja, trajetória e usuários e à deliberação das multiplicações, em todas as células e grupos.
- O perfil Membro, isoladamente, não concede essas permissões.

#### Scenario: Permissões acumuladas
- **WHEN** uma pessoa com os perfis Líder e Secretaria consulta o detalhe de uma célula
- **THEN** o perfil Secretaria autoriza a consulta, independentemente da ordem dos perfis.

#### Scenario: Liderança sem permissão administrativa
- **WHEN** um líder ou auxiliar sem perfil Secretaria nem Administrador da Igreja tenta acessar a gestão de células, de grupos ou da trajetória
- **THEN** o sistema recusa o acesso.

#### Scenario: Secretaria sem perfil de liderança
- **WHEN** uma pessoa apenas com o perfil Secretaria tenta abrir a Central da célula pelo endereço
- **THEN** a Central não é exibida e ela é levada à gestão de células.

#### Scenario: Administrador da Igreja
- **WHEN** um Administrador da Igreja acessa as solicitações de multiplicação
- **THEN** ele pode aprová-las ou rejeitá-las.

#### Scenario: Secretaria na gestão de usuários
- **WHEN** uma pessoa apenas com o perfil Secretaria acessa a gestão de usuários
- **THEN** ela consulta as contas e pode cadastrar, atualizar, ativar, inativar e atribuir papéis.

#### Scenario: Liderança sem gestão de usuários
- **WHEN** um líder ou auxiliar sem perfil Secretaria nem Administrador da Igreja tenta acessar a gestão de usuários
- **THEN** o sistema recusa o acesso.

### Requirement: [Perfis] Verificação nas operações da Secretaria

O sistema MUST conferir `[Perfis] Permissões por perfil` em cada consulta e alteração da gestão de células, da gestão de grupos, da gestão da trajetória, da deliberação de multiplicações e da gestão de usuários, inclusive em operações diretas.

#### Scenario: Operação sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a transferência de um membro
- **THEN** o sistema recusa a operação e nenhum vínculo muda.

#### Scenario: Movimentação de grupo sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a movimentação de um grupo
- **THEN** o sistema recusa a operação e a hierarquia não muda.

#### Scenario: Alteração de papéis sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a atribuição do papel Secretaria a uma conta
- **THEN** o sistema recusa a operação e os papéis da conta não mudam.

#### Scenario: Alteração da trajetória sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a exclusão de um passo
- **THEN** o sistema recusa a operação e a trajetória não muda.
