# Controle de acesso

## Purpose

Distinguir a identidade da conta, as permissões de cada perfil e a célula sob responsabilidade da liderança.

## Requirements

### Requirement: Autenticação e sessão

O sistema MUST exigir uma sessão autenticada para acessar as áreas privadas.

- Cadastro e entrada por e-mail ou telefone com senha, com Google como alternativa.
- A senha de cadastro exige pelo menos seis caracteres.
- A Central da célula é o destino inicial da sessão, inclusive após cadastro com autenticação imediata. O acesso ainda depende do perfil.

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

- Líder e auxiliar têm acesso à Central da célula, Membros, Organograma, Encontros e Multiplicação.
- Somente o líder tem acesso à gestão de células da Secretaria, inclusive aos detalhes de cada célula.
- O perfil Membro, isoladamente, não concede essas permissões.

#### Scenario: Permissões acumuladas
- **WHEN** uma pessoa com os perfis Auxiliar e Líder consulta o detalhe de uma célula
- **THEN** o perfil Líder autoriza a consulta, independentemente da ordem dos perfis.

#### Scenario: Auxiliar sem perfil de líder
- **WHEN** um auxiliar sem perfil de líder tenta acessar a gestão de Células
- **THEN** o sistema recusa o acesso.

### Requirement: Célula da sessão

O sistema SHALL determinar a célula da sessão pelo vínculo ativo de liderança. O perfil autoriza a área, mas não define a célula.

#### Scenario: Liderança com vínculo ativo
- **WHEN** um líder ou auxiliar com vínculo ativo de liderança consulta uma área compartilhada
- **THEN** os dados apresentados correspondem à célula desse vínculo.

#### Scenario: Perfil autorizado sem vínculo de liderança
- **WHEN** a pessoa acessa uma área compartilhada sem célula na sessão
- **THEN** a área pode abrir, mas não apresenta dados de célula e informa a ausência de vínculo.

## Limitações atuais

- O recorte das áreas por perfil e célula não garante a mesma verificação nas operações de dados. Com exceção da atualização do perfil próprio, as operações documentadas usam o identificador informado sem conferir perfil ou célula da sessão.
- Salvar o perfil próprio limpa o cônjuge já registrado, mesmo sem permitir sua edição.
- O perfil registra “Casado(a)”, mas a edição pela liderança só aceita “Casado” para habilitar o cônjuge.
