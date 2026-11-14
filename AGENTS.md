# FAROFA CS 2026

Este é um projeto separado da RN BURGUER. Não modificar o projeto pai, seu repositório ou deploy.

Leia outputs/PEDIDO_ORIGINAL.md e outputs/ATUALIZACAO_LOCAL_OFFLINE.md. A atualização prevalece: React/Vite, dados em IndexedDB/Dexie, sem contas, backend ou banco remoto. Não reintroduzir Supabase, Firebase ou dependências de rede para operar o campeonato.

Node.js 24, pnpm 11.25.0. Execute `pnpm check` antes de entregar. A pasta `dist/` é a entrega estática. Nunca use resultados de demonstração como oficiais. Regras ficam definidas antes do início dos vetos; dados oficiais começam vazios.

A origem (protocolo, domínio e porta) determina o banco local. Hospedar em outra origem não migra dados: exportar e restaurar backup. O funcionamento offline exige primeiro carregamento completo da versão de produção por HTTPS ou localhost e registro do service worker. Sem garantia de persistência se o usuário apagar dados locais. Nunca apagar automaticamente bancos ou resultados existentes.

Não há autorização para planos pagos. Não publicar este projeto no deploy da hamburgueria.

Decisão de 14/11/2026: usuário quer MONTAR OS JOGOS, sem sorteio. Leia outputs/DECISOES_ATUAIS.md. Os participantes e a ordem dos classificatórios são selecionados manualmente, inclusive antes dos resultados. Nunca reintroduzir sorteio. O campo interno `draw` é mantido somente para compatibilidade do formato de backup 1 e guarda a abertura selecionada manualmente.
