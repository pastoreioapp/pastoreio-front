# Secretaria

## Purpose

Cadastrar e editar a pessoa, gravar o cadastro novo como ativo e sem conta, e persistir no cadastro os dados pessoais salvos pelo perfil da conta.

## Requirements

### Requirement: Cadastro da pessoa nas telas atuais
O sistema SHALL oferecer o cadastro e a edição da pessoa em Membros, para o líder e o auxiliar, e no detalhe da célula, para o líder. O menu MUST NOT oferecer área própria de Secretaria. Abrir Secretaria MUST informar que a página não foi encontrada.

#### Scenario: Menu sem área de Secretaria
- **GIVEN** líder ou auxiliar autenticado
- **WHEN** o menu principal é apresentado
- **THEN** não aparece área de Secretaria
- **AND** aparecem as áreas já previstas para o perfil

#### Scenario: Abrir Secretaria
- **GIVEN** pessoa autenticada
- **WHEN** a pessoa abre Secretaria
- **THEN** o sistema informa que a página não foi encontrada

#### Scenario: Líder abre o cadastro em Membros
- **GIVEN** líder autenticado com a lista de Membros carregada
- **WHEN** a pessoa escolhe registrar
- **THEN** o sistema abre o formulário Novo membro
- **AND** oferece as abas Dados, Trajetória e Cursos

#### Scenario: Líder abre o cadastro no detalhe da célula
- **GIVEN** líder no detalhe de uma célula
- **WHEN** a pessoa escolhe Cadastrar Novo Membro
- **THEN** o sistema abre o mesmo formulário Novo membro

#### Scenario: Auxiliar no cadastro de Membros
- **GIVEN** auxiliar autenticado com a lista de Membros carregada
- **WHEN** a pessoa escolhe registrar
- **THEN** o sistema abre o formulário Novo membro

### Requirement: Informar ausência de célula no cadastro de Membros
Quando Membros não tiver célula na sessão, a tela SHALL informar que nenhuma célula vinculada foi encontrada para o usuário logado. O formulário de cadastro MUST NOT ser oferecido nesse caso.

#### Scenario: Membros sem célula na sessão
- **GIVEN** líder ou auxiliar autenticado sem célula na sessão
- **WHEN** a pessoa abre Membros
- **THEN** o sistema informa que nenhuma célula vinculada foi encontrada para o usuário logado
- **AND** o formulário de cadastro não é oferecido

### Requirement: Cadastrar a pessoa
O líder e o auxiliar SHALL cadastrar a pessoa pelo formulário Novo membro. O envio MUST exigir nome, data de nascimento, e-mail, telefone, endereço, cargo e ministério. Estado civil, cônjuge, filhos, discipulador e discípulo MUST poder ficar em branco. Depois do sucesso, MUST informar que o membro foi salvo. O cadastro MUST nascer sem conta ligada. Papel, trajetória e inscrição MUST permanecer nas capabilities responsáveis.

#### Scenario: Cadastro com os campos exigidos
- **GIVEN** formulário Novo membro com nome, nascimento, e-mail, telefone, endereço, cargo e ministério
- **WHEN** a pessoa salva
- **THEN** o sistema informa que o membro foi salvo com sucesso
- **AND** o cadastro da pessoa fica gravado

#### Scenario: Cancelar o cadastro
- **GIVEN** formulário Novo membro aberto
- **WHEN** a pessoa cancela
- **THEN** o formulário fecha
- **AND** nenhum cadastro novo é gravado

#### Scenario: Cadastro sem recusa de pessoa já existente
- **GIVEN** formulário Novo membro com os campos exigidos
- **WHEN** a pessoa salva com e-mail ou nome já usados em outro cadastro
- **THEN** o sistema não recusa o cadastro só por essa coincidência

### Requirement: Recusar cadastro incompleto
No cadastro novo, o sistema SHALL recusar o envio sem nome, data de nascimento, e-mail, telefone, endereço, cargo ou ministério. E-mail em formato inválido MUST ser recusado. A recusa MUST informar o campo obrigatório ou que o e-mail é inválido.

#### Scenario: Cadastro sem nome
- **GIVEN** formulário Novo membro
- **WHEN** a pessoa tenta salvar sem informar o nome
- **THEN** o sistema informa que o campo Nome é obrigatório
- **AND** o cadastro não é gravado

#### Scenario: Cadastro sem outro campo exigido
- **GIVEN** formulário Novo membro com nome preenchido
- **WHEN** falta data de nascimento, e-mail, telefone, endereço, cargo ou ministério
- **THEN** o sistema informa que o campo correspondente é obrigatório
- **AND** o cadastro não é gravado

#### Scenario: Cadastro com e-mail inválido
- **GIVEN** formulário Novo membro com os demais campos exigidos
- **WHEN** a pessoa informa um e-mail em formato inválido e tenta salvar
- **THEN** o sistema informa que o e-mail é inválido
- **AND** o cadastro não é gravado

### Requirement: Campos e valores iniciais do cadastro
O formulário SHALL iniciar cargo como membro, ministério como Nenhum, estado civil como Solteiro(a) e filhos como Não. Ministério MUST oferecer Nenhum, Louvor, Paz Kids, Mídia, Atmosfera e Intercessão. Cônjuge MUST ficar disponível somente quando o estado civil gravado for Casado. Discipulador e discípulo MUST ser texto livre. O formulário MUST NOT oferecer situação do cadastro nem ligação com conta.

#### Scenario: Valores iniciais do cadastro novo
- **GIVEN** formulário Novo membro recém-aberto
- **WHEN** a aba Dados é apresentada
- **THEN** o cargo inicial é membro
- **AND** o ministério inicial é Nenhum
- **AND** o estado civil inicial é Solteiro(a)
- **AND** filhos inicia como Não
- **AND** o cônjuge permanece indisponível

#### Scenario: Ministérios oferecidos
- **GIVEN** formulário de cadastro ou edição aberto
- **WHEN** o campo Ministério é aberto
- **THEN** as opções são Nenhum, Louvor, Paz Kids, Mídia, Atmosfera e Intercessão

#### Scenario: Cônjuge só para casado
- **GIVEN** formulário com estado civil diferente de Casado
- **WHEN** a aba Dados é apresentada
- **THEN** o cônjuge permanece indisponível
- **AND** o texto informa que o campo é habilitado somente quando o estado civil for Casado(a)

#### Scenario: Cônjuge habilitado
- **GIVEN** formulário com estado civil Casado
- **WHEN** a aba Dados é apresentada
- **THEN** o cônjuge fica disponível para preenchimento

### Requirement: Editar o cadastro da pessoa
O líder e o auxiliar SHALL editar a pessoa pelo formulário Editar membro, com os dados já apresentados. A edição MUST permitir alterar nome, contato, nascimento, endereço, ministério, discipulador, discípulo, estado civil, cônjuge e filhos. Ministério MUST permanecer editável neste formulário. Depois do sucesso, MUST informar que o membro foi atualizado. A edição MUST NOT alterar a ligação com a conta. No detalhe da célula, o líder MUST abrir a mesma edição pelo lápis da lista ou pela ficha.

#### Scenario: Editar a partir da ficha em Membros
- **GIVEN** ficha aberta em Membros
- **WHEN** a pessoa escolhe Editar
- **THEN** o sistema abre o formulário Editar membro com os dados da pessoa

#### Scenario: Editar a partir do detalhe da célula
- **GIVEN** líder no detalhe de uma célula
- **WHEN** a pessoa escolhe o lápis de um membro da lista
- **THEN** o sistema abre o formulário Editar membro com os dados da pessoa

#### Scenario: Salvar a edição
- **GIVEN** formulário Editar membro com nome preenchido
- **WHEN** a pessoa altera os dados e salva
- **THEN** o sistema informa que o membro foi atualizado com sucesso

#### Scenario: Ministério editável no formulário de membros
- **GIVEN** formulário Editar membro
- **WHEN** a aba Dados é apresentada
- **THEN** o ministério pode ser alterado

#### Scenario: Cancelar a edição
- **GIVEN** formulário Editar membro aberto
- **WHEN** a pessoa cancela
- **THEN** o formulário fecha
- **AND** os dados da pessoa permanecem como estavam

### Requirement: Recusar edição sem nome ou com e-mail inválido
Na edição, o sistema SHALL recusar o envio sem nome. E-mail preenchido em formato inválido MUST ser recusado. Os demais campos exigidos no cadastro novo MUST deixar de ser obrigatórios nesse envio.

#### Scenario: Edição sem nome
- **GIVEN** formulário Editar membro
- **WHEN** a pessoa apaga o nome e tenta salvar
- **THEN** o sistema informa que o campo Nome é obrigatório
- **AND** a alteração não é gravada

#### Scenario: Edição com e-mail inválido
- **GIVEN** formulário Editar membro com nome preenchido
- **WHEN** a pessoa informa um e-mail em formato inválido e tenta salvar
- **THEN** o sistema informa que o e-mail é inválido
- **AND** a alteração não é gravada

#### Scenario: Edição sem os demais campos da criação
- **GIVEN** formulário Editar membro com nome preenchido
- **WHEN** nascimento, telefone, endereço ou ministério ficam em branco e a pessoa salva
- **THEN** o envio não é recusado só por esses campos vazios

### Requirement: Cadastro novo nasce ativo
O cadastro criado pela tela SHALL nascer ativo. A primeira gravação do perfil, quando ainda não houver cadastro ligado à conta, MUST também criar o cadastro como ativo. O formulário de membros MUST NOT oferecer situação do cadastro. A tela MUST NOT oferecer inativar ou reativar o cadastro.

#### Scenario: Cadastro novo pela tela
- **GIVEN** cadastro novo aceito pelo formulário de membros
- **WHEN** a pessoa é gravada
- **THEN** o cadastro nasce ativo

#### Scenario: Formulário sem situação
- **GIVEN** formulário Novo membro ou Editar membro
- **WHEN** a aba Dados é apresentada
- **THEN** não aparece campo de situação do cadastro
- **AND** não aparece ação para inativar ou reativar o cadastro

### Requirement: Cadastro da tela sem conta
O cadastro pela tela de membros SHALL gravar a pessoa sem conta ligada. A edição por esse formulário MUST NOT ligar o cadastro a uma conta. Criar conta MUST NOT criar o cadastro da pessoa nesse momento. A localização do cadastro no login MUST permanecer no controle de acesso.

#### Scenario: Cadastro novo sem conta
- **GIVEN** cadastro novo aceito pelo formulário de membros
- **WHEN** a pessoa é gravada
- **THEN** o cadastro fica sem conta ligada

#### Scenario: Edição sem ligar conta
- **GIVEN** cadastro já existente aberto na edição
- **WHEN** a pessoa salva a edição
- **THEN** a ligação com a conta permanece como estava

### Requirement: Sem associação de conta a cadastro existente
O sistema MUST NOT oferecer tela para associar uma conta existente a um cadastro de pessoa já existente. Não MUST haver busca por e-mail para ligar a conta a um cadastro anterior.

#### Scenario: Sem tela de associação
- **GIVEN** líder ou auxiliar autenticado
- **WHEN** a pessoa usa o Pastoreio
- **THEN** não aparece tela para escolher conta e cadastro e associá-los

#### Scenario: Pessoa cadastrada pela tela e conta posterior
- **GIVEN** pessoa cadastrada pela tela, ainda sem conta ligada
- **WHEN** essa pessoa depois entra com uma conta
- **THEN** o login não liga essa conta ao cadastro anterior só pelo e-mail

### Requirement: Gravar o cadastro a partir do perfil
Ao salvar o perfil próprio, o sistema SHALL gravar no cadastro ligado à conta o nome, o contato, o endereço, o nascimento, o estado civil e os filhos. Se ainda não existir cadastro ligado à conta, MUST criar um cadastro novo ativo ligado a essa conta. Sem sessão, MUST recusar a atualização. Ministério, discipulador, discípulo e cônjuge MUST NOT ser editados nesse diálogo.

#### Scenario: Salvar o perfil com cadastro já ligado
- **GIVEN** pessoa autenticada com cadastro ligado à conta
- **WHEN** a pessoa salva o perfil
- **THEN** os dados pessoais do perfil passam a constar nesse cadastro
- **AND** o sistema informa que os dados foram salvos com sucesso

#### Scenario: Salvar o perfil sem cadastro ligado
- **GIVEN** conta autenticada sem cadastro ligado
- **WHEN** a pessoa salva o perfil
- **THEN** o sistema cria um cadastro novo ativo ligado a essa conta

#### Scenario: Atualizar o perfil sem sessão
- **GIVEN** nenhuma sessão autenticada
- **WHEN** há tentativa de atualizar o perfil próprio
- **THEN** o sistema recusa a atualização

#### Scenario: Diálogo sem cônjuge
- **GIVEN** perfil próprio em edição
- **WHEN** os campos são apresentados
- **THEN** não aparece campo de cônjuge

### Requirement: Vocabulário e ministério no perfil e no cadastro
O perfil SHALL oferecer estado civil Solteiro(a), Casado(a), Divorciado(a) e Viúvo(a), e filhos Sim ou Não, e MUST gravar esses mesmos rótulos. O formulário de membros MUST gravar estado civil sem o sufixo e filhos Não sem acento. Ministério no perfil MUST permanecer bloqueado com o texto Gerenciado pela secretaria da igreja. No formulário de membros, o cônjuge MUST permanecer indisponível quando o estado civil gravado não for exatamente Casado.

#### Scenario: Opções do perfil
- **GIVEN** perfil próprio em edição
- **WHEN** estado civil e filhos são abertos
- **THEN** estado civil oferece Solteiro(a), Casado(a), Divorciado(a) e Viúvo(a)
- **AND** filhos oferece Sim e Não

#### Scenario: Ministério bloqueado no perfil
- **GIVEN** perfil próprio em edição
- **WHEN** o campo Ministério(s) é apresentado
- **THEN** o ministério permanece bloqueado
- **AND** o texto informa que é gerenciado pela secretaria da igreja

#### Scenario: Estado civil gravado pelo perfil na edição de membros
- **GIVEN** cadastro cujo estado civil foi gravado pelo perfil como Casado(a)
- **WHEN** o formulário Editar membro é aberto
- **THEN** o cônjuge permanece indisponível
- **AND** o campo de estado civil não encontra o valor Casado entre as opções gravadas pelo formulário de membros

### Requirement: Salvar o perfil e o cônjuge
No código atual, salvar o perfil SHALL gravar o cônjuge como vazio, porque o diálogo não mantém esse campo. A ficha e o formulário de membros MUST continuar lendo o cônjuge gravado no cadastro.

#### Scenario: Salvar o perfil de pessoa com cônjuge
- **GIVEN** cadastro com cônjuge já gravado
- **WHEN** a pessoa salva o perfil próprio
- **THEN** o cônjuge desse cadastro fica vazio

### Requirement: Gravação do cadastro pelo identificador informado
As gravações de cadastro e edição SHALL usar o identificador recebido. No código atual, essas operações MUST NOT ser descritas como recusando outro identificador: não conferem o perfil nem a célula da sessão.

#### Scenario: Cadastro em Membros usa a célula da sessão na tela
- **GIVEN** líder ou auxiliar com célula na sessão
- **WHEN** a pessoa abre o cadastro em Membros
- **THEN** o formulário é oferecido no recorte dessa célula da sessão

#### Scenario: Edição usa a pessoa aberta na tela
- **GIVEN** ficha ou lista com uma pessoa aberta
- **WHEN** a edição é salva
- **THEN** o sistema grava a alteração dessa pessoa
