# Proposal

## Why

A gestão de células permite cadastrar, listar e consultar, mas não administrar o ciclo de vida: não há edição, mudança de status, exclusão, troca de liderança nem transferência de membros. A multiplicação para em análise, porque ninguém pode aprová-la. Além disso, essas telas pertencem à Secretaria, mas hoje são do líder.

## What Changes

- **BREAKING** — Novo perfil Secretaria. A gestão de células passa a ser exclusiva de Secretaria e Administrador da Igreja. O perfil Líder perde esse acesso e mantém as áreas da própria célula.
- As operações da Secretaria passam a conferir o perfil também no servidor, não só na abertura da página.
- As telas passam para a área da Secretaria. O detalhe da célula concentra consulta e alterações, e a ação "Editar" sai da listagem.
- Edição de nome, categoria, grupo, local, dia e horário. O grupo é escolhido entre os já registrados.
- **BREAKING** — A rede da célula passa a se chamar categoria, nas telas, no código e no banco. Os valores não mudam.
- Status da célula: Ativa, Em multiplicação e Inativa. Célula em funcionamento exige ao menos um líder (INV-CEL-01). Uma célula pode ter vários líderes, como no caso de casal.
- Exclusão lógica de célula inativa e sem vínculos ativos.
- Consulta e alteração dos papéis na célula. A Secretaria pode acrescentar um líder sem retirar os atuais, remover um líder se outro permanecer e substituir um líder específico.
- Vínculo de pessoa já cadastrada, pela Secretaria em qualquer célula e por líder e auxiliar na própria, em Membros.
- Transferência formal entre células, só pela Secretaria.
- Membros deixa de listar os líderes da célula. O cadastro deles passa a ser mantido pela Secretaria no detalhe da célula.
- **BREAKING** — Exclusividade de vínculo (INV-CEL-02): cada pessoa é membro de no máximo uma célula e líder ou auxiliar de no máximo uma. Quem lidera, hoje impedido de ter outro vínculo, passa a poder ser membro ou visitante de outra célula.
- Deliberação da multiplicação pela Secretaria: aprovar cria a nova célula e move os participantes; rejeitar devolve ao planejamento com o motivo. A proposta indica um ou mais líderes para a nova célula. Não há trava por tempo, quantidade de membros ou frequência (RN-CEL-01).
- **BREAKING** — O estado Autorizada e a finalização pelo líder deixam de existir. Multiplicação finalizada não pode mais ser excluída.

### Fora de escopo

- Criar, editar ou hierarquizar grupos, inclusive a rede como tipo de grupo. Fica para o change de gestão de grupos.
- Tela para conceder perfis de acesso. O perfil Secretaria é atribuído diretamente no banco, e virar líder de uma célula não concede o perfil Líder à conta.
- Consulta de vínculos encerrados, cadastro geral de membros na Secretaria e exclusão de cadastro de pessoa.
- Políticas de acesso por linha no banco e verificação de perfil nas operações que não pertencem a este change.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `secretaria`: ciclo de vida da célula, composição, liderança, transferência e deliberação da multiplicação.
- `controle-de-acesso`: perfil Secretaria, permissões por perfil e tela inicial por perfil, com a Central só para líder e auxiliar.
- `celulas`: exclusividade de vínculo, vínculo de pessoa já cadastrada pela liderança, proteção da liderança, envio, exclusão e efeito da multiplicação. A manutenção no detalhe da célula deixa de ser do líder.
- `membros`: deixa de existir. Todas as regras passam para `celulas`, onde os líderes da célula deixam de ser listados. O registro da trajetória pela Secretaria fica em `secretaria`.
- `cursos`: a gestão de inscrições no detalhe da célula passa do líder para a Secretaria.

## Impact

- **Banco:** nova migration com status da célula, rename de `rede` para `categoria`, motivo da rejeição e índices de unicidade. Nenhuma function é criada: as regras ficam nos services. Dados que já violem as novas regras precisam ser corrigidos antes dos índices.
- **Módulos:** `celulas`, `multiplicacao`, `controleacesso` e `secretaria`.
- **Actions:** novas actions da Secretaria; as de gestão saem de `actions/celulas`; `actions/multiplicacao` perde a finalização.
- **Telas:** `/celulas` passa a `/secretaria/celulas`, com redirecionamento; nova `/secretaria/multiplicacoes`; ajustes em Multiplicação, no formulário de membro e no menu.
- **Operação:** ao menos uma conta precisa receber o perfil Secretaria ou Administrador da Igreja antes da publicação. Sem isso, ninguém acessa a gestão de células.
- **Dependências:** nenhuma nova.
