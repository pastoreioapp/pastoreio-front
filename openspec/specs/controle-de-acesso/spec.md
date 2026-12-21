# Controle de acesso

## Purpose

Controlar conta, entrada, recuperação de senha, perfil próprio, identidade da sessão, célula da sessão e quais telas o líder e o auxiliar podem ver e abrir.

## Requirements

### Requirement: Área privada exige sessão
O sistema SHALL exigir sessão autenticada para abrir as áreas privadas. Sem sessão, MUST encaminhar a pessoa para a tela de entrada.

#### Scenario: Visitante abre a Central
- **GIVEN** nenhuma sessão autenticada
- **WHEN** a pessoa abre a Central da célula
- **THEN** o sistema encaminha para a tela de entrada

#### Scenario: Visitante abre Membros
- **GIVEN** nenhuma sessão autenticada
- **WHEN** a pessoa abre Membros
- **THEN** o sistema encaminha para a tela de entrada

### Requirement: Cadastro de conta
O sistema SHALL permitir cadastrar conta com e-mail ou telefone, nome, sobrenome e senha. A senha MUST ter pelo menos 6 caracteres.

#### Scenario: Visitante abre o cadastro
- **GIVEN** nenhuma sessão autenticada
- **WHEN** a pessoa abre o cadastro
- **THEN** o sistema oferece registrar com e-mail, registrar com telefone ou continuar com Google

#### Scenario: Cadastro com sessão imediata
- **GIVEN** visitante que conclui o cadastro e recebe sessão
- **WHEN** o cadastro é aceito
- **THEN** o sistema abre a Central da célula

### Requirement: Entrada com e-mail ou telefone
O sistema SHALL permitir entrar com e-mail e senha ou com telefone e senha.

#### Scenario: Líder entra com e-mail
- **GIVEN** líder sem sessão
- **WHEN** a entrada com e-mail e senha é aceita
- **THEN** o sistema abre a Central da célula

#### Scenario: Visitante escolhe telefone
- **GIVEN** nenhuma sessão autenticada
- **WHEN** a pessoa escolhe entrar com telefone
- **THEN** o sistema pede telefone e senha

### Requirement: Continuar com Google
O sistema SHALL oferecer continuar com Google na entrada e no cadastro.

#### Scenario: Visitante vê Google na entrada
- **GIVEN** nenhuma sessão autenticada
- **WHEN** a tela de entrada é apresentada
- **THEN** aparece Continuar com Google

#### Scenario: Visitante vê Google no cadastro
- **GIVEN** nenhuma sessão autenticada
- **WHEN** a tela de cadastro é apresentada
- **THEN** aparece Continuar com Google

### Requirement: Recusa de entrada inválida
O sistema SHALL recusar a entrada com credencial inválida e MUST informar que o usuário ou a senha estão incorretos.

#### Scenario: Credencial inválida
- **GIVEN** visitante na tela de entrada
- **WHEN** a credencial é recusada
- **THEN** a pessoa permanece na entrada
- **AND** o sistema informa que usuário e/ou senha estão incorretos

### Requirement: Recuperação de senha por e-mail
O sistema SHALL pedir um e-mail para recuperar a senha e MUST informar que, se o endereço estiver cadastrado, as instruções serão enviadas. A recuperação por telefone não faz parte deste fluxo.

#### Scenario: Pedido de recuperação
- **GIVEN** visitante na recuperação de senha
- **WHEN** um e-mail válido é enviado
- **THEN** o sistema informa que, se o endereço estiver cadastrado, a pessoa receberá as instruções

#### Scenario: Recuperação a partir do login por telefone
- **GIVEN** visitante no login por telefone
- **WHEN** a pessoa pede recuperação
- **THEN** o sistema abre o mesmo formulário de e-mail

### Requirement: Redefinição de senha
O sistema SHALL permitir definir nova senha quando houver sessão de recuperação. Sem essa sessão, MUST recusar o link. Depois de redefinir, a tela MUST pedir para ir ao login. Se a sessão continuar autenticada, o sistema MUST encaminhar quem abre o login para a Central da célula.

#### Scenario: Link sem sessão
- **GIVEN** nenhuma sessão de recuperação
- **WHEN** a pessoa abre a redefinição de senha
- **THEN** o sistema informa que o link é inválido ou expirou
- **AND** oferece solicitar um novo link

#### Scenario: Sucesso da redefinição com sessão ainda ativa
- **GIVEN** pessoa que redefiniu a senha e permanece autenticada
- **WHEN** a tela de sucesso oferece ir ao login
- **AND** a pessoa abre o login
- **THEN** o sistema encaminha para a Central da célula

### Requirement: Encerrar a sessão
O sistema SHALL encerrar a sessão quando a pessoa autenticada escolher sair e MUST levá-la à tela de entrada.

#### Scenario: Líder sai
- **GIVEN** líder autenticado
- **WHEN** a pessoa escolhe sair
- **THEN** o sistema abre a tela de entrada
- **AND** a Central volta a exigir autenticação

### Requirement: Pessoa autenticada não permanece no login nem no cadastro
O sistema SHALL encaminhar para a Central da célula quem já tem sessão e abre login ou cadastro.

#### Scenario: Líder autenticado abre o login
- **GIVEN** líder autenticado
- **WHEN** a pessoa abre a tela de entrada
- **THEN** o sistema abre a Central da célula

#### Scenario: Líder autenticado abre o cadastro
- **GIVEN** líder autenticado
- **WHEN** a pessoa abre o cadastro
- **THEN** o sistema abre a Central da célula

### Requirement: Raiz leva à Central
O sistema SHALL encaminhar a raiz do aplicativo para a Central da célula.

#### Scenario: Visitante abre a raiz
- **GIVEN** nenhuma sessão autenticada
- **WHEN** a pessoa abre a raiz
- **THEN** o sistema encaminha para a Central
- **AND** em seguida exige autenticação

### Requirement: Consultar o perfil próprio
O sistema SHALL mostrar, no perfil próprio, nome, rótulo do perfil, contato, endereço, nascimento, estado civil, filhos e ministério.

#### Scenario: Líder abre o perfil
- **GIVEN** líder autenticado
- **WHEN** a pessoa abre o perfil
- **THEN** o sistema apresenta os dados do próprio perfil
- **AND** mostra o rótulo do perfil de acesso

### Requirement: Editar o perfil próprio
O sistema SHALL permitir abrir a edição dos dados pessoais do próprio perfil e escolher uma foto.

#### Scenario: Líder entra no modo edição
- **GIVEN** líder autenticado no perfil
- **WHEN** a pessoa escolhe editar
- **THEN** o sistema apresenta os campos editáveis do perfil
- **AND** permite escolher uma foto

### Requirement: Credencial e ministério somente leitura no perfil
O sistema SHALL impedir, no perfil próprio, a troca da credencial de login e a edição de ministério.

#### Scenario: Conta de e-mail edita o perfil
- **GIVEN** líder autenticado com login por e-mail
- **WHEN** o perfil entra em edição
- **THEN** o e-mail permanece bloqueado
- **AND** o ministério permanece bloqueado

#### Scenario: Conta de telefone edita o perfil
- **GIVEN** pessoa autenticada com login por telefone
- **WHEN** o perfil entra em edição
- **THEN** o telefone permanece bloqueado
- **AND** o ministério permanece bloqueado

### Requirement: Menu do líder e do auxiliar
O sistema SHALL exibir no menu, para o líder e para o auxiliar, Central da célula, Membros, Organograma, Encontros e Multiplicação.

#### Scenario: Menu do líder
- **GIVEN** líder autenticado
- **WHEN** o menu principal é apresentado
- **THEN** aparecem Central da célula, Membros, Organograma, Encontros e Multiplicação

#### Scenario: Menu do auxiliar
- **GIVEN** auxiliar autenticado
- **WHEN** o menu principal é apresentado
- **THEN** aparecem as mesmas cinco áreas do líder

### Requirement: Abertura das áreas do líder e do auxiliar
O sistema SHALL permitir que líder e auxiliar abram Central da célula, Membros, Organograma, Encontros e Multiplicação.

#### Scenario: Auxiliar abre a Central
- **GIVEN** auxiliar autenticado
- **WHEN** a pessoa abre a Central da célula
- **THEN** a Central é apresentada

#### Scenario: Auxiliar abre Multiplicação
- **GIVEN** auxiliar autenticado
- **WHEN** a pessoa abre Multiplicação
- **THEN** a área de Multiplicação é apresentada

#### Scenario: Líder abre Membros
- **GIVEN** líder autenticado
- **WHEN** a pessoa abre Membros
- **THEN** a área de Membros é apresentada

### Requirement: Destino depois de entrar
O sistema SHALL encaminhar para a Central da célula quem conclui a entrada, inclusive o auxiliar.

#### Scenario: Auxiliar autentica
- **GIVEN** auxiliar sem sessão
- **WHEN** a entrada é concluída
- **THEN** o sistema abre a Central da célula

### Requirement: Recusa de área sem permissão
O sistema SHALL recusar a abertura de uma área quando a pessoa autenticada não tiver o perfil exigido e MUST informar que não há permissão.

#### Scenario: Membro autenticado abre a Central
- **GIVEN** pessoa autenticada sem perfil de líder nem de auxiliar
- **WHEN** a pessoa abre a Central da célula
- **THEN** o sistema recusa o acesso
- **AND** informa que a pessoa não tem permissão para acessar a página

#### Scenario: Auxiliar abre Células
- **GIVEN** auxiliar autenticado sem perfil de líder
- **WHEN** a pessoa abre a área Células
- **THEN** o sistema recusa o acesso
- **AND** informa que a pessoa não tem permissão para acessar a página

### Requirement: Área Células restrita ao líder
O sistema SHALL exibir e permitir a abertura da área Células, inclusive o detalhe de uma célula, somente para o líder.

#### Scenario: Menu do líder inclui Células
- **GIVEN** líder autenticado
- **WHEN** o menu principal é apresentado
- **THEN** aparece Células

#### Scenario: Menu do auxiliar omite Células
- **GIVEN** auxiliar autenticado sem perfil de líder
- **WHEN** o menu principal é apresentado
- **THEN** não aparece Células

#### Scenario: Líder abre Células
- **GIVEN** líder autenticado
- **WHEN** a pessoa abre a área Células
- **THEN** a área de Células é apresentada

### Requirement: Identidade da sessão
O sistema SHALL, depois de autenticar, montar a identidade da sessão com o perfil de acesso, o cadastro de membro quando existir e a célula de liderança quando houver vínculo ativo.

#### Scenario: Líder autenticado abre a Central
- **GIVEN** líder autenticado com cadastro ligado à conta e vínculo ativo de liderança
- **WHEN** a Central da célula é apresentada
- **THEN** o sistema mostra o panorama da célula dessa sessão

### Requirement: Perfil padrão Membro
O sistema SHALL atribuir o perfil Membro quando a conta autenticada ainda não tiver perfil de acesso gravado.

#### Scenario: Primeira sessão sem perfil
- **GIVEN** conta autenticada sem perfil de acesso útil
- **WHEN** a identidade da sessão é montada
- **THEN** o sistema grava e usa o perfil Membro

#### Scenario: Conta só com perfil Membro
- **GIVEN** pessoa autenticada somente com perfil Membro
- **WHEN** a pessoa abre a Central da célula
- **THEN** o sistema recusa o acesso
- **AND** informa que a pessoa não tem permissão para acessar a página

### Requirement: Localizar o cadastro no login
O sistema SHALL localizar o cadastro de membro ligado à conta autenticada. O login MUST NOT criar esse cadastro.

#### Scenario: Líder com cadastro ligado
- **GIVEN** líder autenticado cuja conta já está ligada a um cadastro de membro
- **WHEN** a identidade da sessão é montada
- **THEN** o sistema usa os dados desse cadastro

#### Scenario: Login sem criar cadastro
- **GIVEN** conta autenticada
- **WHEN** a entrada é concluída
- **THEN** o sistema não cria cadastro de membro nesse momento

### Requirement: Perfil de acesso e célula da sessão
O sistema SHALL decidir o menu e a abertura da página pelo perfil de acesso. A célula da sessão MUST vir do vínculo ativo de liderança.

#### Scenario: Líder com perfil e vínculo de liderança
- **GIVEN** líder autenticado
- **WHEN** o menu e a Central são apresentados
- **THEN** o menu segue o perfil de líder
- **AND** os dados carregados são os da célula de liderança da sessão

### Requirement: Dados da célula da sessão
O sistema SHALL carregar os dados da célula quando a sessão tiver célula de liderança. Sem essa célula, MUST informar que nenhuma célula vinculada foi encontrada e MUST NOT carregar esses dados.

#### Scenario: Líder com célula
- **GIVEN** líder autenticado com célula de liderança na sessão
- **WHEN** a pessoa abre Central da célula, Membros, Organograma, Encontros ou Multiplicação
- **THEN** o sistema carrega os dados dessa célula

#### Scenario: Área aberta sem célula de liderança
- **GIVEN** sessão com perfil permitido para a área
- **AND** a sessão não tem célula de liderança
- **WHEN** a pessoa abre a área
- **THEN** a página pode abrir
- **AND** os dados da célula não são carregados
- **AND** a tela informa que nenhuma célula vinculada foi encontrada

### Requirement: Operações de dados e célula da sessão
As telas da célula SHALL carregar os dados da célula da sessão. A atualização do perfil próprio MUST exigir sessão autenticada. No código atual, as demais operações de dados usam o identificador recebido e não conferem o perfil nem a célula da sessão.

#### Scenario: Tela do líder usa a célula da sessão
- **GIVEN** líder autenticado com célula de liderança
- **WHEN** a Central da célula ou Membros é apresentada
- **THEN** o sistema carrega os dados da célula dessa sessão

#### Scenario: Atualizar o perfil próprio sem sessão
- **GIVEN** nenhuma sessão autenticada
- **WHEN** há tentativa de atualizar o perfil próprio
- **THEN** o sistema recusa a atualização

### Requirement: Vários perfis na mesma conta
O sistema SHALL autorizar o menu e a página quando qualquer perfil da conta coincidir com os perfis da área. O perfil próprio MUST mostrar o rótulo do primeiro perfil da lista.

#### Scenario: Conta com líder e auxiliar
- **GIVEN** sessão cujos perfis incluem líder e auxiliar
- **WHEN** a pessoa abre a Central da célula
- **THEN** a abertura é permitida

#### Scenario: Rótulo do primeiro perfil
- **GIVEN** pessoa autenticada
- **WHEN** o perfil próprio é apresentado
- **THEN** o sistema mostra o rótulo do primeiro perfil da lista
