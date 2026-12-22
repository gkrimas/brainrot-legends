# Brainrot Legends: Bang Bang

MOBA 3D 5v5 de três rotas com 50 heróis brainrot, em Three.js, para celular e PC. Você joga com mais quatro bots contra cinco bots.

## Rodar

```bash
npm install
npm run dev
```

`npm run build` gera `dist/`, um site estático que funciona em qualquer hospedagem.

## O jogo

- **50 heróis** modelados no Blender. Cada um tem quatro habilidades próprias (Q, W, E, R), passiva própria e passiva de clã. Você escolhe o que upar a cada nível: Tung Tung cresce a cada nível, por exemplo.
- **Dois mundos**: o lado azul é um circuito inflável de game show; o vermelho é um labirinto de escritórios amarelos em que as paredes mudam a cada 18 s; o rio entre eles é uma piscina de bolinhas.
- **Moitas de emboscada**: 46 moitas em becos do labirinto, na beira das rotas e em volta dos chefes. Um segundo escondido prepara a emboscada: o primeiro golpe em um herói dá 16% a mais de dano e lentidão.
- **Esteiras e trampolins**: esteiras carregam os heróis no sentido das setas (da base para as rotas laterais e dentro da jungle); trampolins no lado azul e buracos sem fundo no vermelho jogam por cima das paredes e do meio.
- **No escuro**: de noite e nos apagões (a partir de 3:20, a cada 2min30), uma criatura caça quem está sozinho na jungle. Ela só anda pelas costas: encarar até ela sumir rende ouro e Aura.
- **Data centers**: a base de cada lado é um data center de IA com nomes de paródia, ocidentais no azul e chinesas no vermelho.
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

## Equilíbrio

Medido em 400 partidas de bot contra bot, com sementes que não foram usadas no ajuste: lado azul 49% de vitórias, heróis entre 37% e 62% (cerca de 80 partidas cada: o desvio medido foi 5,9 pontos, e só a sorte já daria 5,6), duração mediana de 9min36. Entre bots, a equipe do jogador vence 93% no Noob e 64% no Sigma (160 partidas por nível); no Aura infinita, 46% em 80 partidas, medidas antes do último ajuste.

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
- `npm run dano`: dano de cada herói por função e nível
- `npm run balance`: joga partidas de bot contra bot e mostra as taxas de vitória; com `-- --tune` ajusta `src/data/balance.ts`

O ranking e os nomes das habilidades vêm de brainrotcharacters.net (`docs/leaderboard-2026-12-21.tsv`). Voz do narrador gerada com [elevenlabs.io](https://elevenlabs.io) no plano gratuito, para uso não comercial. Projeto de fã: os personagens pertencem aos seus criadores.
