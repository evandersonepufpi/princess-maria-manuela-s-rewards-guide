# Princess Maria Manuela's Rewards Guide

Crie o app "Guia de Recompensas - Princesa Maria Manuela" (React + Tailwind, página única, em português do Brasil, responsivo para celular/tablet). É um dashboard interativo e MUITO colorido, com estilo de conto de fadas (roxo real #4B2584 no cabeçalho com castelo em silhueta, fita arco-íris, confete colorido, coroa com monograma MM). Fontes: Fredoka (títulos) e Nunito (texto). Não use backend do Lovable Cloud: a nuvem é um Supabase externo, descrito abaixo.

REGRAS DO JOGO
- Há um checklist diário com 19 atividades que valem 1 estrela cada, em 6 grupos, cada grupo com sua cor (usar a cor no marcador, na borda e no botão):
  1) Manhã e rotina (laranja #E8780C): Dormir e acordar no horário certo; Arrumar a cama ao acordar; Roupa suja no cesto; Tomar banho sem dar trabalho.
  2) Escola e estudos (azul #2F7FD8): Comportamento na escola (só vale em dias úteis; botão "Sem aula hoje" para feriado/férias); Fazer a tarefa de casa.
  3) Refeição e cuidados (verde #2E9E5B): Hora do almoço; Escovar os dentes.
  4) Bom comportamento (rosa #D6336C): Não gritar; Não fazer birras; Obedecer o papai; Obedecer a mamãe; Ser amável; Ser educada; Falar as palavras mágicas.
  5) Hora dos brinquedos (violeta #7B4BC4): Dividir os brinquedos; Cuidar dos brinquedos; Organizar os brinquedos.
  6) Coração tranquilo (turquesa #0E8F86): Fazer orações.
- Cada linha tem dois botões grandes (52px, acessíveis): estrela (fez certo) e X (ponto negativo, vermelho #B3261E com listras). Tocar de novo desmarca. Dias futuros ficam bloqueados. Navegação por dia (anterior, próximo, Hoje).
- Ponto negativo não tira estrela; só deixa sem estrela e assusta o Gênio.

SEÇÕES
1) Cartões de resumo, cada um com faixa de cor: estrelas de hoje, da semana, do mês, pontos negativos de hoje.
2) "Barrinha do poder": um segmento por atividade do dia; ganha a cor do grupo com brilho animado, negativo vira listras vermelhas, pendente cinza-lilás. Níveis: Faísca, Brilho, Magia, Super magia, Poder real (por % do dia).
3) Linha do tempo da semana em formato de tira de filme (fundo #241345 com furinhos), 7 quadros de sábado a sexta, cada dia com sua cor, mostrando estrelas do dia; a sexta tem a etiqueta FILME. Clicar num quadro abre aquele dia. Abaixo, barra de progresso até a meta do Dia do Filme.
4) "Dia do Filme" (toda sexta): cena de cinema com cortinas que abrem conforme as estrelas da semana chegam na meta (padrão 70% do máximo da semana), lâmpadas coloridas piscando e três brinquedos originais na prateleira (robozinho, foguete, cubos ABC) que pulam a cada estrela ganha. Cada estrela ganha dispara animação de estrela sorridente + confete colorido + texto "+1 estrela!" (ou "Dia perfeito!", "Sessão de cinema liberada!", "O Gênio ficou forte!"). Texto: "Cortinas fechadas / Sessão em preparo" e depois "Sessão liberada / Sexta é dia de filme!".
5) "Dia do Gênio" (mensal, data configurável, padrão 2026-10-31): um gênio de lâmpada ORIGINAL (verde-água, fez dourado com borla rosa, colete dourado; NÃO copiar nenhum personagem existente) cujo rosto muda com a força do mês (meta padrão 70% das estrelas do mês até a data): sonolento, atento, animado, festejando; com balão de fala motivador e contagem regressiva. A cada ponto negativo ele faz cara de assustado e treme. Barra "Força do Gênio". Quando a meta é atingida, liberam-se três campos: "Qual programação eu quero?", "O que eu quero comer?", "O que eu quero fazer?" (bloqueados antes).
6) "Sincronizar entre aparelhos": campo de código da família (mín. 8 caracteres), botões Conectar / Gerar código novo / Desconectar.
- Respeitar prefers-reduced-motion. Textos sem emoji; ícones em SVG.

PERSISTÊNCIA
- Sempre salvar no localStorage (chave "mm-guia-v2": {log, wishes, code}). Estrutura: log = { "AAAA-MM-DD": { idAtividade: 1 | -1, ns: 1 (sem aula), t: timestampMs } }, wishes = { prog, food, act, t }.
- Se houver código da família, sincronizar com o Supabase externo via fetch (sem SDK, sem criar tabelas): POST https://yvlbxxprweqfqsvgwpwp.supabase.co/rest/v1/rpc/guia_ler com body {"p_codigo": codigo} (retorna o jsonb {log, wishes} ou null) e POST .../rpc/guia_salvar com body {"p_codigo": codigo, "p_estado": {log, wishes}}. Headers: apikey e Authorization: Bearer com a chave anon pública eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl2bGJ4eHByd2VxZnFzdmd3cHdwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE3NDAyMTgsImV4cCI6MjEwNzMxNjIxOH0.ubemrZ7GvEycrD0oqYRlrUj7zrPWTqmvU3juE382sqU e Content-Type: application/json.
- Ao conectar: ler o remoto, mesclar por dia (vence o registro com maior "t"; wishes idem), salvar o resultado de volta. Depois de cada mudança, salvar com debounce de 700ms. Atualizar ao voltar para a aba. Mostrar um selo no cabeçalho: "Salvo neste aparelho", "Sincronizando...", "Sincronizado com a nuvem" ou "Sem conexão com a nuvem".
- A semana vai de sábado a sexta (sexta é o Dia do Filme). Escola não conta em fins de semana nem quando marcado "Sem aula hoje" (nesses dias o máximo é 18 em vez de 19).

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0d14730f-0e87-4f4a-a5a4-5a8de92b37e3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
