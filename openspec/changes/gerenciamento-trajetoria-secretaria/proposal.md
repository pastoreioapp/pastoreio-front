# Proposal

## Why

A trajetória da igreja já está no banco e já aparece na ficha das pessoas, mas ninguém consegue alterá-la pelo Pastoreio. Abrir essa gestão hoje também seria arriscado: ao salvar uma pessoa, o sistema apaga toda conclusão que o formulário não enviou, então excluir um passo faria as conclusões dele sumirem aos poucos.

## What Changes

- Nova área de trajetória na Secretaria, para Secretaria e Administrador da Igreja, válida para toda a igreja, sem recorte por célula.
- Criar, renomear, ordenar e excluir fases e passos da trajetória existente. Um passo pode ter fase ou ficar em "Sem fase", e pode trocar de fase.
- Excluir um passo o retira da ficha e do formulário e conserva as conclusões no banco. Antes de confirmar, a Secretaria vê quantas pessoas o concluíram.
- Excluir uma fase leva os passos dela para o fim de "Sem fase", na mesma ordem e com as conclusões.
- Salvar uma pessoa passa a gravar só os passos que foram marcados ou desmarcados naquela edição.
- **BREAKING** — A marcação fica livre entre fases. Deixa de ser preciso completar uma fase para marcar passos da seguinte.
- **BREAKING** — As fases fixas de reserva do formulário deixam de existir. Trajetória vazia ou falha ao carregar passam a ser informadas.
- Passos sem fase passam a aparecer também no cadastro de uma nova pessoa. Hoje só aparecem na edição e na ficha.

### Fora de escopo

- Criar, renomear, desativar ou trocar de trajetória. A igreja continua com uma só.
- Restaurar pela tela fases e passos excluídos.
- Ligar passos a cursos. `cursos: [Cursos] Independência da trajetória e da célula` continua valendo, e `passos.curso_id` segue sem uso.
- Descrição de passo, prazos e responsáveis.
- Histórico de quem marcou ou desmarcou cada passo.
- Políticas de acesso por linha no banco e a conferência de célula nas consultas da ficha, que seguem pendentes em `docs/baseline/pendencias.md`.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `secretaria`: responsável pela gestão da trajetória, no novo subcontexto `[Trajetória]`: fases e passos, exclusão de fase e exclusão de passo.
- `celulas`: continua responsável pelo progresso da pessoa. `[Trajetória] Progressão entre fases` passa a permitir marcação livre, e `[Trajetória] Registro das conclusões` passa a gravar só o que mudou, sem fases de reserva.
- `controle-de-acesso`: `[Perfis] Escopo do papel Secretaria`, `[Perfis] Permissões por perfil` e `[Perfis] Verificação nas operações da Secretaria` passam a cobrir a gestão da trajetória.

`cursos` não muda. `secretaria: [Membros] Cadastro pela Secretaria` também não muda: já remete à regra de `celulas`.

## Impact

- **Banco:** uma migration só de estrutura, que garante uma única trajetória ativa e torna obrigatórios os campos de vínculo e ordem. Nenhuma linha muda.
- **Dados existentes:** 4 fases, 18 passos e 336 conclusões de 30 pessoas (consulta de 26/12/2026), todos preservados.
- **Módulos:** `trajetoria`, `secretaria` (cadastro de membro) e `controleacesso` (rotas).
- **Actions:** nova `actions/secretaria/trajetoria`; muda o formato da trajetória enviada por `createMembroFromUI` e `updateMembroFromUI`.
- **Telas:** nova `/secretaria/trajetoria`; ajustes na aba Trajetória do formulário de membro (usado em Membros e no detalhe da célula), na ficha e no menu.
- **Dependências:** nenhuma nova.
