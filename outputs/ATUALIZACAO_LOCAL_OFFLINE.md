# ATUALIZAÇÃO DO PROJETO — FAROFA CS 2026

## 1. MAP POOL OFICIAL

O campeonato terá exatamente os seguintes 7 mapas de Counter-Strike 2:

1. Ancient
2. Anubis
3. Nuke
4. Dust 2
5. Mirage
6. Cache
7. Inferno

Esses mapas devem aparecer no sistema de vetos com seus nomes, imagens e animações.

Utilizar imagens representativas dos mapas, preferencialmente imagens oficiais ou assets com uso autorizado.

### Sistema de vetos MD5

A ordem será:

1. Equipe 1 bane um mapa.
2. Equipe 2 bane um mapa.
3. Equipe 1 escolhe o Mapa 1.
4. Equipe 2 escolhe o Mapa 2.
5. Equipe 1 escolhe o Mapa 3.
6. Equipe 2 escolhe o Mapa 4.
7. O mapa restante será automaticamente o Mapa 5 (Decider).

A ordem dos times no veto deve ser definida para cada confronto.

Ao iniciar um veto, mostrar os sete mapas disponíveis. A cada banimento ou escolha, atualizar automaticamente os mapas restantes.

Salvar todas as decisões imediatamente no armazenamento local.

## 2. ARMAZENAMENTO LOCAL AUTOMÁTICO

A aplicação deverá funcionar sem banco de dados externo.

Utilizar preferencialmente IndexedDB, com uma biblioteca como Dexie.js, para armazenar os dados do campeonato diretamente no navegador.

Não utilizar Supabase, Firebase ou qualquer outro serviço de banco de dados remoto.

Todos os dados deverão persistir mesmo após:

- Atualizar a página.
- Fechar o navegador.
- Reiniciar o computador.
- Abrir novamente o site no mesmo navegador e perfil, desde que os dados locais não tenham sido apagados.

Salvar automaticamente:

- Times e jogadores.
- Configuração dos computadores e mesas.
- Sorteio dos confrontos.
- Ordem dos jogos.
- Vetos e picks de mapas.
- Resultados dos mapas.
- Placar das séries MD5.
- Estatísticas individuais (Kills, Deaths e Assists).
- Classificação do campeonato.
- Ranking MVP.
- Bônus de 10% da grande final.
- Configurações administrativas.
- Histórico de alterações.

Implementar salvamento automático após cada operação válida, com transações para evitar registros parcialmente atualizados.

Exibir discretamente no painel administrativo:

"Dados salvos localmente"

Também mostrar a data e a hora do último salvamento bem-sucedido.

Caso ocorra algum erro, exibir um aviso claro ao administrador.

## 3. SISTEMA DE BACKUP

Criar uma seção no painel administrativo chamada:

**BACKUP E SEGURANÇA**

Essa seção terá três funcionalidades principais.

### A. EXPORTAR BACKUP

Criar um botão grande:

"EXPORTAR BACKUP"

Ao clicar:

- Coletar todos os dados necessários para restaurar o campeonato.
- Gerar um arquivo JSON.
- Incluir a versão do formato do backup.
- Incluir data e hora da exportação.
- Incluir um identificador do campeonato.
- Incluir todos os times, jogadores, confrontos, vetos, resultados, estatísticas e configurações.
- Validar o conteúdo antes de disponibilizar o arquivo.
- Iniciar o download automaticamente.

Padrão de nome:

farofa-cs-2026-backup-AAAA-MM-DD-HH-mm.json

O arquivo deverá permitir restaurar o campeonato integralmente em outro computador ou navegador.

### B. IMPORTAR BACKUP

Criar um botão:

"RESTAURAR BACKUP"

Ao clicar:

1. Permitir selecionar um arquivo JSON.
2. Verificar se o arquivo possui uma estrutura válida.
3. Verificar a compatibilidade da versão.
4. Mostrar um resumo do conteúdo que será restaurado.
5. Avisar que a restauração substituirá os dados locais existentes.
6. Exigir confirmação explícita.
7. Restaurar os dados em uma transação segura.
8. Atualizar a interface automaticamente.
9. Exibir uma mensagem de sucesso.

Se o arquivo estiver corrompido ou for incompatível, não alterar os dados existentes.

Antes de substituir os dados atuais, oferecer a opção de exportar um backup de segurança.

### C. RESETAR CAMPEONATO

Criar um botão:

"ZERAR DADOS DO CAMPEONATO"

Essa opção deverá exigir dupla confirmação.

Permitir escolher entre:

- Limpar somente os resultados, vetos e estatísticas, preservando os times e jogadores.
- Restaurar completamente os dados iniciais do campeonato.

Nunca executar essa operação automaticamente.

## 4. SEGURANÇA DO ARMAZENAMENTO

O armazenamento deverá funcionar de forma local e independente de conexão com a internet após o carregamento dos recursos necessários.

Implementar uma estratégia de Progressive Web App (PWA), permitindo instalar o site no computador e utilizá-lo offline.

Utilizar IndexedDB como armazenamento principal.

Adicionar tratamento de erros de leitura, escrita e limitações de armazenamento.

Solicitar armazenamento persistente ao navegador quando suportado.

Explicar ao administrador que os dados locais podem ser perdidos caso o usuário limpe os dados do site, utilize navegação privada, troque de navegador ou ocorra uma falha no dispositivo.

Recomendar a exportação do backup ao final de cada série MD5 e antes da grande final.

Não afirmar que o armazenamento local é infalível.

## 5. TECNOLOGIAS ATUALIZADAS

Utilizar:

- React com TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui.
- Motion ou Framer Motion.
- Dexie.js para IndexedDB.
- Recharts para estatísticas.
- Lucide React para ícones.
- vite-plugin-pwa para funcionamento offline.

Não exigir backend.

O projeto deverá funcionar como uma aplicação estática, podendo ser hospedada em serviços como Vercel, Netlify ou GitHub Pages.

A lógica dos vetos, confrontos, classificação e MVP deverá funcionar inteiramente no navegador.

## 6. REGRAS IMPORTANTES

- Nenhum dado oficial poderá ser perdido ao atualizar a página.
- Toda ação concluída deverá ser salva automaticamente.
- O backup deverá conter informações suficientes para reconstruir integralmente o estado do campeonato.
- O ranking MVP deverá ser recalculado após importar um backup.
- As estatísticas deverão continuar editáveis pela organização.
- Os cálculos de KDA e bônus deverão ser consistentes e testados.
- A restauração não poderá gerar duplicação de partidas ou estatísticas.
- O sistema deverá funcionar sem conexão constante com a internet.
- Não utilizar dados fictícios como resultados oficiais.

## RESULTADO ESPERADO

Uma plataforma visualmente profissional para a FAROFA CS 2026, com vetos animados, confrontos MD5, gerenciamento de jogadores, ranking MVP e armazenamento local confiável, acompanhada de ferramentas de backup e restauração.

O campeonato deverá poder ser gerenciado em um único computador, sem necessidade de contas, servidores ou serviços externos.