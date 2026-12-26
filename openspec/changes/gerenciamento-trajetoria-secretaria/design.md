# Design

## Context

Motivação e escopo em `proposal.md`; comportamento em `specs/`. Estado atual que condiciona a solução:

- `TrajetoriaService.syncPassosConcluidos` recebe todos os passos marcados e apaga de `membros_passos` as conclusões que não vieram na lista. Um passo excluído não aparece no formulário e, por isso, teria a conclusão apagada no próximo "Salvar" de cada pessoa. O mesmo ocorre se a trajetória carregar sem passos.
- `registerMembro.tsx` usa `initialFases` (fases fixas, sem id de passo) quando a leitura falha ou vem vazia. No cadastro novo, marca a trajetória como pronta mesmo depois de uma falha.
- `calculateState` bloqueia a fase seguinte, só na tela. O servidor nunca conferiu essa ordem.
- `getAtiva`, usado no cadastro novo, não busca os passos sem fase. `getTrajetoriaDoMembro` busca e os devolve primeiro, como um grupo de id 0 e ordem 0, com o nome da trajetória.
- `findAtiva` parte das fases não excluídas. Um passo ligado a uma fase excluída some de todas as telas.
- O formulário é o mesmo em Membros e no detalhe da célula da Secretaria (`CelulaDetalheScreen`).
- O cliente Supabase não abre transação entre chamadas, e o projeto mantém as regras nos services, sem functions nem triggers. Não há suíte de testes da aplicação.

**Levantamento no ambiente (26/12/2026, somente leitura):**

- Há uma trajetória, "Trajetória Pastoral" (id 1), ativa, com 4 fases e 18 passos, equivalentes aos de `initialFases`. Todos têm `trajetoria_id` e `ordem` preenchidos. Nenhum passo está sem fase.
- `membros_passos` tem 336 conclusões de 30 pessoas, todas com data e nenhuma marcada como excluída.
- `trajetoria`, `grupos_trajetoria` e `passos` estão sem RLS, como `grupos`. `membros_passos` tem RLS com policies que permitem tudo a contas autenticadas.
- O banco tem colunas ausentes das migrations: `passos.curso_id` e, em `membros_passos`, auditoria e `deletado`. Este change não as usa.

## Goals / Non-Goals

**Goals:**

- Impedir, no servidor, que salvar uma pessoa apague conclusões que ninguém desmarcou.
- Ter uma única montagem da trajetória para ficha, cadastro, edição e gestão.
- Garantir que nenhuma falha parcial faça um passo ou uma conclusão desaparecer.

**Non-Goals:**

- Criar functions ou triggers, ou alterar RLS.
- Tornar atômico o "Salvar" do formulário de membro, pendência já registrada.
- Alinhar as migrations às colunas que só existem no banco.

## Decisions

### 1. O formulário envia só o que mudou

`trajetoria?: number[]` passa a ser:

```ts
interface AlteracoesTrajetoriaDto {
  marcados: number[];
  desmarcados: number[];
}
```

A tela guarda o estado carregado e, ao salvar, compara com o atual. Sem carga bem-sucedida, o campo não é enviado.

No servidor, `TrajetoriaService.registrarAlteracoes(membroId, alteracoes)` substitui `registrarPassosConcluidos` e `syncPassosConcluidos`, no cadastro e na edição:

1. Descarta, das duas listas, os ids que não são passos ativos da trajetória.
2. De `marcados`, grava só os que ainda não têm conclusão, para não trocar a data original.
3. De `desmarcados`, apaga só esses ids.

O formato é validado no início de `createFromUI` e `updateFromUI`, antes de gravar os dados pessoais. Um array no formato antigo, vindo de uma aba aberta antes da publicação, é recusado com o pedido de recarregar a página.

*Alternativa:* manter a lista completa e limitar a remoção aos passos ativos. Protege os passos excluídos, mas ainda apagaria a marcação feita por outra pessoa enquanto o formulário estava aberto.

### 2. Montagem única, em função pura no domínio

`modules/trajetoria/domain/estrutura-trajetoria.ts` recebe as fases e os passos não excluídos e devolve as fases ordenadas, cada uma com seus passos, e os passos sem fase. Regras:

- Ordena por `ordem` e, em empate, por `id`, para a exibição ser estável.
- Passo cuja fase não está na lista entra em "Sem fase". É a garantia de que uma falha parcial ou uma ação simultânea nunca esconde um passo.

O repository passa a fazer três leituras simples (trajetória ativa, fases e passos por `trajetoria_id`) no lugar da consulta aninhada e de `findPassosSoltos`.

O DTO da ficha e do formulário troca `ordem` por `numero`: a posição entre as fases visíveis, a partir de 1, ou `null` em "Sem fase", que vem por último e com `id` nulo. Fases sem passos saem desse DTO, mas aparecem na gestão. `getAtiva` usa a mesma montagem, sem conclusões.

### 3. Operações da gestão

`GestaoTrajetoriaService` fica separado de `TrajetoriaService`, que continua cuidando do progresso da pessoa. Os dois usam o mesmo `TrajetoriaRepository`.

| Operação | Regras antes de gravar | Gravação |
|---|---|---|
| `getEstrutura` | — | — |
| `criarFase`, `criarPasso` | nome; fase ativa, se informada | uma linha, com `ordem` = maior do destino + 1 |
| `renomearFase` | nome | uma linha |
| `editarPasso` (nome e fase) | nome; fase ativa, se informada | uma linha; se a fase mudou, vai para o fim do destino |
| `reordenarFases`, `reordenarPassos` | os ids recebidos são exatamente os atuais da lista | uma linha por item cuja `ordem` mudou |
| `contarConclusoes(passoId)` | passo ativo | — |
| `excluirPasso` | passo ativo | exclusão lógica de uma linha; `membros_passos` não muda |
| `excluirFase` | fase ativa | decisão 4 |

Toda gravação filtra `deletado = false` e confere se a linha voltou. Se não voltou, o item foi excluído por outra pessoa e a operação é recusada. Sem trajetória ativa, as operações são recusadas e a tela informa a situação.

A reordenação recebe a lista completa de ids, e não "subir" ou "descer", para o servidor detectar que a tela está desatualizada. Uma falha no meio pode deixar uma ordem intermediária, sem perda de dados. A tela recarrega e a ação pode ser repetida.

*Alternativa:* um único `upsert` tornaria a reordenação atômica, mas exige reenviar as colunas obrigatórias e poderia desfazer uma renomeação simultânea.

### 4. Exclusão de fase: mover primeiro, excluir depois

1. Mover os passos ativos da fase para "Sem fase", um a um, na ordem atual e depois do último existente.
2. Excluir logicamente a fase.

Sem compensação: se falhar durante o passo 1, a fase continua com os passos restantes e os já movidos aparecem em "Sem fase". Repetir a exclusão conclui o trabalho. Se outra pessoa criar um passo na fase entre as duas etapas, a decisão 2 o mostra em "Sem fase".

*Alternativa:* só excluir a fase e deixar a decisão 2 resolver. Seria uma gravação única, mas os passos guardariam o vínculo com uma fase excluída e a ordem deles se misturaria à de "Sem fase".

### 5. Erros esperados voltam como resultado

As actions de alteração devolvem `ResultadoTrajetoriaDto<T>` (`{ success: true, data }` ou `{ success: false, error }`), porque o Next.js oculta em produção a mensagem de exceções. É o mesmo desenho de `actions/secretaria/grupos`. O service lança `ErroTrajetoria` para recusas, e um helper em `modules/trajetoria/application` o converte. Outros erros continuam subindo.

*Alternativa:* reaproveitar `ErroVinculo`. Descartado porque ele pertence a `celulas` e trata de vínculos e compensação.

### 6. Autorização

`actions/secretaria/trajetoria` segue `actions/secretaria/grupos`: `getUser()`, `AutorizacaoService.exigirPerfil` com `SECRETARIA_ROLES` e só então o service, em consultas e alterações, inclusive na contagem de conclusões. A contagem devolve só o número, sem nomes. As alterações revalidam `/secretaria/trajetoria`, `/membros` e `/secretaria/celulas/[id]`.

As actions atuais de `actions/trajetoria`, usadas por líder, auxiliar e Secretaria, mantêm o acesso de hoje.

### 7. Migration `09-gerenciamento_trajetoria_secretaria.sql`

```sql
BEGIN;

ALTER TABLE public.grupos_trajetoria
  ALTER COLUMN trajetoria_id SET NOT NULL,
  ALTER COLUMN ordem SET NOT NULL;

ALTER TABLE public.passos
  ALTER COLUMN trajetoria_id SET NOT NULL,
  ALTER COLUMN ordem SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_trajetoria_ativa
  ON public.trajetoria ((true))
  WHERE ativa = true AND deletado = false;

COMMIT;
```

`passos.grupo_id` continua aceitando nulo: é o que representa "Sem fase". Não há índice único de `ordem`, porque a reordenação linha a linha passa por valores repetidos.

Nenhuma linha muda. No ambiente consultado, os dados já atendem às restrições. `migrations/diagnostico_trajetoria_secretaria.sql`, só com `SELECT`, lista o que impediria a migration em outro ambiente: campos nulos e mais de uma trajetória ativa. Também lista passos ligados a fase excluída.

### 8. Telas

**Gestão** (`/secretaria/trajetoria`, com `ProtectedRoute`). No menu, "Gerenciar trajetória" entra na seção Secretaria, depois de grupos, com `IconRoute`.

```text
+- Gerenciar trajetória -------------- [+ Fase] -+
| 1  Pastoreio 1    7 passos      [^][v][edit][x]|
|      Assíduo no culto           [^][v][edit][x]|
|      ...                             [+ Passo] |
| 2  Pastoreio 2    5 passos      [^][v][edit][x]|
+------------------------------------------------+
| -  Sem fase       0 passos           [+ Passo] |
+------------------------------------------------+
```

- Lista única, sem o padrão de lista e detalhe: o conteúdo é curto e a ordem precisa ser vista inteira.
- "Sem fase" fica sempre no fim, sem número e sem ações próprias, exceto "+ Passo".
- `ModalFase` (nome) e `ModalPasso` (nome e fase) atendem criação e edição. `ModalPasso` avisa, na edição, que renomear mantém as conclusões e que um passo com outro significado deve ser criado à parte.
- A confirmação de excluir passo mostra quantas pessoas o concluíram e avisa que a tela não permite desfazer. Se a contagem falhar, a exclusão não é oferecida. A de excluir fase informa quantos passos vão para "Sem fase".
- Durante uma gravação, as ações ficam desabilitadas. Depois de qualquer resultado, a tela recarrega a estrutura.

*Alternativa:* arrastar para ordenar. Exigiria uma biblioteca nova e é pior no celular e no teclado.

**Formulário de membro:** saem `initialFases`, `calculateState` e o bloqueio. O indicador de etapas mostra só as fases numeradas, e cada uma fica verde quando concluída. A aba distingue quatro estados: carregando, falha (`ErrorBox`), sem passos e pronta.

**Ficha:** usa `numero` no lugar de `ordem`. "Sem fase" mostra o anel de progresso sem número. Sem passos, aparece um aviso no lugar da área em branco.

## Risks / Trade-offs

- [A gestão ir ao ar sem a proteção das conclusões apagaria histórico] → O bloco 1 das tasks vem antes da tela, e tudo é publicado junto ou o bloco 1 primeiro.
- [Exclusão de passo por engano não se desfaz pela tela] → Confirmação com a contagem. As conclusões ficam no banco, e `deletado = false` no passo as traz de volta.
- [Renomear um passo muda o sentido de conclusões antigas] → Aviso no `ModalPasso`. A decisão é da Secretaria.
- [Um passo marcado e excluído enquanto o formulário estava aberto é descartado sem aviso próprio] → Aceito por ser raro. A ficha recarrega ao salvar e mostra o resultado.
- [Duas pessoas criando ao mesmo tempo podem gerar a mesma `ordem`] → O desempate por `id` mantém a lista estável, e a próxima reordenação corrige.
- [Sem RLS, uma conta autenticada pode alterar a trajetória direto pela Data API] → Risco já existente e compartilhado com `grupos`. Registrar em `docs/baseline/pendencias.md`.

## Migration Plan

1. Rodar o diagnóstico em cada ambiente e corrigir manualmente o que ele apontar.
2. Aplicar a migration `09`. Ela é compatível com a versão atual do app.
3. Publicar o app.

**Rollback:** a versão anterior do app volta a apagar conclusões de passos excluídos. Depois que a Secretaria excluir algum passo, não voltar a uma versão anterior ao bloco 1. A migration pode permanecer.
