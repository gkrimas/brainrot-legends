# Brainrot Legends: Bang Bang

MOBA 3D 5v5 de três rotas com 50 heróis brainrot, em Three.js, para celular e PC. Você joga com mais quatro bots contra cinco bots.

**Jogar agora, contra bots:** https://gkrimas.github.io/brainrot-legends/ (cada push na `main` atualiza o site sozinho)

## Rodar

```bash
npm install
npm run dev
```

`npm run build` gera `dist/`, um site estático que funciona em qualquer hospedagem.

## O jogo

- **50 heróis** modelados no Blender. Cada um tem quatro habilidades próprias (Q, W, E, R), passiva própria e passiva de clã. Subir uma habilidade melhora o que ela faz (atordoar por mais tempo, escudo maior, mais alcance, mais armadilhas), e só as de dano ganham dano cheio; a dica mostra os números de cada nível. O dano de cada uma também cresce com ataque, poder ou vida, conforme o herói (`src/data/scaling.ts`), e a dica diz quanto. Você escolhe o que upar a cada nível: Tung Tung cresce a cada nível, por exemplo.
- **Brainrotlândia**: o mapa é a terra de onde os brainrots vieram. O lado azul é o litoral do Tralalero: cidadezinha de praia com calçada de pedra, azulejo, bananeiras, pranchas com dentes e casas que olham para você. O lado vermelho é a vila do Sahur: mata de troncos vivos, tambores, lanternas e cabanas. Entre os dois corre um rio de água do mar que sai da boca de dois tubarões de pedra, com pontes de madeira, boias, patinhos de borracha e uma boca de tubarão no lugar de cada chefe.
- **Selva com paredes e mato**: pedras com musgo, mato e restos de muro de azulejo no azul, troncos vivos tortos e rocha escura no vermelho. O desenho é irregular, mas são paredes grossas e fixas, que formam corredores, entradas e a arena de cada monstro, com o mesmo desenho nos quatro quartos do mapa (`src/map/layout.ts`). Parede esconde quem está atrás: só torres e bases enxergam por cima (`src/engine/sight.ts`).
- **Moitas de emboscada**: 58 moitas coladas nas paredes, nas passagens, na beira das rotas e em volta dos chefes. Um segundo escondido prepara a emboscada: o primeiro golpe em um herói dá 16% a mais de dano e lentidão.
- **Esteiras e trampolins**: esteiras carregam os heróis no sentido das setas (da base para as rotas laterais e dentro da jungle); trampolins no lado azul e tocas sem fundo no vermelho jogam por cima das paredes, da selva para a rota do meio e para o rio.
- **No escuro**: de noite e nos apagões (a partir de 3:20, a cada 2min30), uma criatura caça quem está sozinho na jungle. Ela só anda pelas costas: encarar até ela sumir rende ouro e Aura.
- **Data centers**: a base de cada lado é um data center de IA com nomes de paródia, ocidentais no azul e chinesas no vermelho.
- **Feitiços** de batalha que crescem com o nível do herói, com os números na tela de escolha. O Cooked (o ignite) ignora a defesa.
- **Tropas** próprias de cada lado: crianças de olhos arregalados no celular contra bonecos de bloco sem skin, com magos e catapultas.
- **Monstros com golpes**: todo golpe é avisado no chão e pede uma resposta: sair, chegar perto, sair da frente, não parar ou ficar parado. No brilho dourado, atacar dá *parry*: o monstro fica tonto e leva 35% a mais de dano.
- **Loja** com 80 itens em árvores de construção, aberta em qualquer lugar do mapa. Antes da partida você escolhe uma de três builds da função (uma já vem recomendada para o herói) ou monta a sua.
- **Narrador** com a voz italiana dos vídeos de brainrot: apresenta cada um dos 50 heróis com uma rima e grita os abates.
- **Torres** que batem cada vez mais forte em quem entra sozinho. Sigma Crab a partir de 1:15, Gigachad Titan por volta de 5:20.
- **Dia e noite**: à noite os heróis enxergam menos.

| Ação | PC | Celular |
|---|---|---|
| Andar | botão direito | arrastar no lado esquerdo |
| Atacar | botão direito no alvo, ou A + clique | botão grande; os menores miram só tropas ou só torres |
| Habilidades | Q W E R (segure para mirar, solte para usar) | toque, ou arraste para mirar |
| Upar habilidade | Shift + Q W E R, ou o botão + | botão + |
| Feitiços | D, F | botões menores |
| Itens, sentinela, base | 1 2 3 5 6 7, 4, B | botões menores |
| Parar, segurar posição | S, H | soltar o analógico |
| Loja, placar | P, Tab | botão de ouro, ícone |
| Câmera | Y solta, Espaço centraliza, F1 a F5 aliados | tocar no minimapa |

## Online

- **Contas:** usuário, senha e um e-mail que só serve para recuperar a conta. Ficam no Supabase (`supabase/schema.sql`); o navegador nunca lê as tabelas direto, só as funções que o arquivo libera.
- **Partidas:** servidor no Cloudflare Workers com Durable Objects (`server/`). Cada navegador manda só as ordens do jogador. O servidor roda a mesma simulação, devolve as ordens de todos em turnos (15 por segundo) e só o resultado dele vale.
- **Sala com código:** até 5 contra 5 entre amigos, com bots nas vagas. Não mexe no ranking.
- **Fila aberta:** junta quem estiver esperando. Com dez pessoas começa na hora; se faltar gente, começa em até 25 segundos com bots. É a única que vale Aura.
- **Aura:** ganhar de gente vale bem mais que ganhar de bots, vencer alguém com mais Aura vale mais, e abandonar custa 30. A conta está em `src/net/aura.ts`.
- **Queda de conexão:** um bot assume em 8 segundos e o jogador volta para o mesmo lugar, mesmo se fechar a página.

Para rodar as próprias contas e partidas:

1. Crie um projeto no Supabase e execute `supabase/schema.sql` no SQL Editor.
2. Guarde lá só o resumo do segredo do servidor: `insert into private.keys values ('server', '<sha256 do segredo em hexadecimal>')`.
3. Em `server/wrangler.jsonc`, preencha `SUPABASE_URL`, `SUPABASE_KEY` (a chave pública) e `ORIGINS`. Depois rode `npx wrangler secret put SERVER_SECRET --config server/wrangler.jsonc` e `npm run server:deploy`.
4. Gere o site com `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY` e `VITE_SERVER`. Sem essas três variáveis, o jogo sai só com o treino contra bots.

Site e servidor precisam sair da mesma versão do código: regras diferentes são recusadas com um aviso para atualizar a página. `npm run online` testa o servidor sem navegador, e `npm run same` confere que a simulação dá o mesmo resultado em todo motor de JavaScript.

No celular os botões são translúcidos (dá para ajustar em Ajustes), a partida abre em tela cheia no Android e, no iPhone, pelo atalho "Adicionar à Tela de Início".

## Equilíbrio

Medido em 600 partidas de bot contra bot, com sementes que não foram usadas no ajuste: lado azul 51% de vitórias, heróis entre 42% e 57% (cerca de 120 partidas cada: o desvio medido foi 3,8 pontos, e só a sorte já daria 4,6), duração mediana de 9min24. Entre bots, a equipe do jogador vence 90% no Noob, 52% no Sigma e 38% no Aura infinita (80 partidas por nível).

## Código

- `src/engine/`: simulação (30 passos por segundo, com semente), execução das habilidades (`cast.ts`), passivas (`talent.ts`), golpes dos monstros (`beasts.ts`), esteiras, trampolins, emboscada e criatura (`toys.ts`) e caminhos
- `src/ai/laneBots.ts`: bots por função
- `src/data/`: heróis, habilidades descritas como dados (`kits.ts`), passivas, itens e ajuste de equilíbrio
- `src/map/`, `src/scene/`, `src/entities/`, `src/effects/`: arena, luz, personagens e efeitos
- `src/ui/`, `src/input/`, `src/audio/`: telas, controles e som sintetizado
- `tools/blender/`: scripts que esculpem, texturizam e exportam tudo (`pip install bpy scikit-image`)
- `tools/pack.mjs`: compacta os modelos para a web; `npm run sheets`: refaz os ícones de habilidades e itens
- `npm run voice`: grava as falas de `src/data/voice.ts` em `public/voice` (precisa de ffmpeg e de `ELEVENLABS_API_KEY`)
- `npm run builds`: calcula a build recomendada de cada herói
- `npm run toys`: confere esteiras, saltos, moitas, apagão e criatura
- `npm run beasts`: confere que a resposta certa evita todo o dano de cada golpe de monstro
- `npm run stuck`: quanto tempo bots, tropas e monstros passam empurrando obstáculos
- `npm run grow -- all`: o que cada uma das 200 habilidades ganha por nível
- `npm run dano`: dano de cada herói por função e nível
- `npm run balance`: joga partidas de bot contra bot e mostra as taxas de vitória; com `-- --tune` ajusta `src/data/balance.ts`

O ranking e os nomes das habilidades vêm de brainrotcharacters.net (`docs/leaderboard-2026-12-21.tsv`). Voz do narrador gerada com [elevenlabs.io](https://elevenlabs.io) no plano gratuito, para uso não comercial. Projeto de fã: os personagens pertencem aos seus criadores.
