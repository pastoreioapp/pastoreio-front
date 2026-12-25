# Controle de acesso

## Purpose

Distinguir a identidade da conta, as permissões de cada perfil e a célula sob responsabilidade da liderança.

## Requirements

### Requirement: [Conta] Atualização do perfil próprio

Ao salvar o perfil próprio, o sistema MUST atualizar o cadastro ligado à conta autenticada ou criar um cadastro ativo ligado a ela.

- A pessoa pode atualizar identificação, contato, endereço, nascimento, estado civil e informação sobre filhos.
- A credencial de entrada, o ministério, o discipulado e o cônjuge não são editáveis pelo perfil.

#### Scenario: Primeiro registro pelo perfil
- **WHEN** uma pessoa autenticada sem cadastro associado salva seu perfil
- **THEN** o sistema cria um cadastro ativo vinculado à conta.

#### Scenario: Atualização sem sessão
- **WHEN** uma pessoa sem sessão tenta atualizar o perfil
- **THEN** o sistema recusa a alteração.

### Requirement: [Conta] Autenticação e sessão

O sistema MUST exigir uma sessão autenticada para acessar as áreas privadas.

- Cadastro e entrada por e-mail ou telefone com senha, com Google como alternativa.
- A senha de cadastro exige pelo menos seis caracteres.
- Cadastro com autenticação imediata também inicia a sessão.
- Conta inativa não inicia sessão, conforme `[Usuários] Status de acesso`.

#### Scenario: Entrada com credenciais válidas
- **WHEN** um auxiliar se autentica por telefone e senha
- **THEN** ele acessa a Central da célula.

#### Scenario: Sessão encerrada
- **WHEN** a pessoa tenta retornar a uma área privada depois de sair
- **THEN** o sistema exige nova autenticação.

#### Scenario: Conta inativa
- **WHEN** uma pessoa com conta inativa tenta autenticar-se com credenciais válidas
- **THEN** o sistema recusa a entrada e nenhuma sessão é iniciada.

### Requirement: [Conta] Identidade da conta

Ao autenticar, o sistema SHALL usar os perfis da conta e o cadastro de membro já associado, se houver.

- Na ausência de perfil válido, atribuir e gravar o perfil Membro.
- Criar uma conta ou entrar no sistema não cria um cadastro de membro.
- O primeiro perfil identifica a pessoa no perfil próprio, mas não limita suas permissões.
- O cadastro pela Secretaria grava os papéis informados e não aplica o perfil Membro por omissão, conforme `[Usuários] Cadastro de conta`.

#### Scenario: Primeira entrada sem cadastro ou perfil
- **WHEN** uma conta sem perfil nem cadastro associado inicia uma sessão
- **THEN** ela recebe o perfil Membro e permanece sem cadastro de membro.

#### Scenario: Conta cadastrada pela Secretaria
- **WHEN** a Secretaria cadastra uma conta só com o papel Secretaria e essa pessoa entra
- **THEN** a sessão usa o papel Secretaria e a conta permanece sem cadastro de membro.

### Requirement: [Conta] Recuperação de senha

A recuperação de senha MUST ocorrer por e-mail, mesmo para quem entra por telefone. A resposta ao pedido não revela se o endereço está cadastrado.

#### Scenario: Redefinição autorizada
- **WHEN** a pessoa define uma nova senha com sessão de recuperação válida
- **THEN** a nova senha substitui a anterior.

#### Scenario: Link inválido ou expirado
- **WHEN** a pessoa tenta redefinir a senha sem sessão de recuperação válida
- **THEN** o sistema recusa a alteração e permite solicitar outro link.

### Requirement: [Perfis] Escopo do papel Secretaria

O papel Secretaria MUST conceder acesso completo às funcionalidades e telas do módulo de Secretaria. Sem outro papel que autorize outra área, esse acesso fica restrito a esse módulo.

#### Scenario: Secretaria em todas as áreas do módulo
- **WHEN** uma pessoa apenas com o papel Secretaria acessa a gestão de células, a gestão de grupos, as solicitações de multiplicação e a gestão de usuários
- **THEN** o sistema autoriza as quatro áreas.

#### Scenario: Secretaria sem acesso à célula
- **WHEN** uma pessoa apenas com o papel Secretaria tenta abrir Membros ou Encontros pelo endereço
- **THEN** o sistema recusa o acesso.

### Requirement: [Perfis] Permissões por perfil

O sistema MUST permitir o acesso a uma área quando pelo menos um perfil da conta a autorizar, inclusive no acesso direto.

- Somente líder e auxiliar têm acesso à Central da célula, Membros, Organograma, Encontros e Multiplicação.
- Somente Secretaria e Administrador da Igreja têm acesso à gestão de células, de grupos com o organograma da igreja, de usuários e à deliberação das multiplicações, em todas as células e grupos.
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

#### Scenario: Secretaria na gestão de usuários
- **WHEN** uma pessoa apenas com o perfil Secretaria acessa a gestão de usuários
- **THEN** ela consulta as contas e pode cadastrar, atualizar, ativar, inativar e atribuir papéis.

#### Scenario: Liderança sem gestão de usuários
- **WHEN** um líder ou auxiliar sem perfil Secretaria nem Administrador da Igreja tenta acessar a gestão de usuários
- **THEN** o sistema recusa o acesso.

### Requirement: [Perfis] Tela inicial por perfil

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

### Requirement: [Perfis] Verificação nas operações da Secretaria

O sistema MUST conferir `[Perfis] Permissões por perfil` em cada consulta e alteração da gestão de células, da gestão de grupos, da deliberação de multiplicações e da gestão de usuários, inclusive em operações diretas.

#### Scenario: Operação sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a transferência de um membro
- **THEN** o sistema recusa a operação e nenhum vínculo muda.

#### Scenario: Movimentação de grupo sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a movimentação de um grupo
- **THEN** o sistema recusa a operação e a hierarquia não muda.

#### Scenario: Alteração de papéis sem permissão
- **WHEN** uma pessoa apenas com o perfil Líder aciona diretamente a atribuição do papel Secretaria a uma conta
- **THEN** o sistema recusa a operação e os papéis da conta não mudam.

### Requirement: [Sessão] Célula da sessão

O sistema SHALL determinar a célula da sessão pelo vínculo ativo de líder ou auxiliar, conforme `celulas: [Vínculos] Vínculo ativo`. O perfil autoriza a área, mas não define a célula.

#### Scenario: Liderança com vínculo ativo
- **WHEN** um líder ou auxiliar com vínculo ativo de liderança consulta uma área compartilhada
- **THEN** os dados apresentados correspondem à célula desse vínculo.

#### Scenario: Perfil autorizado sem vínculo de liderança
- **WHEN** a pessoa acessa uma área compartilhada sem célula na sessão
- **THEN** a área pode abrir, mas não apresenta dados de célula e informa a ausência de vínculo.

### Requirement: [Usuários] Atribuição de papéis

Secretaria e Administrador da Igreja SHALL associar, alterar ou revogar, em conta de outra pessoa, os papéis Secretaria, Líder de Célula, Auxiliar e Membro. A conta pode acumular esses papéis. Administrador da Igreja e Administrador do Sistema não são atribuídos nem revogados nesta gestão.

- Valem `[Usuários] Continuidade da gestão` e `[Usuários] Obrigatoriedade de papel`.
- O papel da conta não altera o vínculo na célula, conforme `[Usuários] Independência do vínculo na célula`.

#### Scenario: Acúmulo de papéis
- **WHEN** a Secretaria atribui o papel Secretaria a uma conta que já é Líder de Célula
- **THEN** a conta passa a ter os dois papéis.

#### Scenario: Revogação de um papel
- **WHEN** a Secretaria revoga o papel Auxiliar de uma conta que também é Membro
- **THEN** a conta permanece ativa só com o papel Membro.

#### Scenario: Papel administrativo preservado
- **GIVEN** uma conta que já tem o papel Administrador da Igreja
- **WHEN** a Secretaria altera os papéis atribuíveis dessa conta
- **THEN** o papel Administrador da Igreja permanece.

#### Scenario: Tentativa de atribuir papel administrativo
- **WHEN** a Secretaria tenta atribuir Administrador da Igreja ou Administrador do Sistema
- **THEN** o sistema recusa e os papéis da conta não mudam.

### Requirement: [Usuários] Atualização da conta

Secretaria e Administrador da Igreja SHALL atualizar a identificação e o contato de acesso de outra conta. Essa atualização não altera o cadastro de membro associado nem redefine a senha da pessoa.

#### Scenario: Atualização sem cadastro de membro
- **GIVEN** uma conta sem cadastro de membro associado
- **WHEN** a Secretaria atualiza o nome e o contato de acesso dessa conta
- **THEN** a conta passa a refletir os novos dados e continua sem cadastro de membro.

#### Scenario: Cadastro de membro preservado
- **GIVEN** uma conta ligada a um cadastro de membro
- **WHEN** a Secretaria atualiza o contato de acesso da conta
- **THEN** o cadastro de membro permanece como estava.

### Requirement: [Usuários] Cadastro de conta

Secretaria e Administrador da Igreja SHALL cadastrar conta ativa com credencial de entrada e ao menos um papel de `[Usuários] Atribuição de papéis`. O cadastro não cria cadastro de membro. O autocadastro público permanece e segue `[Conta] Identidade da conta`.

#### Scenario: Cadastro com papel Secretaria
- **WHEN** a Secretaria cadastra uma conta com o papel Secretaria
- **THEN** a conta nasce ativa com esse papel e sem cadastro de membro.

#### Scenario: Cadastro sem papel
- **WHEN** a Secretaria tenta cadastrar uma conta sem papel
- **THEN** o sistema recusa o cadastro.

#### Scenario: Autocadastro continua
- **WHEN** uma pessoa cria a própria conta pelo cadastro público
- **THEN** a conta recebe o papel Membro, conforme `[Conta] Identidade da conta`.

### Requirement: [Usuários] Consulta de contas

Secretaria e Administrador da Igreja SHALL consultar as contas, inclusive as inativas, com os papéis e o status de acesso de cada uma.

#### Scenario: Conta inativa na consulta
- **WHEN** a Secretaria consulta as contas e existe uma conta inativa
- **THEN** essa conta aparece com o status inativo e os papéis que tinha.

#### Scenario: Consulta sem permissão
- **WHEN** um líder sem papel Secretaria nem Administrador da Igreja tenta consultar as contas
- **THEN** o sistema recusa a consulta.

### Requirement: [Usuários] Continuidade da gestão

O sistema MUST recusar que a pessoa autenticada inative a própria conta ou altere os próprios papéis. Também MUST recusar operação que deixe a igreja sem conta ativa com papel Secretaria ou Administrador da Igreja.

#### Scenario: Inativação da própria conta
- **WHEN** a Secretaria tenta inativar a própria conta
- **THEN** o sistema recusa e a conta permanece ativa.

#### Scenario: Alteração dos próprios papéis
- **WHEN** a Secretaria tenta revogar o próprio papel Secretaria
- **THEN** o sistema recusa e os papéis permanecem.

#### Scenario: Última conta gestora
- **GIVEN** uma única conta ativa com papel Secretaria e nenhuma conta ativa com Administrador da Igreja
- **WHEN** alguém tenta inativar essa conta ou retirar-lhe o papel Secretaria
- **THEN** o sistema recusa e a gestão de usuários continua possível.

### Requirement: [Usuários] Independência do vínculo na célula

Atribuir, alterar ou revogar Líder de Célula ou Auxiliar MUST NOT criar, alterar nem encerrar vínculo na célula. Vale `[Sessão] Célula da sessão`.

#### Scenario: Papel de líder sem vínculo
- **WHEN** a Secretaria atribui Líder de Célula a uma conta sem vínculo de liderança
- **THEN** a conta recebe o papel e nenhum vínculo de célula é criado.

#### Scenario: Revogação com vínculo ativo
- **GIVEN** uma pessoa com papel Líder de Célula e vínculo ativo de líder
- **WHEN** a Secretaria revoga o papel Líder de Célula
- **THEN** o papel sai da conta e o vínculo na célula permanece.

### Requirement: [Usuários] Obrigatoriedade de papel

Toda conta ativa MUST ter ao menos um papel. O sistema MUST recusar ativar conta sem papel e recusar retirar o último papel de conta ativa. Conta inativa pode permanecer sem papel.

#### Scenario: Retirada do último papel
- **WHEN** a Secretaria tenta revogar o único papel de uma conta ativa
- **THEN** o sistema recusa e a conta permanece com esse papel.

#### Scenario: Reativação sem papel
- **GIVEN** uma conta inativa sem papel
- **WHEN** a Secretaria tenta reativá-la sem atribuir papel
- **THEN** o sistema recusa e a conta permanece inativa.

#### Scenario: Conta inativa sem papel
- **WHEN** a Secretaria inativa uma conta e em seguida revoga todos os papéis dela
- **THEN** a conta permanece inativa e sem papel.

### Requirement: [Usuários] Status de acesso

Toda conta MUST estar ativa ou inativa. Secretaria e Administrador da Igreja SHALL ativar ou inativar conta de outra pessoa. Conta inativa não inicia sessão. A inativação preserva o registro e os papéis.

#### Scenario: Inativação de outra conta
- **WHEN** a Secretaria inativa a conta de outra pessoa
- **THEN** a conta fica inativa, o registro permanece e os papéis são preservados.

#### Scenario: Reativação
- **GIVEN** uma conta inativa com ao menos um papel
- **WHEN** a Secretaria a reativa
- **THEN** a conta volta a ativa com os mesmos papéis.

## Limitações atuais

- Fora da atualização do perfil próprio e das operações da Secretaria, as operações de dados usam o identificador informado sem conferir perfil ou célula da sessão.
- Salvar o perfil próprio limpa o cônjuge já registrado, mesmo sem permitir sua edição.
- O perfil registra “Casado(a)”, mas a edição pela liderança só aceita “Casado” para habilitar o cônjuge.
