# Brainrot Legends: Bang Bang

MOBA 3D 5v5 de três rotas com 50 heróis brainrot, em Three.js, para celular e PC. Você joga com mais quatro bots contra cinco bots.

## Rodar

```bash
npm install
npm run dev
```

`npm run build` gera `dist/`, um site estático que funciona em qualquer hospedagem.

## O jogo

- **50 heróis** modelados no Blender, cada um com vida, ataque, passiva de clã e três habilidades próprias.
- **Nove clãs** com passiva: Oceanini, Bombardini, Drinkellini, Animalini, Musichini, Foodini, Robotini, Banditini e Cosmicini.
- **Mapa** simétrico com rotas EXP, Mid e Gold, 18 torres, dois Núcleos do Algoritmo, selva com Hyperfocus e Double Aura, Sigma Crab (2:00) e Gigachad Titan (8:00).
- **Dia e noite**: à noite os heróis enxergam menos.
- **Loja** com 12 itens, compra rápida, placar, MVP e três níveis de bot.

| Ação | PC | Celular |
|---|---|---|
| Andar | WASD ou botão direito | arrastar no lado esquerdo |
| Atacar | Espaço ou clique | botão grande |
| Habilidades | Q, E, R (segure para mirar) | toque, ou arraste para mirar |
| Feitiço, regeneração, base | F, G, B | botões menores |
| Loja, compra rápida, placar | P, 1 e 2, Tab | botão de ouro, cartões, ícone |
| Câmera, dancinha | Y, T | ícone |

## Equilíbrio

Medido em 900 partidas de bot contra bot, com sementes que não foram usadas no ajuste: lado azul 50,3% de vitórias, heróis entre 42% e 60% (cerca de 180 partidas cada, então 3,7 pontos de desvio são só sorte), duração mediana de 12 minutos. Entre bots, a equipe do jogador vence 85% no Noob, 73% no Sigma e 42% no Aura infinita (48 partidas por nível).

## Código

- `src/engine/`: simulação (30 passos por segundo, com semente), caminhos e laço principal
- `src/ai/laneBots.ts`: bots por função
- `src/data/`: heróis, itens e ajuste de equilíbrio
- `src/map/`, `src/scene/`, `src/entities/`, `src/effects/`: arena, luz, personagens e efeitos
- `src/ui/`, `src/input/`, `src/audio/`: telas, controles e som sintetizado
- `tools/blender/`: scripts que esculpem, texturizam e exportam tudo (`pip install bpy scikit-image`)
- `tools/pack.mjs`, `tools/icons.mjs`: compactam modelos e ícones para a web
- `npm run balance`: joga partidas de bot contra bot e mostra as taxas de vitória; com `-- --tune` ajusta `src/data/balance.ts`

O ranking e os nomes das habilidades vêm de brainrotcharacters.net (`docs/leaderboard-2026-12-21.tsv`). Projeto de fã: os personagens pertencem aos seus criadores.
