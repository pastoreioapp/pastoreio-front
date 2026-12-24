# Spec Delta

## MODIFIED Requirements

### Requirement: Autenticação e sessão

O sistema MUST exigir uma sessão autenticada para acessar as áreas privadas.

- Cadastro e entrada por e-mail ou telefone com senha, com Google como alternativa.
- A senha de cadastro exige pelo menos seis caracteres.
- Cadastro com autenticação imediata também inicia a sessão.

#### Scenario: Entrada com credenciais válidas
- **WHEN** um auxiliar se autentica por telefone e senha
- **THEN** ele acessa a Central da célula.

#### Scenario: Sessão encerrada
- **WHEN** a pessoa tenta retornar a uma área privada depois de sair
- **THEN** o sistema exige nova autenticação.

### Requirement: Permissões por perfil

O sistema MUST permitir o acesso a uma área quando pelo menos um perfil da conta a autorizar, inclusive no acesso direto.

- Somente líder e auxiliar têm acesso à Central da célula, Membros, Organograma, Encontros e Multiplicação.
- Somente Secretaria e Administrador da Igreja têm acesso à gestão de células e à deliberação das multiplicações, em todas as células.
- O perfil Membro, isoladamente, não concede essas permissões.

#### Scenario: Permissões acumuladas
- **WHEN** uma pessoa com os perfis Líder e Secretaria consulta o detalhe de uma célula
- **THEN** o perfil Secretaria autoriza a consulta, independentemente da ordem dos perfis.

#### Scenario: Auxiliar sem perfil de líder
- **WHEN** um auxiliar sem perfil de líder tenta acessar a gestão de Células
- **THEN** o sistema recusa o acesso.

#### Scenario: Líder sem perfil de Secretaria
- **WHEN** um líder sem perfil Secretaria nem Administrador da Igreja tenta acessar a gestão de células
- **THEN** o sistema recusa o acesso.

#### Scenario: Secretaria sem perfil de liderança
- **WHEN** uma pessoa apenas com o perfil Secretaria tenta abrir a Central da célula pelo endereço
- **THEN** a Central não é exibida e ela é levada à gestão de células.

#### Scenario: Administrador da Igreja
- **WHEN** um Administrador da Igreja acessa as solicitações de multiplicação
- **THEN** ele pode aprová-las ou rejeitá-las.

## ADDED Requirements

### Requirement: Tela inicial por perfil

O sistema MUST definir a tela inicial da sessão conforme os perfis da conta.

- Com perfil Líder ou Auxiliar, mesmo acumulado com outros, inicia na Central da célula.
- Sem esses perfis, Secretaria e Administrador da Igreja iniciam na gestão de células.
- Apenas com o perfil Membro, inclusive logo após criar a conta, a pessoa recebe o aviso de acesso não autorizado.

#### Scenario: Entrada da Secretaria
- **WHEN** uma pessoa apenas com o perfil Secretaria se autentica
- **THEN** ela acessa a gestão de células, sem passar por uma recusa de acesso.

#### Scenario: Entrada de membro
- **WHEN** uma pessoa apenas com o perfil Membro se autentica
- **THEN** ela não vê a Central da célula e é avisada de que não tem acesso.

#### Scenario: Líder que também é da Secretaria
- **WHEN** uma pessoa com os perfis Líder e Secretaria se autentica
- **THEN** ela inicia na Central da célula e também pode acessar a gestão de células.

### Requirement: Verificação de perfil nas operações da Secretaria

O sistema MUST conferir o perfil da conta em cada consulta e alteração da gestão de células e da deliberação de multiplicações, mesmo quando a operação não parte da tela correspondente.

#### Scenario: Operação sem permissão
- **WHEN** um líder sem perfil Secretaria aciona diretamente a transferência de um membro
- **THEN** o sistema recusa a operação e nenhum vínculo muda.
