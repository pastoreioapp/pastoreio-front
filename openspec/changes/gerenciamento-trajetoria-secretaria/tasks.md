# Tasks

"Verificação padrão" significa `npm run lint` e `npx tsc --noEmit` sem erros novos. "Script temporário" é um script com repositories simulados, que não entra no repositório. Nos testes com dados reais, usar uma pessoa e itens de teste e desfazer tudo no fim: há conclusões reais no banco.

## 1. Proteção das conclusões

- [ ] 1.1 Domain: criar `estrutura-trajetoria.ts` em `modules/trajetoria/domain`, conforme a decisão 2 de `design.md`. Verificar com script temporário: ordem por `ordem` e `id`; passo sem fase e passo com fase ausente da lista ficam em "Sem fase"; fase sem passos é mantida.
- [ ] 1.2 Infra: em `TrajetoriaRepository`, trocar `findAtiva` e `findPassosSoltos` pelas três leituras da decisão 2. Depende de 1.1. Verificar: verificação padrão e nenhuma consulta aninhada de fases e passos no arquivo.
- [ ] 1.3 Application: criar `AlteracoesTrajetoriaDto` e `registrarAlteracoes`, remover `registrarPassosConcluidos` e `syncPassosConcluidos`, e montar os DTOs da ficha e do cadastro com `numero` e "Sem fase" por último. Depende de 1.2. Verificar com script temporário: os cenários de `celulas: [Trajetória] Registro das conclusões`; um passo já concluído que venha em `marcados` mantém a data; o cadastro novo recebe os passos sem fase.
- [ ] 1.4 Application: em `CadastroMembroService`, receber o novo formato no cadastro e na edição e validá-lo antes de qualquer gravação. Depende de 1.3. Verificar com script temporário: um array no formato antigo é recusado sem gravar dados pessoais; sem o campo, nenhuma conclusão muda.
- [ ] 1.5 UI: em `registerMembro.tsx`, guardar o estado carregado e enviar só `marcados` e `desmarcados`; não enviar o campo quando a carga falhar, inclusive no cadastro novo. Adaptar formulário e ficha ao novo DTO só no necessário para compilar. Depende de 1.4. Verificar no navegador, com conta de líder: editar só o telefone mantém as datas de `membros_passos`; marcar um passo e desmarcar outro altera só esses dois. Com um passo de teste concluído e marcado como `deletado` no banco, salvar a pessoa mantém a conclusão. No mobile, conferir o alcance do "Salvar".

## 2. Formulário e ficha

- [ ] 2.1 UI: em `components/trajetoria.tsx`, remover `initialFases`, `calculateState` e o bloqueio, e ajustar o indicador de etapas às fases numeradas. Depende de 1.5. Verificar no navegador: com a primeira fase incompleta, marcar um passo da terceira e ver o resultado na ficha; "Sem fase" aparece por último e sem número. No mobile, conferir cartões e indicador com oito fases.
- [ ] 2.2 UI: na aba Trajetória do formulário, separar os estados carregando, falha, sem passos e pronta. Depende de 2.1. Verificar no navegador: com a leitura forçada a falhar, a aba mostra o erro, o restante é salvo e as conclusões não mudam; sem passos, aparece o aviso e o cadastro conclui. No mobile, conferir os avisos.
- [ ] 2.3 UI: na ficha, usar `numero`, mostrar "Sem fase" com o anel sem número e o aviso de trajetória sem passos. Depende de 1.5. Verificar no navegador: ficha e formulário mostram as mesmas fases, números e passos, em Membros e no detalhe da célula da Secretaria. No mobile, conferir os cartões.

## 3. Banco e operações da gestão

- [ ] 3.1 Escrever `migrations/diagnostico_trajetoria_secretaria.sql`, só com consultas, e `migrations/09-gerenciamento_trajetoria_secretaria.sql`, conforme a decisão 7 de `design.md`. Verificar em banco de teste: o diagnóstico lista os conflitos plantados; a migration aplica sem mudar linhas; uma segunda trajetória ativa e um passo sem `trajetoria_id` são recusados; um passo sem `grupo_id` é aceito.
- [ ] 3.2 Application: criar os DTOs da gestão, `ErroTrajetoria` e o helper que o converte em `ResultadoTrajetoriaDto`. Depende de 1.3. Verificar com script temporário: uma recusa vira `success: false` com a mensagem, e outro erro continua subindo.
- [ ] 3.3 Infra: acrescentar ao `TrajetoriaRepository` inserir, atualizar e excluir logicamente fases e passos, e contar conclusões de um passo. Extrair payloads e rows para `trajetoria.types.ts`. Depende de 1.2. Verificar: verificação padrão; toda atualização filtra `deletado = false` e informa se a linha foi alterada; nenhuma dessas operações grava em `membros_passos`.
- [ ] 3.4 Application: criar `GestaoTrajetoriaService` com as operações das decisões 3 e 4. Depende de 3.2 e 3.3. Verificar com script temporário: os cenários de `secretaria: [Trajetória] Fases e passos`, `[Trajetória] Exclusão de fase` e `[Trajetória] Exclusão de passo`; falha no meio da exclusão de fase não esconde passos, e repetir conclui; lista desatualizada, fase excluída como destino e item já excluído são recusados.
- [ ] 3.5 Adapter: criar `actions/secretaria/trajetoria` com `exigirPerfil` em todas as operações, conforme a decisão 6, e atualizar `src/app/actions/README.md`. Depende de 3.4. Verificar: verificação padrão; com conta de líder, consulta, contagem e exclusão são recusadas e nada muda.

## 4. Tela da Secretaria

- [ ] 4.1 Navegação: incluir `/secretaria/trajetoria` em `navigation.ts` e `MenuItems.tsx`, criar a página com `ProtectedRoute` e o hook que carrega a estrutura. Depende de 3.5. Verificar no navegador: Secretaria e Administrador da Igreja veem o item e abrem a página; líder não vê o item e é recusado pela URL. No mobile, conferir o menu.
- [ ] 4.2 UI: criar a lista de fases e passos, com "Sem fase" no fim, e as ações de ordenar. Depende de 4.1. Verificar no navegador: a lista corresponde ao banco; mover fase e passo persiste após recarregar; o primeiro não sobe e o último não desce; com outra aba desatualizada, a ordenação é recusada e a lista recarrega. No mobile, conferir se os botões de cada linha são alcançáveis com nomes longos.
- [ ] 4.3 UI: criar `ModalFase` e `ModalPasso`, para criação e edição. Depende de 4.2. Verificar no navegador: criar fase e passos com e sem fase, renomear e trocar um passo de fase; o passo vai para o fim do destino e mantém as conclusões. No mobile, conferir os modais e seus botões.
- [ ] 4.4 UI: ligar as exclusões, com as confirmações da decisão 8. Depende de 4.2. Verificar no navegador, com itens de teste: a contagem corresponde ao banco; cancelar não altera nada; o passo excluído some da ficha e do formulário e a conclusão permanece no banco; os passos da fase excluída vão para o fim de "Sem fase", na mesma ordem. No mobile, conferir as confirmações.

## 5. Integração

- [ ] 5.1 Percorrer com as contas da Secretaria e de líder: criar uma fase com dois passos, concluir um deles em uma pessoa de teste, trocar o passo de fase, excluir a fase, abrir a edição da pessoa, excluir o passo em outra sessão e salvar. Depende dos blocos 2 e 4. Verificar: cada etapa aparece igual na gestão, na ficha e no formulário; o total de `membros_passos` das pessoas reais é o mesmo do início; os itens de teste foram removidos.
- [ ] 5.2 Atualizar `README.md`, com a rota, as actions, a migration e o módulo `trajetoria`, e `docs/baseline/pendencias.md`: retirar as pendências de trajetória de reserva e de sequência das fases e registrar a falta de RLS nas tabelas da trajetória e as colunas ausentes das migrations. Verificar: os dois arquivos correspondem ao que foi entregue.
- [ ] 5.3 Rodar `npm run lint`, `npx tsc --noEmit` e `npm run build`. Verificar: os três terminam sem erro.

## Workflow follow-up

- Rodar o diagnóstico e aplicar a migration `09` em cada ambiente antes de publicar o app.
- Ao arquivar, ampliar o Purpose de `secretaria/spec.md`, que hoje cita só a gestão das células, para incluir a trajetória da igreja.
