# Design

## Context

Motivação e escopo em `proposal.md`; comportamento em `specs/`. Estado atual que condiciona a solução:

- `celulas.ativa` (boolean) é o único status. `CelulaRepository` só lista, consulta e insere. O filtro `deletado.eq.false,ativa.eq.false` traz de volta inativas excluídas.
- `CelulaService.create` insere a célula e depois o vínculo do líder, sem transação.
- `MembrosCelulaService` só barra quem já lidera. `atualizarPapel` aceita rebaixar o líder, e `desvincular` não olha o papel: a recusa existe só na tela.
- `RegisterMembro` envia `cargo` em toda edição, inclusive a do líder.
- `findMembrosByCelulaId` não filtra `data_saida`. A seleção da multiplicação pode oferecer quem já saiu.
- `MultiplicacaoService.finalizar` exige `AUTORIZADA`, estado que nada grava, e cria a célula só com o nome. `delete` exclui a célula de destino.
- A autorização fica em `ProtectedRoute`. As Server Actions não conferem perfil.
- O app usa a sessão do usuário (chave anon). As tabelas são alcançáveis pela Data API do Supabase.
- As migrations do repositório não reproduzem o banco: `alter_membro_celula.sql` tem SQL inválido, e mensagens do código citam policies que não estão versionadas.
- Não há suíte de testes automatizados.

Levantamento no ambiente em 24/12/2026, pela Data API, com a chave anônima e com sessão de usuário. O catálogo `pg_policies` e os `GRANT` não estão expostos; o que segue é o comportamento observado.

**Colunas**

- `celulas`: `id`, `grupo_id`, `nome`, `dia_semana`, `horario`, `local`, `ativa`, `rede`, `celula_origem`, `criado_em`, `criado_por`, `atualizado_em`, `atualizado_por`, `deletado`. Ainda não existem `status` nem `categoria`.
- `membros_celula`: `id`, `celula_id`, `membro_id`, `papel_celula`, `data_entrada`, `data_saida`, `desvinculado_por`, `criado_em`, `criado_por`, `atualizado_em`, `atualizado_por`, `deletado`.
- `multiplicacao`: `id`, `celula_origem_id`, `celula_destino_id`, `data_multiplicacao`, `status_multiplicacao`, `observacoes`, `lider_membro_id`, `nome_celula_destino`, `deletado`, `criado_em`, `criado_por`, `atualizado_em`, `atualizado_por`. Ainda não existem `motivo_rejeicao`, `decidido_em` nem `decidido_por`. Há registros com o status legado `PLANEJADA`.
- `grupos`: `id`, `nome`, `grupo_pai`, `tipo`, `criado_em`, `criado_por`, `atualizado_em`, `atualizado_por`, `deletado`. Há um grupo não excluído.
- `user_profiles`: `id`, `user_id`, `profile`, `criado_em`, `atualizado_em`.

**Acesso observado**

- Com a chave anônima, sem sessão: leitura de `celulas`, `multiplicacao`, `multiplicacao_membros`, `grupos` e `user_profiles`. `membros_celula` não devolve linhas.
- Com sessão de uma conta recém-criada, sem perfil de Secretaria: leitura de `membros_celula`; inserção e atualização em `celulas`, `membros_celula` e `multiplicacao`. As policies atuais não bloqueiam as gravações que este change precisa. Também não restringem essas gravações ao perfil da Secretaria.
- A mesma conta inseriu o próprio `user_profiles` e, em seguida, alterou `profile` para `SECRETARIA`. A conta de líder já existente também alterou o próprio `profile` para `SECRETARIA`. As duas alterações de teste foram revertidas.

**Decisão do responsável (24/12/2026):** seguir com o change agora. A restrição de RLS em `user_profiles`, para a conta não alterar o próprio perfil, fica como pendência antes da publicação. As policies atuais não bloqueiam as novas operações.

**Diagnóstico dos dados (24/12/2026), consultas equivalentes às de `migrations/diagnostico_celulas_secretaria.sql`:**

- Célula 3 tem dois líderes ativos: membros 2 e 30. Em 24/12/2026 o responsável confirmou que isso é válido: uma célula pode ter vários líderes, inclusive casal. A migration não trata esse caso como conflito.
- Células ativas sem líder: 4 (`Celula nova 1`), 5 (`Celula 2`), 6 (`Celula 2`), 10 (`Célula Teste`), 12 (`Teste 01`) e 13 (`Teste 01`). A migration não as inativa.
- Não há pessoa membro de duas células, liderança em duas, vínculo repetido na mesma célula nem duas solicitações em análise.

## Goals / Non-Goals

**Goals:**

- Garantir as regras de negócio nos services, no servidor, e não só na tela.
- Desfazer as etapas já gravadas quando uma operação de várias etapas falhar.
- Reaproveitar os componentes atuais de célula e de membro.

**Non-Goals:**

- Criar functions, procedures ou triggers no banco.
- Definir ou corrigir as policies de RLS do projeto.
- Tornar transacional o salvamento do cadastro de membro (dados, trajetória e cursos).
- Restringir o conteúdo da ficha aberta pelo detalhe da célula. A Secretaria vê a mesma ficha que o líder via ali, inclusive o histórico pastoral.

## Decisions

### 1. Status em coluna própria, com `ativa` mantida em sincronia

Nova coluna `celulas.status` com `ATIVA`, `EM_MULTIPLICACAO` e `INATIVA`; enum `StatusCelula` no domínio. O código passa a ler `status`. `ativa` continua gravada como `status <> 'INATIVA'`, garantida por `CHECK`.

*Alternativas:* remover `ativa` agora impediria voltar à versão anterior do app. Derivar Em multiplicação de uma consulta evitaria a coluna, mas complicaria filtros e a trava de inativação.

### 2. Operações compostas nos services, com compensação

A regra de negócio fica em `application`. O cliente Supabase não abre transação entre chamadas, então as operações de várias etapas seguem três práticas:

1. **Validar antes de gravar.** O service confere todas as regras antes da primeira escrita.
2. **Gravar vínculos em lote.** Mudanças em mais de um vínculo vão em um único `upsert` de `membros_celula`, com encerramentos e rebaixamentos antes das entradas. É uma só instrução: grava todas as linhas ou nenhuma.
3. **Compensar.** Se uma etapa falhar, o service desfaz as anteriores, em ordem inversa, e relança o erro original. Um utilitário único, `executarComCompensacao`, em `src/shared/lib/compensacao.ts`, recebe a lista de etapas com `executar` e `desfazer`.

| Operação | Etapas, em ordem |
|---|---|
| Criar célula com líderes | célula Inativa → vínculos dos líderes → célula Ativa, se for o status pedido |
| Acrescentar líder | um vínculo de líder, sem alterar os atuais |
| Trocar líder | um lote: papel do líder escolhido + novo líder |
| Remover líder | rebaixa ou encerra o vínculo, se restar outro líder ou a célula estiver Inativa |
| Transferir | um lote: encerra a origem e outro vínculo no destino + cria o novo |
| Enviar multiplicação | multiplicação Em análise → célula Em multiplicação |
| Aprovar multiplicação | nova célula Inativa → `celula_destino_id` na multiplicação → um lote de vínculos → nova célula Ativa → origem Ativa → multiplicação Finalizada |
| Rejeitar multiplicação | multiplicação Em planejamento, com motivo → origem Ativa |
| Excluir multiplicação | exclusão lógica dos participantes → exclusão lógica da multiplicação → origem Ativa, se estava em análise |

Alterar papel, encerrar vínculo, mudar status e excluir célula gravam uma única linha, sem compensação.

**Ações simultâneas:** os `update` de status levam a condição esperada no filtro, por exemplo `status = 'ATIVA'`. Se nenhuma linha for alterada, outra pessoa agiu antes, e o service recusa. Na aprovação, preencher `celula_destino_id` só quando está nulo impede que duas aprovações sejam efetivadas.

**Exceção ao `AGENTS.md`:** a seção 5.2 diz que services não capturam erros dos repositórios. A compensação precisa capturar, mas sempre relança o erro. A exceção vale só para `executarComCompensacao`.

*Alternativa:* funções SQL chamadas por `rpc` dariam uma transação completa. Descartada por decisão do responsável: a regra de negócio deve ficar na aplicação.

### 3. Invariantes por índice único parcial

Sobre vínculos ativos (`deletado = false AND data_saida IS NULL`):

- `ux_membros_celula_membro (membro_id)` quando `papel_celula` é nulo ou não está entre líder, auxiliar e visitante. Papel ausente ou inválido conta como membro.
- `ux_membros_celula_lideranca (membro_id)` quando `papel_celula IN ('LIDER_CELULA', 'AUXILIAR_CELULA')`. Com isso, `findCelulaContextByMembroId` encontra uma única célula da sessão, sem precisar de seletor.
- `ux_membros_celula_par (celula_id, membro_id)`.

E `ux_multiplicacao_em_analise (celula_origem_id)` para multiplicações em análise não excluídas.

Não há índice de um único líder por célula: vários líderes na mesma célula são válidos. A migration também remove `ux_multiplicacao_membros_um_lider`, para a proposta poder indicar mais de um líder da nova célula. Os services conferem essas regras antes de gravar. Os índices só protegem contra gravações simultâneas, que a aplicação não consegue ver. O repository traduz a violação `23505` pelo nome do índice para uma mensagem em português. "Ter ao menos um líder" não cabe em índice e fica só nos services.

### 4. Autorização nas Server Actions

- `Perfil.SECRETARIA` e `SECRETARIA_ROLES = [SECRETARIA, ADMINISTRADOR_IGREJA]` em `controleacesso/domain`.
- `AutorizacaoService.exigirPerfil(userId, perfis)` em `controleacesso/application`. As actions da Secretaria obtêm o usuário com `getUser()`, chamam essa verificação e só então o service do caso de uso.
- `AutorizacaoService.exigirLiderancaCelula(userId)` confere o perfil Líder ou Auxiliar e devolve a célula do vínculo ativo de liderança. As actions de Membros para listar candidatos e vincular pessoa existente usam essa célula, sem aceitar id de célula enviado pela tela.
- Enviar e excluir multiplicação, e também desvincular e alterar papel em Membros, usam `exigirLiderancaCelula` e recusam registro de outra célula. Em Membros, a liderança só desvincula membro e visitante.

O acesso direto às tabelas pela Data API não passa por essas verificações e continua dependendo só das policies de RLS.

### 5. Actions separadas por área

Novas `actions/secretaria/celulas` e `actions/secretaria/multiplicacoes`. `listCelulas`, `getCelula`, `createCelula` e `listMembrosDisponiveisParaLiderar` saem de `actions/celulas`, que mantém o que Membros, Encontros, Organograma e Multiplicação usam.

A lógica continua em `modules/celulas` e `modules/multiplicacao`. Mover para `modules/secretaria` duplicaria as regras de vínculo.

### 6. Rotas e destino inicial

- `/secretaria/celulas`, `/secretaria/celulas/[id]` e `/secretaria/multiplicacoes`. `/celulas` e `/celulas/:id` redirecionam de forma temporária em `next.config.js`.
- Os redirecionamentos para `/dashboard` permanecem. Quando `ProtectedRoute` recusar `/dashboard`, envia para a primeira rota permitida ao perfil; sem nenhuma, para `/nao-autorizado`. Em outras rotas, a recusa não muda.

### 7. Telas

- **Listagem:** sai "Editar". O filtro e o selo passam a três status.
- **Detalhe:** o cartão de informações ganha "Editar dados", "Acrescentar líder", "Trocar líder", "Ativar/Inativar" e "Excluir célula". Ação indisponível fica desabilitada com o motivo. `ModalCadastroCelula` passa a atender criação e edição; na edição, não mostra líder nem status. O detalhe lista todos os líderes.
- **Membros da célula:** nova coluna "Papel" e, por linha, alterar papel, transferir e desvincular. Ao lado de "Cadastrar novo membro", entra "Vincular membro existente", com busca por nome.
- **Solicitações:** cartões com os dados da proposta, "Aprovar" (com confirmação dos efeitos) e "Rejeitar" (motivo obrigatório). O detalhe de uma célula Em multiplicação aponta para a solicitação.
- **Multiplicação (líder):** sai "Multiplicar"; as etapas passam a três; o motivo da rejeição aparece no cartão; "Excluir" some em finalizadas.
- **Membros (líder e auxiliar):** a lista deixa de incluir os líderes. O filtro fica em um método próprio do service, porque `listTodosMembros` também atende o Organograma e o detalhe da célula, que continuam mostrando os líderes. Ao lado do cadastro, entra "Vincular membro existente", com o mesmo modal do detalhe da célula; cada área informa suas actions por prop.
- **Formulário de membro:** para quem é líder, o cargo fica somente leitura. Esse caso só ocorre no detalhe da célula, pela Secretaria.
- **Multiplicação:** a proposta indica um ou mais líderes entre os participantes. `multiplicacao_membros.lider_nova_celula` marca cada líder. `lider_membro_id` permanece com o primeiro líder indicado, para leitura legado.
- `Informacao` recebe a ação de desvínculo por prop, para o detalhe usar a action da Secretaria.

### 8. Rede passa a se chamar categoria

A coluna `celulas.rede` é renomeada para `categoria`, com os mesmos valores. O nome muda também no domínio (`CategoriaCelula`, em `categoria-celula.ts`), nos DTOs, na infra e nas telas. "Rede" fica livre para ser um tipo de grupo no change de grupos.

O rename vai na nova migration. `add_rede_celulas.sql` não é editada: já foi aplicada, e alterá-la não mudaria os bancos existentes. Em um banco novo, as duas em sequência chegam ao mesmo resultado.

`grupo_id`, que já existe, passa a ser editável com os registros não excluídos de `grupos`. Sem grupos, o campo informa que não há opções e a célula pode ser salva.

*Alternativa:* criar `categoria` e manter `rede` em sincronia evitaria a janela de incompatibilidade, mas deixaria duas colunas para o mesmo dado.

### 9. Fim do estado Autorizada

`StatusMultiplicacao` fica com Em planejamento, Em análise e Finalizada. O parser trata "Autorizada" como Em análise. `multiplicacao` ganha `motivo_rejeicao`, `decidido_em` e `decidido_por`; o motivo é limpo no reenvio.

## Migração de dados

Arquivo `migrations/gerenciamento_celulas_secretaria.sql`, em uma transação:

1. Garantir `membros_celula.data_saida` e `desvinculado_por` com `ADD COLUMN IF NOT EXISTS`.
2. Normalizar `papel_celula` (maiúsculas, sem espaços) quando corresponder a um papel válido.
3. Encerrar vínculos ainda ativos em células já excluídas.
4. Criar `celulas.status`: `INATIVA` quando `ativa = false`, `ATIVA` nas demais; depois o `CHECK`.
5. Criar as colunas de decisão em `multiplicacao` e converter "Autorizada" em "Em análise".
6. Marcar `EM_MULTIPLICACAO` nas células ativas com multiplicação em análise.
7. Renomear `celulas.rede` para `categoria`, se ainda não renomeada, e atualizar o comentário da coluna.
8. **Diagnóstico:** interromper com a lista de ids se houver pessoa membro de duas células, pessoa líder ou auxiliar em duas, vínculo repetido na mesma célula ou duas solicitações em análise. Célula com vários líderes não interrompe.
9. Criar os índices únicos.

**Impacto nos dados existentes**

- Conflitos do passo 8 são corrigidos por pessoas antes de repetir a migration. Escolher um vínculo automaticamente poderia tirar alguém da célula certa.
- Célula com dois ou mais líderes, como a célula 3, segue válida e não exige correção.
- Células ativas sem líder não são inativadas. Continuam funcionando e aparecem como "Sem líder" no detalhe. A regra vale a partir da próxima mudança de status ou liderança.
- Células inativas já marcadas como excluídas somem da listagem.

## Risks / Trade-offs

- [Se o servidor cair no meio de uma operação, ou a própria compensação falhar, sobram etapas pela metade] → A célula nova fica Inativa até os vínculos serem gravados, e troca de líder e transferência são um lote só. O diagnóstico lista os casos restantes: célula Em multiplicação sem solicitação em análise, ou o inverso, e multiplicação não finalizada com `celula_destino_id` preenchido. Neste último caso, a aplicação recusa nova decisão, e a correção é manual.
- [Duas ações simultâneas podem passar pela validação ao mesmo tempo, como desvincular o líder e ativar a célula] → A condição no `update` e os índices cobrem as duplicidades. O restante é aceito, porque poucas pessoas operam a Secretaria.
- [Policies desconhecidas podem bloquear as gravações, e `upsert` exige permissão de `INSERT` e de `UPDATE`] → A primeira task levanta o schema e as policies do ambiente.
- [Se `user_profiles` puder ser alterada pela própria conta, qualquer pessoa pode se dar o perfil Secretaria] → O app já grava essa tabela com a sessão do usuário. A primeira task verifica isso. Se confirmado, a correção precisa ser decidida antes da publicação.
- [Escrita direta nas tabelas pela Data API contorna os services] → Os índices seguram a exclusividade. Perfil, liderança obrigatória e status dependem de RLS, fora deste change.
- [Ninguém acessa a gestão após a publicação] → Atribuir o perfil a uma conta antes de publicar.
- [A busca em Membros mostra à liderança pessoas de toda a igreja] → A consulta devolve só id, nome, células que a pessoa integra e papel em cada uma. Contato e demais dados só aparecem depois do vínculo, na ficha.
- [O novo líder não recebe o perfil Líder] → A tela avisa isso ao trocar o líder e ao aprovar.
- [Compensação sem testes automatizados] → Verificar os services com repositories simulados que falham em cada etapa.

## Migration Plan

1. Rodar o diagnóstico no ambiente e corrigir os conflitos. Célula com vários líderes não é conflito.
2. Fazer backup e aplicar a migration.
3. Atribuir o perfil Secretaria ou Administrador da Igreja a pelo menos uma conta.
4. Publicar o app logo em seguida, em horário de pouco uso. Entre a migration e a publicação, a gestão de células fica indisponível na versão antiga, que ainda consulta `rede`. Criar célula como Inativa e excluir multiplicação finalizada também falham, por causa do `CHECK`.

**Volta:** renomear `categoria` para `rede`, remover o `CHECK` e publicar a versão anterior. `ativa` segue correta para ela. Multiplicações já aprovadas não são desfeitas.

## Open Questions

- Auxiliares continuam fora da seleção de participantes, como hoje. Se o auxiliar costuma assumir a nova célula, convém rever essa regra em outro change.
