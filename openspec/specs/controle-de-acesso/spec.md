# Controle de acesso

## Purpose

Distinguir a identidade da conta, as permissões de cada perfil e a célula sob responsabilidade da liderança.

## Requirements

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

### Requirement: Recuperação da conta

A recuperação de senha MUST ocorrer por e-mail, mesmo para quem entra por telefone. A resposta ao pedido não revela se o endereço está cadastrado.

#### Scenario: Redefinição autorizada
- **WHEN** a pessoa define uma nova senha com sessão de recuperação válida
- **THEN** a nova senha substitui a anterior.

#### Scenario: Link inválido ou expirado
- **WHEN** a pessoa tenta redefinir a senha sem sessão de recuperação válida
- **THEN** o sistema recusa a alteração e permite solicitar outro link.

### Requirement: Identidade da conta

Ao autenticar, o sistema SHALL usar os perfis da conta e o cadastro de membro já associado, se houver.

- Na ausência de perfil válido, atribuir e gravar o perfil Membro.
- Criar uma conta ou entrar no sistema não cria um cadastro de membro.
- O primeiro perfil identifica a pessoa no perfil próprio, mas não limita suas permissões.

#### Scenario: Primeira entrada sem cadastro ou perfil
- **WHEN** uma conta sem perfil nem cadastro associado inicia uma sessão
- **THEN** ela recebe o perfil Membro e permanece sem cadastro de membro.

### Requirement: Atualização pelo perfil próprio

O sistema MUST exigir sessão autenticada para atualizar o perfil próprio. Ao salvar, atualiza os dados pessoais do cadastro ligado à conta ou cria um cadastro ativo ligado a ela.

- A pessoa pode atualizar identificação, contato, endereço, nascimento, estado civil e informação sobre filhos.
- A credencial de entrada, o ministério, o discipulado e o cônjuge não são editáveis pelo perfil.

#### Scenario: Primeiro registro pelo perfil
- **WHEN** uma pessoa autenticada sem cadastro associado salva seu perfil
- **THEN** o sistema cria um cadastro ativo vinculado à conta.

#### Scenario: Atualização sem sessão
- **WHEN** uma pessoa sem sessão tenta atualizar o perfil
- **THEN** o sistema recusa a alteração.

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

### Requirement: Célula da sessão

O sistema SHALL determinar a célula da sessão pelo vínculo ativo de liderança. O perfil autoriza a área, mas não define a célula.

#### Scenario: Liderança com vínculo ativo
- **WHEN** um líder ou auxiliar com vínculo ativo de liderança consulta uma área compartilhada
- **THEN** os dados apresentados correspondem à célula desse vínculo.

#### Scenario: Perfil autorizado sem vínculo de liderança
- **WHEN** a pessoa acessa uma área compartilhada sem célula na sessão
- **THEN** a área pode abrir, mas não apresenta dados de célula e informa a ausência de vínculo.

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

## Limitações atuais

- O recorte das áreas por perfil e célula não garante a mesma verificação nas operações de dados. Com exceção da atualização do perfil próprio, as operações documentadas usam o identificador informado sem conferir perfil ou célula da sessão.
- Salvar o perfil próprio limpa o cônjuge já registrado, mesmo sem permitir sua edição.
- O perfil registra “Casado(a)”, mas a edição pela liderança só aceita “Casado” para habilitar o cônjuge.
