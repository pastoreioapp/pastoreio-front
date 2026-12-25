# O que ainda falta no Pastoreio

Três palavras se repetem e precisam ficar claras:

- **Perfil de acesso** é o papel da conta no sistema: membro, líder, auxiliar, secretaria, administrador da igreja ou administrador do sistema. O menu e a abertura das páginas seguem esse perfil.
- **Papel na célula** é a função da pessoa dentro de uma célula: líder, auxiliar, membro ou visitante.
- **Célula da sessão** é a célula que o sistema associa à pessoa depois do login. As telas da célula usam esse dado para carregar pessoas, encontros e indicadores.

Líder e auxiliar já abrem Central da célula, Membros, Organograma, Encontros e Multiplicação. Secretaria e Administrador da Igreja já abrem a gestão de células em `/secretaria/celulas`, a gestão de usuários em `/secretaria/usuarios` e as solicitações de multiplicação em `/secretaria/multiplicacoes`. Esses acessos já foram ajustados e não entram nesta lista.

A gestão de células passou a ser da Secretaria: criar, editar, ativar, inativar e excluir célula; trocar líder; alterar papel; vincular pessoa já cadastrada; transferir membro. A multiplicação é planejada e enviada pelo líder; a Secretaria aprova ou rejeita com motivo. A aprovação cria a célula de destino e move as pessoas escolhidas. O líder não finaliza mais a multiplicação. Em Membros, o líder da célula deixa de aparecer na lista. As operações da Secretaria conferem o perfil no servidor. As operações de Membros e de Multiplicação do líder conferem a liderança da célula da sessão.

## Antes de publicar esta versão

Estes pontos impedem ou condicionam a publicação da gestão de células. Sem eles, o aplicativo novo e o banco hospedado não conversam, ou qualquer conta consegue se dar o perfil da Secretaria.

### Migration em outros bancos

**O que acontece hoje:** o banco hospedado usado nesta entrega já recebeu `migrations/gerenciamento_celulas_secretaria.sql`. O código lê `celulas.status` e `celulas.categoria` e grava o motivo da rejeição da multiplicação.

**O que falta:** em qualquer outro banco, fazer backup, rodar o diagnóstico e só então aplicar a migration.

**Célula com mais de um líder:** a célula 3 tem dois líderes ativos, os membros 2 e 30. Isso é válido, inclusive no caso de casal, e não impede a migration.

**Células ativas sem líder:** 4 (`Celula nova 1`), 5 (`Celula 2`), 6 (`Celula 2`), 10 (`Célula Teste`), 12 (`Teste 01`) e 13 (`Teste 01`). A migration não as inativa. Elas continuam ativas e aparecem como sem líder. A regra de exigir ao menos um líder vale a partir da próxima mudança de status ou de liderança.

**Decisão de produto:** uma célula pode ter vários líderes. Cada pessoa continua líder ou auxiliar de uma única célula. Os conflitos restantes, como a mesma pessoa em duas lideranças, são corrigidos por pessoas.

### Conta comum consegue alterar o próprio perfil

**O que acontece hoje:** o levantamento de 24/12/2026 mostrou que uma conta recém-criada, e também a conta de líder já existente, conseguiram alterar o próprio `profile` em `user_profiles` para Secretaria. As duas alterações de teste foram revertidas. O aplicativo grava essa tabela com a sessão do usuário. Se a conta puder mudar o próprio perfil, qualquer pessoa pode se dar o perfil Secretaria e abrir a gestão de células.

**O que falta:** impedir que a conta altere o próprio `profile` em `user_profiles`.

**Decisão de produto:** o responsável decidiu seguir com o change agora. A restrição de acesso por linha em `user_profiles` fica como pendência antes da publicação.

### Concessão de perfil administrativo continua fora do aplicativo

**O que acontece hoje:** a Secretaria e o Administrador da Igreja cadastram contas e atribuem os papéis Secretaria, Líder de Célula, Auxiliar e Membro em `/secretaria/usuarios`. O cadastro da Secretaria não cria cadastro de membro e não aplica Membro por omissão. O autocadastro público continua gravando Membro. Administrador da Igreja e Administrador do Sistema não são atribuídos nem revogados nessa tela.

**O que falta:** em cada ambiente publicado, manter ao menos uma conta ativa com Administrador da Igreja ou Secretaria. A primeira conta gestora ainda precisa nascer fora da tela, se o ambiente ainda não tiver nenhuma.

**Decisão de produto:** a concessão dos quatro papéis atribuíveis passou a existir na Secretaria. Administrador da Igreja e Administrador do Sistema continuam fora dessa gestão. Virar líder de uma célula não concede o perfil Líder à conta, e o inverso também não altera o vínculo na célula.

### Migration de status da conta em outros bancos

**O que acontece hoje:** o banco hospedado usado nesta entrega já recebeu `migrations/08-gerenciamento_usuarios_secretaria.sql`, com a coluna `user_profiles.ativo`. Conta inativa não inicia sessão.

**O que falta:** em qualquer outro banco, rodar `migrations/diagnostico_usuarios_secretaria.sql`, corrigir contas ativas sem papel se o diagnóstico apontar, configurar `SUPABASE_SERVICE_ROLE_KEY` só no servidor e só então aplicar a migration.

**Decisão de produto:** a chave de serviço não entra em variável `NEXT_PUBLIC_`. A recusa da conta inativa vale na montagem da sessão.

## Já decidido e ainda não feito

### Célula da sessão para membro e auxiliar

**O que acontece hoje:** o produto já definiu que membro e auxiliar também possuem célula. No software, a sessão só recebe célula quando a pessoa tem vínculo ativo de liderança, ou seja, papel de líder ou de auxiliar. O auxiliar já pode receber essa célula de liderança. O membro comum não recebe célula na sessão.

**O que falta:** o membro comum precisa passar a ter a própria célula reconhecida na sessão, do mesmo modo que o produto já definiu.

**Decisão de produto:** a existência da célula do membro e do auxiliar já está decidida. Ainda falta definir o que o membro autenticado deve ver depois de entrar, porque hoje ele não tem área no menu.

## Telas e fluxos ainda incompletos

### Recuperação de senha por código

**O que acontece hoje:** existe a tela `/receber-codigo`, com campo de código, botão Confirmar e link de reenvio. O botão Confirmar só abre a tela de nova senha. O código digitado não é conferido. A recuperação que funciona hoje pede um e-mail e envia um link.

**O que falta:** a tela de código precisa validar o código recebido, recusar código inválido e só então seguir para a nova senha. O reenvio também precisa enviar um código de verdade.

**Decisão de produto:** ainda falta definir se essa tela entra no fluxo vigente de recuperação ou se permanece só como estrutura para um canal futuro.

### Termos de serviço e política de privacidade

**O que acontece hoje:** o cadastro mostra o texto de concordância com Termos de Serviço e Política de Privacidade. A caixa de seleção está desabilitada. Os endereços `/termos` e `/privacidade` não existem.

**O que falta:** as duas páginas com os textos e, se o cadastro exigir aceite, uma caixa que a pessoa consiga marcar e que o sistema registre.

**Decisão de produto:** ainda falta definir se o cadastro exige esse aceite e onde os textos oficiais serão publicados.

### Menu da conta: Ajustes, Tema e Suporte

**O que acontece hoje:** no menu da conta aparecem Perfil, Ajustes, Tema, Suporte e Sair. Perfil e Sair funcionam. Ajustes, Tema e Suporte aparecem desabilitados. O botão de notificações do cabeçalho também está desligado, com a nota de que as notificações ainda não existem.

**O que falta:** cada item precisa de uma tela ou de uma ação real. Enquanto isso não existir, o item continua visível e sem uso.

**Decisão de produto:** ainda falta definir se Ajustes, Tema, Suporte e notificações entram nesta entrega ou se devem sair do menu até existirem.

### Ligar uma conta existente a um cadastro já existente

**O que acontece hoje:** o cadastro feito na tela grava a pessoa sem conta ligada. O login não cria cadastro e não procura um cadastro antigo pelo e-mail. Se a pessoa salvar o próprio perfil e ainda não houver cadastro ligado à conta, o sistema cria um cadastro novo. Não existe tela para escolher uma conta e um cadastro e associá-los.

**O que falta:** um fluxo para ligar a conta de quem já foi cadastrado pela liderança ao cadastro que já existe, sem criar uma segunda pessoa.

**Decisão de produto:** ainda falta definir quem faz essa associação, se a conta pode existir sem cadastro e se salvar o perfil deve continuar criando cadastro novo.

### Atalhos da Central da célula

**O que acontece hoje:** na Central, os atalhos Registrar pastoreio, Marcar acompanhado e Adiar mostram a mensagem de funcionalidade disponível em breve.

**O que falta:** cada atalho precisa abrir o fluxo correspondente, ou sair da Central até existir.

### Registrar acompanhamento pastoral

**O que acontece hoje:** a ficha e a Central conseguem mostrar acompanhamento pastoral que já esteja gravado. A ficha não oferece registro. Os botões de pastoreio da Central estão em breve. O indicador de atenção usa a última data de acompanhamento; sem essa data, a gravidade depende só das faltas.

**O que falta:** um fluxo para registrar o acompanhamento, com os campos que o produto definir, e para esse registro alimentar a ficha e a Central.

**Decisão de produto:** ainda falta definir quem registra, em qual tela e com quais campos.

### Remover a foto do perfil

**O que acontece hoje:** o perfil próprio permite escolher e substituir a foto. Não há ação para remover a foto.

**O que falta:** a remoção da foto, se o produto quiser essa ação.

**Decisão de produto:** ainda falta definir se a pessoa deve poder ficar sem foto.

## Comportamentos incompletos ou inconsistentes

### Operações de dados sem conferir perfil nem célula da sessão

**O que acontece hoje:** as páginas restringem o perfil na tela. A atualização do perfil próprio exige sessão. As operações da Secretaria em células e em multiplicações conferem o perfil Secretaria ou Administrador da Igreja no servidor. Listar candidatos, vincular pessoa existente, alterar papel e desvincular em Membros conferem a liderança da célula da sessão e recusam vínculo de outra célula. Planejar, enviar e excluir multiplicação também conferem essa liderança e recusam registro de outra célula. O cadastro e a edição de membro pela liderança usam a célula da sessão; a Secretaria informa a célula do detalhe.

Ainda restam consultas e gravações que usam o identificador enviado pela tela, sem conferir perfil nem célula da sessão. Entre elas estão as listagens de membros da célula usadas por Encontros, Organograma e pelo detalhe da célula, as operações de encontros e frequências, os indicadores da Central, a trajetória, os cursos e as actions genéricas de listar, obter, criar, atualizar e excluir membro.

**O que falta:** cada consulta e cada gravação restante precisa recusar perfil sem permissão e identificador de outra célula, quando essa for a regra do produto.

**Decisão de produto:** neste change, a recusa das operações da Secretaria e da liderança da célula ficou nas Server Actions. Ainda falta definir o mesmo recorte para as demais operações do aplicativo.

### Proteção de dados no banco

**O que acontece hoje:** neste repositório, as regras de acesso por linha no banco aparecem só para o armazenamento da foto. Essas regras dizem, no próprio banco, quem pode ler ou gravar cada registro. As tabelas de membros, células, encontros, cursos e demais dados de negócio não declaram essas regras nos arquivos de criação do banco deste repositório. O código de membros trata falha de atualização sem linha devolvida como falta de permissão.

O levantamento de 24/12/2026, pela Data API, mostrou leitura anônima de `celulas`, `multiplicacao`, `multiplicacao_membros`, `grupos` e `user_profiles`. Com sessão de uma conta comum, houve leitura de `membros_celula` e gravação em `celulas`, `membros_celula` e `multiplicacao`. O acesso direto às tabelas não passa pelas Server Actions. Os índices de exclusividade da migration seguram duplicidade de vínculo. Perfil, liderança obrigatória e status continuam dependendo das regras do banco.

**O que falta:** deixar explícito se a proteção vigente está no aplicativo, no banco, ou nos dois, e completar o que ainda não protege os dados. A conta também não pode continuar alterando o próprio `profile`.

**Decisão de produto:** este change não define nem corrige as policies de acesso por linha. A restrição em `user_profiles` ficou como pendência antes da publicação. Ainda falta definir se as demais regras do ambiente entram nesta entrega.

### Login ignora a página pedida antes de entrar

**O que acontece hoje:** quem tenta abrir uma área privada sem sessão vai para o login, e o endereço original fica guardado no parâmetro da URL. Nenhuma tela lê esse parâmetro. Depois de entrar, o sistema sempre abre a Central da célula. Quem não acessa a Central, como a Secretaria, é enviado em seguida para a primeira rota permitida ao perfil.

**O que falta:** depois do login, a pessoa precisa voltar à página que pediu, se essa página for permitida para o perfil dela.

**Decisão de produto:** ainda falta confirmar se esse retorno é o comportamento desejado.

### Recuperação de senha para conta só com telefone

**O que acontece hoje:** a pessoa pode entrar com e-mail ou com telefone. Nos dois casos, Recuperar abre o mesmo formulário, que pede e-mail.

**O que falta:** um caminho de recuperação para quem só tem telefone, se essa conta fizer parte da entrega.

**Decisão de produto:** ainda falta definir se a recuperação dessa conta usa SMS, um e-mail cadastrado, ou se essa conta não recupera senha por este fluxo.

### Depois de redefinir a senha

**O que acontece hoje:** a tela de sucesso pede para ir ao login e fazer login com a nova senha. A sessão de recuperação pode continuar autenticada. Quem autenticado abre o login é enviado à Central da célula.

**O que falta:** o texto da tela e o estado da sessão precisam contar a mesma história: ou a sessão termina e a pessoa entra de novo, ou a pessoa segue autenticada e a tela deixa de pedir login.

**Decisão de produto:** ainda falta definir o resultado desejado depois de redefinir a senha.

### Página de acesso recusado

**O que acontece hoje:** quem abre uma área sem o perfil exigido vai para a página de não autorizado. Essa página mostra só o título de recusa, dentro da área privada. Não há texto de orientação nem caminho de volta para uma área permitida.

**O que falta:** uma página completa, com explicação e um caminho de volta.

**Decisão de produto:** ainda falta definir o texto e o destino de volta.

### Perfil próprio e formulário de membros gravam dados diferentes

**O que acontece hoje:** o perfil próprio e o formulário de membros editam a mesma pessoa com vocabulários diferentes. No perfil, estado civil grava rótulos como Casado(a) e filhos grava Não, com acento. No formulário de membros, estado civil grava Casado e filhos grava Nao, sem acento. O formulário de membros só libera o cônjuge quando o estado civil gravado é exatamente Casado. Por isso, um cadastro salvo pelo perfil como Casado(a) abre a edição de membros com o cônjuge indisponível. O diálogo do perfil não mostra o cônjuge. Ao salvar o perfil, o sistema grava o cônjuge vazio e pode apagar o cônjuge que já estava no cadastro. O ministério fica bloqueado no perfil e editável no formulário de membros.

**O que falta:** um único vocabulário para estado civil e filhos, e a preservação do cônjuge quando a pessoa salva o próprio perfil.

**Decisão de produto:** ainda falta definir quais campos o perfil próprio pode alterar e quais ficam só no cadastro da liderança ou da secretaria.

### Cadastro da pessoa não recusa duplicidade

**O que acontece hoje:** o cadastro novo não compara e-mail, telefone ou nome com pessoas já gravadas. Duas fichas podem nascer para a mesma pessoa.

**O que falta:** a recusa de cadastro repetido, se o produto quiser impedir duplicata.

**Decisão de produto:** ainda falta definir se há recusa e por qual dado a pessoa é considerada a mesma: e-mail, telefone, nome, ou uma combinação.

### Um único Salvar mistura vários assuntos, sem transação

**O que acontece hoje:** o botão Salvar do formulário de membro grava, em sequência, os dados da pessoa, o papel na célula, os passos da trajetória e a inscrição em curso. Essas gravações não formam uma transação, isto é, um bloco que ou conclui inteiro ou desfaz o que já tinha gravado. Se uma etapa falhar no meio, a pessoa pode ficar gravada sem o vínculo, sem a trajetória ou sem o curso. Sem célula informada, o sistema cria a pessoa e não vincula. Quando o vínculo é de líder, o salvamento grava os dados e preserva a liderança.

**O que falta:** o salvamento precisa concluir por inteiro ou recusar por inteiro. Também precisa ficar claro se criar pessoa sem célula é permitido.

**Decisão de produto:** ainda falta definir se o produto trata esse Salvar como uma única operação e se falha de curso deve impedir o cadastro da pessoa.

### Recusa de cadastro incompleto só na tela

**O que acontece hoje:** o formulário de cadastro novo exige nome, nascimento, e-mail, telefone, endereço, cargo e ministério. A edição exige só o nome, e recusa e-mail inválido quando o e-mail é preenchido. O servidor aceita cadastro com campos vazios. A criação e a edição não repetem as mesmas regras.

**O que falta:** o servidor precisa recusar o mesmo conjunto de campos que a tela exige, ou o produto precisa declarar quais campos são obrigatórios em cada operação.

**Decisão de produto:** ainda falta definir os campos obrigatórios do cadastro e da edição.

### Falha ao carregar cursos na edição

**O que acontece hoje:** se a leitura das inscrições ou do catálogo falhar, o formulário segue como se a lista estivesse vazia. Na edição, salvar depois dessa falha pode tratar as turmas como Não iniciado e retirar da ficha inscrições que já existiam.

**O que falta:** falha de carga precisa impedir o salvamento da aba Cursos, ou avisar a pessoa. Gravar uma lista vazia nesse caso precisa deixar de acontecer.

**Decisão de produto:** o comportamento atual é um risco de perda de inscrição. A correção pode seguir sem nova regra de produto, desde que salvar não apague inscrição por falha de leitura.

### Trajetória de reserva no formulário

**O que acontece hoje:** a ficha, sem trajetória ativa, informa que nenhuma trajetória ativa foi encontrada. O formulário, no mesmo caso, mostra fases fixas: Pastoreio 1, Pastoreio 2, Discipulado e Líder de Célula. Marcar esses itens e salvar não grava passos, porque eles não têm identificador de passo. Na edição, se a trajetória da pessoa não carregar, o salvamento segue sem alterar os passos já gravados.

**O que falta:** consulta e edição precisam mostrar a mesma trajetória. Falha de carga precisa ser visível. As fases fixas precisam gravar passos de verdade ou deixar de aparecer.

**Decisão de produto:** ainda falta definir o que o formulário deve mostrar quando não houver trajetória ativa com grupos.

### Sequência das fases da trajetória só na tela

**O que acontece hoje:** o formulário só deixa marcar a fase seguinte depois que a fase anterior está completa. O servidor grava os passos enviados sem conferir essa sequência. A ficha só consulta o progresso.

**O que falta:** se a sequência for regra de negócio, o servidor também precisa recusar passo de fase ainda bloqueada.

**Decisão de produto:** ainda falta definir se concluir a fase anterior é obrigatório.

### Data da aula de curso no calendário da ficha

**O que acontece hoje:** a frequência de curso usa a data da aula como veio do banco. O calendário compara essa data com o dia no formato ano-mês-dia. Se a data vier com horário, o evento pode não cair no dia certo.

**O que falta:** a data da aula precisa ser tratada como dia civil antes de montar o calendário.

**Decisão de produto:** a correção da leitura pode seguir sem nova regra, desde que o dia mostrado seja o dia da aula.

## Antes de implementar, o produto ainda precisa decidir

Estas escolhas ainda não foram respondidas. Sem elas, o time pode programar a tela errada ou a regra errada.

**Destino depois de entrar, para membro e administrador do sistema.** O auxiliar já entra na Central. A Secretaria e o Administrador da Igreja, sem perfil de liderança, entram na gestão de células. Ainda falta dizer para onde vão o membro e o administrador do sistema.

**Área do membro autenticado.** Hoje o perfil padrão é Membro e essa pessoa não tem menu. Ainda falta dizer se o membro vê a própria ficha, a própria célula, ou outra área.

**Área do administrador do sistema.** O rótulo existe. Ainda falta dizer se esse perfil entra neste aplicativo e o que ele pode abrir. O Administrador da Igreja já abre a gestão de células e as solicitações de multiplicação.

**Quem manda no acesso: perfil, papel na célula, ou os dois.** O menu segue o perfil de acesso. A célula da sessão segue o vínculo de liderança. Os dois podem divergir. Nas operações deste change, a Secretaria confere o perfil e a liderança confere o vínculo da célula da sessão. Ainda falta dizer qual fonte vale para as demais áreas e para o carregamento dos dados da célula.

**Como o perfil de liderança passa a existir.** A Secretaria já atribui Líder de Célula e Auxiliar na gestão de usuários. Trocar o líder de uma célula continua sem conceder o perfil Líder à conta, e atribuir o perfil não cria vínculo na célula. Ainda falta dizer se o papel na célula deve passar a conceder o perfil automaticamente.

**O que o membro vê da própria célula.** Já está decidido que membro e auxiliar possuem célula. Ainda falta dizer quais telas o membro abre e quais dados ele consulta.

**Associação entre conta e cadastro.** Ainda falta dizer quem liga uma conta a um cadastro já existente, se a conta pode existir sem cadastro e se salvar o perfil deve criar cadastro novo.

**Canal de recuperação para conta só com telefone.** Ainda falta dizer se essa conta recupera senha por SMS, por e-mail cadastrado, ou se não recupera por este fluxo.

**Tela de código.** Ainda falta dizer se a recuperação por código entra no fluxo vigente.

**Aceite de termos e privacidade.** Ainda falta dizer se o cadastro exige esse aceite.

**Volta à página pedida depois do login.** Ainda falta confirmar se a pessoa deve retornar ao endereço original.

**Sessão depois de redefinir a senha.** Ainda falta dizer se a sessão termina ou se a pessoa segue autenticada.

**Falha ao montar a identidade.** Ainda falta dizer o que a pessoa vê quando o login autenticou e os dados da sessão não carregaram.

**Página de acesso recusado.** Ainda falta dizer o texto e o caminho de volta.

**Itens desabilitados do menu da conta.** Ainda falta dizer se Ajustes, Tema, Suporte e notificações serão construídos ou retirados.

**Campos do perfil próprio e do cadastro.** Ainda falta dizer quais dados a pessoa altera sozinha, quais a liderança altera, e qual vocabulário vale para estado civil e filhos.

**Duplicidade no cadastro.** Ainda falta dizer se o sistema deve recusar pessoa repetida e por qual dado.

**Um Salvar para pessoa, papel, trajetória e curso.** Ainda falta dizer se isso é uma única operação e o que acontece quando uma parte falha.

**Campos obrigatórios do cadastro e da edição.** Ainda falta dizer quais campos o servidor deve exigir em cada operação.

**Metas.** Ainda falta dizer quem cadastra meta e quem atualiza o valor alcançado.

**Evoluções da gestão de grupos.** A hierarquia fixa já é gerenciada pela Secretaria e pelo Administrador da Igreja. Ficaram fora desta entrega: responsáveis por grupo e seus perfis, metas, tipos configuráveis, movimentação pelo organograma, histórico e restauração de grupos excluídos. As policies de acesso no banco continuam na pendência de proteção de dados.

**Acompanhamento pastoral.** Ainda falta dizer quem registra, em qual tela e com quais campos.

**Catálogo de cursos.** Ainda falta dizer quem mantém cursos e turmas e quais turmas o cadastro oferece.

**Frequência de aula de curso.** Ainda falta dizer se o Pastoreio lança essa presença ou só consulta o que já existir.

**Atalhos em breve da Central.** Ainda falta dizer o destino de Novo membro e o significado de Registrar pastoreio, Marcar acompanhado e Adiar.

**Histórico de vínculos encerrados.** Ainda falta dizer se a liderança consulta quem já saiu da célula.

**Remoção da foto.** Ainda falta dizer se a pessoa pode ficar sem foto.

**Diferença de ações entre líder e auxiliar.** Os dois abrem as mesmas telas e veem os mesmos botões. A revisão do que cada um pode fazer dentro da tela ficou para depois. Ainda falta dizer se o auxiliar cadastra, edita, altera papel e desvincula, ou se só consulta.

**Proteção nas operações de dados e no banco.** As operações deste change já recusam no servidor. Ainda falta dizer onde a recusa das demais operações deve ocorrer e se as regras do banco em uso entram nesta entrega.

**Sequência da trajetória e trajetória ausente.** Ainda falta dizer se a fase anterior é obrigatória e o que o formulário mostra quando não há trajetória ativa.
