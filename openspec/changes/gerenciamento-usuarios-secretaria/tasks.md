# Tasks

"Verificação padrão" significa `npm run lint` e `npx tsc --noEmit` sem erros novos. "Script temporário" é um script com repositories simulados, que não entra no repositório.

## 1. Banco de dados

- [ ] 1.1 Conferir no ambiente as colunas de `user_profiles`, se existem contas sem perfil ou com `profile` vazio, e se a chave de serviço consegue listar `auth.users`. Verificar: resultado registrado na seção Context de `design.md`; se a listagem administrativa falhar, parar e decidir com o responsável antes de 1.3.
- [ ] 1.2 Escrever `migrations/diagnostico_usuarios_secretaria.sql`, só com consultas, conforme a seção Migração de dados de `design.md`. Verificar: o diagnóstico lista os conflitos plantados sem alterar dados.
- [ ] 1.3 Escrever `migrations/08-gerenciamento_usuarios_secretaria.sql` só com a coluna `user_profiles.ativo`, sem `INSERT`, `UPDATE` nem `DELETE`. Depende de 1.1. Verificar: em banco de teste, aplica sem mudar papéis existentes e as linhas atuais ficam ativas.

## 2. Regras e operações de conta

- [ ] 2.1 Domain: declarar papéis atribuíveis e preservados, e as funções puras de INV-USR-01, continuidade da gestão e recusa de alteração da própria conta, em `modules/controleacesso/domain`. Verificar com script temporário: os cenários de `controle-de-acesso: [Usuários] Obrigatoriedade de papel`, `[Usuários] Continuidade da gestão` e `[Usuários] Atribuição de papéis` quanto a papéis administrativos.
- [ ] 2.2 Application: criar `GestaoUsuarioService` com as operações da decisão 5 e os DTOs de listagem, cadastro, atualização, papéis e status. A listagem não cria cadastro de membro. Depende de 2.1. Verificar com script temporário: cadastro sem papel é recusado; atualizar a conta não altera `membros`; atribuir Líder de Célula não cria vínculo; falha ao gravar papéis depois de criar a conta remove a conta recém-criada.
- [ ] 2.3 Infra: criar `src/shared/supabase/admin.ts` com a chave de serviço só no servidor; em `UserProfileRepository`, ler e gravar `ativo` e atualizar `profile` sem criar Membro por omissão no cadastro da Secretaria; repositório administrativo para listar, criar, atualizar contato e bloquear ou desbloquear a conta na Auth. Depende de 1.3. Verificar: verificação padrão; a chave de serviço não aparece em código de browser nem em variável `NEXT_PUBLIC_`.
- [ ] 2.4 Application: em `getCurrentUser` / `mapSupabaseUserToLoggedUser`, recusar conta inativa e encerrar a sessão. Depende de 2.3. Verificar: conta inativa com credencial válida não obtém `LoggedUserResponse`; o autocadastro continua gravando Membro na primeira sessão sem perfil.
- [ ] 2.5 Adapter: criar `actions/secretaria/usuarios` com `exigirPerfil` em todas as operações, passando o `user.id` autenticado, e atualizar `src/app/actions/README.md`. Depende de 2.2, 2.3 e 2.4. Verificar: verificação padrão; com conta de líder, consulta e alteração de papéis são recusadas e nada muda.

## 3. Tela de usuários

- [ ] 3.1 Navegação: incluir `/secretaria/usuarios` em `navigation.ts` e `MenuItems.tsx`, criar a página com `ProtectedRoute` e o hook que carrega a listagem. Depende de 2.5. Verificar no navegador: Secretaria e Administrador da Igreja veem o item e abrem a página; a Secretaria continua entrando em células; líder não vê o item e é recusado pela URL. No mobile, conferir o menu e o alcance da ação de cadastro.
- [ ] 3.2 UI: criar a listagem com busca, filtro por papel e por status, e o detalhe da conta com papéis e status. Conta inativa aparece na consulta. Depende de 3.1. Verificar no navegador: filtrar uma conta inativa e uma conta com dois papéis; sem contas, aparece o estado vazio. No mobile, conferir lista ou detalhe por vez e o "Voltar".
- [ ] 3.3 UI: criar o cadastro de conta com credencial, senha e ao menos um papel atribuível. Depende de 3.2. Verificar no navegador: cadastrar conta só com Secretaria, entrar com ela e chegar à gestão de células sem cadastro de membro; cadastro sem papel é recusado; o autocadastro público continua criando conta Membro. No mobile, conferir o formulário e os botões.
- [ ] 3.4 UI: no detalhe, atualizar identificação e contato de outra conta, alterar papéis atribuíveis e ativar ou inativar. A própria conta não oferece inativação nem troca dos próprios papéis. Papéis administrativos aparecem só para consulta. Depende de 3.2. Verificar no navegador: acumular Líder e Secretaria; revogar o último papel de conta ativa é recusado; inativar outra conta impede a entrada dela; reativar devolve o acesso; atribuir Líder de Célula não cria vínculo na célula. No mobile, conferir as ações do detalhe.

## 4. Integração

- [ ] 4.1 Percorrer com a conta da Secretaria: cadastrar contas, filtrar a listagem, atualizar contato, acumular e revogar papéis, inativar e reativar, e tentar deixar a igreja sem conta gestora ativa. Depende do bloco 3. Verificar: cada passo aparece igual na listagem e no detalhe; a conta inativa não entra; o líder continua sem acesso à gestão de usuários; a Secretaria sem papel de liderança continua sem abrir a Central.
- [ ] 4.2 Atualizar `README.md`, com a rota, as actions, a migration e a variável da chave de serviço, `.env.example`, e `docs/baseline/pendencias.md`, registrando que a concessão dos quatro papéis passou a existir na Secretaria e o que ficou fora de escopo. Verificar: os arquivos correspondem ao que foi entregue.
- [ ] 4.3 Rodar `npm run lint`, `npx tsc --noEmit` e `npm run build`. Verificar: os três terminam sem erro.

## Workflow follow-up

- Rodar o diagnóstico, corrigir contas ativas sem papel manualmente, aplicar a migration e configurar `SUPABASE_SERVICE_ROLE_KEY` em cada ambiente antes de publicar o app.
- Ao arquivar, o Purpose de `controle-de-acesso/spec.md` pode passar a citar a gestão de contas e papéis pela Secretaria.
