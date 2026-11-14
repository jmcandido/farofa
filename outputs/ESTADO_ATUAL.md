# Estado da entrega — FAROFA CS 2026

Atualizado em 14/11/2026. Requisitos atuais em DECISOES_ATUAIS.md. A escolha manual de jogos substitui o sorteio original.

## Implementado

- Projeto próprio em work/farofa-cs-2026, sem alterar o código ou o deploy da RN BURGUER.
- React 19/TypeScript, Vite 8, Tailwind, Button no padrão shadcn/ui, Radix Dialog, Motion, Lucide, Recharts sob demanda, Dexie e vite-plugin-pwa.
- Navegação pública, modo organização local sem conta, três times/quinze jogadores, pool oficial e capas oficiais locais.
- Montagem MANUAL de confrontos e fase. Agendamento antecipado dos classificatórios, edição de participantes antes dos vetos, reordenação de jogos não iniciados, remoção de jogos sem resultado mediante confirmação. Não há comando de sorteio.
- Vetos ban/ban/pick/pick/pick/pick/decider, primeiro time configurável por confronto, desfazer/reiniciar antes do bloqueio, histórico e bloqueio.
- MD5 com MR12/overtime MR3, encerramento na terceira vitória, mapas restantes não disputados, estatísticas por jogador/mapa, homologações e correção com revogação das homologações afetadas.
- Classificação por séries, critérios configuráveis, repescagem/final, ranking por média simples de KDAs, bônus de 10% só na final e tratamento de zero mortes e empates. Mesas/PCs fixos nas três combinações.
- Backup JSON validado e versionado, resumo antes da restauração, confirmação, opção de exportar cópia atual, transação única e dupla confirmação para reset. Demonstração separada do oficial.
- PWA com recursos locais em precache, manifest/ícones, consulta reativa entre abas, verificação de revisão para conflitos, status de salvamento e tratamento de falhas de armazenamento.
- CSV e cards PNG de campeão/MVP. Revelação com contagem e pódio após homologação.

## Verificações concluídas

- `pnpm check` passou no código final: ESLint, 22 testes Node, TypeScript e build de produção/PWA.
- Testes cobrem montagem manual/edição/reordenação, vetos, MD5 3–0/3–1/3–2, overtime, classificação e empates, PCs nas duas ordens de cada confronto, MVP e bônus, homologações, campeonato completo, backups e IndexedDB com fake-indexeddb.
- Uma falha de inicialização dentro de liveQuery foi detectada no navegador e corrigida. Inicialização grava fora da assinatura; liveQuery faz somente leitura. Teste de regressão incluído.
- Navegador: painel oficial vazio, demonstração separada, edição de cadastro salva com horário e recuperada após recarregar. Servidor de preview desligado e app recarregado com sucesso pelo service worker; ranking/gráfico também abriu sem servidor.
- Largura 390px: página inicial, vetos e ranking mediram clientWidth=scrollWidth=390. As tabelas usam rolagem interna.
- Após a mudança para jogos manuais, TIME C × TIME B foi criado pelo formulário no ambiente de demonstração, com confirmação “Operação salva.” e registro na ordem dos jogos. Captura em preview-montagem.jpg.
- A verificação de offline ocorreu antes da troca do módulo de sorteio pela montagem manual; infraestrutura de persistência/PWA foi mantida e o novo build passou. Instalação nativa da PWA em dispositivos físicos não foi exercitada.

## Limites de verificação e operação

- Download pelo observador de downloads do navegador automatizado expirou sem produzir um caminho verificável. O fluxo de download nativo, escolha de arquivo e instalação devem ser conferidos no navegador do evento. Serialização, parsing, validação e restauração transacional do backup foram testados automaticamente.
- Sem contas, não há barreira de autenticação. O modo organização evita edições acidentais. Dados não sincronizam entre dispositivos: exportar/restaurar.
- O armazenamento local pode ser apagado pelo usuário/navegador ou perdido por falha física. Backups frequentes são necessários.
- URLs externas opcionais de fotos e escudos dependem de conexão. Imagens incluídas do pool são locais.
- Regras são configuradas antes do início dos vetos. Final/repescagem dependem de classificação definida e séries anteriores homologadas; não há classificação arbitrária para empate sem critério.
- O diretório está sob `work/`, ignorado pelo Git do projeto pai. Este projeto não foi commitado ou enviado ao repositório da hamburgueria. Cópia de fonte independente acompanha a entrega.
- Nenhum serviço contratado ou deploy externo executado.


## Atualização — imagens oficiais e lados iniciais

- Solicitação: substituir ilustrações dos vetos por imagens oficiais dos mapas; o adversário do pick escolhe CT/TR.
- Confirmado pelo usuário: no decider, o vencedor do knife round escolhe o lado.
- Sete imagens oficiais de Valve/Steam incluídas em WebP local (seis capturas da página oficial/Steam e a captura de Cache do anúncio oficial de retorno). URLs e créditos por arquivo em public/maps/CREDITS.md. Precache inclui WebP.
- A organização registra escolhas em “Lados iniciais • CT ou TR” após cada pick. O lado complementar aparece automaticamente no painel e placar. Escolhas são salvas no IndexedDB e histórico. O picker não pode escolher o lado do próprio pick.
- Decider exige registrar vencedor do knife; somente esse time escolhe CT/TR. Corrigir o vencedor remove a escolha anterior. Nenhum vencedor é inventado automaticamente.
- Mapas novos exigem lado antes de salvar rounds. Alterar lados após o resultado do mapa é proibido. Backups antigos sem lado continuam válidos; resultados e cadastros existentes não são apagados nem recebem lados fictícios.
- `pnpm check`: 22 testes, lint, TypeScript e build PWA passaram. Casos novos verificam adversário/alternância dos lados, knife, bloqueio após resultado e integridade do backup.
- Navegador em origem isolada de teste: TIME A iniciou Dust 2 como TR após pick de TIME C; no decider, TIME C foi registrado como vencedor do knife e escolheu CT, atribuindo TR ao TIME A. Recarregar preservou as duas escolhas. Dados da origem principal do usuário não foram alterados.


## Revisão de usabilidade — vetos e resultados

- Vetos separados em Mapas, Lados e Revisão. Seleção e confirmação na barra fixa próxima às cartas; identificação do time da vez, banimento versus escolha e posição do mapa na série. Navegação por teclado entre etapas e foco/rolagem ao trocar de etapa.
- Removidos comandos de confirmação sem ação possível e botões operacionais desnecessários após bloquear vetos. Desfazer/reiniciar ficam em “Corrigir preparação”. Histórico em uma seção recolhível.
- Lados: indicação de quem fez o pick e de quem decide CT/TR, resumo dos dois times, alteração deliberada pelo botão “Alterar lado”. Knife do decider explicitamente adiado até ser necessário. Mapas não disputados em série encerrada não pedem lados ou knife.
- Resultados: resumo compacto da série, mapa seguinte em destaque, nome/escudo/cor de cada time junto ao input de rounds, lado inicial rotulado e ordem dos times fixa. Validação de MR12/overtime com explicação. Revisão do mapa, placar e vencedor antes de gravar; nova etapa abre sem números do mapa anterior.
- CT/TR pendente pode ser resolvido na própria tela do resultado. Histórico mostra os dois times em cada placar. Correção por mapa reutiliza campos identificados, apresenta valores atuais e explica os dados afetados antes da confirmação. Homologação só aparece quando a série terminou, com número de mapas/estatísticas que falta conferir.
- Componentes extraídos para src/workflows; nenhuma alteração no schema do IndexedDB, formato do backup ou regras oficiais. Callback de ações retorna sucesso para evitar limpar o formulário/avançar após falha de gravação. Revisão impede confirmar se o campeonato mudar em outra aba enquanto está aberta.
- Verificação em origem isolada (`localhost:3103`, demonstração): TIME A 10 × 13 TIME C foi salvo como vitória de C; revisão permitiu voltar e ajustar; 13 × 12 foi bloqueado; correção explícita para 13 × 10 funcionou; campos do próximo mapa estavam vazios.
- Fluxo de vetos inteiro exercitado com B × C e primeiro ban de C: dois bans, quatro picks, lado de Nuke definido por B depois do pick de C, retorno aos mapas mantendo o progresso, decider automático, revisão com pendências explícitas, confirmação e ida ao placar do jogo correto. Nuke B 8 × 13 C foi registrado corretamente, sem trocar a ordem dos campos com o primeiro ban.
- Telas de resultados, revisão de overtime e etapas dos vetos mediram clientWidth=scrollWidth=390; navegação entre etapas por setas do teclado foi confirmada. Após bloqueio, não há barra de confirmação de veto. Série encerrada mostrou Inferno como não disputado, sem exigir knife.
- `pnpm check` final: ESLint, 22 testes Node, TypeScript e build de produção/PWA aprovados. Não houve mudanças nas dependências ou contratação/publicação externa. Dados da origem principal (`127.0.0.1:3100`) preservados.
- Capturas: preview-veto-guiado.jpg, preview-placar-por-time.jpg, preview-revisao-placar.jpg, preview-placar-mobile.jpg e preview-vetos-mobile.jpg.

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
