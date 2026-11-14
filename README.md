# FAROFA CS 2026

Plataforma local para organizar o campeonato de Counter-Strike: jogos definidos manualmente, vetos MD5, escolha de CT/TR, resultados por mapa, K/D/A dos jogadores, classificação e ranking MVP.

Aplicação estática com React, TypeScript e Vite. Os dados ficam no navegador em IndexedDB/Dexie. **Não precisa de backend, conta, banco remoto nem arquivo `.env`.**

## Requisitos

- **Node.js 24.x** — a versão também está em `.nvmrc`.
- **pnpm 11.25.0**.
- Git e um navegador atualizado.

Se usa [nvm](https://github.com/nvm-sh/nvm), execute `nvm install` e `nvm use` na pasta do projeto. Para instalar a versão do pnpm usada aqui:

```sh
npm install --global pnpm@11.25.0
```

Confira as versões:

```sh
node --version
pnpm --version
```

## Baixar e rodar

O repositório é privado; sua conta precisa ter acesso para cloná-lo.

```sh
git clone https://github.com/jmcandido/farofa.git
cd farofa
pnpm install --frozen-lockfile
pnpm dev
```

Abra **http://127.0.0.1:3100/**. Para encerrar o servidor, pressione `Ctrl+C` no terminal.

## Rodar a versão de produção

```sh
pnpm check
pnpm preview
```

O comando `check` executa lint, testes, verificação de tipos e build. O preview serve o build em **http://127.0.0.1:3100/**. Desenvolvimento e preview usam a mesma porta: encerre um antes de iniciar o outro.

Para gerar apenas o build, execute `pnpm build`. Os arquivos prontos ficam em `dist/` e podem ser servidos por hospedagem estática. Não abra o `index.html` diretamente com `file://`.

## Comandos

| Comando | Função |
| --- | --- |
| `pnpm dev` | Desenvolvimento com atualização automática |
| `pnpm lint` | Verificação do código com ESLint |
| `pnpm test` | Testes de regras, backups e IndexedDB |
| `pnpm build` | Verificação TypeScript e build de produção/PWA |
| `pnpm check` | Todas as verificações e build |
| `pnpm preview` | Servidor local do build de produção |

## Usar o campeonato

1. Em **Administração**, ative o modo organização. Esse modo evita edições acidentais; não é autenticação.
2. Confira os times e jogadores. Defina as regras de classificação, MVP e zero mortes **antes de iniciar os vetos**.
3. Em **Montar jogos**, escolha os participantes e a fase. A sequência é manual, sem sorteio.
4. Em **Vetos de mapas**, siga **Mapas → Lados → Revisão**. O adversário de quem fez o pick escolhe CT/TR. No decider, o vencedor do knife round escolhe o lado.
5. Em **Confrontos**, informe o placar e confirme a revisão. A tela abre o K/D/A dos jogadores daquele mapa. Salve os dez jogadores e use **Conferir mapa e continuar**. O histórico de mapas fica recolhido e permite consultar jogadores ou corrigir placares.
6. A terceira vitória em mapas encerra a série. Depois de conferir todos os mapas, use **Homologar série e atualizar MVP**. Salvar K/D/A sozinho não pontua: o ranking usa apenas mapas e séries homologados.
7. Exporte um backup ao final de cada série e antes da final.

A página **KDA por mapa** também permite consultar e editar os dados individuais. O KDA é `(Kills + Assists) / Deaths`; zero mortes exige regra definida pela organização. O MVP usa a média simples dos KDAs por mapa, com bônus de 10% somente nos mapas da grande final.

**Campeonato oficial e demonstração são separados.** Use a demonstração para experimentar com dados fictícios. Não é preciso inserir exemplos no campeonato oficial.

## Dados, backup e offline

Os resultados são salvos no **navegador e perfil usados**, não no GitHub. O repositório contém o código, não os dados do campeonato. Não há sincronização entre computadores.

Em **Administração → Backup e segurança**, exporte o JSON e restaure-o quando for usar outro navegador ou computador. A importação valida o arquivo e pede confirmação antes de substituir os dados. Correções de placar podem remover estatísticas do mapa e resultados posteriores; a revisão informa o que será afetado.

Mantenha o mesmo endereço durante o evento. `localhost`, `127.0.0.1`, portas e domínios diferentes têm armazenamentos separados. Antes de mudar de endereço, exporte e restaure o backup no destino.

Para uso offline, gere o build, execute `pnpm preview` e carregue a aplicação completamente uma vez. O service worker guarda os recursos locais, inclusive as sete capas. Em hospedagem externa, use HTTPS; em servidor local, localhost/127.0.0.1 são aceitos. URLs externas personalizadas para fotos e escudos dependem de conexão.

Quando houver atualização, exporte um backup e feche todas as abas do app antes de reabri-lo. Limpeza de dados do site, navegação privada ou falha no dispositivo podem apagar o campeonato local. **Não limpe os dados do site para tentar atualizar o app.**

## Problemas comuns

- **Porta 3100 ocupada:** encerre outra instância com `Ctrl+C`. Para testar em outra porta, use `pnpm dev --port 3101`; isso cria outra origem e não mostra os dados da porta 3100.
- **Ranking não mudou:** confira os lançamentos, homologue os mapas e a série. O ranking mostra as pendências.
- **Dados não aparecem:** confira o navegador/perfil, endereço completo e ambiente Oficial/Demonstração.
- **Versão antiga na tela:** feche todas as abas após o aviso de atualização e reabra o app. Preserve o armazenamento local.

## Estrutura

```text
src/          Interface e fluxos de operação
lib/          Regras do campeonato, armazenamento e backups
public/       Ícones e imagens locais dos mapas
tests/        Testes do domínio, backups e IndexedDB
outputs/      Requisitos, decisões e registros de desenvolvimento
```

As regras atuais estão em [outputs/DECISOES_ATUAIS.md](outputs/DECISOES_ATUAIS.md). A atualização [local/offline](outputs/ATUALIZACAO_LOCAL_OFFLINE.md) prevalece sobre o pedido inicial. Créditos das capturas em [public/maps/CREDITS.md](public/maps/CREDITS.md); imagens e marcas pertencem a seus respectivos titulares. A FAROFA CS 2026 não é um evento oficial da Valve.
