# Design

## Context

Motivação e escopo em `proposal.md`; comportamento em `specs/`. Estado atual que condiciona a solução:

- A conta vive em `auth.users`. Os papéis ficam em `user_profiles.profile` (`TEXT[]`, padrão `{MEMBRO}`). A tabela não tem status de acesso.
- O autocadastro e a entrada usam o client do browser (`signUp` / `signInWithPassword`). Não existe client administrativo nem chave de serviço no servidor.
- `findOrCreateProfiles` grava `{MEMBRO}` quando a conta ainda não tem perfil. `getCurrentUser` monta a sessão a partir desses papéis e do cadastro em `membros`, se houver.
- `UsuarioService.update` altera o cadastro de membro ligado à conta autenticada. Não serve para a Secretaria editar outra conta.
- `SECRETARIA_ROLES` já inclui `SECRETARIA` e `ADMINISTRADOR_IGREJA`. As actions da Secretaria conferem esse conjunto no servidor.
- A entrada de conta inativa hoje não é recusada: qualquer credencial válida inicia sessão.
- O levantamento de 24/12/2026 mostrou que a própria conta consegue alterar `user_profiles.profile`. Essa restrição continua pendente.
- Não há suíte de testes automatizados.

**Diagnóstico do ambiente (25/12/2026), task 1.1:**

- `user_profiles` tem as colunas `id`, `user_id`, `profile` (`TEXT[]`, padrão `{MEMBRO}`), `criado_em` e `atualizado_em`. A coluna `ativo` ainda não existe.
- Há 27 contas em `auth.users` e 27 linhas em `user_profiles`. Nenhuma conta está sem perfil, nenhum `profile` está vazio e nenhuma linha de perfil está órfã.
- Papéis atuais, em quantidade de contas: `MEMBRO` 21, `SECRETARIA` 2, `LIDER_CELULA` 2, `AUXILIAR_CELULA` 2, `ADMINISTRADOR_IGREJA` 1. Não há `ADMINISTRADOR_SISTEMA`.
- `.env.local` passou a ter `SUPABASE_SERVICE_ROLE_KEY`, sem prefixo `NEXT_PUBLIC_`. A listagem administrativa de `auth.users` com essa chave devolveu HTTP 200 e 27 contas, o mesmo total da consulta SQL. A mesma chamada com a chave anônima devolveu HTTP 403.

## Goals / Non-Goals

**Goals:**

- Garantir as regras no servidor, nos services, e não só na tela.
- Impedir que conta inativa inicie ou mantenha sessão.
- Manter a chave de serviço só no servidor.

**Non-Goals:**

- Definir ou corrigir policies de RLS.
- Sincronizar papel da conta com o vínculo na célula.
- Recriar o fluxo público de cadastro e login.

## Decisions

### 1. Contas continuam no módulo `controleacesso`

`GestaoUsuarioService` e os repositórios de conta entram em `modules/controleacesso`, ao lado de `UserProfileRepository` e da autenticação. A Secretaria é só o ator da tela.

*Alternativa:* um módulo `usuarios` na Secretaria. Descartado porque identidade, papéis e sessão já estão em `controleacesso`.

### 2. Status em `user_profiles.ativo` e bloqueio na autenticação

A migration acrescenta `user_profiles.ativo boolean NOT NULL DEFAULT true`. Contas existentes nascem ativas.

Inativar grava `ativo = false` e pede à Auth o bloqueio da conta (`ban_duration` longo). Reativar grava `ativo = true` e remove o bloqueio. Assim a entrada por senha ou Google falha na Auth, atendendo `controle-de-acesso: [Usuários] Status de acesso` e `[Conta] Autenticação e sessão`.

`getCurrentUser` também recusa conta inativa e encerra a sessão, para o caso de um token ainda válido.

*Alternativa:* só o campo `ativo`, conferido depois do login. Descartado porque a sessão já teria sido criada no browser.

### 3. Client administrativo só no servidor

Criar `src/shared/supabase/admin.ts` com a chave de serviço (`SUPABASE_SERVICE_ROLE_KEY`), sem prefixo `NEXT_PUBLIC_`. Esse client lista, cria, atualiza contato de acesso e bloqueia contas. As consultas de papel e status continuam em `user_profiles`, com o client da sessão da Secretaria quando a policy permitir; se a listagem de `auth.users` exigir o client administrativo, a leitura das contas também passa por ele.

O cadastro pela Secretaria usa `auth.admin.createUser` com e-mail ou telefone, senha e confirmação imediata, para a pessoa entrar sem o fluxo de verificação do autocadastro. Em seguida grava os papéis em `user_profiles`. Não cria linha em `membros`.

*Alternativa:* a Secretaria disparar o mesmo `signUp` público. Descartado porque a sessão da Secretaria seria substituída e o papel inicial continuaria Membro.

### 4. Papéis atribuíveis no domínio

Em `modules/controleacesso/domain`:

- papéis atribuíveis: `SECRETARIA`, `LIDER_CELULA`, `AUXILIAR_CELULA`, `MEMBRO`;
- papéis preservados: `ADMINISTRADOR_IGREJA`, `ADMINISTRADOR_SISTEMA`;
- funções puras para validar o conjunto, impedir conta ativa sem papel, impedir a pessoa de alterar a si mesma e impedir a saída da última conta gestora ativa.

Ao gravar papéis, o service substitui só os atribuíveis e conserva os preservados já presentes na conta.

### 5. Operações do `GestaoUsuarioService`

| Operação | Regras antes de gravar | Gravação |
|---|---|---|
| `list` | — | contas da Auth + `user_profiles` |
| `create` | credencial, senha ≥ 6, ao menos um papel atribuível | Auth + `user_profiles` ativo |
| `update` | conta existente, não altera `membros` nem senha | Auth (nome, e-mail ou telefone) |
| `updatePapeis` | outra conta, papéis atribuíveis, INV-USR-01, continuidade | `user_profiles.profile` |
| `inativar` / `reativar` | outra conta, continuidade, papel na reativação | `ativo` + bloqueio na Auth |

Se `create` gravar a conta na Auth e falhar ao gravar os papéis, o service remove a conta recém-criada. Se a atualização de papéis falhar depois de outra etapa, restaura o conjunto anterior.

A atualização de identificação e contato de acesso altera `auth.users` e os metadados da conta. Não chama `UsuarioRepository.upsertByUserId`.

### 6. Autorização

`actions/secretaria/usuarios` segue o padrão das demais actions da Secretaria: `getUser()`, `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` e só então o service. A action passa o `user.id` autenticado para as regras de continuidade.

### 7. Recusa de sessão inativa

Além do bloqueio na Auth, `mapSupabaseUserToLoggedUser` lê `ativo`. Conta inativa não vira `LoggedUserResponse`. A action de sessão encerra o login. O middleware continua exigindo usuário autenticado; a recusa de inativo fica na montagem da sessão.

### 8. Rota e tela

Uma rota, `/secretaria/usuarios`, com `ProtectedRoute` e `SECRETARIA_ROLES`. No menu da Secretaria, "Gerenciar usuários". A tela inicial da Secretaria continua sendo a gestão de células.

A tela segue o padrão de lista da gestão de células: busca, filtro por papel e por status, cadastro, detalhe com atualização, papéis e ativação ou inativação. A pessoa autenticada não vê ação para inativar a si mesma nem para alterar os próprios papéis. Papéis administrativos aparecem só para consulta.

## Migração de dados

A migration contém só alteração de estrutura. Atribuir papel a conta ativa sem papel é correção manual, fora da migration.

Arquivo:
- `migrations/08-gerenciamento_usuarios_secretaria.sql`: `ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS ativo boolean NOT NULL DEFAULT true`. Sem `INSERT`, `UPDATE` nem `DELETE`.

**Impacto nos dados existentes**

- Toda linha atual de `user_profiles` fica `ativo = true`.
- Conta sem perfil continua recebendo Membro na primeira sessão, como hoje, até a correção manual se o diagnóstico apontar conta ativa sem papel.
- Cadastros em `membros` não mudam.

## Risks / Trade-offs

- [A chave de serviço no servidor amplia o impacto de um vazamento] → Usar só em `admin.ts`, nunca no client, e conferir que nenhuma action devolve a chave.
- [A conta ainda pode alterar o próprio `profile` pela Data API] → As regras desta tela ficam no service. A restrição de RLS continua pendente antes da publicação.
- [Bloqueio na Auth e `ativo` podem divergir se uma das duas gravações falhar] → O service trata as duas como uma operação e, se a segunda falhar, desfaz a primeira.
- [Listar `auth.users` exige paginação da API administrativa] → O service percorre as páginas até o fim; o volume de uma igreja cabe nessa leitura.
- [Sem suíte de testes] → Domínio e service são verificados com script temporário e repositórios simulados.

## Migration Plan

1. Corrigir manualmente contas ativas sem papel.
2. Aplicar a migration. O app atual continua funcionando, porque ainda não lê `ativo`.
3. Configurar `SUPABASE_SERVICE_ROLE_KEY` no ambiente do servidor.
4. Publicar o app.

**Volta:** publicar a versão anterior. A coluna `ativo` pode permanecer; o app antigo a ignora. Contas bloqueadas na Auth precisam ser desbloqueadas manualmente se a volta ocorrer depois de inativações.
