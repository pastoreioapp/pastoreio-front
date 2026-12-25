# Proposal

## Why

Hoje as contas nascem só pelo autocadastro, recebem o perfil Membro e não há tela para conceder Secretaria, Líder ou Auxiliar. A concessão desses perfis continua fora do aplicativo, direto no banco. A Secretaria precisa cadastrar contas, consultar e filtrar a listagem, atualizar dados de acesso, ativar ou inativar a conta e atribuir papéis, sem misturar identidade de acesso com o cadastro pastoral nem com o papel na célula.

## What Changes

- Nova área de usuários na Secretaria, para Secretaria e Administrador da Igreja, com cadastro, consulta, atualização dos dados de conta e ativação ou inativação do acesso.
- Atribuição, alteração e revogação dos papéis Secretaria, Líder de Célula, Auxiliar e Membro. Uma conta pode acumular papéis. O papel da conta não cria, altera nem encerra vínculo na célula.
- Conta ativa MUST ter ao menos um papel (INV-USR-01). Conta inativa não entra no sistema; o registro permanece.
- O autocadastro público continua e segue atribuindo o perfil Membro, conforme `controle-de-acesso: [Conta] Identidade da conta`.
- O papel Secretaria concede acesso completo às funcionalidades e telas do módulo de Secretaria, e só a elas quando não houver outro papel que autorize outra área (RN-USR-01).
- Administrador da Igreja e Administrador do Sistema não são atribuídos nem revogados nesta tela. Contas que já os tenham os conservam.
- A pessoa autenticada não inativa a própria conta nem altera os próprios papéis. O sistema recusa a operação que deixaria a igreja sem nenhuma conta ativa capaz de gerenciar usuários.

### Fora de escopo

- Área própria do membro autenticado e do Administrador do Sistema.
- Associação manual entre conta e cadastro de membro, e criação de cadastro ao cadastrar a conta.
- Concessão automática de perfil Líder ou Auxiliar a partir do papel na célula, e o inverso.
- Exclusão definitiva da conta.
- Redefinição de senha de outra pessoa pela Secretaria.
- Políticas de acesso por linha no banco, inclusive a restrição de `user_profiles`, que seguem pendentes em `docs/baseline/pendencias.md`.

## Capabilities

### New Capabilities

Nenhuma. Contas, papéis e permissões já pertencem a `controle-de-acesso`.

### Modified Capabilities

- `controle-de-acesso`: capability responsável. Novos requisitos em `[Usuários]` para cadastro, consulta, atualização, status de acesso, atribuição de papéis e a obrigatoriedade de papel em conta ativa, e `[Perfis] Escopo do papel Secretaria` para o alcance desse papel. `[Conta] Autenticação e sessão` passa a recusar conta inativa. `[Conta] Identidade da conta` distingue o autocadastro do cadastro pela Secretaria. `[Perfis] Permissões por perfil` e `[Perfis] Verificação nas operações da Secretaria` passam a cobrir a gestão de usuários. `[Perfis] Tela inicial por perfil` não muda. `[Sessão] Célula da sessão` permanece: o papel autoriza a área e não define a célula.

`secretaria`, `celulas` e `cursos` não mudam. O cadastro de pessoas e os vínculos de célula continuam nas regras vigentes.

## Impact

- **Banco:** status de acesso da conta; diagnóstico só com consultas. Correção de contas ativas sem papel, se houver, é manual. A migration, se houver, só altera estrutura.
- **Módulos:** `controleacesso`. Cadastro de conta pela Secretaria exige operação administrativa de autenticação, hoje inexistente no servidor.
- **Actions:** nova `actions/secretaria/usuarios`.
- **Telas:** nova `/secretaria/usuarios`; item no menu da Secretaria.
- **Dependências:** nenhuma nova. A chave de serviço do Supabase passa a ser necessária no servidor para criar e listar contas.
