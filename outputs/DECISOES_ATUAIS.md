# Decisões atuais — FAROFA CS 2026

Atualizado em 14/11/2026.

1. Projeto separado da RN BURGUER, em `work/farofa-cs-2026`. Código, repositório e deploy da hamburgueria devem ser preservados.
2. A atualização local/offline prevalece sobre o pedido original: React/Vite, Dexie/IndexedDB, PWA, sem contas, servidores ou bancos remotos. Sem Supabase/Firebase.
3. Pool: Ancient, Anubis, Nuke, Dust 2, Mirage, Cache, Inferno. Capas oficiais publicadas pela Valve/Steam, com cópias WebP locais e créditos em public/maps/CREDITS.md.
4. **Usuário: “eu quero montar os jogos, não sorteio”.** Remover sorteio. Organização escolhe participantes e fase de cada confronto, agenda classificatórias antecipadamente e altera a ordem dos jogos que não começaram. Não impor uma ordem aleatória ou exigir sorteio para liberar funcionalidades.
5. Vetos MD5, três vitórias em mapas para encerrar série, classificação por vitórias em séries, critérios configuráveis, MVP por média de KDAs por mapa, bônus de 10% somente na final e distribuição fixa dos PCs continuam válidos.
6. Configurações de pontuação e desempate devem ser definidas antes do início dos vetos. Agendar jogos por si só não congela as regras.
7. Dados oficiais iniciam sem resultados, demonstração é separada. Não transformar dados de exemplo em oficiais. Nenhum deploy externo ou contratação paga foi solicitado/executado nesta entrega.

O campo interno `draw` do formato de backup 1 foi preservado para compatibilidade; contém o primeiro par manual e o terceiro time, sem sorteio. Novos agentes devem seguir a interface de montagem manual.

8. Usuário solicitou imagens oficiais nos vetos e escolha de CT/TR pelo adversário do time responsável pelo pick. Cada mapa guarda o lado inicial de ambas as equipes, com lados complementares.
9. No decider, o vencedor do knife round escolhe CT ou TR (confirmado pelo usuário). A organização registra o vencedor; corrigir o vencedor limpa a escolha anterior. Não inventar um vencedor do knife.
10. A escolha pode ser salva após cada pick, antes de concluir todos os vetos. Fica bloqueada quando o resultado daquele mapa é registrado. Backups antigos sem lado continuam legíveis; não preencher retrospectivamente decisões que não foram registradas.

11. Usabilidade solicitada em 14/11/2026: vetos organizados em **Mapas → Lados → Revisão**, com a equipe da vez, seleção e confirmação próximas das cartas; ações encerradas não devem continuar aparecendo como pendentes. O knife do decider só é necessário se o mapa for disputado.
12. Registro de resultados deve identificar os times pelo nome, escudo e cor em cada campo; CT/TR não muda a ordem dos campos. Mostrar mapa, placar e vencedor em uma revisão antes de gravar. Próximo mapa deve começar com campos vazios. Correções devem informar os dados afetados antes da confirmação. Nenhuma mudança nas regras de pontuação foi solicitada nesta revisão.

## Visibilidade do KDA por jogador/mapa — 14/11/2026

O antigo formulário ficava abaixo do ranking e só aparecia no modo organização. Agora há uma página própria “KDA por mapa” no menu (#estatisticas), visível também em consulta, com ativação do lançamento na própria tela. Confronto e mapa são selecionados na página; os jogadores ficam agrupados por time, com K/D/A, KDA calculado ao digitar, situação individual e progresso de 10 jogadores. Atalhos em Confrontos e Ranking MVP. O ranking permanece separado em #mvp. O cálculo individual e o ranking compartilham a mesma função, sem alterar formato do banco ou backup.

Verificação: lançamento de 20/15/5 em demonstração isolada na porta 3104, KDA 1,67 e persistência após recarregar. Modo consulta bloqueia edição; viewport 390px sem overflow horizontal. Os dados da origem principal 127.0.0.1:3100 não foram manipulados. Para acessar a nova versão na porta 3100, pode ser necessário reabrir o app se o service worker anterior estiver ativo; não apagar dados do site.

## KDA salvo e ranking MVP — 14/11/2026

Investigação do relato de lançamento sem atualização: ranking(s) exige registro, mapa e série homologados, conforme requisito original de dados homologados. Nenhuma mudança de pontuação foi feita. A página MVP agora lista confrontos com K/D/A salvo e ainda excluído, quantidade de registros e mapas homologados, lançamentos faltantes, regra de zero mortes pendente e estado da série. Atalho seleciona o confronto na página KDA. Essa página explica os quatro passos, mostra situação MVP e permite homologar a série no mesmo local quando encerrada e com todos os mapas homologados. Aviso após salvar deixa explícito que ainda depende de homologação.

Verificação: pnpm check passou (24 testes); teste cobre salvar, homologar mapas, homologar série, atualização de ranking e reabertura. Navegador em localhost:3104/demonstração confirmou persistência do lançamento na tela e pendência no ranking, com 9 registros faltantes e série em andamento. Nenhum lançamento ou homologação foi realizado nos dados oficiais do usuário; o registro específico dele não foi inspecionado. Screenshot preview-mvp-pendencias.jpg.

## Resultado e K/D/A integrados — 14/11/2026

Pedido confirmado: ao colocar o resultado de um mapa, mostrar os jogadores de cada time e os campos de K/D/A na mesma tela. Em Confrontos, confirmar placar agora abre automaticamente o editor individual daquele mapa; salvar correção também retorna ao editor do mapa afetado. O editor é compartilhado com a página KDA por mapa, preservando IDs, dados existentes, fórmula, salvamento individual e homologação. Inclui dez jogadores por time identificado, progresso e botão de homologar mapa. Continuar leva ao próximo placar sem mudar de página; o histórico de cada mapa com resultado tem Lançar/Ver K/D/A. Abrir um confronto com estatísticas pendentes já mostra o primeiro mapa pendente. O usuário pode concluir mais tarde, sem bloquear os placares seguintes. Não houve mudança no banco, backup, regras de MVP ou homologação.

Verificação: pnpm check aprovado (lint, 24 testes, tipos e build). Navegador em localhost:3105/demonstração: salvar Nuke individual, continuar para Dust 2, definir lado, confirmar 13×9, ver abertura automática dos dez jogadores com campos vazios, salvar os dez e homologar Dust 2 na própria tela, continuar para Mirage, reabrir Nuke pelo histórico e confirmar valor anterior preservado. Layout 390px sem overflow horizontal. Screenshots preview-resultado-kda-integrado.jpg e preview-resultado-kda-mobile.jpg. Dados da origem oficial principal não manipulados.

## Simplificação do fluxo de operação — 14/11/2026

Usuário apontou poluição visual, informações repetidas e fluxo confuso. Confrontos agora tem resumo curto da série e etapas Placar/Jogadores. O editor de K/D/A integrado usa duas tabelas compactas (uma por time) no desktop e empilha no celular; cabeçalhos dos campos aparecem uma vez. A ação principal “Conferir mapa e continuar” homologa o mapa e abre o próximo placar somente após gravação bem-sucedida. “Preencher depois” mantém alternativa de seguir com pendências. Ajuda de fórmula/MVP fica recolhida. Histórico de mapas e chaveamento começam recolhidos. A homologação da série é apresentada no resumo final, evitando duplicação durante o lançamento. Correções preservam revisão e aviso de dados afetados. Página individual KDA permanece disponível. Banco, backup e pontuação mantidos.

Verificação: pnpm check (lint, 24 testes, tipos, build); navegador em origens isoladas 127.0.0.1/localhost:3106, sempre demonstração: salvar os dez jogadores, conferir mapa e avançar; preencher depois; lado e placar do segundo mapa, revisão e confirmação abrindo Jogadores; abrir histórico e voltar a outro mapa. Largura 390px sem overflow horizontal. Origem oficial principal não manipulada. Screenshot desktop preview-fluxo-simplificado.jpg.

## Correção das capas — 14/11/2026

Escopo solicitado: somente imagens de mapas, sem alterar interface. Conferidas visualmente as sete capas; corrigidos Inferno (a antiga imagem era Italy) e Anubis (a antiga imagem era de outro cenário). Novas capturas: Banana de Inferno e canal de Anubis, extraídas do jogo e espelhadas no catálogo MurkyYT/cs2-map-icons, com fontes em public/maps/CREDITS.md. Novos nomes inferno-banana.png e anubis-canal.png evitam reaproveitamento das capas erradas em cache. Outras cinco mantidas, sete arquivos distintos por SHA-256. pnpm check aprovado (24 testes); sete capas incluídas no precache gerado. Nenhum dado local alterado.
