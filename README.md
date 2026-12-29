# Neura Idle

Jogo idle para celular sobre uma IA que cresce do mercado até criar a simulação perfeita do universo.
Feito em HTML, CSS e JavaScript puros, sem frameworks. Funciona como app instalável (PWA) e offline.
Idiomas: português, inglês e espanhol. As traduções ficam em `lang.js`; a chave é o texto em português.

## Jogar

Publicado pelo GitHub Pages (Settings → Pages → Deploy from a branch → main / root).

## Ranking e save na nuvem (opcional)

1. Crie um projeto gratuito em https://supabase.com.
2. No SQL Editor do projeto, cole o conteúdo de `servidor/neura.sql` e clique em Run.
3. Em Settings > API Keys (ou no botão Connect), copie a URL do projeto e a chave "publishable".
4. Preencha `config.js` com os dois valores e atualize a versão, como explicado abaixo.

A chave "publishable" é pública. Nunca coloque a chave "secret" nem a "service_role" no jogo.
Para tirar alguém do ranking, marque `hidden` como `true` na tabela `neura_players`.
O servidor confere limites de pontuação, mas o jogo roda no aparelho da pessoa, então trapaça ainda é possível.
O jogo funciona sem internet. A pontuação e o save sobem quando a conexão volta; uma semana terminada sem internet ainda conta se subir em até 2 dias.
Projetos gratuitos do Supabase são pausados depois de cerca de 7 dias com pouco uso.

## Atualizar a versão

A cada atualização, mude `VERSION` em `sw.js` e `APP_VER` em `game.js` para o mesmo número.
O app instalado mostra "Nova versão do jogo disponível" na próxima abertura com internet.

## Créditos

- Efeitos sonoros: Kenney Interface Sounds (CC0), www.kenney.nl. Veja `sfx/LICENSE-kenney.txt`.
- Fontes: Chakra Petch e Inter (SIL Open Font License 1.1).
