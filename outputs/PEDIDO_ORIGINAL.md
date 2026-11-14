# PROJETO: FAROFA CS 2026 — Plataforma Oficial do Campeonato

Desenvolva uma aplicação web completa, moderna, responsiva e interativa para administrar um campeonato presencial de Counter-Strike 2 chamado **FAROFA CS 2026**.

A plataforma deve oferecer uma experiência visual semelhante à de campeonatos profissionais de esports, com animações, vetos de mapas, sorteio de confrontos, placares ao vivo, estatísticas individuais e premiação de MVP.

O sistema deverá funcionar tanto em computadores quanto em celulares, com duas interfaces principais:

1. **Painel público:** para jogadores e espectadores acompanharem o campeonato.
2. **Painel administrativo:** para a organização controlar sorteios, confrontos, vetos, resultados e estatísticas.

## 1. IDENTIDADE VISUAL

Criar uma identidade visual moderna e impactante:

- Nome principal: FAROFA CS 2026.
- Tema escuro, com fundo preto ou grafite.
- Cores principais: laranja, vermelho e amarelo.
- Tipografia forte, esportiva e tecnológica.
- Animações suaves e profissionais.
- Efeitos de brilho, partículas, transições e contadores.
- Design inspirado em interfaces de grandes campeonatos de CS2, sem copiar marcas ou elementos protegidos.
- Animações de vitória, classificação e eliminação.
- Interface totalmente responsiva.

A página inicial deve apresentar o nome do campeonato em destaque, acompanhado de uma animação de entrada.

Adicionar um menu com as seções:

- Início
- Times
- Sorteio
- Confrontos
- Vetos de mapas
- Resultados
- Estatísticas
- Ranking MVP
- Grande Final
- Administração

## 2. TIMES E JOGADORES

Cadastrar inicialmente os seguintes times e jogadores.

### TIME A

| Jogador | Possui PC |
|---|---|
| JM | Sim |
| Rômulo | Sim |
| Nayjhon | Sim |
| Rarisson | Sim |
| Mateus Pablo | Não |

### TIME B

| Jogador | Possui PC |
|---|---|
| Caçote | Sim |
| Mateus | Sim |
| Aluízio | Sim |
| Kaio | Não |
| Gio | Não |

### TIME C

| Jogador | Possui PC |
|---|---|
| Filipe | Sim |
| Lívio | Sim |
| Isac | Sim |
| Jv | Não |
| Fernando | Não |

Criar cards personalizados para os times, exibindo jogadores, vitórias, derrotas, mapas vencidos, mapas perdidos e desempenho geral.

Permitir editar nomes, escudos, cores e fotos dos jogadores pelo painel administrativo.

## 3. SORTEIO DOS CONFRONTOS

O sorteio oficial será realizado às **15h**.

Criar uma página específica com uma experiência visual de sorteio profissional.

Funcionalidades:

- Botão "INICIAR SORTEIO".
- Animação de embaralhamento dos três times.
- Revelação individual dos times sorteados.
- Efeitos visuais e sonoros opcionais.
- Exibir o primeiro confronto.
- Mostrar qual time aguardará sua vez.
- Salvar o resultado do sorteio.
- Impedir alterações por espectadores.
- Permitir que o administrador publique o resultado para compartilhamento no grupo oficial.

O sorteio somente poderá ser confirmado pelo administrador.

## 4. FORMATO DO CAMPEONATO

Todos os confrontos oficiais serão **MD5 (melhor de cinco mapas)**.

A primeira equipe a conquistar três mapas vence a série por 3–0, 3–1 ou 3–2.

Criar um sistema de campeonato com três times e uma grande final.

A ordem inicial será definida por sorteio.

Na fase classificatória, o vencedor do primeiro confronto enfrenta o time que estava aguardando.

A organização pretende classificar diretamente à final a equipe que alcançar duas vitórias na fase classificatória. A segunda vaga será disputada entre os outros dois times.

O sistema deverá permitir configurar as regras de classificação, pois existem diferentes situações possíveis de empate.

Incluir:

- Vitórias por série MD5.
- Derrotas por série MD5.
- Mapas vencidos.
- Mapas perdidos.
- Saldo de mapas.
- Saldo de rounds, como critério adicional.
- Confronto direto.
- Partida de desempate, quando necessária.
- Classificação automática conforme as regras configuradas.

**Importante:** distinguir claramente vitória em um mapa de vitória em uma série MD5. A regra de duas vitórias para classificação deve ser aplicada às séries, salvo configuração expressa da organização.

Não classificar automaticamente uma equipe em uma situação de empate que não tenha critério de desempate previamente definido.

Criar uma chave visual animada, mostrando:

- Confronto atual.
- Próximo confronto.
- Time aguardando.
- Times classificados.
- Grande final.
- Campeão.

## 5. SISTEMA DE VETOS E PICKS DE MAPAS

Criar um sistema interativo e animado de veto e escolha de mapas para MD5.

O sistema deve trabalhar com **7 mapas cadastrados**, configuráveis no painel administrativo.

Cada mapa terá:

- Nome.
- Imagem de capa.
- Imagem de fundo.
- Status: disponível, banido, escolhido ou decisor.
- Identificação do time responsável pelo ban ou pick.

### Ordem oficial

1. Time A bane 1 mapa — restam 6.
2. Time B bane 1 mapa — restam 5.
3. Time A escolhe o Mapa 1.
4. Time B escolhe o Mapa 2.
5. Time A escolhe o Mapa 3.
6. Time B escolhe o Mapa 4.
7. O último mapa disponível torna-se automaticamente o Mapa 5, chamado DECIDER.

Nesse fluxo, Time A e Time B representam os dois participantes do confronto atual, não necessariamente os times com esses nomes no cadastro.

Permitir definir qual equipe terá o primeiro ban.

### Experiência visual

Exibir os sete mapas como grandes cards com imagens.

Quando um mapa for banido:

- Aplicar animação de remoção.
- Exibir um X vermelho.
- Escurecer o card.
- Mostrar o nome do time que realizou o veto.

Quando um mapa for escolhido:

- Aplicar iluminação laranja.
- Mostrar um selo "PICK".
- Animar o card até sua posição na ordem dos mapas.

Quando restar o último mapa:

- Exibir uma animação especial.
- Mostrar a mensagem "DECIDER REVELADO".
- Destacar o quinto mapa.

Adicionar uma linha do tempo mostrando os sete passos do processo.

### Controles administrativos

O administrador poderá:

- Iniciar os vetos.
- Selecionar um mapa.
- Confirmar a ação.
- Desfazer uma ação, com confirmação.
- Reiniciar os vetos antes do início do confronto.
- Bloquear os vetos após a confirmação.
- Visualizar o histórico de decisões.

O painel público deve acompanhar os vetos em tempo real, mas sem permissão para alterá-los.

## 6. PLACAR DAS PARTIDAS MD5

Criar uma tela de confronto semelhante às utilizadas em transmissões de esports.

Exibir:

- Nome e escudo dos times.
- Placar geral da série.
- Ordem dos cinco mapas.
- Identificação de pick ou decider.
- Placar de rounds de cada mapa.
- Vencedor de cada mapa.
- Status da série.

Exemplo:

TIME A  2 × 1  TIME B

Mapa 1: TIME A — 13 × 8 — TIME B

Mapa 2: TIME A — 10 × 13 — TIME B

Mapa 3: TIME A — 13 × 6 — TIME B

Mapa 4: Aguardando

Mapa 5: Aguardando

O sistema deverá permitir registrar prorrogações (overtime).

Quando uma equipe conquistar três mapas, encerrar automaticamente a série e marcar os mapas restantes como não disputados.

Adicionar animação de vitória, mostrando o vencedor da série e atualizando a classificação.

## 7. ESTATÍSTICAS INDIVIDUAIS DOS JOGADORES

Criar uma área administrativa para registrar o desempenho dos 15 participantes.

Em cada mapa efetivamente disputado, o administrador deverá informar:

- Kills (abates).
- Deaths (mortes).
- Assists (assistências).
- Mapa disputado.
- Confronto.
- Fase: classificatória ou grande final.

A aplicação deverá calcular automaticamente o KDA individual.

### Fórmula oficial

KDA = (Kills + Assists) / Deaths

O cálculo será feito individualmente para cada mapa.

Exemplo:

Jogador JM:

- 20 kills.
- 15 deaths.
- 5 assists.

KDA = (20 + 5) / 15 = 1,6667.

O sistema deverá manter a precisão interna dos cálculos e exibir duas casas decimais.

Para mapas com zero mortes, não dividir por zero. Mostrar um indicador específico e permitir que a organização defina antecipadamente uma regra de pontuação para esse caso, antes da homologação das estatísticas.

## 8. SISTEMA OFICIAL DE MVP

O MVP da FAROFA CS 2026 será definido pela **maior média aritmética simples dos KDAs por mapa**.

O sistema deverá registrar todos os mapas disputados por cada jogador e calcular a média automaticamente.

### Cálculo da média

Média KDA = soma dos KDAs dos mapas / quantidade de mapas efetivamente jogados.

Cada mapa terá o mesmo peso na média, exceto pelo bônus estabelecido para a grande final.

### Bônus da grande final

Todos os jogadores que disputarem a grande final receberão um **acréscimo de 10% sobre o KDA calculado em cada mapa jogado na final**.

O bônus não poderá ser aplicado aos mapas da fase classificatória.

Fórmula:

KDA ajustado do mapa da final = KDA original × 1,10.

Depois, calcular a média aritmética de todos os KDAs por mapa do jogador, considerando o bônus somente nos mapas da final.

### Exemplo

Um jogador disputou cinco mapas na fase classificatória com os KDAs:

1,20 — 1,40 — 1,10 — 1,60 — 1,30.

Depois, disputou três mapas na final, com os KDAs originais:

1,50 — 1,80 — 1,40.

Aplicando o bônus de 10%, os três KDAs da final tornam-se:

1,65 — 1,98 — 1,54.

A média final será:

(1,20 + 1,40 + 1,10 + 1,60 + 1,30 + 1,65 + 1,98 + 1,54) / 8.

Resultado: aproximadamente 1,47.

Essa será a pontuação usada no ranking de MVP.

### Ranking de MVP

Criar uma tabela dinâmica contendo:

- Posição.
- Nome do jogador.
- Time.
- Mapas disputados.
- Total de kills.
- Total de deaths.
- Total de assists.
- KDA médio original.
- Bônus da final.
- KDA médio ajustado.
- Situação no ranking.

Ordenar os jogadores pela média ajustada, do maior para o menor.

O ranking deve mostrar apenas dados homologados e indicar quando houver estatísticas incompletas.

Permitir configurar um número mínimo de mapas disputados para elegibilidade ao MVP, caso a organização deseje adotar esse requisito.

Para empates exatos no KDA médio, criar critérios de desempate configuráveis pela organização, sem inventar um vencedor automaticamente.

## 9. ANIMAÇÃO DO MVP

Ao finalizar a grande final e homologar todas as estatísticas, disponibilizar um botão administrativo:

"REVELAR MVP DA FAROFA 2026"

Ao clicar:

1. Escurecer a tela.
2. Mostrar os três jogadores mais bem colocados.
3. Aplicar uma animação de contagem regressiva.
4. Revelar o terceiro colocado.
5. Revelar o segundo colocado.
6. Revelar o MVP com animação especial.
7. Exibir o nome, o time e o KDA médio final.
8. Mostrar uma mensagem de destaque: "MVP DA FAROFA CS 2026".

Permitir baixar uma imagem com o card do jogador vencedor e suas estatísticas, pronta para compartilhar em redes sociais.

## 10. DISTRIBUIÇÃO DOS COMPUTADORES

Criar uma seção chamada "Mesas e PCs".

Os computadores permanecerão fixos durante o campeonato.

### MESA 1

1. PC Filipe
2. PC Rômulo
3. PC JM
4. PC Nayjhon
5. PC Rarisson

### MESA 2

1. PC Lívio
2. PC Caçote
3. PC Aluízio
4. PC Isac
5. PC Mateus

Criar uma visualização gráfica das duas mesas com cinco computadores cada.

Permitir selecionar um confronto e visualizar automaticamente qual jogador utilizará cada equipamento.

### Confronto Time A × Time B

Mesa 1 — Time A:

- Mateus Pablo → PC Filipe
- Rômulo → PC Rômulo
- JM → PC JM
- Nayjhon → PC Nayjhon
- Rarisson → PC Rarisson

Mesa 2 — Time B:

- Kaio → PC Lívio
- Caçote → PC Caçote
- Aluízio → PC Aluízio
- Gio → PC Isac
- Mateus → PC Mateus

### Confronto Time B × Time C

Mesa 1 — Time C:

- Filipe → PC Filipe
- Lívio → PC Rômulo
- Isac → PC JM
- Jv → PC Nayjhon
- Fernando → PC Rarisson

Mesa 2 — Time B:

- Kaio → PC Lívio
- Caçote → PC Caçote
- Aluízio → PC Aluízio
- Gio → PC Isac
- Mateus → PC Mateus

### Confronto Time A × Time C

Mesa 1 — Time A:

- Mateus Pablo → PC Filipe
- Rômulo → PC Rômulo
- JM → PC JM
- Nayjhon → PC Nayjhon
- Rarisson → PC Rarisson

Mesa 2 — Time C:

- Lívio → PC Lívio
- Jv → PC Caçote
- Fernando → PC Aluízio
- Isac → PC Isac
- Filipe → PC Mateus

A aplicação deve utilizar essas mesmas combinações independentemente da ordem dos confrontos, inclusive na final.

Não é necessário movimentar fisicamente nenhum computador.

## 11. PAINEL ADMINISTRATIVO

Criar autenticação segura para administradores.

Funcionalidades:

- Gerenciar times e jogadores.
- Alterar fotos e escudos.
- Configurar mapas.
- Realizar sorteio.
- Criar confrontos.
- Controlar vetos.
- Registrar resultados.
- Inserir kills, deaths e assists por jogador e mapa.
- Corrigir estatísticas.
- Homologar mapas e séries.
- Controlar a classificação.
- Definir critérios de desempate.
- Gerenciar a grande final.
- Revelar o campeão e o MVP.
- Exportar resultados para CSV ou Excel.
- Gerar imagens de resultados para compartilhamento.

Adicionar histórico de alterações administrativas para evitar perda de dados ou modificações acidentais.

## 12. TECNOLOGIAS

Utilizar preferencialmente:

- Next.js com TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Framer Motion ou Motion para animações.
- Supabase para banco de dados, autenticação e atualizações em tempo real.
- Recharts para gráficos estatísticos.
- Ícones Lucide.

Criar um banco de dados relacional com tabelas para:

- Teams
- Players
- Computers
- ComputerAssignments
- Tournaments
- Matches
- MapPool
- MapVetoActions
- MatchMaps
- PlayerMapStats
- TournamentStandings
- AdminAuditLogs

Adicionar integridade referencial e regras que impeçam estatísticas duplicadas do mesmo jogador no mesmo mapa.

Os cálculos oficiais do MVP e da classificação devem acontecer no servidor ou em funções de banco de dados, e não depender exclusivamente do navegador.

## 13. EXPERIÊNCIA DO USUÁRIO

O site deve ser rápido, intuitivo e utilizável durante o evento.

Adicionar:

- Atualizações em tempo real.
- Animações de transição entre partidas.
- Estados de carregamento.
- Mensagens de confirmação.
- Interface administrativa simplificada para inserção rápida de estatísticas.
- Suporte a celulares.
- Modo tela cheia para projetar em TV ou telão.
- Botões para compartilhar resultados.
- Persistência dos dados após atualizar a página.
- Estados vazios bem desenhados.
- Tratamento de erros.
- Acessibilidade e opção de reduzir animações.

## 14. PÁGINA DA GRANDE FINAL

Criar uma página especial para a final, com aparência mais grandiosa.

Exibir:

- Os dois times classificados.
- Histórico de confrontos.
- Estatísticas dos jogadores.
- Ordem dos mapas escolhidos.
- Placar MD5.
- Destaques individuais.
- Ranking parcial do MVP.
- Animação especial ao determinar o campeão.

Após o encerramento e a homologação do resultado:

- Revelar o campeão.
- Atualizar definitivamente o ranking.
- Liberar a revelação oficial do MVP.

## 15. ENTREGA ESPERADA

Não desenvolver apenas um protótipo visual.

Criar uma aplicação funcional, com navegação real, banco de dados, autenticação e regras de negócio.

Priorizar nesta ordem:

1. Cadastro dos times e jogadores.
2. Gerenciamento dos confrontos.
3. Sorteio animado.
4. Veto e pick de mapas.
5. Registro de resultados MD5.
6. Registro de estatísticas.
7. Cálculo automático de MVP.
8. Classificação e grande final.
9. Animações de premiação.
10. Polimento visual e responsividade.

Criar dados de demonstração claramente identificados, separados dos resultados oficiais.

Incluir testes automatizados para o fluxo de vetos, encerramento de séries MD5, classificação, distribuição fixa dos PCs e cálculo do MVP com bônus de 10%.

**Objetivo final:** transformar a FAROFA CS 2026 em um campeonato organizado, visualmente marcante e divertido, com uma plataforma confiável para acompanhar todas as etapas do evento.