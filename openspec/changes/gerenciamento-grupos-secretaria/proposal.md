# Proposal

## Why

A estrutura da igreja (da Sede até o Setor, passando por Rede, Campus, Distrito e Área) já existe no banco e pode ser escolhida no cadastro da célula, mas ninguém consegue criá-la, reorganizá-la nem vê-la por inteiro no Pastoreio. A gestão de células deixou essa parte para um change próprio, que é este.

## What Changes

- Nova área de grupos na Secretaria, separada das telas operacionais da célula, para Secretaria e Administrador da Igreja.
- Criar, consultar, editar e excluir grupos nos seis tipos fixos: **Sede**, **Rede**, **Campus**, **Distrito**, **Área** e **Setor**. A ordem é obrigatória, do mais amplo ao mais específico: Sede → Rede → Campus → Distrito → Área → Setor (só a Sede fica no topo, sem superior).
- Mover um grupo pela edição do grupo superior. Subgrupos e células acompanham o grupo movido (INV-GRP-02), e ciclos são recusados (INV-GRP-01).
- Vincular e realocar células entre grupos, uma ou várias por vez, a partir do grupo.
- Conferir novamente os vínculos depois de gravar. Se a restauração não puder ser concluída em ações simultâneas, informar à Secretaria que a operação ficou incompleta e que os vínculos precisam ser revistos.
- Excluir apenas grupos sem subgrupos nem células (INV-GRP-03).
- Organograma da igreja, com todos os grupos e células e, à parte, as células sem grupo.
- **BREAKING** — Uma célula vinculada a um grupo não pode mais voltar a ficar sem grupo, só trocar. Hoje a edição da célula permite retirá-lo. A criação sem grupo continua permitida.

### Fora de escopo

- Líderes ou responsáveis por grupo, e perfis de acesso para eles.
- Metas por grupo. As tabelas existentes não mudam.
- Tipos de grupo além dos seis fixos acima, ou hierarquia configurável por igreja.
- Mover grupos arrastando no organograma. A movimentação é feita na edição do grupo.
- Histórico de movimentações e restauração de grupos excluídos.
- Mudanças no Organograma da célula, usado por líder e auxiliar.
- Políticas de acesso por linha no banco, que seguem pendentes em `docs/baseline/pendencias.md`.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `secretaria`: capability responsável pelas regras de grupos, no novo subcontexto `[Grupos]`: tipos e ordem, continuidade da hierarquia, prevenção de ciclos, exclusão, realocação de células e organograma da igreja. `[Células] Cadastro de célula` passa a impedir a retirada do grupo.
- `controle-de-acesso`: `[Perfis] Permissões por perfil` e `[Perfis] Verificação nas operações da Secretaria` passam a cobrir a gestão de grupos. `[Perfis] Tela inicial por perfil` não muda.

`celulas` e `cursos` não mudam. Na multiplicação, a nova célula continua herdando o grupo da origem, conforme `secretaria: [Multiplicação] Aprovação`.

## Impact

- **Banco:** diagnóstico só com consultas. Correção de `grupos.tipo` e da hierarquia, se necessária, é manual. A migration, se houver, só altera estrutura.
- **Módulos:** `celulas`, onde a entidade `Grupo` já está, e `controleacesso`.
- **Actions:** nova `actions/secretaria/grupos`; `listGrupos` sai de `actions/secretaria/celulas`.
- **Telas:** nova `/secretaria/grupos`; ajuste no campo Grupo do formulário de célula e no menu.
- **Dependências:** nenhuma nova. O organograma usa o `reactflow`, já instalado.
