var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.ts
import { DurableObject } from "cloudflare:workers";

// ../src/data/kits.ts
var sk = /* @__PURE__ */ __name((name, text, cd, dmg, aim, far, r, icon, pose, ops, x = {}) => ({ name, text, cd, dmg, aim, far, r, ops, icon, pose, t: 0, w: r, ang: 0, ult: false, ...x }), "sk");
var u = /* @__PURE__ */ __name((s) => ({ ...s, ult: true }), "u");
var KITS = {
  bombardino: [
    sk("Aerial Bombardment", "Larga um tapete de 5 bombas em linha, uma na frente da outra. A \xFAltima joga para o alto.", 8, 290, "dir", 10, 1.7, "bomb", "throw", [{ k: "hit", r: 1.7, start: 2.4, step: 1.9, n: 5, gap: 0.14, wait: 0.32, m: 0.5, look: "bomb", anim: "fall" }, { k: "wait", s: 0.56, ops: [{ k: "hit", at: "pad", r: 1.9, wait: 0.3, m: 0.25, e: { up: 0.5 }, look: "bomb", anim: "fall" }] }], { t: 0.5 }),
    sk("Propeller Shred", "Arremessa a h\xE9lice, que vai e volta cortando. Cada corte rasga a armadura.", 9, 230, "dir", 8.5, 1.1, "propeller", "throw", [{ k: "shot", r: 1.1, far: 8.5, v: 17, m: 0.6, back: true, pierce: true, e: { shred: [9, 3] }, look: "propeller", size: 1.5 }]),
    sk("Voo Rasante", "Decola por cima de paredes e solta bombinhas por onde passa.", 13, 180, "dir", 7.5, 1.6, "wing", "dash", [{ k: "dash", far: 7.5, v: 17, over: true, mode: "run", every: 0.1, trail: { k: "hit", r: 1.6, wait: 0.35, m: 0.5, look: "bomb", anim: "fall" }, look: "smoke" }], { flee: true }),
    u(sk("Bombardino Finale", "Solta A bomba: impacto gigante que joga todos para cima e deixa o ch\xE3o pegando fogo.", 60, 720, "point", 13, 4.4, "nuke", "power", [{ k: "hit", at: "aim", r: 4.4, wait: 1.15, m: 1, e: { up: 0.9 }, look: "nuke", anim: "fall", size: 3.4 }, { k: "wait", s: 1.2, ops: [{ k: "zone", at: "aim", r: 4, dur: 3, every: 0.5, m: 0.07, e: { slow: [0.25, 0.6] }, look: "fire" }] }], { t: 1.15 }))
  ],
  tung: [
    sk("Sacred Bat Strike", "Tacada de home run. Quem voar e bater numa parede ou em outro inimigo fica atordoado.", 7, 270, "dir", 4.4, 0, "bat", "swing", [{ k: "hit", shape: "cone", r: 4.4, ang: 0.8, wait: 0.16, e: { knock: 3.8, slam: 1 }, look: "bat", anim: "swing", size: 2 }], { ang: 0.8 }),
    sk("Kentongan Resonance", "TUNG, TUNG, TUNG: tr\xEAs batidas, cada onda maior que a outra. A terceira atordoa.", 11, 260, "self", 0, 5, "drum", "spin", [{ k: "hit", r: 2.6, wait: 0.1, m: 0.3, follow: true, look: "note", anim: "ring" }, { k: "hit", r: 3.8, wait: 0.5, m: 0.3, follow: true, look: "note", anim: "ring" }, { k: "hit", r: 5, wait: 0.95, m: 0.45, follow: true, e: { stun: 0.9 }, look: "note", anim: "ring" }], { t: 0.3 }),
    sk("Chamado do Sahur", "Chama o alvo tr\xEAs vezes. Se ele n\xE3o fugir para longe em 2,5 s, leva dano alto e corre apavorado.", 13, 260, "foe", 8, 0, "moon", "point", [{ k: "tie", dur: 2.5, far: 9.5, m: 0.12, end: [{ k: "bolt", m: 0.8, e: { fear: 1.2 }, look: "moon" }], look: "soul" }]),
    u(sk("Sahur Apocalypso", "Salta e desce o taco gigante. Depois fica possu\xEDdo: bate muito mais r\xE1pido e cada golpe faz tremer.", 55, 480, "point", 7.5, 3.6, "bat", "jump", [{ k: "dash", mode: "jump", far: 7.5, r: 3.6, e: { stun: 1 }, look: "giantbat" }, { k: "self", dur: 6, as: 0.6, ms: 0.2, hit: { n: 0, m: 0.1, splash: 2.4, look: "note" }, look: "rage" }], { gap: true }))
  ],
  orcalero: [
    sk("Tidal Slam", "Ergue uma onda larga que arrasta todo mundo junto com ela.", 10, 260, "dir", 8, 2.3, "wave", "swing", [{ k: "shot", r: 2.3, v: 11, far: 8, drag: true, pierce: true, wide: true, look: "wave", size: 2.2 }], { w: 2.3 }),
    sk("Sonar Shield", "Escudo que devolve parte do dano. O sonar revela e deixa lento quem estiver em volta.", 13, 120, "self", 0, 6, "shell", "power", [{ k: "self", dur: 4, shield: 380, reflect: 0.3, look: "bubble" }, { k: "hit", r: 6, wait: 0.2, e: { slow: [0.35, 1.6], see: 5 }, look: "sonar", anim: "ring" }]),
    sk("Mordida Assassina", "Bote com a boca aberta. Quanto mais ferido o alvo, maior a mordida; recupera vida.", 9, 220, "foe", 5.5, 0, "jaw", "dash", [{ k: "dash", mode: "run", far: 5.5, first: true, r: 1.1, m: 1, e: { miss: 0.8, steal: 0.5 }, look: "jaw" }], { gap: true }),
    u(sk("Abisso Orcalero", "Abre um redemoinho que segue voc\xEA puxando todos, e fecha com uma rabada que joga para o alto.", 58, 560, "self", 0, 5.6, "whirl", "spin", [{ k: "zone", r: 5.6, dur: 2.2, every: 0.4, m: 0.08, pull: 3.4, follow: true, e: { slow: [0.3, 0.5] }, end: [{ k: "hit", r: 5.6, wait: 0.05, m: 0.65, e: { up: 1 }, look: "splash", anim: "ring" }], look: "whirl" }], { gap: true }))
  ],
  cappuccino: [
    sk("Twin Katana Blitz", "Atravessa cortando. Pode usar de novo em 3 s para voltar cruzando em X, com dano maior.", 8, 200, "dir", 5.8, 1.3, "katana", "dash", [{ k: "dash", far: 5.8, r: 1.3, look: "slashx" }], { gap: true, flee: true, re: { win: 3, n: 1, ops: [{ k: "dash", far: 5.8, r: 1.4, m: 1.25, look: "slashx" }] } }),
    sk("Shadow Brew Vanish", "Some na fuma\xE7a e deixa um copo falso no lugar. O pr\xF3ximo ataque vem das sombras e d\xF3i bastante.", 14, 240, "self", 0, 0, "smokebomb", "spin", [{ k: "pet", ai: "decoy", hp: 260, m: 0, dur: 3, look: "self" }, { k: "self", dur: 3, stealth: 3, ms: 0.35, hit: { n: 1, m: 1, e: { slow: [0.4, 1.2] }, look: "slashx" }, look: "smoke" }], { flee: true }),
    sk("Shuriken de Canudo", "Tr\xEAs canudos girat\xF3rios que ricocheteiam entre inimigos.", 9, 230, "dir", 8, 0.6, "straw", "throw", [{ k: "shot", n: 3, fan: 0.2, r: 0.6, far: 8, v: 19, m: 0.4, hop: 2, look: "straw", size: 1.3 }]),
    u(sk("Frapputora no Jutsu", "Vira um borr\xE3o intoc\xE1vel e corta 6 vezes, pulando entre os inimigos por perto.", 52, 700, "foe", 7, 0, "katana", "dash", [{ k: "flurry", n: 6, r: 6, gap: 0.16, m: 0.2, look: "slashx" }], { gap: true }))
  ],
  combination: [
    sk("Sextuple Strike", "Cada um dos seis colegas joga uma coisa: t\xEAnis, taco, coco, banana, bomba e cacto.", 7.5, 300, "dir", 9, 0.7, "sneaker", "throw", [{ k: "shot", n: 6, gap: 0.09, fan: 0.07, r: 0.7, far: 9, v: 19, m: 0.24, look: "sneaker", looks: ["sneaker", "bat", "coconut", "banana", "bomb", "cactus"], size: 1.2 }]),
    sk("Fus\xE3o Errada", "Une todo mundo na marra: puxa os inimigos da \xE1rea para o centro e os embola.", 12, 250, "point", 8, 3.6, "magnet", "power", [{ k: "hit", at: "aim", r: 3.6, wait: 0.6, e: { knock: -3, stun: 0.5 }, look: "fusion", anim: "implode" }], { t: 0.6 }),
    sk("Combinasion Aura", "Seis cabe\xE7as giram em volta de voc\xEA, batendo em quem encostar. Voc\xEA ganha escudo.", 14, 300, "self", 0, 3.2, "orbit", "spin", [{ k: "zone", r: 3.2, dur: 4, every: 0.5, m: 0.14, follow: true, look: "orbit" }, { k: "self", dur: 4, shield: 230, ms: 0.15 }]),
    u(sk("Combinasion Finale", "Tr\xEAs golpes no mesmo lugar: tubar\xE3o, bomba e taco. O primeiro prende, o \xFAltimo lan\xE7a.", 58, 760, "point", 9.5, 4, "fusion", "power", [{ k: "hit", at: "aim", r: 4, wait: 0.7, m: 0.3, e: { root: 0.9 }, look: "jaw", anim: "rise", size: 3 }, { k: "hit", at: "aim", r: 4, wait: 1.15, m: 0.3, look: "nuke", anim: "fall", size: 2 }, { k: "hit", at: "aim", r: 4, wait: 1.6, m: 0.45, e: { up: 0.9 }, look: "giantbat", anim: "smash", size: 3 }], { t: 0.7 }))
  ],
  vaca: [
    sk("Planetary Stomp", "Derruba uma lua. Onde ela cai, a gravidade puxa por 1,5 s.", 8, 290, "point", 8.5, 2.4, "moon", "power", [{ k: "hit", at: "aim", r: 2.4, wait: 0.6, m: 0.85, look: "planet", anim: "fall", size: 1.7 }, { k: "wait", s: 0.6, ops: [{ k: "zone", at: "aim", r: 2.9, dur: 1.5, every: 0.5, m: 0.06, pull: 2.2, look: "gravity" }] }], { t: 0.6 }),
    sk("Ring Orbit Shield", "O anel sai do corpo, corta em volta e volta como escudo.", 12, 220, "self", 0, 4, "ring", "spin", [{ k: "hit", shape: "ring", r: 4.4, wait: 0.3, follow: true, e: { knock: 2, slow: [0.3, 1] }, look: "ring", anim: "ring" }, { k: "self", dur: 3.5, shield: 300, ms: 0.2, look: "ring" }], { flee: true }),
    sk("Abdu\xE7\xE3o", "Um disco voador puxa quem estiver no feixe e segura no ar por 1,2 s.", 14, 200, "point", 8, 1.8, "ufo", "point", [{ k: "hit", at: "aim", r: 1.8, wait: 0.7, e: { up: 1.2 }, look: "ufo", anim: "hover", size: 1.8 }], { t: 0.7 }),
    u(sk("Saturno Cosmico Finale", "Saturno inteiro sai rolando pela arena e atropela tudo no caminho.", 60, 760, "dir", 24, 3, "planet", "power", [{ k: "shot", r: 3, v: 9.5, far: 24, pierce: true, e: { knock: 2.5, slow: [0.4, 1.5] }, look: "saturn", size: 3.2 }], { w: 3 }))
  ],
  dragons: [
    sk("Triple Breath", "Gelo, ouro e fogo: tr\xEAs baforadas seguidas, da esquerda para a direita.", 8, 280, "dir", 6.2, 0, "flame", "throw", [{ k: "hit", shape: "cone", r: 6.2, ang: 0.42, wait: 0.12, n: 1, turn: -0.42, m: 0.5, e: { slow: [0.35, 1.2] }, look: "ice", anim: "breath" }, { k: "hit", shape: "cone", r: 6.2, ang: 0.42, wait: 0.34, m: 0.5, look: "gold", anim: "breath" }, { k: "hit", shape: "cone", r: 6.2, ang: 0.42, wait: 0.56, turn: 0.42, m: 0.5, e: { burn: [0.3, 2] }, look: "fire", anim: "breath" }], { ang: 0.85 }),
    sk("Craft Pad Recall", "Deixa uma plataforma no ch\xE3o. Use de novo em 6 s para voltar a ela num piscar e se curar.", 15, 150, "self", 0, 2.6, "brick", "jump", [{ k: "pad", dur: 6, look: "pad" }, { k: "self", dur: 2, ms: 0.3 }], { flee: true, re: { win: 6, n: 1, ops: [{ k: "dash", mode: "blink", to: "pad", end: [{ k: "hit", r: 2.8, wait: 0.05, look: "brick", anim: "ring" }] }, { k: "self", dur: 3, heal: 240, def: 12 }] } }),
    sk("Muralha de Blocos", "Monta uma muralha de blocos que trava o caminho e segura tiros por 3,5 s.", 15, 150, "point", 6, 2.6, "brick", "point", [{ k: "hit", at: "aim", shape: "line", r: 1, len: 6, wait: 0.15, e: { knock: 1.6 }, look: "brick", anim: "none" }, { k: "wall", at: "aim", len: 6.4, dur: 3.5, guard: true, look: "brick" }], { flee: true }),
    u(sk("Tre Draghi Finale", "Cai com tudo e solta dois drag\xF5es filhotes que lutam ao seu lado por 9 s.", 56, 430, "point", 7, 3.6, "dragon", "jump", [{ k: "dash", mode: "jump", far: 7, r: 3.6, e: { knock: 2.5 }, look: "fire" }, { k: "pet", n: 2, ai: "chase", hp: 700, m: 0.11, dur: 9, range: 4.5, ms: 5.6, e: { burn: [0.05, 1] }, look: "dragon", size: 1.4 }], { gap: true }))
  ],
  nuclearo: [
    sk("Atomic Breath", "Sopra um feixe radioativo cont\xEDnuo, que vira junto com voc\xEA.", 9.5, 270, "dir", 7, 1, "atom", "throw", [{ k: "zone", shape: "line", r: 1, len: 7, dur: 1.2, every: 0.2, m: 0.17, follow: true, e: { slow: [0.35, 0.8] }, look: "beam" }], { w: 1 }),
    sk("Reactor Shield", "Sobrecarrega o reator. O escudo explode ao acabar, ou quando quebrar.", 13, 260, "self", 0, 3.8, "reactor", "power", [{ k: "self", dur: 3, shield: 430, look: "atom", end: [{ k: "hit", r: 3.8, wait: 0.05, e: { slow: [0.4, 1.5] }, look: "atom", anim: "ring" }] }]),
    sk("Barril Radioativo", "Lan\xE7a um barril que vaza no ch\xE3o: queima e enfraquece o ataque de quem pisar.", 12, 280, "point", 8, 2.8, "barrel", "throw", [{ k: "hit", at: "aim", r: 1.8, wait: 0.5, m: 0.35, look: "barrel", anim: "lob" }, { k: "wait", s: 0.5, ops: [{ k: "zone", at: "aim", r: 2.8, dur: 4, every: 0.5, m: 0.1, e: { weak: [0.2, 0.8], slow: [0.2, 0.6] }, look: "toxic" }] }], { t: 0.5 }),
    u(sk("Armageddon Nucleare", "Contagem regressiva de 1,8 s. Resiste a quase tudo e ent\xE3o: cogumelo at\xF4mico.", 62, 620, "self", 0, 6, "nuke", "power", [{ k: "self", dur: 1.8, tank: 0.55, ms: 0.15, free: true, look: "alarm" }, { k: "hit", r: 6, wait: 1.8, follow: true, e: { up: 1.2 }, look: "mushroom", anim: "nuke", size: 3 }, { k: "wait", s: 1.8, ops: [{ k: "zone", r: 5, dur: 3, every: 0.5, m: 0.05, look: "toxic" }] }], { t: 1.4, gap: true }))
  ],
  piccione: [
    sk("Laser Volley", "Dois lasers saem dos olhos, um de cada lado. Quem fica no meio leva os dois.", 7, 270, "dir", 9.5, 0.8, "laser", "throw", [{ k: "shot", n: 1, r: 0.55, far: 9.5, v: 26, m: 0.6, pierce: true, side: -0.55, look: "laser" }, { k: "shot", n: 1, r: 0.55, far: 9.5, v: 26, m: 0.6, pierce: true, side: 0.55, look: "laser" }]),
    sk("Drift Machine", "Arranca de lado e deixa \xF3leo na pista. Quem pisa escorrega.", 12, 150, "dir", 6, 1.2, "tire", "dash", [{ k: "dash", far: 6, v: 17, r: 1.2, every: 0.14, trail: { k: "zone", r: 1.5, dur: 3, every: 0.5, m: 0.12, e: { slow: [0.45, 0.8] }, look: "oil" }, look: "smoke" }], { flee: true }),
    sk("Quantum Rocket", "Foguete que persegue o alvo mais pr\xF3ximo e explode.", 10, 260, "dir", 13, 2.2, "rocket", "throw", [{ k: "shot", r: 0.6, far: 13, v: 11, home: true, m: 0, end: [{ k: "hit", r: 2.2, wait: 0.02, e: { slow: [0.35, 1.4] }, look: "boom", anim: "ring" }], look: "rocket", size: 1.4 }]),
    u(sk("Sbadabim Finale", "Modo carro de combate por 7 s: alcance maior, mais cad\xEAncia e cada tiro explode em \xE1rea.", 58, 420, "self", 0, 0, "rocket", "power", [{ k: "self", dur: 7, range: 2.6, as: 0.45, size: 1.2, hit: { n: 0, m: 0.17, splash: 2.3, look: "rocket" }, look: "alarm" }]))
  ],
  garama: [
    sk("Salt Storm Sting", "Uma nuvem de sal avan\xE7a devagar. Arde nos olhos: quem est\xE1 dentro bate 30% mais fraco.", 9, 280, "dir", 9, 2.2, "salt", "throw", [{ k: "zone", r: 2.2, dur: 2, every: 0.25, go: 4.5, m: 0.16, e: { weak: [0.3, 1.5], slow: [0.25, 0.5] }, look: "salt" }], { w: 2.2 }),
    sk("Honey Trap Pour", "Derrama mel. Quem demorar 1 s l\xE1 dentro fica grudado no lugar.", 13, 220, "point", 7.5, 3, "honey", "point", [{ k: "zone", at: "aim", r: 3, dur: 3.5, every: 0.5, wait: 0.3, m: 0.12, e: { slow: [0.5, 0.7], mark: [3, 0.3, { root: 1.1 }] }, look: "honey" }], { t: 0.4 }),
    sk("Doce e Salgado", "Reveste o aliado mais ferido por perto (e voc\xEA): escudo que machuca quem bate.", 12, 0, "self", 0, 8, "jar", "power", [{ k: "team", r: 8, one: true, me: true, dur: 4, shield: 300, reflect: 0.3, ms: 0.15, look: "honey" }], { flee: true }),
    u(sk("Salt and Honey Finale", "Ergue uma redoma: aliados dentro curam e levam 40% menos dano por 4 s.", 62, 300, "self", 0, 5.2, "dome", "power", [{ k: "zone", r: 5.2, dur: 4, every: 0.5, m: 0.12, e: { slow: [0.35, 0.6] }, ally: { dur: 0.7, tank: 0.4 }, heal: 55, look: "dome" }]))
  ],
  lirili: [
    sk("Cactus Quake", "Cactos brotam em fila do ch\xE3o, cada um mais longe que o outro.", 9, 250, "dir", 9, 1.4, "cactus", "jump", [{ k: "hit", r: 1.5, start: 1.6, step: 1.7, n: 5, gap: 0.1, wait: 0.15, m: 0.65, e: { up: 0.5 }, look: "cactus", anim: "rise", size: 1.6 }]),
    sk("Chrono Pause", "Cria uma bolha onde o tempo para. Ningu\xE9m l\xE1 dentro se mexe por 1,3 s.", 14, 170, "point", 7.5, 2.4, "clock", "point", [{ k: "hit", at: "aim", r: 2.4, wait: 0.6, e: { stun: 1.3 }, look: "clock", anim: "freeze" }], { t: 0.6 }),
    sk("Volta no Tempo", "Volta para onde estava 3 s atr\xE1s, com a vida que tinha l\xE1.", 18, 200, "self", 0, 2.6, "rewind", "spin", [{ k: "hit", r: 2.6, wait: 0.05, look: "clock", anim: "ring" }, { k: "rewind" }, { k: "hit", r: 2.6, wait: 0.1, look: "clock", anim: "ring" }], { flee: true }),
    u(sk("Tic Tac Eternale", "Um rel\xF3gio gigante bate tr\xEAs vezes em volta. Lento, mais lento, parado.", 62, 520, "self", 0, 6, "clock", "power", [{ k: "hit", r: 6, wait: 0.5, m: 0.25, follow: true, e: { slow: [0.35, 1.2] }, look: "clock", anim: "ring" }, { k: "hit", r: 6, wait: 1.2, m: 0.3, follow: true, e: { slow: [0.7, 1.2] }, look: "clock", anim: "ring" }, { k: "hit", r: 6, wait: 1.9, m: 0.5, follow: true, e: { stun: 1.5 }, look: "clock", anim: "freeze" }], { gap: true, t: 0.8 }))
  ],
  tralalero: [
    sk("Tr\xEAs T\xEAnis", "Chuta um t\xEAnis que quica entre at\xE9 4 inimigos. O chul\xE9 deixa lento.", 7.5, 230, "dir", 8, 0.7, "sneaker", "throw", [{ k: "shot", r: 0.7, far: 8, v: 20, m: 0.8, hop: 3, e: { slow: [0.3, 1] }, look: "sneaker", size: 1.5 }]),
    sk("Sneaker Sprint", "Corre muito mais. O pr\xF3ximo ataque \xE9 uma voadora que joga longe.", 10, 220, "self", 0, 0, "wingshoe", "dash", [{ k: "self", dur: 3, ms: 0.6, hit: { n: 1, m: 1, e: { knock: 2.6, slam: 0.8 }, look: "sneaker" }, look: "speed" }], { flee: true }),
    sk("Tidal Uppercut", "Gancho d'\xE1gua de baixo para cima: joga para o alto quem estiver na frente.", 10, 230, "dir", 4, 0, "fist", "swing", [{ k: "dash", far: 1.8, v: 14, r: 0, m: 0 }, { k: "hit", shape: "cone", r: 4, ang: 0.7, wait: 0.14, follow: true, e: { up: 0.8 }, look: "splash", anim: "uppercut" }], { ang: 0.7 }),
    u(sk("Tralalero Ultimato", "Mergulha no ch\xE3o, s\xF3 a barbatana de fora, e explode para cima com a mordida.", 50, 620, "point", 10, 2.8, "shark", "jump", [{ k: "dash", mode: "dive", far: 10, v: 13, r: 2.8, m: 1, e: { up: 1, miss: 0.5 }, look: "shark" }], { gap: true, flee: true }))
  ],
  footera: [
    sk("Pis\xE3o de Respeito", "Um p\xE9 gigante desce do c\xE9u onde voc\xEA apontar.", 8.5, 270, "point", 6, 2.3, "foot", "jump", [{ k: "hit", at: "aim", r: 2.3, wait: 0.5, e: { stun: 0.5 }, look: "foot", anim: "fall", size: 2.2 }], { t: 0.5 }),
    sk("Corrente de Ouro", "Joga a corrente e puxa o primeiro inimigo para perto do seu respeito.", 13, 190, "dir", 8, 0.8, "chain", "throw", [{ k: "shot", hook: "pull", r: 0.8, far: 8, v: 20, e: { stun: 0.4 }, look: "chain" }], { gap: true }),
    sk("Sunglasses Gaze", "Abaixa os \xF3culos e encara. Quem est\xE1 na frente trava de medo.", 13, 180, "dir", 6, 0, "shades", "point", [{ k: "hit", shape: "cone", r: 6, ang: 0.5, wait: 0.35, e: { fear: 1.1, weak: [0.25, 2.5] }, look: "gaze", anim: "flash" }], { ang: 0.5 }),
    u(sk("Criminalera Infinita", "Fica enorme por 8 s: mais vida, mais ataque e cada soco espalha.", 55, 300, "self", 0, 0, "crown", "power", [{ k: "self", dur: 8, size: 1.45, shield: 420, atk: 0.3, as: 0.3, ms: 0.15, steal: 0.12, hit: { n: 0, m: 0.16, splash: 2.6, look: "fist" }, look: "rage" }], { gap: true }))
  ],
  sammyni: [
    sk("Candy Toss", "Uma bala que se parte em tr\xEAs quando acerta.", 7, 280, "dir", 8.5, 0.7, "candy", "throw", [{ k: "shot", r: 0.7, far: 8.5, v: 18, m: 0.8, split: 3, look: "candy", size: 1.5 }]),
    sk("Star Coat Swirl", "Roda o casaco e solta 8 estrelas para todos os lados.", 10, 260, "self", 0, 5.5, "star", "spin", [{ k: "shot", n: 8, fan: 0.7854, r: 0.7, far: 5.5, v: 14, m: 0.6, pierce: true, e: { slow: [0.35, 1.5] }, look: "star", size: 1.2 }]),
    sk("Ab\xF3bora Assombrada", "Uma ab\xF3bora sai correndo atr\xE1s do inimigo e explode rindo.", 12, 290, "point", 7, 2.4, "pumpkin", "point", [{ k: "pet", at: "aim", ai: "bomb", hp: 260, m: 0, dur: 5, ms: 6.6, boom: [{ k: "hit", r: 2.5, wait: 0.05, e: { fear: 0.9 }, look: "pumpkin", anim: "ring" }], look: "pumpkin", size: 1.3 }]),
    u(sk("Dolcetto Finale", "Noite das bruxas: fantasmas despencam na \xE1rea e fazem todo mundo correr de medo.", 58, 900, "point", 9, 4.4, "ghost", "power", [{ k: "hit", at: "aim", r: 1.9, scatter: 3.4, wait: 0.5, n: 9, gap: 0.22, m: 0.28, e: { fear: 0.45, slow: [0.25, 0.8] }, look: "ghost", anim: "fall", size: 1.5 }], { t: 0.7 }))
  ],
  cocofanto: [
    sk("Coconut Cannon", "Vira coco e sai rolando. Carrega o primeiro inimigo junto e o atordoa no fim.", 10, 230, "dir", 8, 1.2, "coconut", "dash", [{ k: "dash", far: 8, v: 16, r: 1.2, carry: true, e: { stun: 0.9 }, look: "roll" }], { gap: true, flee: true }),
    sk("Tromba Aspiradora", "Aspira todos \xE0 frente e depois cospe para longe.", 12, 220, "dir", 6.5, 0, "trunk", "throw", [{ k: "zone", shape: "cone", r: 6.5, ang: 0.55, dur: 0.9, every: 0.3, m: 0.12, pull: 7, follow: true, look: "suck", end: [{ k: "hit", shape: "cone", r: 4.5, ang: 0.7, wait: 0.05, m: 0.7, e: { knock: 3.5, slam: 0.8 }, look: "coconut", anim: "breath" }] }], { ang: 0.55, gap: true }),
    sk("Husk Armor", "Casca dura: muita defesa por 4 s e quem bate leva de volta.", 13, 120, "self", 0, 0, "husk", "power", [{ k: "self", dur: 4, def: 40, shield: 260, reflect: 0.35, look: "husk" }], { flee: true }),
    u(sk("Sound of Your Fear", "Salta e barre: a trombada estremece, a buzinada faz todos fugirem.", 60, 460, "point", 7.5, 4, "horn", "jump", [{ k: "dash", mode: "jump", far: 7.5, r: 3.4, m: 0.7, e: { up: 0.5 }, look: "coconut" }, { k: "wait", s: 0.85, ops: [{ k: "hit", r: 5.5, wait: 0.2, m: 0.4, e: { fear: 1.4 }, look: "sonar", anim: "ring" }] }], { gap: true }))
  ],
  graipussi: [
    sk("Memory Sting", "Ferroada que deixa veneno. Na terceira, o alvo esquece tudo e dorme.", 6, 260, "dir", 8.5, 0.8, "tentacle", "throw", [{ k: "shot", r: 0.8, far: 8.5, v: 18, m: 0.75, e: { burn: [0.35, 3], mark: [3, 0.4, { sleep: 1.6 }] }, look: "sting", size: 1.3 }]),
    sk("Champagne Burst", "A rolha voa e quica. No fim, espuma para todo lado.", 10, 250, "dir", 8, 2.4, "champagne", "throw", [{ k: "shot", r: 0.6, far: 8, v: 22, m: 0.35, hop: 2, end: [{ k: "hit", r: 2.4, wait: 0.02, m: 0.7, e: { knock: 2 }, look: "foam", anim: "ring" }], look: "cork", size: 1.3 }]),
    sk("Caravana de Medusas", "Duas \xE1guas-vivas flutuam no ponto e d\xE3o choque em quem chegar.", 15, 300, "point", 7.5, 5, "jelly", "point", [{ k: "pet", n: 2, at: "aim", ai: "turret", hp: 330, m: 0.13, dur: 7, range: 5.5, as: 0.9, e: { slow: [0.25, 0.8] }, look: "jelly", size: 1.3 }]),
    u(sk("Solar Eclipse Lullaby", "O sol some. Inimigos na \xE1rea dormem 2 s; aliados se curam.", 60, 420, "self", 0, 6.5, "eclipse", "power", [{ k: "hit", r: 6.5, wait: 0.7, follow: true, e: { sleep: 2 }, look: "eclipse", anim: "freeze" }, { k: "team", r: 7.5, me: true, dur: 3, heal: 240, ms: 0.2, look: "heal" }], { gap: true, t: 0.7 }))
  ],
  plantbros: [
    sk("Petal Snap", "Planta uma carn\xEDvora que morde quem passar por 7 s.", 9, 300, "point", 7, 4, "plant", "point", [{ k: "pet", at: "aim", ai: "turret", hp: 420, m: 0.19, dur: 7, range: 4, as: 1.1, look: "plant", size: 1.5 }, { k: "hit", at: "aim", r: 1.8, wait: 0.3, m: 0.4, e: { slow: [0.3, 1] }, look: "leaf", anim: "rise" }]),
    sk("Stem Strike", "Ra\xEDzes correm pelo ch\xE3o e prendem o primeiro que acharem.", 11, 230, "dir", 9, 0.8, "vine", "throw", [{ k: "shot", r: 0.8, far: 9, v: 15, e: { root: 1.2 }, look: "vine", size: 1.4 }]),
    sk("Sementes Explosivas", "Espalha 3 sementes que ficam escondidas e estouram quando pisam.", 12, 300, "point", 7, 2.4, "seed", "throw", [{ k: "trap", at: "aim", n: 3, spread: 2.1, r: 1.6, dur: 18, boom: [{ k: "hit", r: 2, wait: 0.1, m: 0.6, e: { slow: [0.4, 1.2] }, look: "leaf", anim: "ring" }], look: "seed", size: 1 }]),
    u(sk("Giardino Finale", "Um jardim carn\xEDvoro cresce na \xE1rea: as flores mordem sem parar e n\xE3o largam.", 58, 900, "point", 9, 4.6, "flower", "power", [{ k: "zone", at: "aim", r: 4.6, dur: 4, every: 0.5, wait: 0.5, m: 0.16, ramp: 0.06, e: { slow: [0.35, 0.7] }, look: "garden" }], { t: 0.6 }))
  ],
  draculino: [
    sk("Cape Vanish", "Vira uma nuvem de morceguinhos: atravessa inimigos sem poder ser atingido.", 9, 230, "dir", 6.5, 1.5, "cape", "dash", [{ k: "dash", far: 6.5, v: 15, r: 1.5, inv: true, over: true, look: "bats" }], { flee: true, gap: true }),
    sk("Enxame", "Morcegos pulam entre at\xE9 4 inimigos e trazem vida para voc\xEA.", 9, 230, "foe", 7.5, 0, "bat2", "throw", [{ k: "bolt", n: 4, r: 6, m: 0.75, e: { steal: 0.35 }, look: "bats" }]),
    sk("Night Dive", "Mergulha no pesco\xE7o do alvo. Se ele cair em 2 s, a recarga some.", 10, 240, "foe", 6, 0, "fang", "jump", [{ k: "dash", mode: "behind", far: 6, m: 1, e: { steal: 0.5, slow: [0.4, 1.2] }, look: "fang" }], { gap: true }),
    u(sk("Notte Eterna", "Anoitece no mapa inteiro. Por 6 s, a escurid\xE3o em volta de voc\xEA suga vida de todos.", 56, 620, "self", 0, 4.8, "moon", "power", [{ k: "night", dur: 9 }, { k: "zone", r: 4.8, dur: 6, every: 0.5, m: 0.1, follow: true, e: { steal: 0.5, slow: [0.25, 0.6] }, look: "dark" }, { k: "self", dur: 6, ms: 0.25, as: 0.3 }], { gap: true }))
  ],
  sahurcomb: [
    sk("Triple Beat Knock", "Tr\xEAs batidas em sequ\xEAncia: esquerda, direita e uma terceira que lan\xE7a para o alto.", 9, 240, "dir", 4.6, 0, "mallet", "swing", [{ k: "hit", shape: "cone", r: 4.4, ang: 0.75, wait: 0.12, m: 0.3, follow: true, look: "mallet", anim: "swing" }, { k: "hit", shape: "cone", r: 4.4, ang: 0.75, wait: 0.42, m: 0.3, follow: true, look: "mallet", anim: "swing" }, { k: "hit", shape: "cone", r: 5, ang: 0.8, wait: 0.75, m: 0.5, follow: true, e: { up: 0.8 }, look: "mallet", anim: "smash", size: 1.8 }], { ang: 0.75, gap: true }),
    sk("Teapot Steam Cloud", "Nuvem de vapor que esconde aliados e queima inimigos.", 14, 260, "self", 0, 4, "teapot", "power", [{ k: "zone", r: 4, dur: 3.5, every: 0.5, m: 0.12, e: { slow: [0.25, 0.6] }, ally: { dur: 0.7, stealth: 0.7, ms: 0.15 }, look: "steam" }], { flee: true }),
    sk("Muro da Turma", "A turma d\xE1 as m\xE3os e vira um muro que empurra para a frente.", 14, 200, "dir", 4, 3, "wall", "point", [{ k: "wall", len: 6, dur: 2.6, go: 3, guard: true, look: "crew" }, { k: "hit", shape: "line", r: 1.4, len: 5, wait: 0.1, e: { knock: 2.4 }, look: "smoke", anim: "none" }], { w: 3 }),
    u(sk("Sveglia Combinata Finale", "O despertador toca: todos os inimigos em volta travam e os aliados aceleram os ataques.", 62, 480, "self", 0, 6, "alarm", "power", [{ k: "hit", r: 6, wait: 0.75, follow: true, e: { stun: 1.4 }, look: "alarm", anim: "ring", size: 2.4 }, { k: "team", r: 9, me: true, dur: 5, as: 0.4, ms: 0.2, look: "note" }], { gap: true, t: 0.75 }))
  ],
  seis7: [
    sk("Seesaw Palm Wave", "O 6 vai por um lado, o 7 pelo outro, ondulando. Eles se cruzam no meio.", 6.7, 267, "dir", 9.5, 0.9, "six", "throw", [{ k: "shot", r: 0.9, far: 9.5, v: 14, m: 0.62, pierce: true, wave: 1.6, look: "six", size: 1.6 }, { k: "shot", r: 0.9, far: 9.5, v: 14, m: 0.62, pierce: true, wave: -1.6, look: "seven", size: 1.6 }], { w: 1.8 }),
    sk("Troca 6-7", "O 7 pula para a frente e o 6 fica. Use de novo em 4 s para os dois trocarem de lugar.", 13, 167, "dir", 6, 1, "swap", "dash", [{ k: "pad", dur: 4, look: "six" }, { k: "dash", mode: "blink", far: 6, end: [{ k: "hit", r: 2.2, wait: 0.05, look: "seven", anim: "ring" }] }], { flee: true, re: { win: 4, n: 1, ops: [{ k: "hit", r: 2.4, wait: 0.05, look: "seven", anim: "ring" }, { k: "dash", mode: "blink", to: "pad", end: [{ k: "hit", r: 2.4, wait: 0.05, look: "six", anim: "ring" }] }] } }),
    sk("Blocky Digit Wall", "Um pared\xE3o de n\xFAmeros avan\xE7a empurrando e bloqueia tiros.", 14, 200, "dir", 7, 2.6, "digits", "point", [{ k: "wall", len: 5.4, dur: 2.4, go: 4, guard: true, look: "digits" }, { k: "shot", r: 2.4, v: 4, far: 7, m: 1, drag: true, pierce: true, wide: true, look: "none" }], { w: 2.6, flee: true }),
    u(sk("Sei Sette Finale", "Cai um 6 gigante. Meio segundo depois, um 7 maior ainda.", 60, 767, "point", 9.5, 4, "seven", "power", [{ k: "hit", at: "aim", r: 3.4, wait: 0.75, m: 0.46, e: { slow: [0.6, 1] }, look: "six", anim: "fall", size: 4 }, { k: "hit", at: "aim", r: 4.4, wait: 1.3, m: 0.6, e: { up: 0.8 }, look: "seven", anim: "fall", size: 5 }], { t: 0.8 }))
  ],
  tatata: [
    sk("Bedug Drumming", "Bate no tambor: a borda da onda d\xF3i mais que o centro.", 7.5, 280, "self", 0, 5, "bigdrum", "swing", [{ k: "hit", r: 5, wait: 0.25, m: 0.55, follow: true, look: "note", anim: "ring" }, { k: "hit", shape: "ring", r: 5, wait: 0.28, m: 0.6, follow: true, e: { knock: 1.4 }, look: "note", anim: "none" }]),
    sk("Scalding Steam Blast", "Apita e solta vapor fervendo por 1,5 s para onde voc\xEA olhar.", 11, 300, "dir", 6, 0, "teapot", "throw", [{ k: "zone", shape: "cone", r: 6, ang: 0.42, dur: 1.5, every: 0.25, m: 0.17, follow: true, e: { slow: [0.25, 0.5], weak: [0.15, 1] }, look: "steam" }], { ang: 0.42 }),
    sk("Ch\xE1 da Vov\xF3", "Derrama ch\xE1: aliados na po\xE7a se curam, inimigos se queimam.", 13, 240, "self", 0, 3.4, "tea", "power", [{ k: "zone", r: 3.4, dur: 4, every: 0.5, m: 0.12, heal: 26, ally: { dur: 0.6, ms: 0.1 }, look: "tea" }], { flee: true }),
    u(sk("Richiamo Finale", '"Ta ta ta... SAHUR!" Chama todos para perto: v\xEAm sem querer e apanham.', 56, 480, "self", 0, 6.4, "horn", "power", [{ k: "self", dur: 4, shield: 360, tank: 0.2, look: "rage" }, { k: "hit", r: 6.4, wait: 0.5, m: 0.3, follow: true, e: { charm: 1.4 }, look: "sonar", anim: "ring" }, { k: "hit", r: 3.6, wait: 1.9, m: 0.75, follow: true, e: { knock: 3 }, look: "note", anim: "ring" }], { gap: true }))
  ],
  glorbo: [
    sk("Melon Jaw Bite", "Abocanha o primeiro da frente, arrasta e cospe tonto.", 9.5, 250, "dir", 5.5, 1.1, "jaw", "dash", [{ k: "dash", far: 5.5, v: 18, r: 1.1, carry: true, first: false, e: { stun: 0.6, steal: 0.35 }, look: "jaw" }], { gap: true }),
    sk("Seed Shotgun", "Cospe 7 sementes. \xC0 queima-roupa, acertam todas.", 7.5, 320, "dir", 5.8, 0.45, "melon", "throw", [{ k: "shot", n: 7, fan: 0.13, r: 0.42, far: 5.8, v: 21, m: 0.19, look: "seed", size: 0.9 }], { ang: 0.45 }),
    sk("Rolo de Melancia", "Se fecha na casca e sai rolando por 3 s, atropelando quem encostar.", 13, 280, "self", 0, 1.8, "melon", "spin", [{ k: "self", dur: 3, ms: 0.55, tank: 0.25, look: "roll" }, { k: "zone", r: 1.9, dur: 3, every: 0.5, m: 0.24, follow: true, e: { knock: 1.6, slow: [0.3, 0.8] }, look: "none" }], { gap: true, flee: true }),
    u(sk("Morso Sacro", "Uma mordida s\xF3. Quanto menos vida o alvo tem, mais ela tira.", 48, 440, "foe", 6, 0, "jaw", "jump", [{ k: "dash", mode: "behind", far: 6, m: 1, e: { miss: 1.3, steal: 0.6, stun: 0.5 }, look: "jaw" }], { gap: true }))
  ],
  aipigeon: [
    sk("Close Lean", "Se inclina e encara: o disparo fica maior e mais forte quanto mais longe vai.", 7, 230, "dir", 11, 0.5, "eye", "throw", [{ k: "shot", r: 0.5, far: 11, v: 19, m: 0.75, grow: 0.9, pierce: true, look: "eye", size: 1.2 }]),
    sk("Migalhas Suspeitas", "Joga p\xE3o. Pombos descem para comer e bicam quem estiver no meio.", 11, 300, "point", 8, 2.7, "bread", "throw", [{ k: "zone", at: "aim", r: 2.7, dur: 3.5, every: 0.5, wait: 0.4, m: 0.15, e: { slow: [0.3, 0.6] }, look: "pigeons" }], { t: 0.5 }),
    sk("Whispered Reminder", "Cochicha algo no ouvido do alvo. Ele fica sem spells e, 2 s depois, a ficha cai.", 13, 280, "foe", 8, 0, "whisper", "point", [{ k: "bolt", m: 0.2, e: { mute: 1.6 }, look: "whisper" }, { k: "tie", dur: 2, far: 60, end: [{ k: "bolt", m: 0.9, e: { slow: [0.4, 1] }, look: "whisper" }], look: "soul" }]),
    u(sk("Sussurro Finale", "Mira de longe por 1 s e dispara um olhar que cruza metade do mapa. Machuca mais quem est\xE1 ferido.", 50, 640, "dir", 30, 1.1, "eye", "point", [{ k: "hit", shape: "line", r: 1.1, len: 30, wait: 1, m: 1, e: { miss: 0.7, see: 4 }, look: "eyebeam", anim: "beam" }], { t: 1, w: 1.1 }))
  ],
  treaters: [
    sk("Three Door Knock", "Toc, toc, toc: tr\xEAs disparos seguidos. O terceiro no mesmo alvo atordoa.", 7.5, 300, "dir", 9, 0.7, "door", "throw", [{ k: "shot", n: 3, gap: 0.16, fan: 0, r: 0.7, far: 9, v: 21, m: 0.37, e: { mark: [3, 0.2, { stun: 0.8 }] }, look: "fist", size: 1.2 }]),
    sk("Wagon Charge", "Pega impulso no carrinho e derruba balas que explodem atr\xE1s.", 12, 240, "dir", 6.5, 1.2, "wagon", "dash", [{ k: "dash", far: 6.5, v: 16, r: 1.2, m: 0.4, every: 0.16, trail: { k: "trap", r: 1.3, dur: 6, boom: [{ k: "hit", r: 1.6, wait: 0.05, m: 0.3, look: "candy", anim: "ring" }], look: "candy", size: 0.9 }, look: "smoke" }], { flee: true }),
    sk("Travessura!", "Transforma o alvo numa ab\xF3bora boba por 1,3 s: n\xE3o ataca nem usa spell.", 15, 160, "foe", 7.5, 0, "wand", "point", [{ k: "bolt", e: { hex: 1.3 }, look: "magic" }]),
    u(sk("Dolcetto o Scherzetto", "Chuva de doces e bombas escolhida na sorte, por 2 s, na \xE1rea toda.", 57, 1e3, "point", 9.5, 4.6, "candy", "power", [{ k: "hit", at: "aim", r: 1.8, scatter: 3.6, wait: 0.5, n: 12, gap: 0.17, m: 0.24, look: "candy", looks: ["candy", "pumpkin", "lollipop", "bomb"], anim: "fall", size: 1.5 }], { t: 0.7 }))
  ],
  gattino: [
    sk("Hydrant Blast", "Abre o jato: \xE1gua cont\xEDnua por 1 s que vai empurrando.", 10, 230, "dir", 7.5, 1, "hydrant", "throw", [{ k: "zone", shape: "line", r: 1, len: 7.5, dur: 1, every: 0.2, m: 0.2, follow: true, pull: -5, e: { slow: [0.3, 0.6] }, look: "water" }], { w: 1 }),
    sk("Cast Iron Stance", "Planta os p\xE9s e vira ferro: reduz metade do dano e devolve, mas n\xE3o anda.", 13, 160, "self", 0, 3.4, "anvil", "power", [{ k: "self", dur: 2.2, tank: 0.55, reflect: 0.4, ms: -0.9, free: true, look: "iron", end: [{ k: "hit", r: 3.4, wait: 0.05, e: { stun: 0.6 }, look: "splash", anim: "ring" }] }]),
    sk("Po\xE7a Escorregadia", "Molha o ch\xE3o. Quem pisa perde o controle dos p\xE9s.", 12, 220, "point", 7, 2.8, "puddle", "point", [{ k: "zone", at: "aim", r: 2.8, dur: 4, every: 0.5, wait: 0.3, m: 0.11, e: { slow: [0.5, 0.7], mark: [4, 0.4, { up: 0.6 }] }, look: "puddle" }], { t: 0.4 }),
    u(sk("Idrante Finale", "Um g\xEAiser estoura embaixo de cada her\xF3i inimigo num raio enorme.", 62, 470, "self", 0, 11, "geyser", "power", [{ k: "hit", r: 2.2, wait: 0.8, each: 11, e: { up: 1.2 }, look: "geyser", anim: "rise", size: 2.4 }], { t: 0.8 }))
  ],
  celularcini: [
    sk("Notification Storm", "5 notifica\xE7\xF5es voam e cada uma procura um inimigo.", 7, 300, "dir", 9, 0.5, "bell", "throw", [{ k: "shot", n: 5, gap: 0.1, fan: 0.35, r: 0.5, far: 10, v: 13, m: 0.27, home: true, look: "bell", looks: ["bell", "like", "heart", "chat", "bell"], size: 1.1 }]),
    sk("Doom Scroll Lock", "O alvo n\xE3o consegue parar de olhar a tela e vem andando na sua dire\xE7\xE3o.", 13, 200, "dir", 8, 0.8, "phone", "point", [{ k: "shot", r: 0.8, far: 8, v: 15, e: { charm: 1.4 }, look: "phone", size: 1.5 }]),
    sk("Selfie com Flash", "Tira uma selfie: o flash cega quem est\xE1 na frente e joga voc\xEA para tr\xE1s.", 12, 190, "dir", 5.5, 0, "camera", "point", [{ k: "hit", shape: "cone", r: 5.5, ang: 0.6, wait: 0.08, e: { stun: 0.7 }, look: "flash", anim: "flash" }, { k: "dash", far: 4.5, away: true, m: 0, r: 0, v: 19 }], { ang: 0.6, flee: true }),
    u(sk("Vicio Infinito", "O feed n\xE3o acaba: quanto mais tempo na \xE1rea, mais dano por segundo.", 58, 620, "point", 9.5, 4.2, "feed", "power", [{ k: "zone", at: "aim", r: 4.2, dur: 4.5, every: 0.5, wait: 0.4, m: 0.13, ramp: 0.25, e: { slow: [0.35, 0.7] }, look: "feed" }], { t: 0.5 }))
  ],
  skeletonini: [
    sk("Osso Bumerangue", "Joga a pr\xF3pria costela; ela volta mais forte.", 7.5, 270, "dir", 7.5, 0.9, "bone", "throw", [{ k: "shot", r: 0.9, far: 7.5, v: 18, m: 0.55, back: true, pierce: true, look: "bone", size: 1.6 }]),
    sk("Bone Wing Sweep", "Duas asadas: a primeira puxa, a segunda empurra.", 9, 260, "dir", 4.8, 0, "bonewing", "swing", [{ k: "hit", shape: "cone", r: 4.8, ang: 1, wait: 0.12, m: 0.45, follow: true, e: { knock: -1.8 }, look: "bonewing", anim: "swing" }, { k: "hit", shape: "cone", r: 4.8, ang: 1, wait: 0.5, m: 0.65, follow: true, e: { knock: 2.4 }, look: "bonewing", anim: "swing" }], { ang: 1 }),
    sk("Rib Cage Snare", "Uma gaiola de costelas fecha em volta do ponto. Ningu\xE9m sai por 1,8 s.", 14, 190, "point", 7, 2.6, "ribs", "point", [{ k: "hit", at: "aim", r: 2.4, wait: 0.5, e: { slow: [0.3, 1.2] }, look: "bone", anim: "none" }, { k: "wait", s: 0.45, ops: [{ k: "wall", at: "aim", ring: 2.8, dur: 1.8, look: "ribs" }] }], { t: 0.5, gap: true }),
    u(sk("Ossario Finale", "Por 7 s n\xE3o morre: se cair, levanta com meia vida. Ergue 3 esqueletos.", 60, 560, "self", 0, 4, "skull", "power", [{ k: "self", dur: 7, undying: true, rise: true, as: 0.25, look: "soul" }, { k: "hit", r: 4, wait: 0.3, m: 0.5, follow: true, look: "bone", anim: "rise" }, { k: "pet", n: 3, ai: "chase", hp: 420, m: 0.08, dur: 8, ms: 5.8, look: "skeleton", size: 1.2 }], { gap: true }))
  ],
  rexino: [
    sk("Boiling Spill", "Derrama caldo fervendo em leque. O ch\xE3o continua quente.", 8, 290, "dir", 6, 0, "soup", "throw", [{ k: "hit", shape: "cone", r: 6, ang: 0.55, wait: 0.15, m: 0.65, look: "soup", anim: "breath" }, { k: "zone", shape: "cone", r: 6, ang: 0.55, dur: 2, every: 0.5, wait: 0.3, m: 0.1, e: { slow: [0.25, 0.6] }, look: "soup" }], { ang: 0.55 }),
    sk("Noodle Whip", "La\xE7a o primeiro inimigo com macarr\xE3o e puxa.", 13, 210, "dir", 8, 0.8, "noodle", "throw", [{ k: "shot", hook: "pull", r: 0.8, far: 8, v: 20, e: { stun: 0.45 }, look: "noodle" }]),
    sk("Sach\xEA Apimentado", "Os pr\xF3ximos 4 ataques cospem fogo e queimam em \xE1rea.", 10, 300, "self", 0, 0, "chili", "power", [{ k: "self", dur: 6, as: 0.5, hit: { n: 4, m: 0.24, splash: 2.2, e: { burn: [0.12, 2] }, look: "chili" }, look: "rage" }]),
    u(sk("Tre Minuti", "Deixa o copo cozinhando 3 s. Aperte de novo para abrir antes; pronto, explode com tudo.", 56, 780, "point", 8.5, 4.4, "cup", "throw", [{ k: "trap", at: "aim", r: 0, dur: 3, boom: [{ k: "hit", r: 4.4, wait: 0.05, e: { up: 0.8, burn: [0.2, 3] }, look: "noodle", anim: "nuke", size: 2 }], look: "cup", size: 3 }], { t: 1.2, re: { win: 3, n: 1, ops: [{ k: "pop" }] } }))
  ],
  odin: [
    sk("Citrus Haymaker", "Soco de laranja. O primeiro acertado voa e atordoa em quem bater.", 8, 290, "dir", 4, 0, "fist", "swing", [{ k: "dash", far: 1.6, v: 13, r: 0, m: 0 }, { k: "hit", shape: "cone", r: 4, ang: 0.55, wait: 0.16, follow: true, e: { knock: 4.4, slam: 1.1 }, look: "fist", anim: "punch", size: 2 }], { ang: 0.55 }),
    sk("Seed Barrage", "Flexiona o abd\xF4men e metralha 8 caro\xE7os.", 9, 320, "dir", 8, 0.45, "seed", "throw", [{ k: "shot", n: 8, gap: 0.07, fan: 0.05, r: 0.45, far: 8, v: 23, m: 0.16, look: "seed", size: 0.9 }]),
    sk("Suco Protetor", "Se espreme: ganha escudo e deixa uma po\xE7a azeda que escorrega.", 13, 200, "self", 0, 3, "juice", "power", [{ k: "self", dur: 4, shield: 380, ms: 0.2, look: "juice" }, { k: "zone", r: 3, dur: 3, every: 0.5, m: 0.12, e: { slow: [0.4, 0.7] }, look: "juicepool" }], { flee: true }),
    u(sk("Pompa Arancia", "Fica gigantesco por 7 s. Cada passo \xE9 um terremoto.", 55, 500, "self", 0, 3.4, "orange", "power", [{ k: "self", dur: 7, size: 1.55, shield: 350, atk: 0.25, def: 25, free: true, look: "rage" }, { k: "zone", r: 3.6, dur: 7, every: 1, m: 0.16, follow: true, e: { slow: [0.3, 0.6] }, look: "quake" }], { gap: true }))
  ],
  bulbito: [
    sk("Tractor Drift", "Cavalo de pau: gira 1,2 s arremessando quem encostar.", 9, 280, "self", 0, 3, "tire", "spin", [{ k: "zone", r: 3, dur: 1.2, every: 0.3, m: 0.28, follow: true, e: { knock: 1.6 }, look: "drift" }]),
    sk("Arado", "Rasga um sulco no ch\xE3o. A terra fofa deixa inimigos lentos e voc\xEA veloz.", 11, 220, "dir", 8, 1.3, "plow", "throw", [{ k: "hit", shape: "line", r: 1.3, len: 8, wait: 0.2, m: 0.7, look: "dirt", anim: "rise" }, { k: "zone", shape: "line", r: 1.4, len: 8, dur: 4, every: 0.5, m: 0.05, e: { slow: [0.35, 0.6] }, ally: { dur: 0.6, ms: 0.25 }, look: "dirt" }]),
    sk("Sausage Turbo", "Salsicha no tanque: acelera e o pr\xF3ximo golpe atropela.", 12, 220, "self", 0, 0, "sausage", "power", [{ k: "self", dur: 4, ms: 0.5, as: 0.4, heal: 120, hit: { n: 1, m: 1, e: { up: 0.6 }, look: "tire" }, look: "speed" }], { flee: true, gap: true }),
    u(sk("Great Belarusian Field Drift", "Pisa fundo: corta metade da rota, leva todo mundo no para-choque e capota no fim.", 54, 520, "dir", 15, 1.9, "tractor", "dash", [{ k: "dash", far: 15, v: 15, r: 1.9, carry: true, over: true, e: { stun: 1 }, end: [{ k: "hit", r: 3.2, wait: 0.05, m: 0.35, look: "boom", anim: "ring" }], look: "speed" }], { gap: true }))
  ],
  patapim: [
    sk("Pez\xE3o", "Bate o p\xE9 e abre uma rachadura para a frente.", 9.5, 240, "dir", 8, 1.2, "foot", "jump", [{ k: "hit", r: 2.6, wait: 0.2, m: 0.5, e: { stun: 0.4 }, look: "smoke", anim: "ring" }, { k: "hit", r: 1.3, start: 2.6, step: 1.6, n: 4, gap: 0.08, wait: 0.3, m: 0.55, e: { up: 0.5 }, look: "rock", anim: "rise", size: 1.3 }], { gap: true }),
    sk("Forest Root Snare", "Ra\xEDzes prendem quem estiver no ponto e pulam para outro inimigo perto.", 13, 190, "point", 7.5, 2.2, "root", "point", [{ k: "hit", at: "aim", r: 2.2, wait: 0.55, e: { root: 1.4 }, look: "root", anim: "rise" }, { k: "hit", at: "aim", r: 4.4, wait: 1, m: 0.4, e: { root: 0.8 }, look: "root", anim: "rise" }], { t: 0.55 }),
    sk("Nariz Comprido", "Estica o nariz: empurra o primeiro que tocar. Ou co\xE7a o queixo e se cura.", 10, 200, "dir", 6, 0.9, "nose", "throw", [{ k: "hit", shape: "line", r: 0.9, len: 6, wait: 0.14, e: { knock: 3, slam: 0.9 }, look: "nose", anim: "poke" }, { k: "self", dur: 3, regen: 45, look: "heal" }]),
    u(sk("Radice Eterna", "Uma floresta fecha em volta: ningu\xE9m entra nem sai por 3 s, e voc\xEA se regenera.", 62, 420, "self", 0, 5.4, "tree", "power", [{ k: "hit", r: 5.4, wait: 0.4, m: 0.5, e: { root: 0.8 }, look: "root", anim: "rise" }, { k: "wall", ring: 5.6, dur: 3, look: "trees" }, { k: "zone", r: 5.4, dur: 3, every: 0.5, m: 0.1, e: { slow: [0.3, 0.6] }, look: "garden" }, { k: "self", dur: 4, shield: 380, regen: 70, look: "heal" }], { gap: true, t: 0.3 }))
  ],
  baselerina: [
    sk("Collapsing Wall Slam", "Uma parede da casa cai para a frente e vira entulho.", 9, 250, "dir", 6, 1.8, "plank", "swing", [{ k: "hit", shape: "line", r: 1.8, len: 6, wait: 0.4, m: 0.85, e: { stun: 0.6 }, look: "housewall", anim: "topple", size: 2 }, { k: "wait", s: 0.4, ops: [{ k: "zone", shape: "line", r: 1.8, len: 6, dur: 2.5, every: 0.5, m: 0.04, e: { slow: [0.35, 0.6] }, look: "rubble" }] }], { w: 1.8, t: 0.4 }),
    sk("Entra na Casa", "Guarda o aliado mais ferido l\xE1 dentro: por 1,5 s ningu\xE9m toca nele. Voc\xEA ganha escudo.", 16, 0, "self", 0, 7, "house", "power", [{ k: "team", r: 7, one: true, dur: 1.5, inv: 1.5, look: "house" }, { k: "self", dur: 3, shield: 300, look: "debris" }], { flee: true }),
    sk("Debris Shuffle", "T\xE1buas giram em volta de voc\xEA, batendo e protegendo por 4 s.", 13, 240, "self", 0, 2.8, "debris", "spin", [{ k: "self", dur: 4, tank: 0.25, ms: 0.15 }, { k: "zone", r: 2.8, dur: 4, every: 0.5, m: 0.13, follow: true, e: { slow: [0.2, 0.5] }, look: "debris" }], { gap: true }),
    u(sk("Crollo Totale Ballerina", "A casa desaba em cima de todos e se reconstr\xF3i curando voc\xEA.", 60, 560, "self", 0, 5.4, "house", "jump", [{ k: "hit", r: 5.4, wait: 0.8, follow: true, e: { knock: 3, stun: 0.6 }, look: "housewall", anim: "collapse", size: 2 }, { k: "wait", s: 0.9, ops: [{ k: "self", dur: 5, heal: 200, regen: 60, def: 25, look: "heal" }] }], { gap: true, t: 0.8 }))
  ],
  skunki: [
    sk("Downhill Rush", "Desce de esqui e deixa uma trilha de gelo que acelera voc\xEA e escorrega os outros.", 8, 230, "dir", 6.8, 1.2, "ski", "dash", [{ k: "dash", far: 6.8, v: 18, r: 1.2, every: 0.12, trail: { k: "zone", r: 1.3, dur: 3, every: 0.5, m: 0, e: { slow: [0.35, 0.6] }, ally: { dur: 0.6, ms: 0.25 }, look: "ice" }, look: "snow" }], { gap: true, flee: true }),
    sk("Tail Cloud", "Solta o fedor: nuvem que envenena e deixa os golpes inimigos fracos.", 11, 300, "self", 0, 3.4, "stink", "spin", [{ k: "zone", r: 3.4, dur: 3.5, every: 0.5, m: 0.12, e: { weak: [0.25, 1], slow: [0.3, 0.6], burn: [0.03, 1] }, look: "stink" }]),
    sk("Backflip Bola de Neve", "Mortal para tr\xE1s enquanto joga uma bola de neve que cresce no caminho.", 10, 240, "dir", 8.5, 0.6, "snowball", "jump", [{ k: "shot", r: 0.6, far: 8.5, v: 15, m: 0.8, grow: 1, e: { knock: 1.8 }, look: "snowball", size: 1.4 }, { k: "dash", far: 4, away: true, v: 16, m: 0, r: 0 }], { flee: true }),
    u(sk("Discesa Libera", "Avalanche: tr\xEAs descidas seguidas. Voc\xEA escolhe a dire\xE7\xE3o de cada uma.", 52, 300, "dir", 7.5, 1.7, "mountain", "dash", [{ k: "dash", far: 7.5, v: 22, r: 1.7, e: { slow: [0.4, 1] }, end: [{ k: "hit", r: 2.4, wait: 0.05, m: 0.35, look: "snow", anim: "ring" }], look: "snow" }], { gap: true, flee: true, re: { win: 4, n: 2 } }))
  ],
  onipanda: [
    sk("Ringed Club Swing", "Gira o kanabo. Na ponta do taco o dano \xE9 maior e cura voc\xEA.", 7.5, 300, "self", 0, 4.2, "club", "swing", [{ k: "hit", r: 2.8, wait: 0.28, m: 0.45, follow: true, look: "club", anim: "orbitswing", size: 2 }, { k: "hit", shape: "ring", r: 4.4, wait: 0.28, m: 0.85, follow: true, e: { steal: 0.25 }, look: "club", anim: "none" }]),
    sk("Horn Charge", "Investida de chifre: para no primeiro her\xF3i e o joga por cima do ombro.", 11, 220, "dir", 6.5, 1.1, "hornmask", "dash", [{ k: "dash", far: 6.5, v: 19, r: 1.1, first: true, e: { up: 0.9 }, look: "rage" }], { gap: true }),
    sk("M\xE1scara Oni", "Coloca a m\xE1scara e provoca: inimigos em volta v\xEAm para cima de voc\xEA, que aguenta mais.", 13, 140, "self", 0, 4.4, "mask", "power", [{ k: "hit", r: 4.4, wait: 0.2, follow: true, e: { charm: 1.1 }, look: "mask", anim: "ring" }, { k: "self", dur: 3.5, tank: 0.3, def: 15, look: "rage" }], { gap: true }),
    u(sk("Notte Oni", "Vira dem\xF4nio por 8 s: fogo em volta, alcance maior e cada golpe devolve vida.", 55, 480, "self", 0, 3.2, "demon", "power", [{ k: "self", dur: 8, size: 1.3, atk: 0.2, range: 1, steal: 0.18, ms: 0.15, look: "demon" }, { k: "zone", r: 3.2, dur: 8, every: 0.5, m: 0.06, follow: true, e: { burn: [0.02, 1] }, look: "fire" }], { gap: true }))
  ],
  colacat: [
    sk("Ice Cube Volley", "Dois cubos de gelo que quicam. Tr\xEAs acertos congelam o alvo.", 7, 290, "dir", 9, 0.6, "icecube", "throw", [{ k: "shot", n: 2, fan: 0.16, r: 0.6, far: 9, v: 18, m: 0.5, hop: 1, e: { slow: [0.25, 1], mark: [3, 0.3, { stun: 0.9 }] }, look: "icecube", size: 1.3 }]),
    sk("Fizz Burst", "Sacode e destampa: o jato acerta a frente e joga voc\xEA para tr\xE1s.", 11, 220, "dir", 5.5, 0, "soda", "throw", [{ k: "hit", shape: "cone", r: 5.5, ang: 0.5, wait: 0.06, e: { knock: 2.2 }, look: "soda", anim: "breath" }, { k: "dash", far: 5, away: true, v: 19, m: 0, r: 0 }], { ang: 0.5, flee: true }),
    sk("Mentos no Ch\xE3o", "Deixa uma bala. Quem pisar descobre o que ela faz com refrigerante.", 13, 280, "point", 7, 1.8, "mint", "throw", [{ k: "trap", at: "aim", r: 1.5, dur: 25, boom: [{ k: "hit", r: 2.2, wait: 0.15, e: { up: 1 }, look: "soda", anim: "geyser", size: 2 }], look: "mint", size: 1.2 }]),
    u(sk("Caduta della Cola", "Vira o copo: uma enxurrada larga desce varrendo a rota.", 57, 760, "dir", 15, 2.8, "cola", "power", [{ k: "shot", r: 2.8, v: 13, far: 15, pierce: true, wide: true, e: { knock: 3, slow: [0.4, 1.5] }, trail: { k: "zone", r: 2.6, dur: 2, every: 0.5, m: 0.03, e: { slow: [0.25, 0.6] }, look: "colapool" }, look: "colawave", size: 2.6 }], { w: 2.8 }))
  ],
  cucaracha: [
    sk("Six Leg Scuttle", "Corre por baixo de tudo, at\xE9 de parede. Pode repetir uma vez em 4 s.", 9, 190, "dir", 5.5, 1.2, "legs", "dash", [{ k: "dash", far: 5.5, v: 21, r: 1.2, over: true, look: "dust" }], { gap: true, flee: true, re: { win: 4, n: 1 } }),
    sk("Maracas", "Chacoalha: 5 pulsos em volta e cada um deixa seus ataques mais r\xE1pidos.", 9, 300, "self", 0, 3.2, "maraca", "spin", [{ k: "zone", r: 3.2, dur: 2, every: 0.4, m: 0.22, follow: true, look: "maraca" }, { k: "self", dur: 4, as: 0.45, look: "note" }]),
    sk("Shell Harden", "Ningu\xE9m mata uma barata: por 2,5 s voc\xEA n\xE3o morre, no m\xE1ximo fica com um fio de vida.", 20, 0, "self", 0, 0, "shell2", "power", [{ k: "self", dur: 2.5, undying: true, tank: 0.35, ms: 0.2, look: "husk" }], { flee: true }),
    u(sk("Ya No Puede Caminar", "Prende o alvo e chama 6 baratinhas para cima dele.", 50, 520, "foe", 7.5, 0, "roach", "point", [{ k: "bolt", m: 0.4, e: { root: 1.6 }, look: "magic" }, { k: "pet", n: 6, at: "foe", ai: "chase", hp: 170, m: 0.04, dur: 6, ms: 6.6, as: 1.4, look: "roach", size: 0.9 }], { gap: true }))
  ],
  vampi: [
    sk("Cape Leap", "Pulo de sapo. D\xE1 para pular de novo em 3 s.", 9, 200, "point", 6, 2.2, "frog", "jump", [{ k: "dash", mode: "jump", far: 6, r: 2.2, e: { slow: [0.3, 0.8] }, look: "slime" }], { gap: true, flee: true, re: { win: 3, n: 1 } }),
    sk("L\xEDngua Grudenta", "A l\xEDngua gruda no primeiro inimigo e leva voc\xEA at\xE9 ele.", 11, 230, "dir", 8, 0.8, "tongue", "throw", [{ k: "shot", hook: "go", r: 0.8, far: 8, v: 22, e: { slow: [0.4, 1.2], steal: 0.4 }, look: "tongue" }], { gap: true }),
    sk("Red Collar Stare", "Olhar de vampiro: o alvo vem andando, encantado.", 14, 180, "dir", 7, 0.9, "heart", "point", [{ k: "shot", r: 0.9, far: 7, v: 14, e: { charm: 1.2 }, look: "heart", size: 1.5 }]),
    u(sk("Notte di Rane", "Chove sapo. Cada sapo que acerta algu\xE9m cura voc\xEA.", 54, 760, "self", 0, 5.2, "frog", "power", [{ k: "hit", r: 2, scatter: 4.2, follow: true, wait: 0.4, n: 12, gap: 0.2, m: 0.2, e: { steal: 0.5, slow: [0.25, 0.7] }, look: "frog", anim: "fall", size: 1.4 }], { gap: true }))
  ],
  tralaleritos: [
    sk("Swarm Rush", "Os tr\xEAs irm\xE3os nadam pelo ch\xE3o atr\xE1s de alvos diferentes.", 7.5, 300, "dir", 9.5, 0.7, "shark", "throw", [{ k: "shot", n: 3, fan: 0.4, r: 0.7, far: 10, v: 13, m: 0.4, home: true, look: "minishark", size: 1.3 }]),
    sk("Ondinha", "Surfa para a frente e leva os aliados no embalo.", 13, 160, "dir", 6.5, 1.4, "surf", "dash", [{ k: "dash", far: 6.5, v: 16, r: 1.4, look: "splash" }, { k: "team", r: 7, me: true, dur: 2.5, ms: 0.3, look: "speed" }], { flee: true }),
    sk("Chant Shield", '"Tralal\xE1!" Escudo para o time e o pr\xF3ximo ataque de cada um molha mais forte.', 14, 160, "self", 0, 8, "choir", "power", [{ k: "team", r: 8, me: true, dur: 4, shield: 190, hit: { n: 1, m: 1, look: "splash" }, look: "bubble" }], { flee: true }),
    u(sk("Tralala Tornado Infinito", "Um tornado de tubar\xF5es caminha pela rota puxando e mordendo.", 58, 900, "dir", 14, 3, "tornado", "power", [{ k: "zone", r: 3.2, dur: 4, every: 0.33, go: 3.6, m: 0.11, pull: 3, e: { slow: [0.25, 0.5] }, look: "tornado" }], { w: 3 }))
  ],
  mastodontico: [
    sk("Earth Kick", "Chuta o ch\xE3o: a rachadura corre e lan\xE7a o \xFAltimo ponto para o alto.", 9.5, 240, "dir", 9, 1.3, "foot", "swing", [{ k: "hit", r: 1.4, start: 1.8, step: 1.8, n: 4, gap: 0.09, wait: 0.16, m: 0.55, e: { slow: [0.3, 1] }, look: "rock", anim: "rise" }, { k: "wait", s: 0.4, ops: [{ k: "hit", at: "pad", r: 2, wait: 0.12, m: 0.6, e: { up: 1 }, look: "rock", anim: "rise", size: 2 }] }]),
    sk("Static Broadcast", "Chiado total: em volta de voc\xEA ningu\xE9m consegue usar spells.", 14, 260, "self", 0, 4.4, "static", "power", [{ k: "zone", r: 4.4, dur: 3, every: 0.5, m: 0.12, follow: true, e: { mute: 0.6, slow: [0.2, 0.5] }, look: "static" }], { gap: true }),
    sk("Troca de Canal", "Clique! Voc\xEA e o alvo trocam de lugar.", 15, 190, "foe", 7.5, 0, "remote", "point", [{ k: "swap", look: "static" }, { k: "bolt", e: { slow: [0.5, 1.2] }, look: "static" }], { gap: true }),
    u(sk("Vortice Cosmico", "A tela vira um buraco negro que engole tudo em volta por 2,5 s e depois explode.", 62, 540, "point", 7, 5, "blackhole", "power", [{ k: "zone", at: "aim", r: 5, dur: 2.5, every: 0.5, wait: 0.3, m: 0.09, pull: 4, e: { slow: [0.4, 0.6] }, look: "blackhole", end: [{ k: "hit", at: "aim", r: 3.4, wait: 0.05, m: 0.6, e: { stun: 0.8 }, look: "static", anim: "nuke" }] }], { t: 0.5 }))
  ],
  espressona: [
    sk("Espresso Shot", "Dose dupla: a primeira marca o alvo, a segunda explode a marca.", 5, 240, "dir", 9, 0.7, "espresso", "throw", [{ k: "shot", r: 0.7, far: 9, v: 21, m: 0.9, e: { mark: [2, 0.8, { slow: [0.35, 1] }] }, look: "espresso", size: 1.3 }]),
    sk("X\xEDcara Voadora", "O pires vai, para um instante girando e volta para a m\xE3o.", 10, 260, "dir", 8, 1, "saucer", "throw", [{ k: "shot", r: 1, far: 8, v: 15, m: 0.6, back: true, pierce: true, e: { slow: [0.25, 0.7] }, look: "saucer", size: 1.5 }]),
    sk("Shadow Charm", "Sopra a fuma\xE7a do cigarro em forma de cora\xE7\xE3o. Quem respira vem atr\xE1s de voc\xEA.", 13, 180, "dir", 7.5, 0.9, "kiss", "point", [{ k: "shot", r: 0.9, far: 7.5, v: 12, e: { charm: 1.4 }, look: "heart", size: 1.6 }], { flee: true }),
    u(sk("Veleno Espresso Nero", "Despeja um raio de caf\xE9 preto por 2 s que voc\xEA vai guiando. O veneno continua queimando.", 52, 900, "dir", 12, 1.1, "poison", "point", [{ k: "zone", shape: "line", r: 1.1, len: 12, dur: 2, every: 0.2, m: 0.115, follow: true, e: { slow: [0.4, 0.5], burn: [0.03, 2] }, look: "coffeebeam" }], { w: 1.1 }))
  ],
  pengu: [
    sk("Belly Slide", "Escorrega de barriga e bate no primeiro que achar.", 8, 240, "dir", 7.5, 1.1, "penguin", "dash", [{ k: "dash", far: 7.5, v: 18, r: 1.1, first: true, e: { knock: 2.6, slam: 0.8 }, look: "snow" }], { gap: true, flee: true }),
    sk("Helmet Lamp", "Acende o farol: revela, cega e fere quem estiver na luz.", 9, 260, "dir", 8, 0, "helmet", "point", [{ k: "zone", shape: "cone", r: 8, ang: 0.32, dur: 1.4, every: 0.35, m: 0.28, follow: true, e: { slow: [0.3, 0.5], see: 3 }, look: "light" }], { ang: 0.32 }),
    sk("Dinamite", "Acende e deixa no ch\xE3o. 1,2 s depois, buraco novo.", 10, 330, "point", 6, 2.6, "dynamite", "throw", [{ k: "hit", at: "aim", r: 2.6, wait: 1.2, e: { knock: 2.6, combo: 0.4 }, look: "dynamite", anim: "sit", size: 1.4 }], { t: 1.2 }),
    u(sk("Gi\xF9 nella Miniera", "Cava um t\xFAnel por baixo do mapa, intoc\xE1vel, e sai com picareta e tudo.", 52, 640, "point", 12, 3.2, "pick", "jump", [{ k: "dash", mode: "dive", far: 12, v: 12, r: 3.2, m: 1, e: { up: 1 }, look: "dig" }], { gap: true, flee: true }))
  ],
  puggies: [
    sk("Tr\xEAs Focinhos", "Os tr\xEAs latem juntos: uma onda de som larga que fica mais fraca de longe.", 7, 290, "dir", 8, 0.8, "pug", "throw", [{ k: "shot", n: 3, fan: 0.2, r: 0.8, far: 8, v: 17, m: 0.42, look: "bark", size: 1.4 }], { ang: 0.4 }),
    sk("Tongue Out Charge", "Corre com a l\xEDngua de fora e lambe no fim: recupera vida.", 12, 190, "dir", 5.5, 1.2, "tongue", "dash", [{ k: "dash", far: 5.5, v: 18, r: 1.2, e: { steal: 0.8 }, look: "dust" }, { k: "self", dur: 3, as: 0.35 }], { flee: true }),
    sk("Soneca do Pug", "Ronca t\xE3o alto que quem est\xE1 na \xE1rea pega no sono.", 14, 190, "point", 7, 2.4, "zzz", "point", [{ k: "hit", at: "aim", r: 2.4, wait: 0.8, e: { sleep: 1.8 }, look: "zzz", anim: "freeze" }], { t: 0.8 }),
    u(sk("Tre Fratelli", "Solta a matilha: 3 pugs ca\xE7am o que voc\xEA atacar por 8 s, e voc\xEA atira mais r\xE1pido.", 57, 520, "self", 0, 6, "pug", "power", [{ k: "pet", n: 3, ai: "chase", hp: 520, m: 0.08, dur: 8, ms: 6.4, as: 1.2, e: { slow: [0.2, 0.6] }, look: "pug", size: 1.5 }, { k: "self", dur: 8, as: 0.4, range: 1, look: "rage" }]))
  ],
  orcalitos: [
    sk("Orcala Echo", "Um eco que ricocheteia no inimigo e abre em leque atr\xE1s dele.", 7, 280, "dir", 8.5, 0.8, "echo", "throw", [{ k: "shot", r: 0.8, far: 8.5, v: 18, m: 0.75, split: 5, look: "sonar", size: 1.3 }]),
    sk("Sneaker Slide", "Carrinho: desvia para o lado e os 3 pr\xF3ximos tiros saem triplos.", 10, 260, "dir", 5, 0, "sneaker", "dash", [{ k: "dash", far: 5, v: 18, m: 0, r: 0, look: "splash" }, { k: "self", dur: 4, as: 0.4, hit: { n: 3, m: 0.34, splash: 1.8, look: "splash" } }], { flee: true }),
    sk("Bola de Praia", "Uma bola enorme quica 4 vezes para a frente, cada pulo um impacto.", 10, 300, "dir", 11, 1.8, "beachball", "throw", [{ k: "hit", r: 1.8, start: 2.6, step: 2.7, n: 4, gap: 0.36, wait: 0.32, m: 0.75, e: { slow: [0.3, 0.8] }, look: "beachball", anim: "bounce", size: 1.5 }]),
    u(sk("Tridente Orcala", "Tr\xEAs tridentes caem em tri\xE2ngulo e prendem quem estiver no meio.", 56, 720, "point", 10, 3.8, "trident", "power", [{ k: "hit", at: "aim", r: 3.8, wait: 0.8, m: 0.8, e: { slow: [0.5, 1.6] }, look: "trident", anim: "fall", size: 3 }, { k: "wait", s: 0.8, ops: [{ k: "wall", at: "aim", ring: 3.9, dur: 1.5, look: "trident" }, { k: "zone", at: "aim", r: 3.8, dur: 1.5, every: 0.5, m: 0.09, look: "water" }] }], { t: 0.8 }))
  ],
  gusini: [
    sk("Grenade Barrage", "Bota 4 granadas-ovo na \xE1rea, uma por vez.", 8, 330, "point", 8.5, 3, "egg", "throw", [{ k: "hit", at: "aim", r: 1.9, scatter: 1.5, wait: 0.4, n: 4, gap: 0.16, m: 0.38, look: "egg", anim: "lob", size: 1.3 }], { t: 0.55 }),
    sk("Jet Evasion", "Liga as turbinas: r\xE1pido, atira andando e queima quem vem atr\xE1s.", 13, 200, "self", 0, 0, "jet", "dash", [{ k: "self", dur: 3, ms: 0.5, as: 0.35, look: "speed" }, { k: "zone", r: 1.7, dur: 3, every: 0.3, m: 0.12, follow: true, e: { slow: [0.25, 0.5] }, look: "fire" }], { flee: true }),
    sk("Ovo Mina", "Esconde 2 ovos no ch\xE3o. Quem pisar leva a gema.", 13, 280, "point", 6, 2, "eggmine", "throw", [{ k: "trap", n: 2, at: "aim", spread: 1.6, r: 1.5, dur: 25, boom: [{ k: "hit", r: 2, wait: 0.1, m: 0.7, e: { root: 0.9 }, look: "yolk", anim: "ring" }], look: "eggmine", size: 1.2 }]),
    u(sk("Bombardino Fratello Finale", "Liga para o irm\xE3o crocodilo: ele cruza a tela bombardeando uma faixa inteira.", 60, 1e3, "dir", 20, 2.4, "plane", "point", [{ k: "hit", r: 2.4, start: 2.5, step: 2.4, n: 8, gap: 0.13, wait: 0.65, m: 0.42, e: { slow: [0.3, 1] }, look: "bomb", anim: "plane", size: 1.8 }], { t: 0.8, w: 2.4 }))
  ],
  chimpanzini: [
    sk("Banana Slam", "Pula e esmaga de casca e tudo. Deixa uma casca no ch\xE3o para o pr\xF3ximo escorregar.", 8.5, 250, "point", 5.5, 2.5, "banana", "jump", [{ k: "dash", mode: "jump", far: 5.5, r: 2.5, end: [{ k: "trap", r: 1.2, dur: 12, boom: [{ k: "hit", r: 1.6, wait: 0.02, m: 0.35, e: { up: 0.7 }, look: "peel", anim: "ring" }], look: "peel", size: 1.2 }], look: "banana" }], { gap: true, flee: true }),
    sk("Cip\xF3", "Joga o cip\xF3 no inimigo e vai at\xE9 ele com os dois p\xE9s.", 11, 220, "dir", 8, 0.8, "vine", "throw", [{ k: "shot", hook: "go", r: 0.8, far: 8, v: 22, e: { stun: 0.6 }, look: "vine" }], { gap: true }),
    sk("Peel Shield", "Fecha a casca: escudo que, ao acabar, estoura e empurra.", 12, 220, "self", 0, 3.4, "peel", "power", [{ k: "self", dur: 3, shield: 380, ms: 0.2, look: "peel", end: [{ k: "hit", r: 3.4, wait: 0.05, e: { knock: 2.4 }, look: "banana", anim: "ring" }] }], { flee: true }),
    u(sk("Bananino Ultimato", "Bate no peito e joga bananas para todo lado por 3 s, sem parar.", 54, 760, "self", 0, 5.5, "banana", "spin", [{ k: "self", dur: 3, tank: 0.3, free: true, look: "rage" }, { k: "shot", n: 6, fan: 1.047, r: 0.8, far: 6, v: 14, m: 0.22, pierce: true, look: "banana" }, { k: "wait", s: 0.7, ops: [{ k: "shot", n: 6, fan: 1.047, r: 0.8, far: 6, v: 14, m: 0.22, pierce: true, look: "banana" }] }, { k: "wait", s: 1.4, ops: [{ k: "shot", n: 8, fan: 0.785, r: 0.8, far: 6, v: 14, m: 0.22, pierce: true, look: "banana" }] }, { k: "wait", s: 2.1, ops: [{ k: "hit", r: 4.8, wait: 0.3, follow: true, m: 0.55, e: { stun: 1 }, look: "banana", anim: "ring" }] }], { gap: true }))
  ],
  bobrito: [
    sk("Shadow Ambush", "Aparece atr\xE1s do alvo e atira \xE0 queima-roupa. D\xF3i mais em quem est\xE1 preso ou lento.", 9, 250, "foe", 6.5, 0, "hat", "dash", [{ k: "dash", mode: "behind", far: 6.5, m: 1, e: { combo: 0.45 }, look: "smoke" }], { gap: true }),
    sk("Smoke Dam", "Bomba de fuma\xE7a: voc\xEA e aliados somem l\xE1 dentro.", 14, 180, "self", 0, 3.6, "smokebomb", "power", [{ k: "zone", r: 3.6, dur: 3, every: 0.5, m: 0.12, e: { slow: [0.35, 0.6] }, ally: { dur: 0.7, stealth: 0.7, ms: 0.2 }, look: "smoke" }], { flee: true }),
    sk("Barragem", "Ergue uma parede de troncos com um chute; ela prende o inimigo do lado errado.", 14, 200, "point", 6, 2.6, "logs", "point", [{ k: "hit", at: "aim", shape: "line", r: 1.1, len: 6, wait: 0.2, e: { slow: [0.4, 1.4] }, look: "smoke", anim: "none" }, { k: "wall", at: "aim", len: 6.6, dur: 3, look: "logs" }], { flee: true }),
    u(sk("Colpo di Stato", "Saca a metralhadora: 16 tiros para onde voc\xEA apontar, andando.", 50, 900, "dir", 8.5, 0.5, "tommy", "throw", [{ k: "self", dur: 1.6, free: true, ms: -0.2 }, { k: "shot", n: 16, gap: 0.09, fan: 0.045, r: 0.5, far: 8.5, v: 26, m: 0.105, e: { slow: [0.15, 0.4] }, look: "bullet" }], { gap: true }))
  ],
  trippi: [
    sk("Psychedelic Pulse", "Uma onda colorida que ziguezagueia e embaralha a cabe\xE7a: quem leva anda para tr\xE1s.", 7.5, 280, "dir", 9, 1, "spiral", "throw", [{ k: "shot", r: 1, far: 9, v: 13, pierce: true, wave: 1.5, m: 0.95, e: { fear: 0.5 }, look: "spiral", size: 1.5 }], { w: 1.6 }),
    sk("Camar\xE3o Saltitante", "Um camar\xE3o pula de inimigo em inimigo, at\xE9 5 vezes.", 9, 260, "foe", 8, 0, "shrimp", "throw", [{ k: "bolt", n: 5, r: 6, m: 0.6, look: "shrimp" }]),
    sk("Shell Shift", "Some e deixa uma c\xF3pia que explode quando acaba. Era voc\xEA? N\xE3o era.", 14, 200, "dir", 6, 0, "swap", "dash", [{ k: "pet", ai: "decoy", hp: 300, m: 0, dur: 2.2, look: "self", boom: [{ k: "hit", r: 2.8, wait: 0.05, e: { slow: [0.4, 1.2] }, look: "spiral", anim: "ring" }] }, { k: "dash", mode: "blink", far: 6 }, { k: "self", dur: 1.2, stealth: 1.2, ms: 0.25 }], { flee: true }),
    u(sk("Troppa Trippa Infinita", "Uma \xE1rea onde nada faz sentido: hora lento, hora preso, hora virando ab\xF3bora.", 58, 800, "point", 9, 4.4, "spiral", "power", [{ k: "zone", at: "aim", r: 4.4, dur: 4, every: 0.5, wait: 0.4, m: 0.12, e: { slow: [0.35, 0.7] }, look: "trip" }, { k: "hit", at: "aim", r: 4.4, wait: 1.4, m: 0.15, e: { root: 0.7 }, look: "spiral", anim: "ring" }, { k: "hit", at: "aim", r: 4.4, wait: 2.9, m: 0.2, e: { hex: 1 }, look: "spiral", anim: "ring" }], { t: 0.5 }))
  ],
  ballerina: [
    sk("Pirouette Strike", "Gira andando por 1,2 s; a saia corta quem chega perto.", 7, 290, "self", 0, 3.2, "tutu", "spin", [{ k: "zone", r: 3.2, dur: 1.2, every: 0.2, m: 0.17, follow: true, look: "petals" }, { k: "self", dur: 1.2, ms: 0.2 }]),
    sk("Graceful Evasion", "Um passo para o lado, intoc\xE1vel, e lan\xE7a um leque de sapatilhas.", 11, 240, "dir", 5.5, 0, "slipper", "dash", [{ k: "shot", n: 3, fan: 0.25, r: 0.6, far: 8, v: 18, m: 0.5, look: "slipper", size: 1.2 }, { k: "dash", far: 5, v: 17, m: 0, r: 0, inv: true, look: "petals" }], { flee: true }),
    sk("Passo a Dois", "Uma fita liga voc\xEA ao parceiro. Se ele n\xE3o se soltar em 1,8 s, \xE9 puxado e fica tonto.", 12, 270, "foe", 7.5, 0, "ribbon", "point", [{ k: "tie", dur: 1.8, far: 8.5, m: 0.12, end: [{ k: "bolt", m: 0.7, e: { knock: -5, stun: 0.8 }, look: "heart" }], look: "ribbon" }]),
    u(sk("Cappuccina Mortale", "O \xFAltimo ato: a plateia fica encantada, se aproxima e o caf\xE9 transborda.", 56, 680, "self", 0, 6, "theater", "spin", [{ k: "hit", r: 6, wait: 0.4, m: 0.15, follow: true, e: { charm: 1.3 }, look: "heart", anim: "ring" }, { k: "self", dur: 1.8, tank: 0.3, look: "petals" }, { k: "hit", r: 4.8, wait: 1.8, m: 0.95, follow: true, e: { up: 0.7 }, look: "coffee", anim: "nuke" }], { t: 0.5 }))
  ],
  bananita: [
    sk("Golden Arc Splash", "Salto de golfinho: passa por cima dos inimigos e mergulha espirrando \xE1gua.", 8, 250, "point", 7, 2.4, "dolphin", "jump", [{ k: "dash", mode: "jump", far: 7, r: 2.4, e: { slow: [0.35, 1] }, end: [{ k: "zone", r: 2.6, dur: 2.5, every: 0.5, m: 0.08, e: { slow: [0.25, 0.6] }, ally: { dur: 0.6, ms: 0.2 }, look: "puddle" }], look: "splash" }], { gap: true, flee: true }),
    sk("Banana Slick Trail", "Sai correndo e larga 3 cascas no caminho. Escorregou, voou.", 11, 240, "self", 0, 0, "peel", "dash", [{ k: "self", dur: 2.5, ms: 0.4, look: "speed" }, { k: "trap", trail: true, n: 3, gap: 0.5, r: 1.3, dur: 10, boom: [{ k: "hit", r: 1.6, wait: 0.02, m: 0.55, e: { up: 0.7 }, look: "peel", anim: "ring" }], look: "peel", size: 1.2 }], { flee: true }),
    sk("Assobio Ultrass\xF4nico", "Um assobio agudo em cone: corta as spells e marca quem ouviu, que leva mais dano.", 11, 230, "dir", 6.5, 0, "whistle", "throw", [{ k: "hit", shape: "cone", r: 6.5, ang: 0.5, wait: 0.18, e: { mute: 1.4, shred: [14, 3] }, look: "sonar", anim: "breath" }], { ang: 0.5 }),
    u(sk("Frulli Finale Dorato", "Vira liquidificador: puxa todo mundo para as l\xE2minas por 2,5 s.", 52, 760, "self", 0, 4, "blender", "spin", [{ k: "zone", r: 4, dur: 2.5, every: 0.25, m: 0.11, follow: true, pull: 3, e: { shred: [3, 2] }, look: "blender" }, { k: "self", dur: 2.5, tank: 0.35, ms: 0.15, free: true }], { gap: true }))
  ],
  frigo: [
    sk("Cryo Blast", "Abre a porta do freezer. Quem j\xE1 estava lento congela.", 9, 230, "dir", 6.5, 0, "snow", "throw", [{ k: "hit", shape: "cone", r: 6.5, ang: 0.55, wait: 0.18, e: { slow: [0.45, 1.6], mark: [2, 0.4, { stun: 1.1 }] }, look: "ice", anim: "breath" }], { ang: 0.55 }),
    sk("Marmita do Deserto", "Tira 3 lanches da geladeira. Aliado que pega recupera vida.", 14, 0, "self", 0, 6, "lunch", "power", [{ k: "trap", n: 3, spread: 2.4, r: 1.3, dur: 12, ally: { dur: 2, heal: 170, ms: 0.25, look: "heal" }, look: "lunch", size: 1.2 }], { flee: true }),
    sk("Porta de Gelo", "Uma parede de gelo sobe no ponto e bloqueia a passagem por 3 s.", 15, 190, "point", 7, 2.6, "icewall", "point", [{ k: "hit", at: "aim", shape: "line", r: 1.2, len: 6.4, wait: 0.3, e: { up: 0.5, slow: [0.3, 1] }, look: "ice", anim: "rise" }, { k: "wait", s: 0.25, ops: [{ k: "wall", at: "aim", len: 7, dur: 3, guard: true, look: "icewall" }] }], { t: 0.3, flee: true }),
    u(sk("Fardello Glaciale", "Uma nevasca anda com voc\xEA por 3 s. No fim, tudo congela.", 62, 520, "self", 0, 5.4, "blizzard", "power", [{ k: "zone", r: 5.4, dur: 2.8, every: 0.4, m: 0.08, follow: true, e: { slow: [0.4, 0.7] }, look: "blizzard", end: [{ k: "hit", r: 5.4, wait: 0.05, m: 0.5, e: { stun: 1.5 }, look: "icecube", anim: "freeze" }] }, { k: "self", dur: 3, tank: 0.25, free: true }], { gap: true }))
  ]
};

// ../src/data/roster50.ts
var n = 0;
var H = /* @__PURE__ */ __name((siteRank, id, name, clan, role, stats, colors, ranged = role === "Mid" || role === "Gold") => {
  const [power, speed, defense] = stats.split("/").map(Number), [a, b] = colors.split(" ");
  return { id, name, clan, role, auraRank: ++n, siteRank, baseStats: { power, speed, defense }, modelPreset: id, colors: [a, b], ranged, kit: KITS[id] };
}, "H");
var ROSTER = [
  H(1, "bombardino", "Bombardino Crocodilo", "Bombardini", "Gold", "9/8/7", "#8c9078 #a52a22"),
  H(2, "tung", "Tung Tung Tung Sahur", "Musichini", "EXP", "10/7/9", "#8a4d22 #c98a4a"),
  H(3, "orcalero", "Orcalero Orcala", "Oceanini", "EXP", "8/7/7", "#20242c #f2f2f0"),
  H(4, "cappuccino", "Cappuccino Assassino", "Drinkellini", "Selva", "7/10/4", "#f4f2ee #1d1d21"),
  H(5, "combination", "La Grande Combination", "Cosmicini", "Mid", "10/7/10", "#8a8f86 #c86a32"),
  H(6, "vaca", "La Vaca Saturno Saturnita", "Cosmicini", "Mid", "10/6/10", "#8d86c8 #d9a93c"),
  H(7, "dragons", "Los Dragons", "Foodini", "EXP", "8/7/7", "#3fc4d8 #f0b63a"),
  H(8, "nuclearo", "Nuclearo Dinossauro", "Bombardini", "Roamer", "10/6/9", "#6d7370 #b8c22a"),
  H(9, "piccione", "Piccione Macchina", "Robotini", "Gold", "7/8/7", "#9aa0a6 #4a6f5c"),
  H(10, "garama", "Garama and Madundung", "Foodini", "Roamer", "8/5/7", "#cfcfd6 #f0b63a"),
  H(11, "lirili", "Liril\xEC Laril\xE0", "Animalini", "Roamer", "7/4/8", "#5f8f3a #8a6a4a"),
  H(12, "tralalero", "Tralalero Tralala", "Oceanini", "Selva", "7/9/4", "#5b7185 #1766e0"),
  H(13, "footera", "Gangster Footera", "Banditini", "EXP", "6/5/5", "#e0a07c #18181b"),
  H(14, "sammyni", "Sammyni Spookyni", "Banditini", "Mid", "8/7/7", "#5a2f8a #f08a24"),
  H(15, "cocofanto", "Cocofanto Elefanto", "Foodini", "Roamer", "7/5/9", "#7a4a2a #f4efe6"),
  H(16, "graipussi", "Graipussi Medussi", "Oceanini", "Mid", "6/5/6", "#8a4fd0 #d7a8ff"),
  H(17, "plantbros", "Plant Bros", "Animalini", "Gold", "9/6/7", "#d8327a #3f9a35"),
  H(18, "draculino", "Draculino", "Animalini", "Selva", "8/9/6", "#6a4a8a #8a1a2a"),
  H(19, "sahurcomb", "La Sahur Combination", "Musichini", "Roamer", "8/4/9", "#c23b2e #e8a13a"),
  H(20, "seis7", "67", "Musichini", "Mid", "6/7/8", "#2f9fe8 #ffffff"),
  H(21, "tatata", "Ta Ta Ta Sahur", "Musichini", "EXP", "7/6/7", "#6b3226 #e0a07c"),
  H(22, "glorbo", "Glorbo Fruttodrillo", "Foodini", "EXP", "8/5/7", "#3f7a2c #a8d05a"),
  H(23, "aipigeon", "AI Pigeon", "Animalini", "Gold", "4/5/4", "#5f7a8a #4fae8a"),
  H(24, "treaters", "Los Treaters", "Banditini", "Gold", "7/7/7", "#d83a7a #f08a24"),
  H(25, "gattino", "Gattino Hydrantino", "Animalini", "Roamer", "8/6/9", "#d8281f #f2c22a"),
  H(26, "celularcini", "Celularcini Viciosini", "Robotini", "Mid", "7/4/6", "#f0f0f2 #ff7a3a"),
  H(27, "skeletonini", "Dragon Skeletonini", "Cosmicini", "Selva", "10/8/7", "#e6dfc8 #6f7f8a"),
  H(28, "rexino", "Rexino Ramino", "Foodini", "Mid", "8/6/7", "#9bc43a #d8322a"),
  H(29, "odin", "Odin Din Din Dun", "Foodini", "EXP", "9/5/7", "#f08a24 #c8501a"),
  H(30, "bulbito", "Bulbito Bandito Traktorito", "Banditini", "EXP", "8/6/7", "#8a7f3a #3f9a35"),
  H(31, "patapim", "Brr Brr Patapim", "Animalini", "Roamer", "7/4/8", "#5f7a3a #6b4a2e"),
  H(32, "baselerina", "Noooo My Baselerina", "Bombardini", "Roamer", "1/1/1", "#8a8478 #5f4a35"),
  H(33, "skunki", "Ski Ski Skunki", "Animalini", "Selva", "7/9/5", "#1e1e24 #c8323c"),
  H(34, "onipanda", "Oni Oni Panda", "Animalini", "EXP", "9/7/8", "#26262c #b8262a"),
  H(35, "colacat", "Cola Cat", "Drinkellini", "Gold", "6/8/5", "#9a9aa4 #6b2a14"),
  H(36, "cucaracha", "La Cucaracha", "Musichini", "Selva", "6/9/7", "#8a4a1e #3f9a4a"),
  H(37, "vampi", "Vampi Ribbitini", "Animalini", "Selva", "6/7/6", "#5f9a3a #8a1a2a"),
  H(38, "tralaleritos", "Los Tralaleritos", "Oceanini", "Gold", "4/6/3", "#6fa8d0 #2b7fe0"),
  H(39, "mastodontico", "Mastodontico Telepiedone", "Cosmicini", "Roamer", "9/5/8", "#6b4a2e #e0a07c"),
  H(40, "espressona", "Espressona Signora", "Drinkellini", "Mid", "5/6/4", "#1a1518 #f4efe6"),
  H(41, "pengu", "Pin Pin Pengu", "Animalini", "Selva", "6/7/7", "#26303c #f08a24"),
  H(42, "puggies", "Los Puggies", "Animalini", "Gold", "7/8/6", "#d8b07a #2a2222"),
  H(43, "orcalitos", "Los Orcalitos", "Oceanini", "Gold", "5/8/4", "#1e222a #f2f2f0"),
  H(44, "gusini", "Bombombini Gusini", "Bombardini", "Gold", "7/8/5", "#f2f2ee #5f6a4a"),
  H(46, "chimpanzini", "Chimpanzini Bananini", "Animalini", "EXP", "7/7/6", "#f0cc3a #3f8a35"),
  H(70, "bobrito", "Bobrito Bandito", "Banditini", "Selva", "6/8/5", "#6b4426 #2a2a30"),
  H(73, "trippi", "Trippi Troppi", "Oceanini", "Mid", "5/7/4", "#f0906a #7ad0c8"),
  H(87, "ballerina", "Ballerina Cappuccina", "Drinkellini", "Mid", "4/7/3", "#f0b8c4 #6b3d1e"),
  H(199, "bananita", "Bananita Dolfinita", "Oceanini", "Selva", "5/8/5", "#f4d03a #3f8fd0"),
  H(0, "frigo", "Frigo Camelo", "Robotini", "Roamer", "4/6/7", "#dfe8ec #d0a060")
];
var HERO = Object.fromEntries(ROSTER.map((h) => [h.id, h]));

// ../src/data/items.ts
var I = /* @__PURE__ */ __name((tier, id, name, cost, from2, tags, st, text = "") => ({ id, name, cost, tier, from: from2 ? from2.split(" ") : [], tags: tags.split(" "), text, ...st }), "I");
var LIST = [
  // ---- consumables (tier 0)
  I(0, "agua", "\xC1gua de Coco", 50, "", "def", { use: "potion" }, "Cura 150 + 8% da vida em 6 s. Some ao usar."),
  I(0, "elixirf", "Whey do Gigachad", 400, "", "atk", { use: "elixir" }, "Por 90 s: +25 de ataque, +25 de poder e +250 de vida. Some ao usar."),
  // ---- basics
  I(1, "graveto", "Graveto do Sahur", 300, "", "atk", { atk: 12 }),
  I(1, "porrete", "Porrete Sigma", 700, "", "atk", { atk: 27 }),
  I(1, "pilha", "Pilha Gasta", 300, "", "as", { as: 0.12 }),
  I(1, "oculos", "\xD3culos de Mogger", 450, "", "atk", { crit: 0.15 }),
  I(1, "canino", "Canino de Morcego", 600, "", "atk", { atk: 8, ls: 0.07 }),
  I(1, "figurinha", "Figurinha Rara", 350, "", "pow", { pow: 22 }),
  I(1, "globo", "Globo de Neve", 800, "", "pow", { pow: 48 }),
  I(1, "despertador", "Despertador Quebrado", 300, "", "pow def", { cdr: 0.05 }),
  I(1, "bandaid", "Band-Aid do Chat", 350, "", "def", { hp: 150 }),
  I(1, "barriga", "Barriga de Chopp", 850, "", "def", { hp: 360 }),
  I(1, "panela", "Tampa de Panela", 300, "", "def", { def: 11 }),
  I(1, "cola", "Garrafinha Gelada", 250, "", "def sup", { regen: 6 }),
  I(1, "chinelo", "Chinelo Voador", 300, "", "mov", { ms: 0.3, boots: true }),
  I(1, "moeda", "Cofrinho do Suporte", 400, "", "sup", { hp: 80, regen: 3, rule: "gold" }, "Rende +1,2 de ouro por segundo."),
  I(1, "anzol", "Coleira da Selva", 350, "", "atk def", { hp: 60, rule: "jungle" }, "+20% de dano em monstros e cura ao abat\xEA-los."),
  // ---- boots
  I(2, "tenis", "T\xEAnis do Tralalero", 900, "chinelo", "mov", { ms: 0.6, boots: true, rule: "roam" }, "Fora de combate, corre ainda mais."),
  I(2, "patins", "Patins Turbo", 1e3, "chinelo pilha", "mov as", { ms: 0.45, as: 0.3, boots: true }),
  I(2, "pantufa", "Pantufa M\xEDstica", 1e3, "chinelo figurinha", "mov pow", { ms: 0.45, pow: 22, pen: 0.12, boots: true }),
  I(2, "botina", "Botina de Ferro", 1e3, "chinelo panela", "mov def", { ms: 0.45, def: 28, boots: true }),
  I(2, "crocs", "Crocs Modo Sport", 950, "chinelo despertador", "mov pow sup", { ms: 0.45, cdr: 0.15, boots: true }),
  I(2, "havaiana", "Bota do Vampiro", 1e3, "chinelo canino", "mov atk", { ms: 0.45, atk: 12, ls: 0.08, boots: true }),
  // ---- epics
  I(2, "taco1", "Taco Rachado", 1100, "porrete graveto", "atk", { atk: 34, pen: 0.1 }),
  I(2, "katana1", "Faca de Barista", 1400, "porrete canino", "atk", { atk: 28, ls: 0.09 }),
  I(2, "helice1", "Ventilador de Teto", 950, "pilha pilha", "as", { as: 0.25, ms: 0.1 }),
  I(2, "bigode1", "Bigode Falso", 1100, "oculos graveto", "atk", { atk: 15, crit: 0.2 }),
  I(2, "dado", "Chave Inglesa", 1100, "graveto bandaid", "atk def", { atk: 20, hp: 200, cdr: 0.06 }),
  I(2, "faisca", "Fa\xEDsca da Tomada", 1e3, "pilha despertador", "as pow", { as: 0.15, cdr: 0.08, rule: "blade" }, "Depois de uma spell, o pr\xF3ximo ataque causa dano extra."),
  I(2, "soco", "Soco Ingl\xEAs", 1e3, "graveto graveto", "atk", { atk: 22, rule: "cut" }, "Seu dano corta 40% da cura do alvo."),
  I(2, "anel1", "Anel de Pl\xE1stico", 1050, "figurinha despertador", "pow", { pow: 38, cdr: 0.08 }),
  I(2, "cristal1", "Caco Delulu", 1150, "globo", "pow", { pow: 50, pen: 0.1 }),
  I(2, "livro", "Caderno de Lore", 1100, "figurinha bandaid", "pow def", { pow: 32, hp: 220 }),
  I(2, "isqueiro", "Isqueiro do Fund\xE3o", 1e3, "figurinha figurinha", "pow", { pow: 34, rule: "cut" }, "Seu dano corta 40% da cura do alvo."),
  I(2, "batom", "Batom Encantado", 1050, "figurinha", "pow mov", { pow: 34, ms: 0.15 }),
  I(2, "casco1", "Capacete de Obra", 1050, "panela bandaid", "def", { def: 18, hp: 200 }),
  I(2, "colete1", "Colete Jeans", 950, "panela panela", "def", { def: 28 }),
  I(2, "marmita", "Marmita da V\xF3", 1100, "barriga", "def", { hp: 460 }),
  I(2, "garrafa", "Garrafa T\xE9rmica", 900, "cola bandaid", "def sup", { hp: 180, regen: 14 }),
  I(2, "espinho", "Casaco de Cacto", 1e3, "panela bandaid", "def", { def: 22, hp: 120, rule: "thorns" }, "Devolve parte de cada ataque b\xE1sico recebido."),
  I(2, "cinto", "Cinto do Gigante", 1e3, "bandaid despertador", "def", { hp: 260, cdr: 0.08 }),
  I(2, "apito", "Apito do Juiz", 900, "moeda", "sup", { hp: 180, regen: 8, cdr: 0.06, rule: "gold" }, "Rende +1,2 de ouro por segundo."),
  // ---- legendaries: attack
  I(3, "taco", "Taco Sagrado", 2500, "taco1 porrete", "atk", { atk: 65, pen: 0.22 }),
  I(3, "bigode", "Bigode Cr\xEDtico", 2700, "bigode1 porrete", "atk", { atk: 55, crit: 0.25, rule: "crit" }, "Cr\xEDticos causam 35% a mais."),
  I(3, "helice", "H\xE9lice Turbo", 2300, "helice1 oculos", "as", { as: 0.4, crit: 0.2, ms: 0.2, rule: "zap" }, "A cada 4 ataques, um raio pula entre 4 inimigos."),
  I(3, "katana", "Katana Espresso", 2600, "katana1 porrete", "atk", { atk: 55, ls: 0.16, rule: "save" }, "Abaixo de 30% da vida, ganha um escudo grande (a cada 60 s)."),
  I(3, "machado", "Machado do Drift", 2400, "dado pilha", "atk def", { atk: 35, hp: 400, as: 0.15, cdr: 0.1, rule: "splash" }, "Ataques atingem tamb\xE9m quem est\xE1 em volta."),
  I(3, "serra", "Motosserra do Lore", 2500, "katana1 helice1", "as atk", { atk: 25, as: 0.25, ls: 0.1, rule: "curhp" }, "Ataques tiram mais 4% da vida atual do alvo."),
  I(3, "trovao", "Bateria Infinita", 2500, "helice1 taco1", "as atk", { atk: 35, as: 0.35, rule: "third" }, "Todo 3\xBA ataque no mesmo alvo causa dano extra."),
  I(3, "estilingue", "Estilingue do Al\xE9m", 2500, "bigode1 helice1", "as atk", { atk: 25, as: 0.3, crit: 0.2, rule: "giant" }, "At\xE9 18% mais dano em quem tem mais vida que voc\xEA."),
  I(3, "foice", "Foice Cooked", 2600, "taco1 dado", "atk", { atk: 55, cdr: 0.12, pen: 0.1, rule: "end" }, "Finaliza inimigos abaixo de 6% da vida."),
  I(3, "capa", "Capa do Ninja", 2400, "taco1 graveto", "atk mov", { atk: 50, pen: 0.15, ms: 0.15, use: "rush", cd: 45 }, "Ativo: +45% de velocidade por 4 s."),
  I(3, "jato", "Mochila a Jato", 2500, "bigode1 porrete", "atk mov", { atk: 55, crit: 0.2, as: 0.15, use: "dash", cd: 60 }, "Ativo: avan\xE7a e acerta quem estiver perto."),
  I(3, "ampulheta", "Punho da Trindade", 2700, "faisca dado", "atk as def", { atk: 30, as: 0.25, hp: 300, cdr: 0.12, rule: "blade" }, "Depois de uma spell, o pr\xF3ximo ataque causa dano extra."),
  I(3, "navalha", "Navalha do Ratio", 2400, "soco taco1", "atk", { atk: 50, pen: 0.18, rule: "cut" }, "Seu dano corta 40% da cura do alvo."),
  I(3, "pacto", "Pacto com o Algoritmo", 2600, "katana1 dado", "atk def", { atk: 45, hp: 350, ls: 0.08, cdr: 0.08, rule: "pact" }, "Em luta, ganha at\xE9 16% de dano com o tempo."),
  // ---- legendaries: power
  I(3, "anel", "Anel de Saturno", 2500, "anel1 globo", "pow", { pow: 95, cdr: 0.15, rule: "ult" }, "Usar a ultimate devolve 20% da recarga dela."),
  I(3, "cristal", "Cristal Delulu", 2700, "cristal1 globo", "pow", { pow: 105, pen: 0.25 }),
  I(3, "grimorio", "Grim\xF3rio do Chat", 2500, "livro globo", "pow def", { pow: 80, hp: 350, ls: 0.1 }),
  I(3, "cerebro", "MEGABRAIN", 3200, "globo globo", "pow", { pow: 120, rule: "amp" }, "Aumenta todo o seu poder em 25%."),
  I(3, "vela", "Vela Derretida", 2600, "livro figurinha", "pow", { pow: 75, hp: 300, rule: "burn" }, "Spells queimam 4% da vida m\xE1xima em 3 s."),
  I(3, "floco", "Cetro de Raspadinha", 2500, "livro globo", "pow def", { pow: 75, hp: 350, rule: "chill" }, "Spells deixam 25% mais lento."),
  I(3, "espelho", "Espelho Quebrado", 2500, "anel1 batom", "pow mov", { pow: 80, cdr: 0.1, ms: 0.2, rule: "mage" }, "A cada 8 s, sua pr\xF3xima spell causa uma explos\xE3o extra."),
  I(3, "ovni", "Rel\xF3gio Congelado", 2700, "anel1 colete1", "pow def", { pow: 80, def: 35, use: "stasis", cd: 90 }, "Ativo: vira est\xE1tua dourada por 2,5 s. Nada te acerta, mas voc\xEA n\xE3o age."),
  I(3, "foguete", "Cinto Foguete", 2400, "livro anel1", "pow mov", { pow: 65, hp: 250, cdr: 0.1, use: "dash", cd: 45 }, "Ativo: avan\xE7a e acerta quem estiver perto."),
  I(3, "boneco", "Boneco Amaldi\xE7oado", 2400, "isqueiro cristal1", "pow", { pow: 80, pen: 0.12, rule: "cut" }, "Seu dano corta 40% da cura do alvo."),
  I(3, "laco", "L\xE2mina de Glitter", 2500, "faisca batom", "pow as", { pow: 75, as: 0.2, cdr: 0.12, rule: "blade" }, "Depois de uma spell, o pr\xF3ximo ataque causa dano extra."),
  I(3, "bola8", "Bola 8 do Destino", 2400, "cristal1 batom", "pow", { pow: 85, ms: 0.15, rule: "first" }, "15% mais dano em quem est\xE1 com a vida acima de 80%."),
  // ---- legendaries: defence
  I(3, "casco", "Casco de Coco", 2300, "casco1 marmita", "def", { def: 40, hp: 550, rule: "soak" }, "Cada golpe b\xE1sico recebido d\xF3i menos."),
  I(3, "geladeira", "Geladeira Blindada", 2600, "marmita garrafa", "def", { hp: 900, regen: 18, rule: "warm" }, "Fora de combate, recupera 4% da vida por segundo."),
  I(3, "colete", "Colete Anti-Ratio", 2400, "colete1 cinto", "def", { def: 55, hp: 250, cdr: 0.12, rule: "numb" }, "Inimigos por perto atacam 18% mais devagar."),
  I(3, "cactosx", "Armadura de Espinhos", 2400, "espinho colete1", "def", { def: 60, hp: 250, rule: "thorns" }, "Devolve parte de cada ataque b\xE1sico recebido e corta a cura."),
  I(3, "chapa", "Chapa Quente", 2400, "casco1 cinto", "def", { def: 35, hp: 450, cdr: 0.1, rule: "aura" }, "Queima quem fica perto de voc\xEA."),
  I(3, "anjo", "Aur\xE9ola do Meme", 2700, "colete1 porrete", "def atk", { def: 40, atk: 35, rule: "rise" }, "Ao morrer, volta com 45% da vida (a cada 4 min)."),
  I(3, "mochila", "Mochila do Tit\xE3", 2600, "marmita dado", "def atk", { hp: 600, atk: 30, cdr: 0.08, rule: "save" }, "Abaixo de 30% da vida, ganha um escudo grande (a cada 60 s)."),
  I(3, "faixa", "Faixa do Foco", 2300, "cinto colete1", "def", { def: 40, hp: 300, cdr: 0.1, use: "clean", cd: 75 }, "Ativo: tira qualquer controle e acelera voc\xEA."),
  // ---- legendaries: support
  I(3, "caixinha", "Caixinha de Som", 2100, "apito casco1", "sup def", { hp: 350, def: 25, cdr: 0.1, rule: "gold", use: "dome", cd: 60 }, "Ativo: escudo para o time por perto. Rende ouro."),
  I(3, "coroa", "Coroa da Dancinha", 2100, "apito batom", "sup mov", { hp: 250, pow: 40, cdr: 0.15, ms: 0.15, use: "rush", cd: 50 }, "Ativo: voc\xEA e aliados perto correm 45% mais por 4 s."),
  I(3, "incenso", "Incenso da V\xF3", 2200, "apito livro", "sup pow", { hp: 300, pow: 45, cdr: 0.1, use: "pray", cd: 75 }, "Ativo: cura o time em volta depois de 1 s."),
  I(3, "gancho", "Megafone", 2200, "garrafa casco1", "sup def", { hp: 450, def: 30, regen: 12, rule: "charm" }, "Prender um inimigo faz o time causar 10% mais dano nele por 4 s.")
];
var ITEMS = Object.fromEntries(LIST.map((i) => [i.id, i]));
var INTO = Object.fromEntries(LIST.map((i) => [i.id, LIST.filter((o) => o.from.includes(i.id)).map((o) => o.id)]));
var BUILDS = {
  EXP: [["havaiana", "machado", "pacto", "mochila", "casco", "cactosx"], ["botina", "ampulheta", "serra", "chapa", "mochila", "colete"], ["crocs", "foice", "machado", "casco", "katana", "anjo"]],
  Mid: [["pantufa", "anel", "cristal", "cerebro", "vela", "ovni"], ["crocs", "espelho", "vela", "cerebro", "cristal", "grimorio"], ["pantufa", "floco", "anel", "bola8", "cerebro", "foguete"]],
  Gold: [["patins", "helice", "bigode", "taco", "katana", "estilingue"], ["patins", "serra", "trovao", "bigode", "estilingue", "anjo"], ["havaiana", "jato", "bigode", "helice", "taco", "katana"]],
  Selva: [["tenis", "foice", "taco", "capa", "bigode", "anjo"], ["havaiana", "capa", "foice", "pacto", "navalha", "mochila"], ["tenis", "ampulheta", "foice", "machado", "taco", "anjo"]],
  Roamer: [["botina", "caixinha", "casco", "colete", "geladeira", "cactosx"], ["crocs", "gancho", "chapa", "geladeira", "colete", "faixa"], ["botina", "coroa", "colete", "casco", "incenso", "geladeira"]]
};
var START = { EXP: ["graveto", "agua", "agua"], Mid: ["figurinha", "agua", "agua"], Gold: ["graveto", "agua", "agua"], Selva: ["anzol", "agua", "agua"], Roamer: ["moeda", "agua", "agua"] };

// ../src/map/maze.ts
var MAZE = [[0, 3, 1, 2], [-1, 6, 0, 6], [-3, -1, 1, 2], [-7, 0, 1, 2], [-5, 0, 0, 7], [-3, 0, 0, 4], [-1, 3, 1, 1], [-6, 2, 0, 4], [-2, 6, 0, 7], [-7, -5, 1, 6], [3, 5, 1, 7], [-4, 1, 1, 6], [-7, -2, 1, 7], [-5, -1, 0, 5], [0, 4, 0, 4], [-7, -1, 0, 5], [-4, 5, 0, 6], [-1, 2, 0, 2], [2, 6, 0, 7], [-2, 4, 0, 2], [0, 5, 1, 6], [-7, 0, 0, 7], [-4, -2, 1, 4], [-7, 1, 0, 2], [-6, 3, 0, 4], [-6, -1, 1, 7], [-6, 2, 1, 3], [-4, 0, 0, 1], [3, 6, 0, 2], [-6, -3, 0, 4], [0, 6, 0, 3], [-6, 1, 1, 6], [-1, 4, 0, 7], [-1, 2, 1, 7], [-6, 3, 1, 4], [-6, 0, 1, 1], [-4, -1, 1, 1], [-4, -1, 0, 5], [-4, 0, 1, 3], [-7, 4, 1, 4], [-1, 3, 0, 1]];

// ../src/map/layout.ts
var hyp = /* @__PURE__ */ __name((a, b) => Math.sqrt(a * a + b * b), "hyp");
var M = 62;
var B = 48;
var PATHS = [[[-B, B], [-B, -B + 7], [-B + 7, -B], [B, -B]], [[-B, B], [B, -B]], [[-B, B], [B - 7, B], [B, B - 7], [B, -B]]];
var RIVER = [[-46, -46], [-27, -25], [-9, -10], [9, 9], [26, 26], [46, 46]];
var mir = /* @__PURE__ */ __name(([x, z]) => [z, x], "mir");
var PIT = { turtle: [22, 22], lord: [-22, -22] };
var blueT = [[0, 1, [-51.5, -14]], [0, 2, [-51.5, 6]], [0, 3, [-51.5, 26]], [1, 1, [-14, 7.5]], [1, 2, [-25.5, 19]], [1, 3, [-37, 30.5]], [2, 1, [14, 51.5]], [2, 2, [-6, 51.5]], [2, 3, [-26, 51.5]]];
var TOWERS = [...blueT.map(([l, t, p]) => [0, l, t, p]), ...blueT.map(([l, t, p]) => [1, l, t, mir(p)])];
var CORE = [[-B, B], [B, -B]];
var SPAWN = [[-55, 55], [55, -55]];
var blueC = [["hyper", [-31, 7]], ["double", [-7, 31]], ["small", [-34, -10]], ["small", [10, 34]]];
var CAMPS = [...blueC.map(([k, p]) => [k, p, 0]), ...blueC.map(([k, p]) => [k, mir(p), 1])];
var both = /* @__PURE__ */ __name((l) => l.flatMap(([x, z, r]) => x === z ? [[x, z, r]] : [[x, z, r], [z, x, r]]), "both");
var BUSHES = both([
  [-13.5, 21, 2.3],
  [-42.5, -18, 2.2],
  [-41.8, 14, 2.1],
  [-18, 41.8, 2.2],
  [18, 42.5, 2.2],
  [-19, -8, 2.4],
  [8, 19, 2.4],
  [-29, -20, 2],
  [-13, -5, 2.1],
  [5, 13, 2.1],
  [-54.1, -25, 1.9],
  [-54.1, -37, 1.9],
  [-53, -53, 2.5],
  [25, 54.1, 1.9],
  [37, 54.1, 1.9],
  [53, 53, 2.5],
  [-39, 4.6, 1.9],
  [-20.3, -1.7, 1.9],
  [-1.6, 23.2, 1.9],
  [4.4, 36, 1.9],
  [23.2, 36, 1.9],
  [-41.4, -31, 1.8],
  [31.5, 41.3, 1.9],
  [-28.5, 16, 1.8]
]);
var BELT = 3.1;
var belt = /* @__PURE__ */ __name((x, z, x2, z2, w) => {
  const len = hyp(x2 - x, z2 - z);
  return { x, z, x2, z2, w, len, dx: (x2 - x) / len, dz: (z2 - z) / len };
}, "belt");
var BELTS = [[-54.7, 31, -54.7, -9, 1.35], [-32, 54.7, 9, 54.7, 1.35], [-39, 28.5, -39, 17.5, 1.45], [-28.5, 36, -15.5, 36, 1.45]].flatMap(([a, b, c, d, w]) => [belt(a, b, c, d, w), belt(b, a, d, c, w)]);
var onBelt = /* @__PURE__ */ __name((b, x, z, m = 0) => {
  const a = (x - b.x) * b.dx + (z - b.z) * b.dz, s = Math.abs((z - b.z) * b.dx - (x - b.x) * b.dz);
  return a < -m || a > b.len + m || s > b.w + m ? -1 : Math.max(0, Math.min(1, a / b.len));
}, "onBelt");
var PADR = 1.15;
var PADS = [[-20, 5.4, -10, 15.8], [-8.6, 18.4, -18.2, 7], [-26.5, -11.5, -17.5, -17.8], [10.5, 28, 17.6, 18.4]].flatMap(([x, z, x2, z2]) => [{ x, z, x2, z2, clip: x > z }, { x: z, z: x, x2: z2, z2: x2, clip: z > x }]);
var seg = /* @__PURE__ */ __name((x, z, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return hyp(x - a[0] - dx * t, z - a[1] - dz * t);
}, "seg");
var near = /* @__PURE__ */ __name((p, x, z) => {
  let d = 1e9;
  for (let i = 1; i < p.length; i++) d = Math.min(d, seg(x, z, p[i - 1], p[i]));
  return d;
}, "near");
var laneD = /* @__PURE__ */ __name((x, z) => Math.min(near(PATHS[0], x, z), near(PATHS[1], x, z), near(PATHS[2], x, z)), "laneD");
var riverD = /* @__PURE__ */ __name((x, z) => Math.min(near(RIVER, x, z), hyp(x - 22, z - 22) - 2.4, hyp(x + 22, z + 22) - 2.4), "riverD");
var baseD = /* @__PURE__ */ __name((x, z) => Math.min(hyp(x + B, z - B), hyp(x - B, z + B)), "baseD");
var inRiver = /* @__PURE__ */ __name((x, z) => riverD(Math.min(x, z), Math.max(x, z)) < 5.4 && laneD(x, z) > 4, "inRiver");
var campD = /* @__PURE__ */ __name((x, z) => Math.min(...CAMPS.map((c) => hyp(x - c[1][0], z - c[1][1]))), "campD");
function rng(seed) {
  let s = seed | 0 || 1;
  return () => {
    s = s + 1831565813 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
__name(rng, "rng");
var PITCH = 6.2;
var PHASE = 18;
var THICK = 0.5;
var clearOf = /* @__PURE__ */ __name((x, z, r) => Math.max(Math.abs(x), Math.abs(z)) < 46.5 && laneD(x, z) > 4.9 + r && riverD(x, z) > 5.4 + r && baseD(x, z) > 13.6 + r && campD(x, z) > 4.2 + r && BUSHES.every((b) => hyp(x - b[0], z - b[1]) > b[2] + r + 0.2) && BELTS.every((b) => onBelt(b, x, z, r + 0.7) < 0) && PADS.every((p) => hyp(x - p.x, z - p.z) > 1.9 + r && hyp(x - p.x2, z - p.z2) > 1.6 + r) && TOWERS.every((t) => hyp(x - t[3][0], z - t[3][1]) > 3.2 + r), "clearOf");
var WALLS = MAZE.flatMap(([a, b, v, mask]) => {
  const x = a * PITCH + 1.5, z = b * PITCH + 1.5, x2 = x + (v ? 0 : PITCH), z2 = z + (v ? PITCH : 0);
  return [{ x, z, x2, z2, mask }, { x: z, z: x, x2: z2, z2: x2, mask }];
}).filter((w) => [0, 0.25, 0.5, 0.75, 1].every((k) => {
  const x = w.x + (w.x2 - w.x) * k, z = w.z + (w.z2 - w.z) * k;
  return BELTS.every((b) => onBelt(b, x, z, 1.1) < 0) && PADS.every((p) => hyp(x - p.x, z - p.z) > 2 && hyp(x - p.x2, z - p.z2) > 1.7) && BUSHES.every((b) => hyp(x - b[0], z - b[1]) > b[2] - 0.6);
}));
var PROPS = (() => {
  const R = rng(77), out = [], put = /* @__PURE__ */ __name((x, z, edge = false) => {
    if (out.some((p2) => hyp(p2.x - x, p2.z - z) < (edge ? 2.6 : 5))) return false;
    const p = { x, z, r: 0.8, s: 0.85 + R() * 0.4, rot: R() * 6.28, edge, kind: R() < 0.35 ? "rock" : "tree", v: R() < 0.5 ? 0 : 1 };
    out.push(p, { ...p, x: z, z: x });
    return true;
  }, "put");
  let n2 = 0;
  for (let i = 0; i < 6e3 && n2 < 15; i++) {
    const x = (R() - 0.5) * 2 * (B - 3), z = (R() - 0.5) * 2 * (B - 3);
    if (z < x || !clearOf(x, z, 1.1) || WALLS.some((w) => seg(x, z, [w.x, w.z], [w.x2, w.z2]) < 3.1)) continue;
    if (put(x, z)) n2++;
  }
  for (let i = 0; i < 2600; i++) {
    const x = (R() - 0.5) * 2 * (M - 1), z = (R() - 0.5) * 2 * (M - 1);
    if (z >= x && Math.max(Math.abs(x), Math.abs(z)) > B + 8.8 && baseD(x, z) > 17) put(x, z, true);
  }
  return out;
})();
var phaseAt = /* @__PURE__ */ __name((t) => Math.floor(t / PHASE) % 3, "phaseAt");

// ../src/engine/dmath.ts
var P1 = 1.5707963267341256;
var P2 = 6077100506506192e-26;
var INV = 0.6366197723675814;
var ks = /* @__PURE__ */ __name((x) => {
  const z = x * x;
  return x + x * z * (-0.16666666666666632 + z * (0.00833333333332249 + z * (-1984126982985795e-19 + z * (27557313707070068e-22 + z * (-25050760253406863e-24 + z * 158969099521155e-24)))));
}, "ks");
var kc = /* @__PURE__ */ __name((x) => {
  const z = x * x;
  return 1 - z * 0.5 + z * z * (0.0416666666666666 + z * (-0.001388888888887411 + z * (2480158728947673e-20 + z * (-27557314351390663e-23 + z * (2087572321298175e-24 + z * -11359647557788195e-27)))));
}, "kc");
var turn = /* @__PURE__ */ __name((x, q) => {
  const n2 = Math.floor(x * INV + 0.5), r = x - n2 * P1 - n2 * P2, k = n2 + q & 3;
  return k === 0 ? ks(r) : k === 1 ? kc(r) : k === 2 ? -ks(r) : -kc(r);
}, "turn");
var sin = /* @__PURE__ */ __name((x) => turn(x, 0), "sin");
var cos = /* @__PURE__ */ __name((x) => turn(x, 1), "cos");
var HI = [0.4636476090008061, 0.7853981633974483, 0.982793723247329, 1.5707963267948966];
var A = [0.3333333333333293, -0.19999999999876483, 0.14285714272503466, -0.11111110405462356, 0.09090887133436507, -0.0769187620504483, 0.06661073137387531, -0.058335701337905735, 0.049768779946159324, -0.036531572744216916, 0.016285820115365782];
function atan(v) {
  const neg = v < 0;
  let x = neg ? -v : v, k = -1;
  if (x > 1e18) return neg ? -HI[3] : HI[3];
  if (x >= 0.4375) {
    if (x < 0.6875) {
      k = 0;
      x = (2 * x - 1) / (2 + x);
    } else if (x < 1.1875) {
      k = 1;
      x = (x - 1) / (x + 1);
    } else if (x < 2.4375) {
      k = 2;
      x = (x - 1.5) / (1 + 1.5 * x);
    } else {
      k = 3;
      x = -1 / x;
    }
  }
  const z = x * x;
  let s = 0;
  for (let i = 10; i >= 0; i--) s = s * z + A[i];
  const r = x - x * z * s, o = k < 0 ? r : HI[k] + r;
  return neg ? -o : o;
}
__name(atan, "atan");
function atan2(y, x) {
  if (x > 0) return atan(y / x);
  if (x < 0) return y >= 0 ? atan(y / x) + Math.PI : atan(y / x) - Math.PI;
  return y > 0 ? Math.PI / 2 : y < 0 ? -Math.PI / 2 : 0;
}
__name(atan2, "atan2");

// ../src/data/balance.ts
var TUNE = { "bombardino": 0.928, "tung": 0.886, "orcalero": 0.982, "cappuccino": 0.951, "combination": 0.803, "vaca": 0.941, "dragons": 1.087, "nuclearo": 0.961, "piccione": 1.031, "garama": 0.796, "lirili": 0.799, "tralalero": 0.876, "footera": 0.858, "sammyni": 0.953, "cocofanto": 0.986, "graipussi": 1.128, "plantbros": 0.879, "draculino": 0.947, "sahurcomb": 1.238, "seis7": 1.004, "tatata": 0.983, "glorbo": 1.251, "aipigeon": 1.053, "treaters": 0.964, "gattino": 1.21, "celularcini": 0.975, "skeletonini": 0.969, "rexino": 1.124, "odin": 0.819, "bulbito": 1.123, "patapim": 0.884, "baselerina": 1.111, "skunki": 1.104, "onipanda": 1.125, "colacat": 0.842, "cucaracha": 1.111, "vampi": 1.165, "tralaleritos": 1.158, "mastodontico": 1.058, "espressona": 0.953, "pengu": 1.022, "puggies": 1.317, "orcalitos": 1.11, "gusini": 0.821, "chimpanzini": 0.969, "bobrito": 1.11, "trippi": 0.969, "ballerina": 1.213, "bananita": 0.807, "frigo": 1.065 };

// ../src/engine/toys.ts
var TICK = 1 / 30;
var HOP = 0.9;
var DARK = 12;
var READY = 1.1;
var GRASS = 0.16;
var STARE = 2.4;
var ghosts = /* @__PURE__ */ __name(() => [0, 1].map((side) => ({ side, x: 0, z: 0, px: 0, pz: 0, dir: 0, to: null, t: 0, cd: 0, gaze: 0, still: false })), "ghosts");
var jump = { hop: { k: "dash", mode: "jump", r: 0, m: 0, over: true, look: "hop" }, clip: { k: "dash", mode: "jump", r: 0, m: 0, over: true, look: "clip" } };
var den = /* @__PURE__ */ __name((h, side) => (h.x > h.z ? 1 : 0) === side && laneD(h.x, h.z) > 4.6 && riverD(h.x, h.z) > 5 && baseD(h.x, h.z) > 15, "den");
var alone = /* @__PURE__ */ __name((w, h) => !w.heroes.some((o) => o !== h && o.team === h.team && o.alive && hyp(o.x - h.x, o.z - h.z) < 7.5), "alone");
var sees = /* @__PURE__ */ __name((h, g2) => {
  const dx = g2.x - h.x, dz = g2.z - h.z, d = hyp(dx, dz) || 1;
  return !(h.stun > 0 || h.sleep > 0 || h.fear > 0) && (sin(h.dir) * dx + cos(h.dir) * dz) / d > 0.42;
}, "sees");
function toys(w) {
  if (w.lights > 0) w.lights -= TICK;
  else if (w.t >= w.lightAt) {
    w.lightAt += 150;
    w.lights = DARK;
    w.ev.push({ t: "toy", k: "dark", id: 0, x: 0, z: 0 });
  }
  for (const h of w.heroes) {
    if (h.hopCd > 0) h.hopCd -= TICK;
    if (h.ambCd > 0) h.ambCd -= TICK;
    h.belt = -1;
    if (!h.alive) {
      h.ambT = h.amb = 0;
      continue;
    }
    if (h.bush >= 0 && h.combat <= 0 && h.ambCd <= 0 && !h.seen[1 - h.team]) {
      if ((h.ambT += TICK) >= READY) {
        if (h.amb <= 0) w.ev.push({ t: "toy", k: "ready", id: h.id, x: h.x, z: h.z });
        h.amb = 1.5;
      }
    } else {
      h.ambT = 0;
      if (h.amb > 0) h.amb -= TICK;
    }
    if (h.dash) continue;
    const i = BELTS.findIndex((b) => onBelt(b, h.x, h.z) >= 0);
    if (i >= 0) {
      const b = BELTS[i];
      h.belt = i;
      h.x += b.dx * BELT * TICK;
      h.z += b.dz * BELT * TICK;
    }
    if (h.hopCd > 0 || h.root > 0 || w.out(h)) continue;
    const k = PADS.findIndex((p2) => hyp(p2.x - h.x, p2.z - h.z) < PADR);
    if (k < 0 || (h.bot || h.auto) && h.via !== k) continue;
    const p = PADS[k], dx = p.x2 - h.x, dz = p.z2 - h.z, dir = atan2(dx, dz), sk2 = h.def0.kit[0];
    h.via = -1;
    h.hopCd = 4;
    h.recall = 0;
    h.wind = 0;
    w.halt(h);
    h.dir = dir;
    h.inv = Math.max(h.inv, HOP);
    w.ev.push({ t: "toy", k: p.clip ? "clip" : "hop", id: h.id, x: p.x, z: p.z });
    h.dash = { vx: dx / HOP, vz: dz / HOP, t: HOP, t0: HOP, op: jump[p.clip ? "clip" : "hop"], c: { h, i: 0, sk: sk2, dmg: 0, ult: false, dir, ox: h.x, oz: h.z, ax: p.x2, az: p.z2, foe: null }, hit: /* @__PURE__ */ new Set(), carry: [], foe: null, acc: 0, mode: "jump" };
  }
  for (const g2 of w.ghosts) ghost(w, g2);
}
__name(toys, "toys");
function ghost(w, g2) {
  const on = w.night > 0.6 || w.lights > 0;
  g2.px = g2.x;
  g2.pz = g2.z;
  if (g2.cd > 0) g2.cd -= TICK;
  if (!g2.to) {
    if (!on || g2.cd > 0 || w.tick % 15) return;
    const l = w.heroes.filter((h3) => h3.alive && h3.inv <= 0 && den(h3, g2.side) && alone(w, h3));
    if (!l.length) return;
    const h2 = l[Math.floor(w.R() * l.length)], a = h2.dir + Math.PI + (w.R() - 0.5) * 1.4;
    g2.to = h2;
    g2.x = g2.px = h2.x + sin(a) * 12;
    g2.z = g2.pz = h2.z + cos(a) * 12;
    g2.t = 15;
    g2.gaze = 0;
    g2.still = false;
    w.ev.push({ t: "toy", k: "near", id: h2.id, x: g2.x, z: g2.z });
    return;
  }
  const h = g2.to, dx = h.x - g2.x, dz = h.z - g2.z, d = hyp(dx, dz) || 1, off = /* @__PURE__ */ __name((k, cd) => {
    g2.to = null;
    g2.cd = cd;
    w.ev.push({ t: "toy", k, id: h.id, x: g2.x, z: g2.z });
  }, "off");
  if ((g2.t -= TICK) <= 0 || !on || !h.alive || d > 24 || laneD(h.x, h.z) < 3.6 || baseD(h.x, h.z) < 14 || !alone(w, h)) return off("lost", 16);
  g2.dir = atan2(dx, dz);
  g2.still = d < 13 && sees(h, g2);
  if (g2.still) {
    if ((g2.gaze += TICK) >= STARE) {
      w.gain(h, 60, 0);
      w.addAura(h, 6);
      off("stare", 34);
    }
    return;
  }
  g2.gaze = Math.max(0, g2.gaze - TICK * 0.4);
  const v = (d > 10 ? 8 : 6.7) * TICK;
  g2.x += dx / d * v;
  g2.z += dz / d * v;
  if (d < 1.5 && h.inv <= 0) {
    h.hp = Math.max(1, h.hp - h.max * 0.1);
    h.recall = 0;
    const by = new Unit("camp", 2, g2.x, g2.z);
    h.ccBy = by;
    h.fear = Math.max(h.fear, 0.9 * (1 - h.ten));
    h.slowT = Math.max(h.slowT, 1.8);
    h.slowV = Math.max(h.slowV, 0.3);
    h.dash = null;
    w.halt(h);
    off("grab", 34);
  }
}
__name(ghost, "ghost");
function strikeOut(w, h, t) {
  if (h.amb <= 0 || t.kind !== "hero" || t.team === h.team) return 1;
  h.amb = h.ambT = 0;
  h.ambCd = 9;
  t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, 0.3);
  t.slowT = Math.max(t.slowT, 1.1);
  w.ev.push({ t: "toy", k: "ambush", id: t.id, x: t.x, z: t.z, by: h.id });
  return 1 + GRASS;
}
__name(strikeOut, "strikeOut");
function route(h, x, z) {
  h.via = -1;
  const d = hyp(x - h.x, z - h.z);
  if (d < 11 || h.dash) return [x, z];
  const v = 5.2;
  let best = d / v - 0.7, to = [x, z];
  BELTS.forEach((b) => {
    const k = onBelt(b, h.x, h.z), in0 = k >= 0, t = (in0 ? 0 : hyp(b.x - h.x, b.z - h.z)) / v + b.len * (in0 ? 1 - k : 1) / (v + BELT) + hyp(x - b.x2, z - b.z2) / v;
    if (t < best && !(in0 && k > 0.93)) {
      best = t;
      h.via = -1;
      to = in0 || hyp(b.x - h.x, b.z - h.z) < 1.6 ? [b.x2, b.z2] : [b.x + b.dx, b.z + b.dz];
    }
  });
  if (h.hopCd <= 0) PADS.forEach((p, i) => {
    const t = hyp(p.x - h.x, p.z - h.z) / v + HOP + 0.3 + hyp(x - p.x2, z - p.z2) / v;
    if (t < best) {
      best = t;
      h.via = i;
      to = [p.x, p.z];
    }
  });
  return to;
}
__name(route, "route");
function face(w, h, wits) {
  for (const g2 of w.ghosts) {
    if (g2.to !== h || hyp(g2.x - h.x, g2.z - h.z) > 8.5 || Math.abs(sin(g2.cd * 7.1 + h.id * 78.233 + Math.floor(w.t / 16)) * 43758.5453) % 1 > wits || w.heroes.some((o) => o.team !== h.team && o.alive && o.seen[h.team] && hyp(o.x - h.x, o.z - h.z) < 11)) continue;
    h.dir = atan2(g2.x - h.x, g2.z - h.z);
    return true;
  }
  return false;
}
__name(face, "face");

// ../src/engine/nav.ts
var N = M * 2;
var grids = [0, 1, 2].map(() => new Uint8Array(N * N));
var BOUND = 56.5;
var buckets = Array.from({ length: N * N }, () => []);
PROPS.forEach((p, i) => {
  for (let z = -2; z <= 2; z++) for (let x = -2; x <= 2; x++) {
    const cx = Math.floor(p.x + M) + x, cz = Math.floor(p.z + M) + z;
    if (cx < 0 || cz < 0 || cx >= N || cz >= N) continue;
    buckets[cz * N + cx].push(i);
    if (hyp(cx + 0.5 - M - p.x, cz + 0.5 - M - p.z) < p.r + 0.75) for (const g2 of grids) g2[cz * N + cx] = 1;
  }
});
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (Math.max(Math.abs(x + 0.5 - M), Math.abs(z + 0.5 - M)) > BOUND) for (const g2 of grids) g2[z * N + x] = 1;
var near2 = Array.from({ length: N * N }, () => []);
WALLS.forEach((w, i) => {
  for (let z = Math.floor(Math.min(w.z, w.z2) + M) - 2; z <= Math.max(w.z, w.z2) + M + 2; z++) for (let x = Math.floor(Math.min(w.x, w.x2) + M) - 2; x <= Math.max(w.x, w.x2) + M + 2; x++) {
    if (x < 0 || z < 0 || x >= N || z >= N) continue;
    near2[z * N + x].push(i);
    if (seg(x + 0.5 - M, z + 0.5 - M, [w.x, w.z], [w.x2, w.z2]) < THICK + 0.75) grids.forEach((g2, f) => {
      if (w.mask >> f & 1) g2[z * N + x] = 1;
    });
  }
});
var phase = 0;
var blocked = grids[0];
function mazeTick(t) {
  const p = phaseAt(t);
  if (p === phase) return false;
  phase = p;
  blocked = grids[p];
  return t > 0.1;
}
__name(mazeTick, "mazeTick");
function setMaze(p) {
  phase = p;
  blocked = grids[p];
}
__name(setMaze, "setMaze");
var cell = /* @__PURE__ */ __name((x, z) => Math.max(0, Math.min(N - 1, Math.floor(z + M))) * N + Math.max(0, Math.min(N - 1, Math.floor(x + M))), "cell");
function collide(u2, r = 0.5) {
  u2.x = Math.max(-BOUND, Math.min(BOUND, u2.x));
  u2.z = Math.max(-BOUND, Math.min(BOUND, u2.z));
  for (const i of buckets[cell(u2.x, u2.z)]) {
    const p = PROPS[i], dx = u2.x - p.x, dz = u2.z - p.z, d = hyp(dx, dz), m = p.r + r;
    if (d < m) {
      const k = d > 1e-3 ? (m - d) / d : 1;
      u2.x += dx * k;
      u2.z += dz * k;
    }
  }
  for (const i of near2[cell(u2.x, u2.z)]) {
    const w = WALLS[i];
    if (!(w.mask >> phase & 1)) continue;
    const cx = Math.max(Math.min(w.x, w.x2), Math.min(Math.max(w.x, w.x2), u2.x)), cz = Math.max(Math.min(w.z, w.z2), Math.min(Math.max(w.z, w.z2), u2.z)), dx = u2.x - cx, dz = u2.z - cz, d = hyp(dx, dz), m = THICK + r;
    if (d < m) {
      if (d > 1e-3) {
        u2.x += dx * (m - d) / d;
        u2.z += dz * (m - d) / d;
      } else if (w.x === w.x2) u2.x += u2.x > u2.z ? -m : m;
      else u2.z += u2.x > u2.z ? m : -m;
    }
  }
}
__name(collide, "collide");
function openAt(u2) {
  u2.x = Math.max(-BOUND, Math.min(BOUND, u2.x));
  u2.z = Math.max(-BOUND, Math.min(BOUND, u2.z));
  const c = cell(u2.x, u2.z);
  if (blocked[c]) {
    const o = openCell(c);
    if (o !== c) {
      u2.x = o % N + 0.5 - M;
      u2.z = (o / N | 0) + 0.5 - M;
    }
  }
  collide(u2, 0.55);
}
__name(openAt, "openAt");
function clear(ax, az, bx, bz) {
  const d = hyp(bx - ax, bz - az), n2 = Math.ceil(d / 0.6);
  for (let i = 1; i <= n2; i++) if (blocked[cell(ax + (bx - ax) * i / n2, az + (bz - az) * i / n2)]) return false;
  return true;
}
__name(clear, "clear");
var g = new Float32Array(N * N);
var from = new Int32Array(N * N);
var mark = new Int32Array(N * N);
var stamp = 0;
var heap = [];
var hk = [];
function push(i, k) {
  let c = heap.length;
  heap.push(i);
  hk.push(k);
  while (c) {
    const p = c - 1 >> 1;
    if (hk[p] <= hk[c]) break;
    const a = heap[p], b = hk[p];
    heap[p] = heap[c];
    hk[p] = hk[c];
    heap[c] = a;
    hk[c] = b;
    c = p;
  }
}
__name(push, "push");
function pop() {
  const r = heap[0], a = heap.pop(), k = hk.pop();
  if (heap.length) {
    heap[0] = a;
    hk[0] = k;
    let c = 0;
    for (; ; ) {
      let m = c;
      const l = c * 2 + 1;
      if (l < heap.length && hk[l] < hk[m]) m = l;
      if (l + 1 < heap.length && hk[l + 1] < hk[m]) m = l + 1;
      if (m === c) break;
      const b = heap[m], q = hk[m];
      heap[m] = heap[c];
      hk[m] = hk[c];
      heap[c] = b;
      hk[c] = q;
      c = m;
    }
  }
  return r;
}
__name(pop, "pop");
function openCell(i) {
  if (!blocked[i]) return i;
  const x = i % N, z = i / N | 0;
  for (let r = 1; r < 8; r++) {
    let b = -1, v = 1e9;
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      const a = x + dx, q = z + dz;
      if (a < 0 || q < 0 || a >= N || q >= N || blocked[q * N + a]) continue;
      const d = dx * dx + dz * dz;
      if (d < v) {
        v = d;
        b = q * N + a;
      }
    }
    if (b >= 0) return b;
  }
  return i;
}
__name(openCell, "openCell");
function findPath(ax, az, bx, bz) {
  if (clear(ax, az, bx, bz)) return [bx, bz];
  const s = openCell(cell(ax, az)), e = openCell(cell(bx, bz)), ex = e % N, ez = e / N | 0;
  stamp++;
  heap.length = hk.length = 0;
  g[s] = 0;
  mark[s] = stamp;
  from[s] = -1;
  push(s, 0);
  let n2 = 0, ok = false;
  while (heap.length && n2++ < 9e3) {
    const c = pop();
    if (c === e) {
      ok = true;
      break;
    }
    const x = c % N, z = c / N | 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const a = x + dx, b = z + dz;
      if (a < 0 || b < 0 || a >= N || b >= N) continue;
      const i2 = b * N + a;
      if (blocked[i2] || dx && dz && (blocked[z * N + a] || blocked[b * N + x])) continue;
      const q = g[c] + (dx && dz ? 1.414 : 1);
      if (mark[i2] === stamp && q >= g[i2]) continue;
      mark[i2] = stamp;
      g[i2] = q;
      from[i2] = c;
      push(i2, q + hyp(a - ex, b - ez) * 1.25);
    }
  }
  if (!ok) return [bx, bz];
  const pts = [];
  for (let c = e; c !== -1; c = from[c]) pts.unshift(c % N + 0.5 - M, (c / N | 0) + 0.5 - M);
  const out = [];
  let i = 0, cx = ax, cz = az;
  const k = pts.length / 2;
  while (i < k - 1) {
    let j = Math.min(k - 1, i + 24);
    while (j > i + 1 && !clear(cx, cz, pts[j * 2], pts[j * 2 + 1])) j--;
    cx = pts[j * 2];
    cz = pts[j * 2 + 1];
    out.push(cx, cz);
    i = j;
  }
  return out.length ? out : [bx, bz];
}
__name(findPath, "findPath");

// ../src/data/passives.ts
var PASSIVES = {
  bombardino: { name: "Sobrou Bomba", text: "Cada 4\xBA ataque deixa cair uma bomba que explode em volta do alvo.", icon: "bomb", nth: { n: 4, m: 0.75, splash: 2.6, look: "bomb" } },
  tung: { name: "Tora Crescente", text: "Cresce a cada n\xEDvel. Fica com mais vida e bate mais forte, mas o taco fica pesado e o ritmo cai um pouco.", icon: "giantbat", grow: { size: 0.045, hp: 0.012, atk: 0.02, as: -8e-3 } },
  orcalero: { name: "Couro de Kraken", text: "Ao perder 16% da vida em pouco tempo, sacode o corpo: limpa controles e lentid\xE3o e ganha escudo.", icon: "shell2", shell: 0.16 },
  cappuccino: { name: "Golpe de Miseric\xF3rdia", text: "13% de chance de um ataque causar 240% de dano.", icon: "katana1", crit: { p: 0.13, x: 2.4 } },
  combination: { name: "Mais Um na Fus\xE3o", text: "Cada spell usada acelera voc\xEA e fortalece as pr\xF3ximas. Junta at\xE9 4 cargas.", icon: "fusion", spell: { n: 4, dur: 7, ms: 0.18, pow: 11 } },
  vaca: { name: "Peso de Planeta", text: "Suas spells tamb\xE9m arrancam 3% da vida atual do alvo.", icon: "planet", weight: 0.03 },
  dragons: { name: "Sangue de Drag\xE3o", text: "Os ataques queimam em leque quem estiver atr\xE1s do alvo.", icon: "dragon", nth: { n: 1, m: 0.26, splash: 2.6, look: "" } },
  nuclearo: { name: "Vazamento", text: "Irradia quem fica por perto o tempo todo. Quanto mais n\xEDvel, mais t\xF3xico.", icon: "atom", burn: { r: 3.6, v: 5 } },
  piccione: { name: "Mira Zoom", text: "O alcance dos ataques aumenta a cada n\xEDvel.", icon: "camera", grow: { size: 4e-3, range: 0.09 } },
  garama: { name: "Mesa Farta", text: "Quando um inimigo cai perto de voc\xEA, os aliados em volta comem: recuperam vida e ganham um trocado.", icon: "honey", feast: { r: 9, heal: 0.015, gold: 6 } },
  lirili: { name: "Nem Aconteceu", text: "14% de chance de voltar no tempo e ignorar qualquer dano.", icon: "clock", blur: 0.14 },
  tralalero: { name: "Pega Embalo", text: "Depois de correr 7 metros, o pr\xF3ximo ataque \xE9 uma bicuda que d\xF3i mais e deixa lento.", icon: "sneaker", run: { m: 0.7, far: 7, e: { slow: [0.3, 1] }, look: "sneaker" } },
  footera: { name: "Respeito Acumulado", text: "Cada abate ou assist\xEAncia d\xE1 vida para sempre, e ele vai ficando maior.", icon: "chain", stack: { on: "takedown", cap: 14, hp: 0.016, atk: 6e-3, size: 0.018, lose: 0 } },
  sammyni: { name: "Bala Carregada", text: "Depois de usar uma spell, o pr\xF3ximo ataque estoura em doces e deixa lento.", icon: "candy", over: { m: 0.55, e: { slow: [0.35, 0.8] }, look: "candy" } },
  cocofanto: { name: "Casca Grossa", text: "Todo golpe perde uma parte fixa do dano na casca. \xD3timo contra ataques r\xE1pidos.", icon: "cocoshell", block: 14 },
  graipussi: { name: "Muitos Bra\xE7os", text: "Os ataques atingem mais 2 inimigos por perto com 45% do dano.", icon: "octopus", split: { n: 2, k: 0.45 } },
  plantbros: { name: "Seiva Venenosa", text: "Cada ataque soma veneno no alvo, at\xE9 5 vezes.", icon: "poison", venom: { v: 5, cap: 5 } },
  draculino: { name: "Bicho da Noite", text: "\xC0 noite corre mais, ataca mais r\xE1pido e suga mais vida.", icon: "bats", night: { ms: 0.55, as: 0.28, ls: 0.08 } },
  sahurcomb: { name: "Batuque Geral", text: "Aliados por perto atacam 12% mais r\xE1pido e aguentam mais.", icon: "drum", ally: { r: 9, as: 0.12, def: 6 } },
  seis7: { name: "Seis Sete", text: "O 6\xBA e o 7\xBA ataques de cada s\xE9rie s\xE3o dobrados. Six seveeen.", icon: "seven", nth: { n: 7, m: 1, pair: true, look: "seven" } },
  tatata: { name: "Insist\xEAncia", text: "Bater no mesmo alvo d\xF3i cada vez mais, at\xE9 8 vezes.", icon: "bat", focus: { m: 0.055, cap: 8 } },
  glorbo: { name: "Costas de Melancia", text: "Golpes pelas costas causam 30% menos dano.", icon: "melon", back: 0.3 },
  aipigeon: { name: "Atirador Solit\xE1rio", text: "Sem inimigos num raio de 5 metros, os ataques causam 22% a mais.", icon: "eye", solo: { r: 5, m: 0.22 } },
  treaters: { name: "Doce ou Imposto", text: "Cada 4\xBA ataque em um her\xF3i cobra ouro dele e causa dano extra.", icon: "moeda", nth: { n: 4, m: 0.55, gold: 14, look: "gold" } },
  gattino: { name: "Vazou!", text: "Cada spell sua respinga \xE1gua e cura os aliados por perto.", icon: "hydrant", wet: { r: 7, heal: 0.03 } },
  celularcini: { name: "Mais um Seguidor", text: "Cada abate ou assist\xEAncia d\xE1 poder de spell para sempre.", icon: "like", stack: { on: "takedown", cap: 16, pow: 7, lose: 0 } },
  skeletonini: { name: "Osso Duro", text: "Ao morrer, se remonta com 30% da vida. Volta a funcionar depois de 240 s.", icon: "skeleton", reborn: { cd: 240, k: 0.3 } },
  rexino: { name: "Caldo Fervendo", text: "Spells deixam o alvo queimando por 3 s conforme a vida m\xE1xima dele.", icon: "noodle", scald: 0.024 },
  odin: { name: "Tremor", text: "Cada spell faz o ch\xE3o tremer: dano em volta e um tranco de 0,35 s.", icon: "quake", quake: { r: 3.4, m: 0.5, stun: 0.35, look: "orange" } },
  bulbito: { name: "Sai da Frente", text: "Atropela quem encostar enquanto anda. Quanto mais r\xE1pido, mais d\xF3i.", icon: "tractor", trample: 1 },
  patapim: { name: "Virou Mato", text: "Parado por 1,5 s fora de combate, ou dentro de um arbusto, fica invis\xEDvel. Sai mais r\xE1pido.", icon: "tree", guise: true },
  baselerina: { name: "Guarda Rancor", text: "Guarda 25% do dano que leva e devolve tudo no pr\xF3ximo ataque.", icon: "house", bank: { p: 0.25, cap: 0.12 } },
  skunki: { name: "Fedor Defensivo", text: "Quem acerta voc\xEA de perto fica lento e bate mais fraco.", icon: "stink", stink: { slow: [0.18, 1], weak: [0.12, 1.5] } },
  onipanda: { name: "Briga de Bar", text: "14% de chance de desviar de um ataque e 14% de acertar um cr\xEDtico de 200%.", icon: "club", dodge: 0.14, crit: { p: 0.14, x: 2 } },
  colacat: { name: "Muito G\xE1s", text: "Cada spell d\xE1 velocidade de ataque por 6 s. Junta at\xE9 4 cargas.", icon: "cola", spell: { n: 4, dur: 6, as: 0.12 } },
  cucaracha: { name: "Barata Voa", text: "Ao cair abaixo de 25% da vida, some e dispara por 1,6 s. Recarrega em 35 s.", icon: "roach", panic: { at: 0.25, cd: 35 } },
  vampi: { name: "Pega Emprestado", text: "Cada ataque em her\xF3i rouba cad\xEAncia e velocidade por 5 s, at\xE9 8 vezes.", icon: "fang", steal: { as: 0.045, cap: 8 } },
  tralaleritos: { name: "Somos Tr\xEAs", text: "18% de chance de um irm\xE3o aparecer no ataque e morder junto por 5 s.", icon: "minishark", twin: { p: 0.18, look: "minishark" } },
  mastodontico: { name: "Telepis\xE3o", text: "17% de chance de um ataque virar pis\xE3o: dano extra e 0,6 s de atordoamento.", icon: "foot", bash: { p: 0.17, m: 0.6, s: 0.6, look: "foot" } },
  espressona: { name: "Cafe\xEDna no Ar", text: "Spells suas e dos aliados por perto recarregam 12% mais r\xE1pido.", icon: "espresso", ally: { r: 9, cool: 0.12 } },
  pengu: { name: "Ponta de Gelo", text: "O 4\xBA ataque no mesmo alvo congela por 0,7 s.", icon: "icecube", frost: { n: 4, e: { stun: 0.7 }, look: "ice" } },
  puggies: { name: "Pega a Bolinha", text: "Os ataques quicam em at\xE9 2 inimigos, perdendo for\xE7a a cada salto.", icon: "beachball", bounce: { n: 2, k: 0.55 } },
  orcalitos: { name: "Cardume", text: "Cada \xFAltimo golpe chama mais um para o cardume: +1,5 de ataque, at\xE9 36. Metade foge quando voc\xEA morre.", icon: "dolphin", stack: { on: "last", cap: 24, lose: 0.5 } },
  gusini: { name: "Ovo Podre", text: "Ao morrer, explode com tudo. Abates e assist\xEAncias cortam 25% das recargas.", icon: "egg", boom: { m: 1, r: 4 }, reset: 0.25 },
  chimpanzini: { name: "Bast\xE3o do Macaco", text: "Depois de 4 ataques no mesmo alvo, os 4 seguintes batem 45% mais forte e curam.", icon: "banana", combo: { n: 4, hits: 4, m: 0.45, ls: 0.3 } },
  bobrito: { name: "Procura-se", text: "Abates rendem 35% mais ouro. O primeiro golpe fora de combate causa 60% a mais.", icon: "tommy", bounty: 0.35, ambush: 0.6 },
  trippi: { name: "Falha na Matrix", text: "22% de chance de uma spell sair duas vezes, de gra\xE7a.", icon: "swap", twice: 0.22 },
  ballerina: { name: "Pirueta", text: "Depois de uma spell, desvia de 60% dos ataques por 1,6 s e ganha velocidade.", icon: "tutu", mist: { p: 0.6, dur: 1.6 } },
  bananita: { name: "Escorregou, Perdeu", text: "Abates e assist\xEAncias cortam 60% das recargas em andamento.", icon: "peel", reset: 0.6 },
  frigo: { name: "Porta Aberta", text: "O frio que sai da geladeira deixa inimigos por perto mais lentos para andar e atacar.", icon: "fridge", foe: { r: 5.5, ms: 0.12, as: 0.15 } }
};
var LAST_ATK = 1.5;

// ../src/engine/talent.ts
var D = /* @__PURE__ */ __name((a, b) => hyp(a.x - b.x, a.z - b.z), "D");
var solid = /* @__PURE__ */ __name((u2) => u2.kind === "tower" || u2.kind === "core", "solid");
var boom = /* @__PURE__ */ __name((w, h, t, r, look, anim = "tap") => w.ev.push({ t: "boom", x: t.x, z: t.z, r, id: h.id, ult: false, look, shape: "circ", dir: h.dir, ang: 0, len: 0, anim, size: 1 }), "boom");
var ctx = /* @__PURE__ */ __name((h, dmg, foe) => ({ h, i: 0, sk: h.def0.kit[0], dmg, ult: false, dir: h.dir, ox: h.x, oz: h.z, ax: h.x, az: h.z, foe }), "ctx");
function gains(h, night) {
  const o = { atk: 0, pow: 0, hp: 0, def: 0, as: 0, ms: 0, range: 0, ls: 0, cdr: 0, size: 0 }, p = h.pa, add = /* @__PURE__ */ __name((g2, k) => {
    for (const q in o) o[q] += (g2[q] ?? 0) * k;
  }, "add");
  if (p.grow) add(p.grow, h.lvl - 1);
  if (p.stack) add(p.stack, h.pn);
  if (p.night && night > 0.5) add(p.night, 1);
  return o;
}
__name(gains, "gains");
var flat = /* @__PURE__ */ __name((h) => h.pa.stack?.on === "last" ? h.pn * LAST_ATK : 0, "flat");
function deal(w, h, t, raw, skill) {
  const p = h.pa;
  if (p.solo && !skill && !w.heroes.some((o) => o.team !== h.team && o.alive && D(o, h) < p.solo.r)) raw *= 1 + p.solo.m;
  if (p.ambush && t.kind === "hero" && h.pt < -1) raw *= 1 + p.ambush;
  if (p.spell?.pow && skill && h.pt > 0) raw *= 1 + h.pn * 0.05;
  return raw;
}
__name(deal, "deal");
function take(w, src, h, raw, skill) {
  const p = h.pa, tower = solid(src);
  if (!tower && p.blur && w.R() < p.blur) return -1;
  if (!tower && !skill && (p.dodge && w.R() < p.dodge || p.mist && h.pt > 0 && w.R() < p.mist.p)) return -1;
  if (p.back && !tower) {
    const a = atan2(src.x - h.x, src.z - h.z) - h.dir;
    if (cos(a) < -0.1) raw *= 1 - p.back;
  }
  if (p.block && !tower) raw = Math.max(raw * 0.35, raw - p.block - h.lvl * 1.2);
  return raw;
}
__name(take, "take");
function hurtBy(w, src, h, n2, skill) {
  const p = h.pa;
  if (p.shell) {
    h.pv += n2;
    if (h.pv > h.max * p.shell && !(h.icd.shell > w.t)) {
      h.pv = 0;
      h.icd.shell = w.t + 7;
      h.stun = h.sleep = h.fear = h.charm = h.hex = h.root = h.mute = h.slowT = 0;
      h.shield = Math.max(h.shield, h.max * 0.07);
      h.shT = 3;
      w.ev.push({ t: "use", id: h.id, item: "shell", x: h.x, z: h.z });
    }
  }
  if (p.bank) h.pv = Math.min(h.max * p.bank.cap, h.pv + n2 * p.bank.p);
  if (p.stink && src && !skill && !solid(src) && src.alive && D(src, h) < 4) {
    const [s, t] = p.stink.slow, [k, q] = p.stink.weak;
    src.slowV = Math.max(src.slowT > 0 ? src.slowV : 0, s);
    src.slowT = Math.max(src.slowT, t);
    src.weak = Math.max(src.weakT > 0 ? src.weak : 0, k);
    src.weakT = Math.max(src.weakT, q);
  }
  if (p.panic && h.hp > 0 && h.hp < h.max * p.panic.at && !(h.icd.panic > w.t)) {
    h.icd.panic = w.t + p.panic.cd;
    h.stealth = 1.6;
    h.reveal = 0;
    w.sim.buff(h, { dur: 1.6, ms: 0.55, look: "speed" }, null, 1);
  }
}
__name(hurtBy, "hurtBy");
function crit(w, h) {
  const p = h.pa.crit;
  return p && w.R() < p.p ? p.x : 0;
}
__name(crit, "crit");
function land(w, h, t, dmg) {
  const p = h.pa, hero = t.kind === "hero", E = /* @__PURE__ */ __name((e) => {
    if (t.alive) w.sim.afflict(h, t, e, h.x, h.z, ctx(h, dmg, t));
  }, "E");
  if (p.bank && h.pv > 5) {
    const v = h.pv;
    h.pv = 0;
    w.hurt(h, t, v, true);
    boom(w, h, t, 1.6, "boom");
  }
  if (p.over && h.pt > 0) {
    h.pt = 0;
    for (const o of w.enemies(h, 2.2, t.x, t.z)) if (!solid(o)) {
      w.hurt(h, o, h.atk * p.over.m + h.pow * 0.3, true);
      if (o === t && p.over.e) E(p.over.e);
    }
    boom(w, h, t, 2.2, p.over.look);
  }
  if (p.nth) {
    const q = p.nth, i = ++h.pc % q.n;
    if (i === 0 || q.pair && i === q.n - 1) {
      if (q.splash) {
        for (const o of w.enemies(h, q.splash, t.x, t.z)) if (!solid(o) && (o !== t || q.n > 1)) w.hurt(h, o, h.atk * q.m, true);
      } else if (!solid(t)) w.hurt(h, t, h.atk * q.m, true);
      if (q.look) boom(w, h, t, q.splash ?? 1.3, q.look);
      if (q.gold && t instanceof Hero2) {
        const g2 = Math.min(t.gold, q.gold + h.lvl);
        t.gold -= g2;
        w.gain(h, g2, 0);
      }
    }
  }
  if (p.split) {
    let n2 = p.split.n;
    for (const o of w.enemies(h, 3.8, t.x, t.z).sort((a, b) => D(a, t) - D(b, t))) {
      if (o === t || solid(o) || !w.canSee(h.team, o)) continue;
      w.ev.push({ t: "bolt", id: h.id, x: h.x, z: h.z, x2: o.x, z2: o.z, look: "sting" });
      w.hurt(h, o, h.atk * p.split.k, true);
      if (--n2 <= 0) break;
    }
  }
  if (p.bounce) {
    let a = t, k = p.bounce.k;
    const seen = /* @__PURE__ */ new Set([t]);
    for (let i = 0; i < p.bounce.n; i++) {
      const b = w.enemies(h, 4.6, a.x, a.z).filter((o) => !seen.has(o) && !solid(o)).sort((q, r) => D(q, a) - D(r, a))[0];
      if (!b) break;
      seen.add(b);
      w.ev.push({ t: "bolt", id: h.id, x: a.x, z: a.z, x2: b.x, z2: b.z, look: "ball" });
      w.hurt(h, b, h.atk * k, true);
      k *= p.bounce.k;
      a = b;
    }
  }
  if (p.twin && w.R() < p.twin.p && !solid(t)) w.sim.run([{ k: "pet", ai: "chase", hp: 170, m: 0.42, dur: 5, ms: 6.4, look: p.twin.look, size: 0.9 }], ctx(h, h.atk, t));
  if (p.bash && !solid(t) && w.R() < p.bash.p) {
    w.hurt(h, t, h.atk * p.bash.m, true);
    E({ stun: p.bash.s });
    boom(w, h, t, 1.5, p.bash.look, "fall");
  }
  if (p.run && h.pv >= p.run.far) {
    h.pv = 0;
    if (!solid(t)) {
      w.hurt(h, t, h.atk * p.run.m, true);
      if (p.run.e) E(p.run.e);
      boom(w, h, t, 1.4, p.run.look);
    }
  }
  if (solid(t)) return;
  if (h.pid !== t.id) {
    h.pid = t.id;
    h.pk = 0;
  }
  h.pk++;
  if (p.focus) w.hurt(h, t, h.atk * p.focus.m * Math.min(p.focus.cap, h.pk - 1), true);
  if (p.frost && h.pk >= p.frost.n) {
    h.pk = 0;
    E(p.frost.e);
    boom(w, h, t, 1.2, p.frost.look, "freeze");
  }
  if (p.combo) {
    if (h.ph > 0) {
      h.ph--;
      h.pk = 0;
      w.hurt(h, t, h.atk * p.combo.m, true);
      w.heal(h, h.atk * p.combo.m * p.combo.ls * 2, false);
      boom(w, h, t, 1.3, "banana");
    } else if (h.pk >= p.combo.n) {
      h.pk = 0;
      h.ph = p.combo.hits;
    }
  }
  if (p.venom) {
    const v = t.dots.find((d) => d.src === h && d.tag === "v"), k = (p.venom.v + h.lvl * 0.9) * (hero ? 1 : 1.2);
    if (v) {
      v.n = Math.min(p.venom.cap, (v.n ?? 1) + 1);
      v.v = k * v.n;
      v.t = 3;
    } else if (t.alive) t.dots.push({ v: k, t: 3, src: h, n: 1, tag: "v" });
  }
  if (p.steal && hero) {
    h.pn = h.pt > 0 ? Math.min(p.steal.cap, h.pn + 1) : 1;
    h.pt = 5;
    t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, 0.1);
    t.slowT = Math.max(t.slowT, 0.7);
  }
}
__name(land, "land");
function skillHit(w, h, t) {
  const p = h.pa;
  if (!t.alive || solid(t)) return;
  if (p.weight && !(h.icd["w" + t.id] > w.t)) {
    h.icd["w" + t.id] = w.t + 0.8;
    w.hurt(h, t, t.kind === "hero" ? t.hp * p.weight : Math.min(60, t.hp * p.weight), true, false, true);
  }
  if (p.scald) {
    const d = t.dots.find((d2) => d2.src === h && d2.tag === "s"), v = Math.min(t.kind === "hero" ? 1e4 : 70, t.max * p.scald) / 3;
    if (d) d.t = 3;
    else t.dots.push({ v, t: 3, src: h, tag: "s" });
  }
}
__name(skillHit, "skillHit");
function casted(w, h, again, redo) {
  const p = h.pa;
  if (again) return;
  if (p.spell) {
    h.pn = h.pt > 0 ? Math.min(p.spell.n, h.pn + 1) : 1;
    h.pt = p.spell.dur;
  }
  if (p.over) h.pt = 5;
  if (p.mist) {
    h.pt = p.mist.dur;
    w.sim.buff(h, { dur: p.mist.dur, ms: 0.18 }, null, 1);
  }
  if (p.quake) {
    for (const o of w.enemies(h, p.quake.r)) if (!solid(o)) {
      w.hurt(h, o, h.atk * p.quake.m + 12 + h.lvl * 4, true);
      if (o.kind !== "boss") w.sim.afflict(h, o, { stun: p.quake.stun }, h.x, h.z, ctx(h, 0, o));
    }
    boom(w, h, h, p.quake.r, p.quake.look, "ring");
  }
  if (p.wet) {
    for (const a of w.heroes) if (a.team === h.team && a.alive && D(a, h) < p.wet.r) w.heal(a, 14 + h.lvl * 3 + a.max * p.wet.heal * 0.6, a !== h);
  }
  if (p.twice && w.R() < p.twice) {
    w.later.push({ at: w.t + 0.32, f: /* @__PURE__ */ __name(() => {
      if (h.alive) {
        redo();
        w.say("GLITCH!", h.team, h.id);
      }
    }, "f") });
  }
}
__name(casted, "casted");
function takedown(w, h) {
  const p = h.pa;
  if (p.stack?.on === "takedown" && h.pn < p.stack.cap) {
    h.pn++;
    w.stats(h);
  }
  if (p.reset) for (let i = 0; i < 4; i++) h.cds[i] = Math.max(0, h.cds[i] * (1 - p.reset));
}
__name(takedown, "takedown");
function lastHit(w, h) {
  const p = h.pa;
  if (p.stack?.on === "last" && h.pn < p.stack.cap) {
    h.pn++;
    w.stats(h);
  }
}
__name(lastHit, "lastHit");
function feast(w, t) {
  for (const h of w.heroes) {
    const p = h.pa.feast;
    if (!p || h.team === t.team || !h.alive || D(h, t) > p.r) continue;
    for (const a of w.heroes) if (a.team === h.team && a.alive && D(a, h) < p.r) {
      w.heal(a, a.max * p.heal, false);
      w.gain(a, a === h ? p.gold * 1.5 : p.gold, 0);
    }
  }
}
__name(feast, "feast");
function saved(w, h) {
  const p = h.pa.reborn;
  if (!p || h.icd.reborn > w.t) return false;
  h.icd.reborn = w.t + p.cd;
  w.rise(h, p.k);
  return true;
}
__name(saved, "saved");
function died(w, h) {
  const p = h.pa;
  if (p.stack?.lose) {
    h.pn = Math.floor(h.pn * (1 - p.stack.lose));
    w.stats(h);
  } else if (!p.stack) h.pn = 0;
  h.pv = 0;
  h.pt = 0;
  if (p.boom) {
    const x = h.x, z = h.z;
    w.later.push({ at: w.t + 0.35, f: /* @__PURE__ */ __name(() => {
      for (const o of w.enemies(h, p.boom.r, x, z)) if (!solid(o)) w.hurt(h, o, 70 + h.lvl * 16 + (h.atk * 0.5 + h.pow * 0.3) * p.boom.m, true);
      boom(w, h, { x, z }, p.boom.r, "nuke", "ring");
    }, "f") });
  }
}
__name(died, "died");
function tick(w, h) {
  const p = h.pa;
  if (p.ambush && h.combat > 0) h.pt = 0;
  else if (h.pt > -20) h.pt -= TICK2;
  if (h.pt <= 0 && (p.spell || p.steal)) h.pn = 0;
  if (p.run) h.pv = Math.min(p.run.far, h.pv + hyp(h.x - h.lx0, h.z - h.lz0));
  if (p.guise) {
    const still = hyp(h.x - h.lx0, h.z - h.lz0) < 0.01;
    h.pv = still ? h.pv + TICK2 : 0;
    if (h.combat <= 0 && (h.pv > 1.5 || h.bush >= 0)) {
      h.stealth = Math.max(h.stealth, 0.6);
      if (!(h.icd.guise > w.t)) {
        h.icd.guise = w.t + 1;
        w.sim.buff(h, { dur: 1.4, ms: 0.16 }, null, 1);
      }
    }
  }
  if (p.shell && w.tick % 30 === 0) h.pv *= 0.72;
  h.lx0 = h.x;
  h.lz0 = h.z;
  if (p.trample && h.moving && w.tick % 12 === 0) {
    for (const o of w.enemies(h, 1.1)) if (!solid(o)) w.hurt(h, o, (5 + h.lvl * 1.5 + h.atk * 0.1) * w.speed(h) / 5, true, false, true);
  }
  if (p.burn && w.tick % 15 === 0) {
    for (const o of w.enemies(h, p.burn.r)) if (!solid(o)) w.hurt(h, o, p.burn.v + h.lvl * 1.4 + h.pow * 0.03, true, false, true);
  }
  if (p.ally && w.tick % 15 === 0) {
    for (const a of w.heroes) if (a.team === h.team && a.alive && D(a, h) < p.ally.r) {
      if (p.ally.as) w.sim.buff(a, p.auraMod ??= { dur: 0.8, as: p.ally.as, def: p.ally.def }, null, 1);
      if (p.ally.cool) {
        for (let i = 0; i < 4; i++) if (a.cds[i] > 0) a.cds[i] -= p.ally.cool * 0.5;
      }
    }
  }
  if (p.foe && w.tick % 15 === 0) {
    for (const o of w.enemies(h, p.foe.r)) if (!solid(o)) {
      o.slowV = Math.max(o.slowT > 0 ? o.slowV : 0, p.foe.ms);
      o.slowT = Math.max(o.slowT, 0.7);
      o.numbT = Math.max(o.numbT, 0.7);
    }
  }
}
__name(tick, "tick");
var haste = /* @__PURE__ */ __name((h) => (h.pa.spell?.as && h.pt > 0 ? h.pa.spell.as * h.pn : 0) + (h.pa.steal && h.pt > 0 ? h.pa.steal.as * h.pn : 0), "haste");
var quick = /* @__PURE__ */ __name((h) => (h.pa.spell?.ms && h.pt > 0 ? h.pa.spell.ms * h.pn : 0) + (h.pa.steal && h.pt > 0 ? 0.06 * h.pn : 0), "quick");

// ../src/engine/cast.ts
var D2 = /* @__PURE__ */ __name((a, b) => hyp(a.x - b.x, a.z - b.z), "D");
var TAU = 6.28319;
var turn2 = /* @__PURE__ */ __name((a, b) => {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return Math.abs(d);
}, "turn");
var solid2 = /* @__PURE__ */ __name((u2) => u2.kind === "tower" || u2.kind === "core", "solid");
function sum(u2, k) {
  let s = 0;
  for (const o of u2.mods) s += o.m[k] ?? 0;
  return s;
}
__name(sum, "sum");
var has = /* @__PURE__ */ __name((u2, k) => u2.mods.some((o) => o.m[k]), "has");
var Caster = class {
  constructor(w) {
    this.w = w;
  }
  w;
  static {
    __name(this, "Caster");
  }
  at(c, a = "me") {
    if (a === "aim") return [c.ax, c.az];
    if (a === "foe" && c.foe) return [c.foe.x, c.foe.z];
    if (a === "pad") return [c.h.pad.x, c.h.pad.z];
    return [c.bx ?? c.h.x, c.bz ?? c.h.z];
  }
  run(ops, c) {
    for (const o of ops) this.one(o, c);
  }
  one(o, c) {
    const { w } = this, h = c.h, lv = 0.55 + h.lvl * 0.06 + (h.ranks[c.i] ?? 1) * 0.06;
    switch (o.k) {
      case "wait":
        w.later.push({ at: w.t + o.s, f: /* @__PURE__ */ __name(() => {
          if (h.alive) this.run(o.ops, { ...c, foe: c.foe?.alive ? c.foe : null });
        }, "f") });
        break;
      case "shot": {
        const n2 = o.n ?? 1;
        for (let j = 0; j < n2; j++) {
          const f = /* @__PURE__ */ __name(() => {
            if (!h.alive) return;
            const a = c.dir + (j - (n2 - 1) / 2) * (o.fan ?? 0.13), [x, z] = this.at(c);
            this.fly(o, c, x, z, o.gap ? a + (h.dir - c.dir) * (h.bot ? 0 : 1) * 0 : a, o.looks ? o.looks[j % o.looks.length] : o.look);
          }, "f");
          if (o.gap && j) w.later.push({ at: w.t + o.gap * j, f });
          else f();
        }
        break;
      }
      case "hit": {
        if (o.each) {
          for (const t of w.heroes) if (t.team !== h.team && t.alive && t.seen[h.team] && D2(t, h) < o.each) this.blast(o, c, t.x, t.z, 0, 0, o.wait ?? 0, 0);
          break;
        }
        const n2 = o.n ?? 1;
        let [x, z] = this.at(c, o.at), lx = x, lz = z;
        const s = sin(c.dir), q = cos(c.dir);
        for (let j = 0; j < n2; j++) {
          let dx = 0, dz = 0;
          if (o.step || o.start) {
            const d = (o.start ?? 0) + (o.step ?? 0) * j;
            dx = s * d;
            dz = q * d;
          }
          if (o.scatter) {
            const a = w.R() * TAU, d = Math.sqrt(w.R()) * o.scatter;
            dx += sin(a) * d;
            dz += cos(a) * d;
          }
          lx = x + dx;
          lz = z + dz;
          this.blast(o, c, lx, lz, dx, dz, (o.wait ?? 0) + (o.gap ?? 0) * j, j);
        }
        if (o.step) h.pad = { x: lx, z: lz, t: h.pad.t, look: h.pad.look };
        break;
      }
      case "zone": {
        const [x, z] = this.at(c, o.at);
        w.zones.push({ id: w.uid(), kind: "zone", op: o, c, src: h, x, z, r: o.r, len: o.len ?? 0, ang: o.ang ?? 0, dir: c.dir + (o.turn ?? 0), shape: o.shape ?? "circ", t: o.wait ?? 0.1, t0: o.wait ?? 0.1, life: o.dur + (o.wait ?? 0), life0: o.dur + (o.wait ?? 0), dx: 0, dz: 0, n: 0, look: o.look, kd: null, on: !o.wait });
        break;
      }
      case "wall": {
        let [x, z] = this.at(c, o.at);
        if (o.go) {
          x += sin(c.dir) * 1.6;
          z += cos(c.dir) * 1.6;
        }
        const l = (o.len ?? 0) / 2, px = cos(c.dir) * l, pz = -sin(c.dir) * l;
        w.walls.push({ id: w.uid(), x: o.ring ? x : x - px, z: o.ring ? z : z - pz, x2: o.ring ? x : x + px, z2: o.ring ? z : z + pz, ring: o.ring ?? 0, r: 0.55, team: h.team, t: o.dur, t0: o.dur, vx: o.go ? sin(c.dir) * o.go : 0, vz: o.go ? cos(c.dir) * o.go : 0, guard: !!o.guard, look: o.look, op: o });
        break;
      }
      case "dash":
        this.dash(o, c);
        break;
      case "self":
        this.buff(h, o, c, lv);
        break;
      case "team": {
        let l = w.heroes.filter((a) => a.team === h.team && a.alive && a !== h && D2(a, h) < o.r);
        if (o.one) l = l.sort((a, b) => a.hp / a.max - b.hp / b.max).slice(0, 1);
        if (o.me || !l.length) l.push(h);
        for (const a of l) this.buff(a, o, c, lv);
        break;
      }
      case "pet": {
        const n2 = o.n ?? 1, [x, z] = this.at(c, o.at);
        for (let j = 0; j < n2; j++) {
          const a = c.dir + j / n2 * TAU + 0.8, d = n2 > 1 ? 1.4 : o.ai === "decoy" ? 0 : 0.3, p = new Unit("pet", h.team, x + sin(a) * d, z + cos(a) * d);
          p.owner = h;
          p.ctx = c;
          p.pet = o;
          p.life = p.life0 = o.dur;
          p.look = o.look;
          p.max = p.hp = o.hp * (0.6 + h.lvl * 0.09);
          p.def = 15 + h.lvl * 2;
          p.atk = c.dmg * o.m;
          p.as = o.as ?? 0.9;
          p.ms = o.ms ?? 0;
          p.range = o.range ?? 1.5;
          p.r = 0.5 * (o.size ?? 1);
          p.dir = o.ai === "decoy" ? h.dir : c.dir;
          p.tgt = c.foe;
          collide(p, 0.4);
          p.px = p.x;
          p.pz = p.z;
          w.units.push(p);
        }
        break;
      }
      case "trap": {
        const n2 = o.n ?? 1, drop = /* @__PURE__ */ __name((j, x, z) => {
          const own = w.traps.filter((t) => t.c.h === h && t.op === o);
          if (own.length >= 9) own[0].t = 0;
          if (o.spread) {
            const a = c.dir + j / n2 * TAU;
            x += sin(a) * o.spread;
            z += cos(a) * o.spread;
          }
          const p = { x, z };
          collide(p, 0.3);
          w.traps.push({ id: w.uid(), x: p.x, z: p.z, r: o.r ?? 0, t: o.dur, t0: o.dur, arm: o.ally ? 0.5 : 0.6, c: { ...c }, op: o, team: h.team });
        }, "drop");
        if (o.trail) for (let j = 0; j < n2; j++) w.later.push({ at: w.t + 0.15 + (o.gap ?? 0.4) * j, f: /* @__PURE__ */ __name(() => {
          if (h.alive) drop(0, h.x, h.z);
        }, "f") });
        else {
          const [x, z] = this.at(c, o.at);
          for (let j = 0; j < n2; j++) drop(j, x, z);
        }
        break;
      }
      case "bolt": {
        let t = c.foe;
        if (!t || !t.alive) break;
        const seen = /* @__PURE__ */ new Set();
        let px = h.x, pz = h.z, m = o.m ?? 1;
        for (let j = 0; j < (o.n ?? 1) && t; j++) {
          seen.add(t);
          w.ev.push({ t: "bolt", id: h.id, x: px, z: pz, x2: t.x, z2: t.z, look: o.look });
          px = t.x;
          pz = t.z;
          this.strike(h, t, c.dmg * m, o.e, h.x, h.z, c);
          m *= 0.88;
          let b = null, v = o.r ?? 5;
          for (const q of w.enemies(h, o.r ?? 5, px, pz)) {
            if (seen.has(q) || solid2(q) || q.inv > 0) continue;
            const d = hyp(q.x - px, q.z - pz) - (q.kind === "hero" ? 3 : 0);
            if (d < v) {
              v = d;
              b = q;
            }
          }
          t = b;
        }
        break;
      }
      case "tie":
        if (c.foe?.alive) w.ties.push({ id: w.uid(), c, to: c.foe, t: o.dur, t0: o.dur, acc: 0.5, op: o });
        break;
      case "flurry": {
        const f = c.foe;
        if (!f) break;
        h.inv = o.n * o.gap + 0.1;
        h.castT = o.n * o.gap;
        let last = null;
        for (let j = 0; j < o.n; j++) w.later.push({
          at: w.t + j * o.gap,
          f: /* @__PURE__ */ __name(() => {
            if (!h.alive) return;
            const l = w.enemies(h, o.r).filter((u2) => !solid2(u2) && w.canSee(h.team, u2) && u2.inv <= 0);
            if (!l.length) return;
            const hs = l.filter((u2) => u2.kind === "hero"), pool = hs.length ? hs : l, t = pool.length > 1 ? pool.filter((u2) => u2 !== last)[Math.floor(w.R() * (pool.length - (last && pool.includes(last) ? 1 : 0)))] : pool[0];
            last = t;
            const a = w.R() * TAU, x = h.x, z = h.z;
            h.x = t.x + sin(a) * 1.7;
            h.z = t.z + cos(a) * 1.7;
            h.dir = atan2(t.x - h.x, t.z - h.z);
            h.px = h.x;
            h.pz = h.z;
            w.ev.push({ t: "bolt", id: h.id, x, z, x2: h.x, z2: h.z, look: o.look });
            this.strike(h, t, c.dmg * o.m, o.e, h.x, h.z, c);
          }, "f")
        });
        break;
      }
      case "swap": {
        const t = c.foe;
        if (!t || t.kind === "boss" || t.kind === "camp") break;
        const x = h.x, z = h.z;
        w.ev.push({ t: "bolt", id: h.id, x, z, x2: t.x, z2: t.z, look: o.look });
        h.x = h.px = t.x;
        h.z = h.pz = t.z;
        t.x = t.px = x;
        t.z = t.pz = z;
        t.dash = null;
        w.halt(h);
        break;
      }
      case "rewind": {
        const p = h.hist[0];
        if (!p) break;
        w.ev.push({ t: "bolt", id: h.id, x: h.x, z: h.z, x2: p.x, z2: p.z, look: "clock" });
        h.x = h.px = p.x;
        h.z = h.pz = p.z;
        if (p.hp > h.hp) w.heal(h, p.hp - h.hp);
        w.halt(h);
        break;
      }
      case "pad":
        h.pad = { x: h.x, z: h.z, t: o.dur, look: o.look };
        break;
      case "night":
        w.dark = o.dur;
        break;
      case "pop":
        for (const t of w.traps) if (t.c.h === h && !t.op.r) t.t = 0;
        break;
    }
  }
  buff(u2, m, c, k) {
    const h = c?.h, old = u2.mods.find((o) => o.key === m);
    if (old) {
      old.t = m.dur;
      return;
    }
    if (m.inv) u2.inv = Math.max(u2.inv, m.inv);
    if (m.stealth) {
      u2.stealth = m.stealth;
      u2.reveal = 0;
    }
    if (m.shield) {
      u2.shield = Math.max(u2.shield, m.shield * k + (h ? h.pow * 0.3 + (h.max - 1100) * 0.06 : 0));
      u2.shT = m.dur;
    }
    if (m.heal) this.w.heal(u2, m.heal * k + (h?.pow ?? 0) * 0.35);
    u2.mods.push({ m, t: m.dur, n: m.hit?.n ?? 0, c, key: m, sh: !!m.shield });
  }
  fly(o, c, x, z, a, look) {
    const v = o.v ?? 17, s = sin(a), q = cos(a), side = o.side ?? 0, sx = x + s * 0.8 + q * side, sz = z + q * 0.8 - s * side;
    let to = null;
    if (o.home) {
      let b = 1e9;
      for (const t of this.w.enemies(c.h, o.far ?? 9)) {
        if (solid2(t) || !this.w.canSee(c.h.team, t) || turn2(atan2(t.x - x, t.z - z), a) > 1.1) continue;
        const d = D2(t, c.h) - (t.kind === "hero" ? 20 : 0) + turn2(atan2(t.x - x, t.z - z), a) * 6;
        if (d < b) {
          b = d;
          to = t;
        }
      }
    }
    const p = { id: this.w.uid(), x: sx, z: sz, vx: s * v, vz: q * v, r: o.r ?? 0.7, far: o.far ?? 9, src: c.h, team: c.h.team, dmg: c.dmg * (o.m ?? 1), to, hit: /* @__PURE__ */ new Set(), crit: false, speed: v, op: o, c, look, age: 0, far0: o.far ?? 9, back: false, hop: o.hop ?? 0, lx: sx, lz: sz, dir: a, acc: 0, r0: o.r ?? 0.7 };
    this.w.shots.push(p);
    return p;
  }
  blast(o, c, x, z, dx, dz, t, j) {
    let dir = c.dir + (o.turn ?? 0), kd = null;
    const len = o.len ?? 0;
    if (o.shape === "line" && o.at) {
      kd = c.dir;
      dir = c.dir + Math.PI / 2;
      x -= sin(dir) * len / 2;
      z -= cos(dir) * len / 2;
    }
    this.w.zones.push({ id: this.w.uid(), kind: "hit", op: o, c, src: c.h, x, z, r: o.r, len, ang: o.ang ?? 0, dir, shape: o.shape ?? "circ", t, t0: t, life: t, life0: t, dx, dz, n: j, look: o.looks ? o.looks[Math.floor(this.w.R() * o.looks.length)] : o.look, kd, on: true });
  }
  dash(o, c) {
    const { w } = this, h = c.h;
    w.halt(h);
    const mode = o.mode ?? "run", far = o.far ?? 5;
    let dir = o.away ? c.dir + Math.PI : c.dir;
    if (mode === "blink") {
      const x = h.x, z = h.z;
      let tx = x + sin(dir) * Math.min(far, Math.max(2, hyp(c.ax - x, c.az - z) || far)), tz = z + cos(dir) * Math.min(far, Math.max(2, hyp(c.ax - x, c.az - z) || far));
      if (o.to === "pad") {
        if (h.pad.t <= 0) return;
        tx = h.pad.x;
        tz = h.pad.z;
        h.pad = { ...h.pad, t: 0 };
      }
      h.x = tx;
      h.z = tz;
      openAt(h);
      h.px = h.x;
      h.pz = h.z;
      w.ev.push({ t: "bolt", id: h.id, x, z, x2: h.x, z2: h.z, look: "blink" });
      if (o.end) this.run(o.end, { ...c, bx: void 0, bz: void 0 });
      return;
    }
    let v = o.v ?? 21, t = far / v, foe = null;
    if (mode === "jump") {
      const d = Math.min(far, hyp(c.ax - h.x, c.az - h.z));
      t = 0.45;
      v = d / t;
    } else if (mode === "dive") {
      const d = Math.min(far, Math.max(1, hyp(c.ax - h.x, c.az - h.z)));
      t = d / v;
      h.inv = Math.max(h.inv, t);
    } else if (mode === "behind") {
      foe = c.foe;
      if (!foe) return;
      v = 27;
      t = 0.6;
      dir = atan2(foe.x - h.x, foe.z - h.z);
    }
    if (o.inv) h.inv = Math.max(h.inv, t);
    if (!o.away) h.dir = dir;
    h.dash = { vx: sin(dir) * v, vz: cos(dir) * v, t, t0: t, op: o, c, hit: /* @__PURE__ */ new Set(), carry: [], foe, acc: 0, mode };
  }
  /** One tick of a hero's own dash */
  move(h) {
    const { w } = this, d = h.dash, o = d.op;
    if (d.foe) {
      const f = d.foe, dx = f.x - h.x, dz = f.z - h.z, l = hyp(dx, dz) || 1;
      d.vx = dx / l * 27;
      d.vz = dz / l * 27;
      if (l < f.r + 1.3 || !f.alive) d.t = 0;
    }
    h.x += d.vx * TICK2;
    h.z += d.vz * TICK2;
    d.t -= TICK2;
    h.moving = true;
    if (d.mode === "run" && (o.r ?? 1.2) > 0 && (o.m ?? 1) >= 0) for (const e of w.enemies(h, o.r ?? 1.2)) {
      if (d.hit.has(e.id) || solid2(e) || e.inv > 0) continue;
      d.hit.add(e.id);
      this.strike(h, e, d.c.dmg * (o.m ?? 1), o.carry ? { ...o.e, stun: void 0 } : o.e, h.x, h.z, d.c);
      if (o.carry && e.kind !== "boss" && e.alive) d.carry.push(e);
      if (o.first && e.kind === "hero") {
        d.t = 0;
        break;
      }
    }
    for (const e of d.carry) if (e.alive) {
      const l = hyp(d.vx, d.vz) || 1;
      e.x = h.x + d.vx / l * 1.5;
      e.z = h.z + d.vz / l * 1.5;
      e.stun = Math.max(e.stun, 0.1);
      e.dash = null;
      collide(e, 0.5);
    }
    if (o.trail && (d.acc -= TICK2) <= 0) {
      d.acc = o.every ?? 0.15;
      this.one(o.trail, { ...d.c, bx: h.x, bz: h.z });
    }
    if (d.t > 0) return;
    h.dash = null;
    if (o.look === "hop" || o.look === "clip") {
      openAt(h);
      h.px = h.x;
      h.pz = h.z;
      w.ev.push({ t: "toy", k: "land", id: h.id, x: h.x, z: h.z });
      return;
    }
    if (d.mode === "jump" || d.mode === "dive") {
      if (d.mode === "dive") h.inv = 0;
      const r = o.r ?? 2;
      for (const e of w.enemies(h, r)) this.strike(h, e, d.c.dmg * (o.m ?? 1), o.e, h.x, h.z, d.c);
      w.ev.push({ t: "boom", x: h.x, z: h.z, r, id: h.id, ult: d.c.ult, look: o.look ?? "", shape: "circ", dir: h.dir, ang: 0, len: 0, anim: d.mode, size: 1 });
    }
    if (d.foe?.alive && D2(d.foe, h) < 3.4) {
      const f = d.foe;
      h.x = f.x - sin(f.dir) * 1.3;
      h.z = f.z - cos(f.dir) * 1.3;
      h.dir = f.dir;
      this.strike(h, f, d.c.dmg * (o.m ?? 1), o.e, h.x, h.z, d.c);
      w.ev.push({ t: "boom", x: f.x, z: f.z, r: 1.4, id: h.id, ult: d.c.ult, look: o.look ?? "", shape: "circ", dir: h.dir, ang: 0, len: 0, anim: "behind", size: 1 });
      h.wish = f;
    }
    for (const e of d.carry) if (e.alive && o.e?.stun) e.stun = Math.max(e.stun, o.e.stun);
    if (d.mode !== "run" || o.over) openAt(h);
    if (o.end) this.run(o.end, { ...d.c, bx: void 0, bz: void 0, ox: h.x, oz: h.z });
  }
  /** Damage and effects of one hit on one enemy */
  strike(h, t, dmg, e, ox, oz, c, kd = null) {
    const { w } = this;
    if (!t.alive || t.inv > 0 || t.locked || t.team === h.team) return;
    if (solid2(t)) return;
    if (e?.miss) dmg *= 1 + e.miss * (1 - t.hp / t.max);
    if (e?.combo && (t.slowT > 0 || t.stun > 0 || t.root > 0 || t.dots.length)) dmg *= 1 + e.combo;
    if (e?.hp && t.kind === "hero") dmg += t.max * e.hp;
    const dealt = dmg > 0 ? w.hurt(h, t, dmg, true) : 0;
    if (e?.steal && dealt) w.heal(h, dealt * e.steal * (t.kind === "hero" ? 1 : 0.4));
    if (dealt) {
      w.procs(h, t, c);
      skillHit(w, h, t);
    }
    if (e && t.alive) this.afflict(h, t, e, ox, oz, c, kd);
  }
  afflict(h, t, e, ox, oz, c, kd = null) {
    const { w } = this, boss = t.kind === "boss", big = boss || t.kind === "camp";
    if (e.see) t.reveal = Math.max(t.reveal, e.see);
    if (e.burn) t.dots.push({ v: c.dmg * e.burn[0] / e.burn[1], t: e.burn[1], src: h });
    if (e.shred) {
      t.shred = Math.min(t.shredT > 0 ? t.shred + e.shred[0] * 0.5 : e.shred[0], e.shred[0] * 2.5);
      t.shredT = e.shred[1];
    }
    if (e.weak) {
      t.weak = e.weak[0];
      t.weakT = Math.max(t.weakT, e.weak[1]);
    }
    if (e.mark) {
      const k = `${h.id}:${c.i}`, m = t.marks.get(k) ?? { n: 0, t: 0 };
      m.n = m.t > w.t ? m.n + 1 : 1;
      m.t = w.t + 5;
      t.marks.set(k, m);
      if (m.n >= e.mark[0]) {
        t.marks.delete(k);
        w.ev.push({ t: "mark", id: t.id, n: 0 });
        w.hurt(h, t, c.dmg * e.mark[1], true);
        if (e.mark[2] && t.alive) this.afflict(h, t, e.mark[2], ox, oz, c, kd);
      } else w.ev.push({ t: "mark", id: t.id, n: m.n });
    }
    if (boss || !t.alive) return;
    const cc = /* @__PURE__ */ __name((s) => s * (t instanceof Hero2 ? 1 - t.ten : 1), "cc");
    if (e.slow) {
      t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, e.slow[0]);
      t.slowT = Math.max(t.slowT, e.slow[1]);
    }
    const hard = Math.max(e.stun ?? 0, e.up ?? 0, e.root ?? 0, e.fear ?? 0, e.charm ?? 0, e.sleep ?? 0, e.hex ?? 0);
    if (hard && h.rules.has("charm")) {
      t.hexed = w.t + 4;
      t.hexBy = h.team;
    }
    if (e.stun) t.stun = Math.max(t.stun, cc(e.stun));
    if (e.root) t.root = Math.max(t.root, cc(e.root));
    if (e.mute) t.mute = Math.max(t.mute, cc(e.mute));
    if (e.hex) t.hex = Math.max(t.hex, cc(e.hex));
    if (e.sleep) {
      t.sleep = Math.max(t.sleep, cc(e.sleep));
      t.sleepAt = w.t;
    }
    if (e.up) {
      t.air = Math.max(t.air, e.up);
      t.stun = Math.max(t.stun, e.up);
      t.dash = null;
    }
    if (e.fear) {
      t.fear = Math.max(t.fear, cc(e.fear));
      t.ccBy = h;
    }
    if (e.charm) {
      t.charm = Math.max(t.charm, cc(e.charm));
      t.ccBy = h;
    }
    if (hard && t instanceof Hero2) {
      t.recall = 0;
      if (!e.root || e.stun) t.dash = null;
    }
    if (e.knock && !big) {
      let dx = t.x - ox, dz = t.z - oz;
      if (kd !== null) {
        dx = sin(kd);
        dz = cos(kd);
      }
      const d = hyp(dx, dz) || 1, m = e.knock < 0 ? -Math.min(-e.knock, Math.max(0, d - 1)) : e.knock;
      t.pushT = 0.24;
      t.pvx = dx / d * m / 0.24;
      t.pvz = dz / d * m / 0.24;
      t.dash = null;
      if (e.slam) {
        t.slam = e.slam;
        t.slamD = c.dmg * 0.3;
        t.slamBy = h;
      }
    }
  }
  inside(z, o) {
    const dx = o.x - z.x, dz = o.z - z.z;
    if (z.shape === "line") {
      const a = dx * sin(z.dir) + dz * cos(z.dir), b = Math.abs(dx * cos(z.dir) - dz * sin(z.dir));
      return a > -0.4 && a < z.len + o.r && b < z.r + o.r;
    }
    const d = hyp(dx, dz);
    if (d > z.r + o.r) return false;
    if (z.shape === "ring") return d > z.r * 0.62;
    if (z.shape === "cone") return d < o.r + 0.8 || turn2(atan2(dx, dz), z.dir) < z.ang + 0.12;
    return true;
  }
  /** Everything in flight, once per tick */
  update() {
    const { w } = this;
    for (let i = w.later.length - 1; i >= 0; i--) if (w.later[i].at <= w.t) {
      const l = w.later.splice(i, 1)[0];
      l.f();
    }
    for (let i = w.shots.length - 1; i >= 0; i--) if (this.shot(w.shots[i])) {
      w.shots[i] = w.shots[w.shots.length - 1];
      w.shots.pop();
    }
    for (let i = w.zones.length - 1; i >= 0; i--) if (this.zone(w.zones[i])) w.zones.splice(i, 1);
    for (let i = w.walls.length - 1; i >= 0; i--) {
      const q = w.walls[i];
      q.t -= TICK2;
      q.x += q.vx * TICK2;
      q.z += q.vz * TICK2;
      q.x2 += q.vx * TICK2;
      q.z2 += q.vz * TICK2;
      if (q.t <= 0) w.walls.splice(i, 1);
    }
    for (let i = w.traps.length - 1; i >= 0; i--) {
      const q = w.traps[i], h = q.c.h;
      q.t -= TICK2;
      q.arm -= TICK2;
      let go = false;
      if (q.op.ally) {
        if (q.arm <= 0) {
          const a = w.heroes.find((o) => o.alive && o.team === q.team && D2(o, q) < q.r + o.r && (o.hp < o.max * 0.98 || o !== h));
          if (a) {
            this.buff(a, { ...q.op.ally }, q.c, 0.55 + h.lvl * 0.06 + h.ranks[q.c.i] * 0.06);
            w.traps.splice(i, 1);
            continue;
          }
        }
      } else if (q.r > 0 && q.arm <= 0) go = w.enemies(h, q.r, q.x, q.z).some((o) => !solid2(o) && o.inv <= 0);
      if (go || q.t <= 0 && !q.r) {
        w.traps.splice(i, 1);
        if (q.op.boom) this.run(q.op.boom, { ...q.c, bx: q.x, bz: q.z });
      } else if (q.t <= 0) w.traps.splice(i, 1);
    }
    for (let i = w.ties.length - 1; i >= 0; i--) {
      const q = w.ties[i], h = q.c.h;
      if (!q.to.alive || !h.alive || D2(h, q.to) > q.op.far + 1 || q.to.inv > 0) {
        w.ties.splice(i, 1);
        w.ev.push({ t: "snap", id: q.to.id });
        continue;
      }
      if (q.op.m && (q.acc -= TICK2) <= 0) {
        q.acc = 0.5;
        this.strike(h, q.to, q.c.dmg * q.op.m, q.op.e, h.x, h.z, q.c);
      }
      if ((q.t -= TICK2) <= 0) {
        w.ties.splice(i, 1);
        if (q.op.end && q.to.alive) this.run(q.op.end, { ...q.c, foe: q.to });
      }
    }
  }
  guarded(s) {
    for (const q of this.w.walls) {
      if (!q.guard || q.team === s.team) continue;
      if (!q.ring && segD(s.x, s.z, q) < q.r + 0.35) return true;
    }
    return false;
  }
  shot(s) {
    const { w } = this, o = s.op;
    s.age += TICK2;
    if (s.age > 6) return true;
    if (!o) {
      const t = s.to, dx = t.x - s.x, dz = t.z - s.z, d = hyp(dx, dz), v = s.speed * TICK2;
      if (!t.alive || t.inv > 0) return true;
      if (this.guarded(s) && s.src.kind !== "tower" && s.src.kind !== "core") return true;
      if (d < v + t.r * 0.6) {
        w.land(s.src, t, s.dmg, s.crit);
        return true;
      }
      s.vx = dx / d * s.speed;
      s.vz = dz / d * s.speed;
      s.x += dx / d * v;
      s.z += dz / d * v;
      return false;
    }
    const c = s.c, h = c.h, step = s.speed * TICK2;
    s.far -= step;
    const p = 1 - Math.max(0, s.far) / s.far0;
    if (o.grow) s.r = s.r0 * (1 + o.grow * p);
    if (s.back) {
      const dx = h.x - s.x, dz = h.z - s.z, d = hyp(dx, dz) || 1;
      if (d < step + 0.8 || !h.alive) return true;
      s.vx = dx / d * s.speed;
      s.vz = dz / d * s.speed;
      s.x += s.vx * TICK2;
      s.z += s.vz * TICK2;
    } else {
      if (s.to && !s.to.alive) s.to = null;
      if (s.to) {
        const a = atan2(s.to.x - s.x, s.to.z - s.z), b = atan2(s.vx, s.vz);
        let d = (a - b) % TAU;
        if (d > Math.PI) d -= TAU;
        if (d < -Math.PI) d += TAU;
        const n2 = b + Math.max(-0.2, Math.min(0.2, d));
        s.vx = sin(n2) * s.speed;
        s.vz = cos(n2) * s.speed;
      }
      s.lx += s.vx * TICK2;
      s.lz += s.vz * TICK2;
      if (o.wave) {
        const q = sin(p * Math.PI * 2) * o.wave;
        s.x = s.lx + cos(s.dir) * q;
        s.z = s.lz - sin(s.dir) * q;
      } else {
        s.x = s.lx;
        s.z = s.lz;
      }
    }
    if (this.guarded(s)) return true;
    if (o.trail && (s.acc -= step) <= 0) {
      s.acc = 2.6;
      this.one(o.trail, { ...c, bx: s.x, bz: s.z });
    }
    const base2 = { ...c, bx: s.x, bz: s.z };
    for (const t of w.units) {
      if (t.team === s.team || !t.alive || t.locked || solid2(t) || t.inv > 0) continue;
      const d = hyp(t.x - s.x, t.z - s.z);
      if (d > s.r + t.r) continue;
      if (s.hit.has(t.id)) {
        if (o.drag && t.kind !== "boss" && t.kind !== "camp") {
          t.x += s.vx * TICK2;
          t.z += s.vz * TICK2;
          collide(t, 0.5);
        }
        continue;
      }
      if (o.hook && t.kind === "boss") continue;
      s.hit.add(t.id);
      this.strike(h, t, s.dmg * (o.pierce && s.hit.size > 1 && !o.wide ? 0.85 : 1) * (o.grow ? 1 + p * 0.75 : 1), o.e, s.x - s.vx, s.z - s.vz, c);
      if (o.hook === "pull" && t.kind !== "camp") {
        const dx = h.x - t.x, dz = h.z - t.z, l = hyp(dx, dz) || 1, m = Math.max(0, l - 1.7);
        t.pushT = 0.28;
        t.pvx = dx / l * m / 0.28;
        t.pvz = dz / l * m / 0.28;
        t.dash = null;
        w.ev.push({ t: "bolt", id: h.id, x: h.x, z: h.z, x2: t.x, z2: t.z, look: o.look });
      }
      if (o.hook === "go" && h.alive && !h.dash) {
        w.ev.push({ t: "bolt", id: h.id, x: h.x, z: h.z, x2: t.x, z2: t.z, look: o.look });
        this.dash({ k: "dash", mode: "behind", m: 0, look: o.look }, { ...c, foe: t });
      }
      if (o.split) {
        for (let j = 0; j < o.split; j++) {
          const f = this.fly({ k: "shot", r: 0.5, far: 4.5, v: s.speed, m: 0, look: s.look, size: 0.8 }, c, s.x, s.z, atan2(s.vx, s.vz) + (j - (o.split - 1) / 2) * 0.4, s.look);
          f.dmg = s.dmg * 0.38;
          f.hit.add(t.id);
        }
        return true;
      }
      if (s.hop > 0) {
        let b = null, v = 6.5;
        for (const q of w.enemies(h, 6.5, s.x, s.z)) {
          if (s.hit.has(q.id) || solid2(q) || q.inv > 0) continue;
          const l = hyp(q.x - s.x, q.z - s.z) - (q.kind === "hero" ? 3 : 0);
          if (l < v) {
            v = l;
            b = q;
          }
        }
        if (b) {
          const a = atan2(b.x - s.x, b.z - s.z);
          s.vx = sin(a) * s.speed;
          s.vz = cos(a) * s.speed;
          s.lx = s.x;
          s.lz = s.z;
          s.far = 7;
          s.to = b;
          s.hop--;
          s.dmg *= 0.85;
          return false;
        }
        if (o.end) this.run(o.end, base2);
        return true;
      }
      if (!o.pierce) {
        if (o.end) this.run(o.end, base2);
        return true;
      }
    }
    if (s.far <= 0 && !s.back) {
      if (o.back) {
        s.back = true;
        s.hit.clear();
        return false;
      }
      if (o.end) this.run(o.end, base2);
      return true;
    }
    return false;
  }
  zone(z) {
    const { w } = this, h = z.src, o = z.op, fol = !!o.follow;
    if (fol) {
      if (!h.alive) return true;
      z.x = h.x + z.dx;
      z.z = h.z + z.dz;
      if (z.shape !== "circ" && z.shape !== "ring") {
        const want = (h.moving || h.aimT > 0 ? h.dir : z.dir) + (o.turn ?? 0);
        let d = (want - z.dir) % TAU;
        if (d > Math.PI) d -= TAU;
        if (d < -Math.PI) d += TAU;
        z.dir += Math.max(-2.6 * TICK2, Math.min(2.6 * TICK2, z.kind === "zone" ? d : 0));
      }
    }
    z.t -= TICK2;
    z.life -= TICK2;
    if (o.k === "hit") {
      if (z.t > 0) return false;
      const hits = w.enemies(h, z.shape === "line" ? z.len + 1 : z.r, z.x, z.z).filter((e) => this.inside(z, e));
      const cx = z.shape === "cone" || z.shape === "line" && z.kd === null ? h.x : z.x, cz = z.shape === "cone" || z.shape === "line" && z.kd === null ? h.z : z.z;
      for (const e of hits) this.strike(h, e, z.c.dmg * (o.m ?? 1), o.e, cx, cz, z.c, z.kd);
      w.ev.push({ t: "boom", x: z.x, z: z.z, r: z.r, id: h.id, ult: z.c.ult, look: z.look, shape: z.shape, dir: z.dir, ang: z.ang, len: z.len, anim: o.anim ?? "", size: o.size ?? 1 });
      return true;
    }
    if (o.go) {
      z.x += sin(z.dir) * o.go * TICK2;
      z.z += cos(z.dir) * o.go * TICK2;
    }
    z.on = z.life < o.dur;
    if (o.pull && z.on) for (const e of w.enemies(h, z.shape === "line" ? z.len + 1 : z.r, z.x, z.z)) {
      if (solid2(e) || e.kind === "boss" || e.kind === "camp" || e.inv > 0 || !this.inside(z, e)) continue;
      const sx = z.shape === "circ" ? z.x : h.x, sz = z.shape === "circ" ? z.z : h.z, dx = sx - e.x, dz = sz - e.z, d = hyp(dx, dz);
      if (d < 1.1 && (o.pull > 0 || d < 0.05)) continue;
      e.x += dx / d * o.pull * TICK2;
      e.z += dz / d * o.pull * TICK2;
      collide(e, 0.5);
    }
    if (z.t <= 0 && z.life > -0.01) {
      z.t = z.t0 = o.every ?? 0.5;
      z.n++;
      const m = (o.m ?? 0) * (1 + (o.ramp ?? 0) * (z.n - 1));
      for (const e of w.enemies(h, z.shape === "line" ? z.len + 1 : z.r, z.x, z.z)) if (this.inside(z, e)) this.strike(h, e, z.c.dmg * m, o.e, z.shape === "circ" ? z.x : h.x, z.shape === "circ" ? z.z : h.z, z.c);
      if (o.ally || o.heal) {
        for (const a of w.heroes) if (a.team === h.team && a.alive && this.inside(z, a)) {
          if (o.heal) w.heal(a, o.heal * (0.55 + h.lvl * 0.06) + h.pow * 0.06, true);
          if (o.ally) {
            this.buff(a, o.ally, z.c, 1);
            if (o.ally.stealth) a.stealth = o.ally.stealth;
          }
        }
      }
    }
    if (z.life <= 0) {
      if (o.end) this.run(o.end, { ...z.c, bx: z.x, bz: z.z, dir: z.dir });
      return true;
    }
    return false;
  }
  /** Skill walls stop enemies of whoever raised them */
  walls(u2) {
    for (const q of this.w.walls) {
      if (q.team === u2.team || u2.inv > 0) continue;
      if (u2 instanceof Hero2 && u2.dash && (u2.dash.mode === "jump" || u2.dash.op.over)) continue;
      if (q.ring) {
        const dx2 = u2.x - q.x, dz2 = u2.z - q.z, d2 = hyp(dx2, dz2) || 1, m2 = q.r + 0.5;
        if (Math.abs(d2 - q.ring) < m2) {
          const k = hyp(u2.px - q.x, u2.pz - q.z) < q.ring ? q.ring - m2 : q.ring + m2;
          u2.x = q.x + dx2 / d2 * k;
          u2.z = q.z + dz2 / d2 * k;
        }
        continue;
      }
      const p = near3(u2.x, u2.z, q), dx = u2.x - p[0], dz = u2.z - p[1], d = hyp(dx, dz), m = q.r + u2.r * 0.8;
      if (d < m) {
        const s = d > 0.01 ? 1 : 0, lx = u2.px - p[0], lz = u2.pz - p[1], l = hyp(lx, lz) || 1, same = lx * dx + lz * dz >= 0;
        const nx = same && s ? dx / d : lx / l, nz = same && s ? dz / d : lz / l;
        u2.x = p[0] + nx * m;
        u2.z = p[1] + nz * m;
      }
    }
  }
};
var near3 = /* @__PURE__ */ __name((x, z, q) => {
  const dx = q.x2 - q.x, dz = q.z2 - q.z, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - q.x) * dx + (z - q.z) * dz) / l));
  return [q.x + dx * t, q.z + dz * t];
}, "near");
var segD = /* @__PURE__ */ __name((x, z, q) => {
  const p = near3(x, z, q);
  return hyp(x - p[0], z - p[1]);
}, "segD");

// ../src/engine/beasts.ts
var SETS = {
  small: [["pounce", "Pulo do P\xE3o", 2.1], ["ring", "Coaxo 3000", 1.8]],
  hyper: [["still", "N\xE3o se mexa", 2.3], ["rain", "Sinal ruim", 1.1], ["parry", "Soco de tela", 3]],
  double: [["charge", "Chifrada", 2.5], ["parry", "Marretada", 3], ["slam", "Pis\xE3o", 2.2]],
  turtle: [["parry", "Pin\xE7a Sigma", 2.6], ["ring", "Onda de areia", 1.8], ["charge", "Corrida de lado", 2.1], ["rain", "Chuva de conchas", 1]],
  lord: [["parry", "Soco do Chad", 2.3], ["slam", "Leg day", 1.8], ["rain", "Chuva de halteres", 0.9], ["still", "Mewing", 1.8]]
};
var PARRY = 0.55;
var STILL = 0.45;
var HOLE = 0.62;
var say = /* @__PURE__ */ __name((w, u2, k, x = u2.x, z = u2.z, to = 0) => {
  if (!w.quiet && u2.act) w.ev.push({ t: "beast", id: u2.id, k, m: u2.act.m, name: u2.act.name, x, z, r: u2.act.r, to });
}, "say");
var prey = /* @__PURE__ */ __name((w, u2, r, x = u2.x, z = u2.z) => w.units.filter((o) => o.alive && o.team !== u2.team && o.team < 2 && (o.kind === "hero" || o.kind === "pet") && o.inv <= 0 && hyp(o.x - x, o.z - z) < r + o.r * 0.5), "prey");
function beast(w, u2) {
  const boss = u2.kind === "boss", set = SETS[u2.sub];
  if (!set) return false;
  let a = u2.act;
  if (!a) {
    if (!u2.tgt || (u2.actCd -= TICK2) > 0 || u2.wind > 0 || hyp(u2.tgt.x - u2.x, u2.tgt.z - u2.z) > 9.5) return false;
    const [m, name] = set[u2.actN++ % set.length], t = u2.tgt, dir = atan2(t.x - u2.x, t.z - u2.z), big = boss ? 1 : 0;
    a = u2.act = { m, name, t: 0, dur: (m === "still" || m === "parry" ? 1.45 : m === "ring" ? 1.5 : m === "rain" ? 0.8 : 1.15) + big * 0.1, x: m === "pounce" ? t.x : u2.x, z: m === "pounce" ? t.z : u2.z, dir, r: m === "slam" ? 4 + big * 1.8 : m === "ring" ? 6.4 + big * 2 : m === "charge" ? 1.3 + big * 0.6 : m === "rain" ? 1.7 + big * 0.6 : m === "pounce" ? 2.6 : m === "still" ? 8.5 + big * 1.5 : 1.6 + big, far: m === "charge" ? 8.5 + big : 0, to: t, pads: [], hit: /* @__PURE__ */ new Set(), early: /* @__PURE__ */ new Set(), seed: w.tick * 31 + u2.id, fired: false };
    u2.actCd = boss ? 4.6 : 5.2;
    u2.dir = dir;
    u2.path = [];
    say(w, u2, "start");
    return true;
  }
  const dmg = u2.atk * (set.find((s) => s[0] === a.m)?.[2] ?? 2), hurt = /* @__PURE__ */ __name((o, cc, s) => {
    if (a.hit.has(o.id)) return;
    a.hit.add(o.id);
    w.hurt(u2, o, dmg, true);
    if (!(o instanceof Hero2) || !o.alive) return;
    const k = s * (1 - o.ten);
    if (cc === "slow") {
      o.slowT = Math.max(o.slowT, k);
      o.slowV = Math.max(o.slowV, 0.4);
    } else {
      o.stun = Math.max(o.stun, k);
      o.wind = 0;
      if (cc === "up") o.air = Math.max(o.air, k);
    }
  }, "hurt");
  a.t += TICK2;
  u2.wind = 0;
  const end = /* @__PURE__ */ __name(() => {
    u2.act = null;
    return true;
  }, "end"), open = /* @__PURE__ */ __name((s) => {
    u2.openT = s;
    u2.stun = Math.max(u2.stun, s);
    say(w, u2, "open");
  }, "open");
  if (a.m === "rain") {
    const n2 = boss ? 5 : 4, i = a.pads.length;
    if (i < n2 && a.t >= i * 0.42 && a.to.alive) {
      const v = i % 2 ? 10 : 0;
      a.pads.push({ x: a.to.x + (a.to.x - a.to.px) * v, z: a.to.z + (a.to.z - a.to.pz) * v, at: a.t + a.dur, hit: false });
    }
    for (const p of a.pads) if (!p.hit && a.t >= p.at) {
      p.hit = true;
      a.hit.clear();
      say(w, u2, "fire", p.x, p.z);
      for (const o of prey(w, u2, a.r, p.x, p.z)) hurt(o, "slow", 0.8);
    }
    return a.t > n2 * 0.42 + a.dur + 0.1 || !a.to.alive && a.pads.every((p) => p.hit) ? end() : true;
  }
  if (a.t < a.dur) return true;
  switch (a.m) {
    case "slam":
      say(w, u2, "fire");
      for (const o of prey(w, u2, a.r)) hurt(o, "up", 0.7);
      return end();
    case "ring":
      say(w, u2, "fire");
      for (const o of prey(w, u2, a.r)) if (hyp(o.x - u2.x, o.z - u2.z) > a.r * HOLE) hurt(o, "slow", 1.6);
      return end();
    case "still":
      say(w, u2, "fire");
      for (const o of prey(w, u2, a.r)) if (a.early.has(o.id)) hurt(o, "stun", 0.9);
      return end();
    case "parry": {
      say(w, u2, "fire");
      if (a.to.alive && hyp(a.to.x - u2.x, a.to.z - u2.z) < 9) hurt(a.to, "stun", 0.8);
      return end();
    }
    case "pounce": {
      const k = Math.min(1, (a.t - a.dur) / 0.22);
      if (!a.fired) {
        a.fired = true;
        a.pads.push({ x: u2.x, z: u2.z, at: 0, hit: false });
      }
      const p = a.pads[0];
      u2.x = p.x + (a.x - p.x) * k;
      u2.z = p.z + (a.z - p.z) * k;
      if (k < 1) return true;
      say(w, u2, "fire", a.x, a.z);
      for (const o of prey(w, u2, a.r, a.x, a.z)) hurt(o, "up", 0.5);
      if (!a.hit.size) open(1.1);
      return end();
    }
    case "charge": {
      const v = 21 * TICK2, x = u2.x, z = u2.z;
      u2.x += sin(a.dir) * v;
      u2.z += cos(a.dir) * v;
      u2.dir = a.dir;
      u2.moving = true;
      if (!a.fired) {
        a.fired = true;
        say(w, u2, "fire");
      }
      for (const o of prey(w, u2, a.r + 0.3)) hurt(o, "up", 0.7);
      if (hyp(x - a.x, z - a.z) > a.far || a.t > a.dur + 0.6) {
        if (!a.hit.size) open(1.9);
        return end();
      }
      return true;
    }
  }
  return end();
}
__name(beast, "beast");
function parry(w, h) {
  for (const u2 of w.mon) {
    const a = u2.act;
    if (!a || a.m !== "parry" || !u2.alive || !h.alive || u2.stun > 0 || hyp(u2.x - h.x, u2.z - h.z) - u2.r > Math.max(h.range + 1.5, 5) || w.out(h)) continue;
    if (a.early.has(h.id)) return false;
    if (a.t < a.dur - PARRY) {
      a.early.add(h.id);
      say(w, u2, "early", h.x, h.z, h.id);
      return false;
    }
    say(w, u2, "parry", h.x, h.z, h.id);
    u2.act = null;
    u2.stun = Math.max(u2.stun, 2.1);
    u2.openT = 2.4;
    for (let i = 0; i < 3; i++) h.cds[i] = Math.max(0, h.cds[i] - 1.5);
    h.shield = Math.max(h.shield, 60 + h.lvl * 14);
    h.shT = Math.max(h.shT, 3);
    w.addAura(h, 4);
    return true;
  }
  return false;
}
__name(parry, "parry");
function watch(w) {
  w.mon.length = 0;
  for (const u2 of w.units) if (u2.act && u2.alive) w.mon.push(u2);
  for (const u2 of w.mon) {
    const a = u2.act;
    if (!a || a.m !== "still" || a.t < a.dur - STILL) continue;
    for (const o of w.heroes) if (o.alive && !a.early.has(o.id) && o.pushT <= 0 && hyp(o.x - o.px, o.z - o.pz) > 0.07 && hyp(o.x - u2.x, o.z - u2.z) < a.r) {
      a.early.add(o.id);
      say(w, u2, "early", o.x, o.z, o.id);
    }
  }
}
__name(watch, "watch");
function answer(w, h, wits) {
  for (const u2 of w.mon) {
    const a = u2.act;
    if (!a || !u2.alive || h.team === u2.team) continue;
    const dx = h.x - u2.x, dz = h.z - u2.z, d = hyp(dx, dz) || 1;
    if (d > 12 || a.t < 0.28 || Math.abs(sin(a.seed * 12.9898 + h.id * 78.233) * 43758.5453) % 1 > wits) continue;
    const nx = dx / d, nz = dz / d;
    switch (a.m) {
      case "slam":
        if (d < a.r + h.r + 0.3) return [u2.x + nx * (a.r + 2), u2.z + nz * (a.r + 2)];
        break;
      case "ring":
        if (d > a.r * HOLE - 0.7 && d < a.r + 2) return [u2.x + nx * a.r * HOLE * 0.55, u2.z + nz * a.r * HOLE * 0.55];
        break;
      case "pounce": {
        const ex = h.x - a.x, ez = h.z - a.z, e = hyp(ex, ez);
        if (e < a.r + h.r + 0.2) return e > 0.2 ? [h.x + ex / e * 3.4, h.z + ez / e * 3.4] : [h.x + nx * 3.4, h.z + nz * 3.4];
        break;
      }
      case "charge": {
        const s = dx * cos(a.dir) - dz * sin(a.dir), f = dx * sin(a.dir) + dz * cos(a.dir);
        if (f > -1 && f < a.far + 2 && Math.abs(s) < a.r + h.r + 0.4) {
          const k = s < 0 ? -1 : 1;
          return [h.x + cos(a.dir) * k * 3, h.z - sin(a.dir) * k * 3];
        }
        break;
      }
      case "rain":
        if (a.pads.some((p) => !p.hit && hyp(p.x - h.x, p.z - h.z) < a.r + h.r)) {
          const k = a.seed % 2 ? 1 : -1;
          return [h.x - nz * k * 3.2 + nx * 0.4, h.z + nx * k * 3.2 + nz * 0.4];
        }
        break;
      case "still":
        if (d < a.r + 0.5 && a.t > a.dur - STILL - 0.2) return "stay";
        break;
      case "parry":
        if (a.t > a.dur - PARRY + 0.12 && (a.to === h || d < 5)) parry(w, h);
        break;
    }
  }
  return null;
}
__name(answer, "answer");

// ../src/engine/world.ts
var TICK2 = 1 / 30;
var SPELLS = {
  flicker: { name: "Flash", cd: 110, text: "Teleporta 5,5 metros na dire\xE7\xE3o mirada." },
  retribution: { name: "Golpear", cd: 35, text: "Dano alto em monstro ou tropa perto e cura voc\xEA." },
  execute: { name: "Cooked", cd: 75, text: "Queima o her\xF3i mais ferido por perto por 4 s e corta a cura dele." },
  heal: { name: "Curar", cd: 95, text: "Cura voc\xEA e o aliado mais ferido, e acelera os dois." },
  ghost: { name: "Correria", cd: 85, text: "+40% de velocidade por 6 s, atravessando tropas." },
  barrier: { name: "Barreira", cd: 80, text: "Escudo forte por 2,5 s." },
  cleanse: { name: "Purificar", cd: 90, text: "Tira todo controle e deixa voc\xEA resistente por 3 s." },
  exhaust: { name: "Sono de Aula", cd: 85, text: "O inimigo mais perto fica 40% mais lento e bate 35% mais fraco por 3 s." }
};
var PAIR = { EXP: ["flicker", "execute"], Mid: ["flicker", "execute"], Gold: ["flicker", "heal"], Selva: ["flicker", "retribution"], Roamer: ["flicker", "exhaust"] };
var uid = 1;
var Unit = class {
  constructor(kind, team, x, z) {
    this.kind = kind;
    this.team = team;
    this.x = x;
    this.z = z;
    this.px = x;
    this.pz = z;
  }
  kind;
  team;
  x;
  z;
  static {
    __name(this, "Unit");
  }
  beat = 0;
  id = uid++;
  dir = 0;
  px;
  pz;
  hp = 1;
  max = 1;
  atk = 50;
  mods = [];
  inv = 0;
  root = 0;
  mute = 0;
  fear = 0;
  charm = 0;
  sleep = 0;
  sleepAt = 0;
  hex = 0;
  air = 0;
  ccBy = null;
  weak = 0;
  weakT = 0;
  shred = 0;
  shredT = 0;
  cutT = 0;
  numbT = 0;
  dots = [];
  marks = /* @__PURE__ */ new Map();
  hexed = 0;
  hexBy = -1;
  slam = 0;
  slamD = 0;
  slamBy = null;
  owner = null;
  ctx = null;
  pet = null;
  life = 0;
  life0 = 1;
  look = "";
  def = 0;
  range = 2;
  as = 1;
  ms = 0;
  r = 0.6;
  alive = true;
  cd = 0;
  wind = 0;
  tgt = null;
  stun = 0;
  slowT = 0;
  slowV = 0;
  shield = 0;
  shT = 0;
  stealth = 0;
  castT = 0;
  dash = null;
  /** jungle monsters: current move, time to the next, which one, and how long it stays open to extra damage */
  act = null;
  actCd = 2.2;
  actN = 0;
  openT = 0;
  seen = [true, true];
  bush = -1;
  reveal = 0;
  combat = 0;
  aggro = 0;
  lane = -1;
  tier = 0;
  wp = 0;
  sub = "";
  locked = false;
  home = [0, 0];
  hitBy = /* @__PURE__ */ new Map();
  heat = 0;
  heatId = 0;
  pushT = 0;
  pvx = 0;
  pvz = 0;
  moving = false;
  path = [];
  pi = 0;
  gx = 1e9;
  gz = 1e9;
  repath = 0;
};
var Hero2 = class extends Unit {
  constructor(def0, team, slot, spells, role = def0.role) {
    super("hero", team, 0, 0);
    this.def0 = def0;
    this.slot = slot;
    this.spells = spells;
    this.role = role;
    this.name = def0.name;
    this.pa = { ...PASSIVES[def0.id] };
    this.tune = TUNE[def0.id] ?? 1;
    this.r = 0.8;
  }
  def0;
  slot;
  spells;
  role;
  static {
    __name(this, "Hero");
  }
  lvl = 1;
  xp = 0;
  gold = 500;
  earned = 500;
  aura = 100;
  kills = 0;
  deaths = 0;
  assists = 0;
  streak = 0;
  multi = 0;
  multiT = 0;
  items = [];
  cds = [0, 0, 0, 0];
  ranks = [0, 0, 0, 0];
  pts = 1;
  re = [null, null, null, null];
  spellCds = [0, 0];
  useCd = {};
  rules = /* @__PURE__ */ new Set();
  icd = {};
  regenT = 0;
  regenV = 0;
  elixir = 0;
  wardCd = 0;
  wards = 2;
  pad = { x: 0, z: 0, t: 0, look: "" };
  hist = [];
  ten = 0;
  bladeT = 0;
  zapN = 0;
  trio = 0;
  trioId = 0;
  pactN = 0;
  aimT = 0;
  /** the six items it is after, in order */
  build = [];
  atkMove = false;
  stop = false;
  auto = false;
  recall = 0;
  respawn = 0;
  hyper = 0;
  double = 0;
  combo = 0;
  pow = 0;
  crit = 0;
  cdr = 0;
  ls = 0;
  pen = 0;
  hpr = 0;
  dmgDone = 0;
  skillDmg = 0;
  dmgTaken = 0;
  turretDmg = 0;
  healed = 0;
  /** pause between jumps, belt underfoot (-1 none), trampoline a bot is heading for; time hidden in grass, first strike ready, pause between those */
  hopCd = 0;
  belt = -1;
  via = -1;
  ambT = 0;
  amb = 0;
  ambCd = 0;
  mx = 0;
  mz = 0;
  hold = false;
  wish = null;
  chase = false;
  bot = true;
  name;
  /** who is playing it online */
  nick = "";
  tune;
  first = "near";
  lastHero = null;
  /** passive: rules, stacks, timer, stored value, attack counter, target, hits on it, charged hits */
  pa;
  pn = 0;
  pt = 0;
  pv = 0;
  pc = 0;
  pid = 0;
  pk = 0;
  ph = 0;
  lx0 = 0;
  lz0 = 0;
  size = 1;
  get clan() {
    return this.def0.clan;
  }
};
var BASE = {
  EXP: { hp: 1300, hpl: 128, atk: 62, atkl: 6.2, def: 24, defl: 2.6, as: 0.92, ms: 5.05 },
  Mid: { hp: 1010, hpl: 94, atk: 52, atkl: 3.6, def: 15, defl: 1.7, as: 0.82, ms: 4.85 },
  Gold: { hp: 990, hpl: 90, atk: 58, atkl: 6.4, def: 14, defl: 1.6, as: 0.92, ms: 4.85 },
  Selva: { hp: 1130, hpl: 108, atk: 64, atkl: 6.4, def: 19, defl: 2.1, as: 0.95, ms: 5.25 },
  Roamer: { hp: 1480, hpl: 150, atk: 52, atkl: 4.2, def: 30, defl: 3.1, as: 0.82, ms: 5 }
};
var need = /* @__PURE__ */ __name((l) => 95 + l * 62, "need");
var MAXR = [4, 4, 4, 3];
var rankAt = /* @__PURE__ */ __name((i, r) => i === 3 ? 5 + r * 4 : 1 + r * 2, "rankAt");
var DAY = 150;
var NIGHT = 120;
var FADE = 14;
var nightAt = /* @__PURE__ */ __name((t) => {
  const p = t % (DAY + NIGHT), s = /* @__PURE__ */ __name((v) => {
    v = Math.max(0, Math.min(1, v));
    return v * v * (3 - 2 * v);
  }, "s");
  return p < DAY ? t > DAY ? 1 - s(p / FADE) : 0 : s((p - DAY) / FADE);
}, "nightAt");
var SX = new Float64Array(256);
var SZ = new Float64Array(256);
var SR = new Float64Array(256);
var SW = new Uint8Array(256);
var SL = [];
var dist = /* @__PURE__ */ __name((a, b) => hyp(a.x - b.x, a.z - b.z), "dist");
var current = null;
var World = class {
  static {
    __name(this, "World");
  }
  /** seconds left of the power cut, and when the next one comes */
  lights = 0;
  lightAt = 200;
  ghosts = ghosts();
  /** monsters in the middle of a move */
  mon = [];
  t = 0;
  tick = 0;
  units = [];
  heroes = [];
  towers = [];
  cores = [];
  shots = [];
  zones = [];
  ev = [];
  over = -1;
  score = [0, 0];
  R;
  wave = 0;
  nextWave = 3;
  first = false;
  boss = null;
  bossAt = 75;
  bossKind = "turtle";
  camps;
  night = 0;
  quiet = false;
  sid = 1;
  salt = 0;
  dark = 0;
  walls = [];
  traps = [];
  ties = [];
  later = [];
  sim = new Caster(this);
  spawnQ = [];
  constructor(picks, seed = 1) {
    if (current) current.next = uid;
    current = this;
    uid = 1;
    setMaze(0);
    this.R = rng(seed);
    this.salt = Math.floor(this.R() * 1e6);
    const n2 = [0, 0];
    for (const p of picks) {
      const d = HERO[p.id], h = new Hero2(d, p.team, n2[p.team]++, p.spells ?? [...PAIR[p.role ?? d.role]], p.role ?? d.role);
      this.place(h);
      this.stats(h);
      h.hp = h.max;
      {
        const n3 = Math.floor(this.R() * 3);
        h.build = p.build?.length ? [...p.build] : BUILDS[h.role][n3];
      }
      this.heroes.push(h);
      this.units.push(h);
    }
    for (const [team, lane, tier, [x, z]] of TOWERS) {
      const u2 = new Unit("tower", team, x, z);
      u2.lane = lane;
      u2.tier = tier;
      u2.max = u2.hp = [0, 2700, 3200, 3700][tier];
      u2.atk = [0, 235, 290, 345][tier];
      u2.def = 28;
      u2.range = 8.4;
      u2.as = 0.85;
      u2.r = 1.7;
      u2.locked = tier > 1;
      this.towers.push(u2);
      this.units.push(u2);
    }
    CORE.forEach(([x, z], i) => {
      const u2 = new Unit("core", i, x, z);
      u2.max = u2.hp = 5500;
      u2.def = 25;
      u2.atk = 380;
      u2.range = 9;
      u2.as = 0.8;
      u2.r = 3;
      u2.locked = true;
      this.cores.push(u2);
      this.units.push(u2);
    });
    this.camps = CAMPS.map(([kind, p, side]) => ({ kind, p, side, at: 5, u: null }));
  }
  place(h) {
    const [x, z] = SPAWN[h.team], a = h.slot * 1.257;
    const p = sin(a) * 2.6, q = cos(a) * 2.6;
    h.x = h.px = x + (h.team ? q : p);
    h.z = h.pz = z + (h.team ? p : q);
    h.dir = h.team ? -0.785 : 2.356;
  }
  uid() {
    return this.sid++;
  }
  next = 0;
  maze = 0;
  /** Several matches can share this program on the server: puts this one's counters and maze in place. Call before anything that changes the match. */
  enter() {
    if (current !== this) {
      if (current) {
        current.next = uid;
      }
      current = this;
      if (this.next) uid = this.next;
      setMaze(this.maze);
    }
  }
  /** Recomputes everything that comes from role, level, items and buffs. */
  stats(h) {
    const b = BASE[h.role], s = h.def0.baseStats, sum2 = s.power + s.speed + s.defense, p = s.power / sum2 * 3 - 1, sp = s.speed / sum2 * 3 - 1, d = s.defense / sum2 * 3 - 1, l = h.lvl - 1, k = h.tune, old = h.max;
    let atk = 0, pow = 0, hp = 0, def = 0, as = 0, ms = 0;
    h.crit = h.clan === "Banditini" ? 0.1 : 0;
    h.cdr = h.clan === "Drinkellini" ? 0.1 : 0;
    h.ls = 0;
    h.pen = 0;
    h.hpr = 0;
    h.rules.clear();
    const g2 = gains(h, this.night);
    h.size = 1 + g2.size;
    h.r = 0.8 * (1 + g2.size * 0.5);
    h.cdr += g2.cdr;
    h.ls += g2.ls;
    as += g2.as;
    ms += g2.ms;
    pow += g2.pow;
    def += g2.def;
    atk += flat(h);
    for (const i of h.items) {
      const t = ITEMS[i];
      atk += t.atk ?? 0;
      pow += t.pow ?? 0;
      hp += t.hp ?? 0;
      def += t.def ?? 0;
      as += t.as ?? 0;
      ms += t.ms ?? 0;
      h.crit += t.crit ?? 0;
      h.cdr += t.cdr ?? 0;
      h.ls += t.ls ?? 0;
      h.pen += t.pen ?? 0;
      h.hpr += t.regen ?? 0;
      if (t.rule) h.rules.add(t.rule);
    }
    if (h.elixir > 0) {
      atk += 25;
      pow += 25;
      hp += 250;
    }
    if (h.hyper > 0) h.cdr += 0.12;
    h.cdr = Math.min(0.45, h.cdr);
    h.pen = Math.min(0.55, h.pen);
    h.crit = Math.min(1, h.crit);
    h.max = Math.round((b.hp + b.hpl * l) * (1 + d * 0.16) * (0.5 + k * 0.5) * (1 + g2.hp) + hp);
    h.atk = (b.atk + b.atkl * l) * (1 + p * 0.16) * (1 + g2.atk) + atk;
    h.pow = (atk * 0.8 + pow + hp * 0.06 + def * 0.55) * (h.rules.has("amp") ? 1.25 : 1);
    h.def = (b.def + b.defl * l) * (1 + d * 0.2) + def;
    h.as = Math.min(2.6, b.as * (1 + l * 0.018 + as));
    h.ms = b.ms * (1 + sp * 0.1) + ms;
    h.range = (h.def0.ranged ? 6.6 : 2.5) + g2.range + g2.size * 0.5;
    if (old > 1) h.hp = Math.max(1, h.hp + Math.max(0, h.max - old));
    h.hp = Math.min(h.hp, h.max);
  }
  say(text, team, id = 0, big = false) {
    if (!this.quiet) this.ev.push({ t: "call", text, team, id, big });
  }
  hostile(a, b) {
    return a.team !== b.team && b.alive && !b.locked && b.inv <= 0;
  }
  /** Cannot act at all */
  out(u2) {
    return u2.stun > 0 || u2.sleep > 0 || u2.fear > 0 || u2.charm > 0;
  }
  canSee(team, u2) {
    return team > 1 || u2.team === team || u2.seen[team];
  }
  enemies(u2, r, x = u2.x, z = u2.z) {
    return this.units.filter((o) => o.team !== u2.team && o.alive && !o.locked && hyp(o.x - x, o.z - z) < r + o.r && !(u2.team === 2 && o.team === 2));
  }
  speed(u2) {
    let v = u2.ms * Math.max(0.05, 1 + sum(u2, "ms")) * (1 - (u2.slowT > 0 ? u2.slowV : 0)) * (u2.hex > 0 ? 0.55 : 1);
    if (u2 instanceof Hero2) {
      if (u2.clan === "Oceanini" && inRiver(u2.x, u2.z)) v *= 1.18;
      if (u2.clan === "Banditini" && this.night > 0.5) v *= 1.08;
      v += quick(u2);
      if (u2.combat <= 0) v *= u2.rules.has("roam") ? 1.15 : 1.06;
    }
    return v;
  }
  defOf(u2) {
    return Math.max(0, u2.def + sum(u2, "def") - (u2.shredT > 0 ? u2.shred : 0));
  }
  reach(u2) {
    return u2.range + sum(u2, "range");
  }
  heal(u2, n2, show = true) {
    if (!u2.alive) return;
    if (u2.cutT > 0) n2 *= 0.6;
    const b = u2.hp;
    u2.hp = Math.min(u2.max, u2.hp + n2);
    if (u2 instanceof Hero2) u2.healed += u2.hp - b;
    if (show && u2.hp - b > 12) this.ev.push({ t: "heal", id: u2.id, n: Math.round(u2.hp - b) });
  }
  hurt(src, t, raw, skill = false, crit2 = false, quietly = false) {
    if (!t.alive || t.locked || this.over >= 0 || t.inv > 0) return 0;
    const h = src instanceof Hero2 ? src : src?.owner ?? null, building = t.kind === "tower" || t.kind === "core";
    if (building && (skill || src?.kind === "pet")) return 0;
    if (skill && h && t.act?.m === "parry" && src === h && t.act.t >= t.act.dur - 0.55) parry(this, h);
    if (src && src.weakT > 0) raw *= 1 - src.weak;
    if (h && src === h && h.amb > 0 && !quietly) raw *= strikeOut(this, h, t);
    if (h) {
      raw *= (1 + Math.min(0.16, Math.max(0, h.aura - 100) / 100 * (h.clan === "Cosmicini" ? 0.013 : 0.01))) * h.tune * (1 + h.pactN);
      if (h.clan === "Animalini") raw *= 1 + Math.min(0.09, 0.03 * this.heroes.filter((a) => a !== h && a.team === h.team && a.alive && dist(a, h) < 10).length);
      if (h.double > 0 && !skill) raw *= 1.12;
      raw = deal(this, h, t, raw, skill);
      if (building) {
        if (h.clan === "Bombardini") raw *= 1.2;
        if (!this.units.some((m) => m.team === h.team && m.alive && (m.kind === "minion" || m.kind === "boss") && dist(m, t) < 11)) raw *= 0.3;
      }
      if (t.kind === "minion") raw *= skill ? 0.9 : 1.25;
      if (t.kind === "camp" || t.kind === "boss") raw *= (t.openT > 0 ? 1.35 : 1) * (h.role === "Selva" ? 1.3 : 1) * (h.rules.has("jungle") ? 1.2 : 1);
      if (h.rules.size && !building) {
        if (h.rules.has("giant") && t.max > h.max) raw *= 1 + Math.min(0.18, (t.max / h.max - 1) * 0.35);
        if (h.rules.has("first") && t.hp > t.max * 0.8) raw *= 1.15;
        if (h.rules.has("cut")) t.cutT = 3;
      }
      if (t.hexed > this.t && t.hexBy === h.team) raw *= 1.1;
    }
    if (src && (src.kind === "tower" || src.kind === "core") && (t.kind === "minion" || t.kind === "pet")) raw = Math.max(raw, t.max * 0.36);
    if (t instanceof Hero2 && src && !quietly) {
      raw = take(this, src, t, raw, skill);
      if (raw < 0) {
        this.ev.push({ t: "miss", id: t.id });
        src.combat = 4;
        return 0;
      }
    }
    let tank = 1;
    for (const m of t.mods) if (m.m.tank) tank *= 1 - m.m.tank;
    if (t instanceof Hero2 && !skill && src && src.kind !== "tower" && src.kind !== "core" && t.rules.has("soak")) tank *= 0.87;
    const df = this.defOf(t) * (1 - (h?.pen ?? 0));
    let n2 = raw * 100 / (100 + df) * Math.max(0.25, tank);
    const dealt = Math.min(n2, t.hp + t.shield);
    if (t.shield > 0) {
      const a = Math.min(t.shield, n2);
      t.shield -= a;
      n2 -= a;
    }
    t.hp -= n2;
    if (!quietly && t.sleep > 0 && this.t > t.sleepAt) t.sleep = 0;
    if (h && t.kind === "hero" && t.alive && t.hp > 0 && t.hp < t.max * 0.06 && h.rules.has("end")) t.hp = 0;
    if (src) {
      if (!quietly) {
        src.combat = 4;
        src.reveal = 1.4;
        if (src.stealth > 0) src.stealth = 0;
      }
      if (h) {
        h.combat = 4;
        if (t.kind === "hero") {
          h.dmgDone += dealt;
          h.aggro = 2.5;
          t.hitBy.set(h.id, this.t);
          if (skill) h.skillDmg += dealt;
        } else if (building) h.turretDmg += dealt;
        else t.hitBy.set(h.id, this.t);
        const ls = h.ls + sum(h, "steal");
        if (ls && !building && !quietly) this.heal(h, dealt * ls * (skill ? 0.4 : 1), false);
      }
      this.ev.push({ t: "hit", id: t.id, src: src.id, x: t.x, z: t.z, n: Math.round(dealt), crit: crit2, skill });
    }
    if (!quietly && src && src !== t && src.kind !== "tower" && src.kind !== "core" && src.alive) {
      const rf = sum(t, "reflect");
      if (rf) this.hurt(t, src, dealt * rf, true, false, true);
      if (!skill && t instanceof Hero2 && t.rules.has("thorns") && src.kind === "hero") {
        this.hurt(t, src, 18 + this.defOf(t) * 0.18, true, false, true);
        src.cutT = 3;
      }
    }
    if (t instanceof Hero2 && t.hp > 0 && t.hp < t.max * 0.3 && t.rules.has("save") && !(t.icd.save > this.t)) {
      t.icd.save = this.t + 60;
      t.shield = Math.max(t.shield, 250 + t.lvl * 28);
      t.shT = 4;
      this.ev.push({ t: "use", id: t.id, item: "save", x: t.x, z: t.z });
    }
    if (t instanceof Hero2 && !quietly) hurtBy(this, src, t, dealt, skill);
    if (t instanceof Hero2 && t.hp <= 0) {
      const u2 = t.mods.find((m) => m.m.undying);
      if (u2) {
        if (u2.m.rise) {
          t.mods.splice(t.mods.indexOf(u2), 1);
          this.rise(t, 0.5);
        } else t.hp = 1;
      } else if (t.rules.has("rise") && !(t.icd.rise > this.t)) {
        t.icd.rise = this.t + 240;
        this.rise(t, 0.45);
      } else saved(this, t);
    }
    t.combat = 4;
    if (t instanceof Hero2) {
      t.dmgTaken += dealt;
      if (t.recall > 0) t.recall = 0;
      if (t.regenT > 0 && h) t.regenT = 0;
    }
    if ((t.kind === "camp" || t.kind === "boss" && t.team === 2) && src && src.team !== 2) t.tgt = t.tgt?.alive ? t.tgt : src;
    if (t.hp <= 0) this.die(t, src?.owner ?? src);
    return dealt;
  }
  /** Falls, lies there for a moment and gets back up */
  rise(h, k) {
    h.hp = 1;
    h.stun = 1.6;
    h.inv = 1.6;
    h.dots = [];
    h.dash = null;
    this.ev.push({ t: "use", id: h.id, item: "rise", x: h.x, z: h.z });
    this.later.push({ at: this.t + 1.5, f: /* @__PURE__ */ __name(() => {
      if (h.alive) h.hp = Math.max(h.hp, h.max * k);
    }, "f") });
  }
  /** Item effects that trigger on skill damage */
  procs(h, t, c) {
    const r = h.rules;
    if (!r.size || !t.alive) return;
    if (r.has("burn") && !t.dots.some((d) => d.item && d.src === h && d.t > 1.5)) t.dots.push({ v: Math.min(t.kind === "hero" ? 1e4 : 70, t.max * 0.04) / 3, t: 3, src: h, item: true });
    if (r.has("chill") && t.kind !== "boss") {
      t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, 0.25);
      t.slowT = Math.max(t.slowT, 1);
    }
    if (r.has("mage") && !(h.icd.mage > this.t)) {
      h.icd.mage = this.t + 8;
      for (const o of this.enemies(h, 2.4, t.x, t.z)) this.hurt(h, o, 45 + h.pow * 0.35, true);
      this.ev.push({ t: "boom", x: t.x, z: t.z, r: 2.4, id: h.id, ult: false, look: "magic", shape: "circ", dir: 0, ang: 0, len: 0, anim: "ring", size: 1 });
    }
    void c;
  }
  gain(h, gold, xp) {
    h.gold += gold;
    h.earned += gold;
    if (gold >= 20) this.ev.push({ t: "gold", id: h.id, n: Math.round(gold) });
    const avg = this.heroes.reduce((s, o) => s + o.lvl, 0) / this.heroes.length;
    h.xp += xp * (h.lvl < avg - 1 ? 1.35 : 1);
    while (h.lvl < 15 && h.xp >= need(h.lvl)) {
      h.xp -= need(h.lvl);
      h.lvl++;
      h.pts++;
      this.stats(h);
      if (h.bot || h.auto) this.autoUp(h);
      this.ev.push({ t: "lvl", id: h.id });
    }
  }
  addAura(h, n2) {
    h.aura = Math.max(0, Math.round(h.aura + n2 * (n2 > 0 && h.clan === "Cosmicini" ? 1.3 : 1)));
  }
  die(t, src) {
    t.alive = false;
    t.hp = 0;
    t.shield = 0;
    t.dash = null;
    t.mods = [];
    t.dots = [];
    t.marks.clear();
    t.stun = t.sleep = t.fear = t.charm = t.hex = t.root = t.mute = t.air = t.weakT = t.shredT = 0;
    let k = src instanceof Hero2 ? src : null;
    if (!k && t.kind === "hero") {
      let best = -1;
      for (const [id, at] of t.hitBy) if (this.t - at < 8 && at > best) {
        best = at;
        k = this.heroes.find((h) => h.id === id) ?? k;
      }
    }
    this.ev.push({ t: "die", id: t.id, by: (k ?? src)?.id ?? 0 });
    const foe = 1 - t.team;
    if (t.kind === "pet") {
      if (t.pet?.boom && t.ctx && t.ctx.h.alive) this.sim.run(t.pet.boom, { ...t.ctx, bx: t.x, bz: t.z });
      return;
    }
    if (k && t.kind === "camp" && k.rules.has("jungle")) this.heal(k, 60 + k.lvl * 8, false);
    feast(this, t);
    if (k) lastHit(this, k);
    if (k && k.clan === "Foodini") this.heal(k, k.max * 0.04);
    if (t instanceof Hero2) {
      died(this, t);
      t.deaths++;
      t.multi = 0;
      t.respawn = Math.min(18, 3 + t.lvl * 0.6 + this.t / 60 * 0.5);
      const loss = Math.min(60, 20 + t.streak * 10), was = t.streak;
      this.addAura(t, -loss);
      t.streak = 0;
      t.recall = t.regenT = 0;
      t.re = [null, null, null, null];
      t.wish = null;
      t.mx = t.mz = 0;
      this.score[foe]++;
      if (k) {
        k.kills++;
        k.streak++;
        k.multi = k.multiT > 0 ? k.multi + 1 : 1;
        k.multiT = 11;
        const lead = Math.max(-1, Math.min(1, (t.earned - k.earned) / 3500)), g2 = 200 + Math.min(5, was) * 55 + lead * 70 + (this.first ? 0 : 100);
        takedown(this, k);
        this.gain(k, g2 * (1 + (k.pa.bounty ?? 0)), 55 + t.lvl * 24 * (1 + Math.max(-0.4, Math.min(0.6, (t.lvl - k.lvl) * 0.15))));
        this.addAura(k, 40 + loss * 0.5);
        for (const a of this.heroes) if (a !== k && a.team === k.team && (t.hitBy.has(a.id) && this.t - t.hitBy.get(a.id) < 8 || a.alive && dist(a, t) < 11)) {
          a.assists++;
          takedown(this, a);
          this.gain(a, 85, 30 + t.lvl * 13);
          this.addAura(a, 14);
        }
        const m = k.multi, txt = !this.first ? "PRIMEIRO COOKED!" : m >= 5 ? "SAVAGE!" : m === 4 ? "MANIAC!" : m === 3 ? "TRIPLE RIZZ!" : m === 2 ? "DOUBLE DELULU!" : was >= 3 ? "RATIO'D!" : k.streak === 5 ? "SIGMA MODE!" : k.streak >= 8 ? "AURA INFINITA!" : "";
        this.first = true;
        if (txt) this.say(txt, k.team, k.id, m >= 3);
        this.ev.push({ t: "feed", a: k.id, b: t.id, text: "" });
      } else this.ev.push({ t: "feed", a: src?.id ?? 0, b: t.id, text: "torre" });
      t.hitBy.clear();
      if (this.heroes.every((h) => h.team !== t.team || !h.alive)) this.say("TIME TODO COOKED!", foe, 0, true);
    } else if (t.kind === "minion") {
      const base2 = t.sub === "siege" ? 92 : t.sub === "ranged" ? 60 : 68, near4 = this.heroes.filter((h) => h.team === foe && h.alive && dist(h, t) < 13);
      if (k && !near4.includes(k)) near4.push(k);
      const share = near4.length ? (1 + (near4.length - 1) * 0.3) / near4.length : 0;
      for (const h of near4) this.gain(h, base2 * (1 + this.t / 1500) * (h === k ? 1 : 0.62) * (h.role === "Roamer" && near4.length > 1 ? 0.5 : 1) * (near4.length > 2 ? 0.8 : 1), (t.sub === "siege" ? 44 : 27) * share);
    } else if (t.kind === "camp") {
      const c = this.camps.find((c2) => c2.u === t);
      c.u = null;
      c.at = this.t + (c.kind === "small" ? 35 : 50);
      if (k) {
        const big = c.kind !== "small";
        this.gain(k, (big ? 95 : 68) * (1 + this.t / 1500), (big ? 105 : 78) * (k.role === "Selva" ? 1.1 : 0.8));
        if (c.kind === "hyper") k.hyper = 70;
        if (c.kind === "double") k.double = 70;
        if (big) {
          this.addAura(k, 6);
          this.stats(k);
        }
      }
    } else if (t.kind === "boss") {
      if (t === this.boss) {
        const w = k?.team ?? (src && src.team < 2 ? src.team : 0);
        this.boss = null;
        if (this.bossKind === "turtle") {
          this.say("SIGMA CRAB ABATIDO!", w, k?.id, true);
          for (const h of this.heroes) if (h.team === w) {
            this.gain(h, 110, 70);
            this.addAura(h, 30);
            if (h.alive) {
              h.shield = Math.max(h.shield, 260 + h.lvl * 25);
              h.shT = 25;
            }
          }
          this.bossAt = this.t + 70;
          if (this.bossAt > 290) {
            this.bossAt = Math.max(320, this.t + 45);
            this.bossKind = "lord";
          }
        } else {
          this.say("GIGACHAD TITAN DO SEU LADO!", w, k?.id, true);
          for (const h of this.heroes) if (h.team === w) {
            this.gain(h, 90, 60);
            this.addAura(h, 40);
          }
          this.bossAt = this.t + 90;
          this.spawnQ.push({ at: this.t + 4, f: /* @__PURE__ */ __name(() => this.march(w), "f") });
        }
      }
    } else if (t.kind === "tower") {
      for (const h of this.heroes) if (h.team === foe) {
        this.gain(h, 110 + t.tier * 15, 30);
        this.addAura(h, 10);
      }
      if (k) this.gain(k, 110, 0);
      this.say("TORRE COOKED!", foe, k?.id ?? 0);
      this.ev.push({ t: "feed", a: k?.id ?? src?.id ?? 0, b: t.id, text: "torre" });
      const nx = this.towers.find((o) => o.team === t.team && o.lane === t.lane && o.tier === t.tier + 1);
      if (nx) nx.locked = false;
      else this.cores[t.team].locked = false;
    } else if (t.kind === "core") {
      this.over = foe;
      this.ev.push({ t: "over", team: foe });
    }
  }
  weakest(team) {
    let b = 1, v = 1e9;
    for (let l = 0; l < 3; l++) {
      const s = this.towers.filter((o) => o.team === team && o.lane === l && o.alive).reduce((s2, o) => s2 + o.hp + 1500, 0) + (l === 1 ? -1 : 0);
      if (s < v) {
        v = s;
        b = l;
      }
    }
    return b;
  }
  march(team) {
    const m = this.minion(team, this.weakest(1 - team), "lord");
    m.kind = "boss";
    m.r = 1.7;
  }
  minion(team, lane, sub) {
    const p = PATHS[lane], s = team ? p[p.length - 1] : p[0], u2 = new Unit("minion", team, s[0] + (this.R() - 0.5) * 3, s[1] + (this.R() - 0.5) * 3), g2 = this.t / 60, sup = !this.towers.some((o) => o.team !== team && o.lane === lane && o.tier === 3 && o.alive) ? 1.45 : 1;
    u2.lane = lane;
    u2.sub = sub;
    u2.beat = this.tick;
    u2.ms = 3.7;
    u2.r = 0.5;
    if (sub === "melee") {
      u2.max = 430 + g2 * 48;
      u2.atk = 24 + g2 * 3.2;
      u2.range = 1.5;
    } else if (sub === "ranged") {
      u2.max = 300 + g2 * 34;
      u2.atk = 32 + g2 * 4;
      u2.range = 6;
    } else if (sub === "siege") {
      u2.max = 800 + g2 * 80;
      u2.atk = 46 + g2 * 5.5;
      u2.range = 6.6;
      u2.r = 0.7;
    } else {
      u2.max = 5200 + g2 * 260;
      u2.atk = 210 + g2 * 10;
      u2.range = 4.2;
      u2.ms = 3.4;
      u2.def = 45;
    }
    u2.max *= sup;
    u2.atk *= sup;
    u2.hp = u2.max;
    u2.as = 0.9;
    this.units.push(u2);
    return u2;
  }
  spawns() {
    if (this.t >= this.nextWave) {
      this.wave++;
      this.nextWave += 20;
      for (let l = 0; l < 3; l++) for (const tm of [0, 1]) ["melee", "melee", "melee", "ranged", ...this.wave % 3 === 0 ? ["siege"] : []].forEach((s, i) => this.spawnQ.push({ at: this.t + i * 0.55, f: /* @__PURE__ */ __name(() => this.minion(tm, l, s), "f") }));
    }
    for (let i = this.spawnQ.length - 1; i >= 0; i--) if (this.spawnQ[i].at <= this.t) {
      const s = this.spawnQ.splice(i, 1)[0];
      s.f();
    }
    const g2 = this.t / 60;
    for (const c of this.camps) if (!c.u && this.t >= c.at) {
      const u2 = new Unit("camp", 2, c.p[0], c.p[1]), big = c.kind !== "small";
      u2.sub = c.kind;
      u2.max = u2.hp = (big ? 1150 : 780) + g2 * (big ? 130 : 90);
      u2.atk = (big ? 62 : 46) + g2 * 6;
      u2.range = 2.4;
      u2.as = 0.8;
      u2.ms = 5;
      u2.r = big ? 1.1 : 0.9;
      u2.home = c.p;
      u2.dir = c.side ? 2.4 : -0.8;
      this.units.push(u2);
      c.u = u2;
    }
    if (!this.boss && this.t >= this.bossAt) {
      const lord = this.bossKind === "lord", p = lord ? PIT.lord : PIT.turtle, u2 = new Unit("boss", 2, p[0], p[1]);
      u2.sub = this.bossKind;
      u2.max = u2.hp = lord ? 7600 + g2 * 330 : 3600 + g2 * 420;
      u2.atk = lord ? 230 : 130 + g2 * 8;
      u2.range = 4;
      u2.as = 0.75;
      u2.ms = 4.5;
      u2.r = 2.2;
      u2.def = 30;
      u2.home = p;
      u2.dir = -0.785;
      this.units.push(u2);
      this.boss = u2;
      this.say(lord ? "GIGACHAD TITAN CHEGOU" : "SIGMA CRAB NO RIO", 2);
    }
  }
  /** How far a hero sees now */
  sight() {
    return (15 - this.night * 4.5) * (this.lights > 0 ? 0.68 : 1);
  }
  vision() {
    const br = this.sight();
    for (const u2 of this.units) {
      if (!u2.alive) continue;
      u2.bush = u2.kind === "hero" || u2.kind === "minion" ? BUSHES.findIndex((b) => hyp(u2.x - b[0], u2.z - b[1]) < b[2]) : -1;
    }
    for (const u2 of this.units) {
      if (u2.kind === "tower" || u2.kind === "core" || !u2.alive) continue;
      for (const tm of [0, 1]) {
        if (u2.team === tm) {
          u2.seen[tm] = true;
          continue;
        }
        let s = false;
        for (const v of this.units) {
          if (v.team !== tm || !v.alive) continue;
          const d = dist(u2, v), vr = v.kind === "hero" ? br : v.kind === "minion" ? br * 0.6 : v.kind === "pet" ? v.sub === "ward" ? 9 : 6 : 13;
          if (d > vr) continue;
          if (u2.stealth > 0 && u2.reveal <= 0 && !(v.kind === "tower" && d < 6)) continue;
          if (u2.bush >= 0 && u2.reveal <= 0 && v.bush !== u2.bush && d > 2.2) continue;
          s = true;
          break;
        }
        u2.seen[tm] = s;
      }
    }
  }
  /** Damage of a skill right now: rank, level, items */
  scale(h, sk2, rank = 1) {
    const r = Math.max(1, rank) - 1;
    if (!sk2.dmg) return 0;
    return sk2.ult ? sk2.dmg * (0.62 + 0.24 * r + h.lvl * 0.01) + (h.pow * 1.15 + Math.max(0, h.atk - 50) * 0.4) * sk2.dmg / 650 : sk2.dmg * (0.6 + 0.2 * r + h.lvl * 0.014) + (h.pow * 0.6 + Math.max(0, h.atk - 50) * 0.22) * sk2.dmg / 260;
  }
  cool(h, i) {
    const r = Math.max(1, h.ranks[i]) - 1;
    return h.def0.kit[i].cd * (1 - h.cdr) * (1 - r * (i === 3 ? 0.13 : 0.06));
  }
  skillOpen(h, i) {
    return h.ranks[i] > 0;
  }
  canUp(h, i) {
    return h.pts > 0 && h.ranks[i] < MAXR[i] && h.lvl >= rankAt(i, h.ranks[i]);
  }
  up(h, i) {
    if (!this.canUp(h, i)) return false;
    h.ranks[i]++;
    h.pts--;
    return true;
  }
  autoUp(h) {
    let g2 = 0;
    while (h.pts > 0 && g2++ < 20) {
      if (this.up(h, 3)) continue;
      const none = [0, 1, 2].find((i) => !h.ranks[i] && this.canUp(h, i));
      if (none !== void 0) {
        this.up(h, none);
        continue;
      }
      if (![0, 1, 2].some((i) => this.up(h, i))) break;
    }
  }
  ready(h, i) {
    return h.alive && (h.cds[i] <= 0 || !!h.re[i]) && h.ranks[i] > 0 && !this.out(h) && h.mute <= 0 && h.hex <= 0 && !h.dash && h.castT <= 0 && !(h.root > 0 && h.def0.kit[i].ops.some((o) => o.k === "dash"));
  }
  /** Enemy a locked skill would take: the one nearest the aim that is in reach */
  lock(h, far, x, z) {
    let b = null, v = 1e9;
    for (const u2 of this.units) {
      if (!this.hostile(h, u2) || u2.kind === "tower" || u2.kind === "core" || !this.canSee(h.team, u2) || dist(h, u2) - u2.r > far + 0.6) continue;
      const d = hyp(u2.x - x, u2.z - z) - (u2.kind === "hero" ? 4 : 0);
      if (d < v) {
        v = d;
        b = u2;
      }
    }
    return b;
  }
  cast(h, i, tx, tz) {
    if (!this.ready(h, i) || this.over >= 0) return false;
    const sk2 = h.def0.kit[i], re = h.re[i];
    let dx = tx - h.x, dz = tz - h.z, d = hyp(dx, dz);
    let foe = null;
    if (sk2.aim === "foe") {
      foe = this.lock(h, sk2.far, tx, tz);
      if (!foe) return false;
      dx = foe.x - h.x;
      dz = foe.z - h.z;
      d = hyp(dx, dz);
    }
    if (d < 0.01) {
      dx = sin(h.dir);
      dz = cos(h.dir);
      d = 1;
    }
    const ux = dx / d, uz = dz / d, reach = sk2.far ? Math.min(d, sk2.far) : 0, dir = atan2(ux, uz), c = { h, i, sk: sk2, dmg: this.scale(h, sk2, h.ranks[i]), ult: sk2.ult, dir, ox: h.x, oz: h.z, ax: h.x + ux * reach, az: h.z + uz * reach, foe };
    if (re) {
      re.n--;
      if (re.n <= 0) h.re[i] = null;
      else re.t = sk2.re.win;
    } else {
      h.cds[i] = this.cool(h, i);
      if (sk2.re) h.re[i] = { t: sk2.re.win, n: sk2.re.n, c };
      if (i === 3 && h.rules.has("ult")) h.cds[3] *= 0.8;
    }
    h.recall = 0;
    h.wind = 0;
    if (h.rules.has("blade")) h.bladeT = 6;
    const quiet = sk2.aim === "self";
    if (!quiet) h.dir = dir;
    if (!sk2.ops.some((o) => o.k === "self" && o.stealth)) {
      h.stealth = 0;
      if (sk2.dmg) h.reveal = 1.4;
    }
    const act = sk2.ops[0].k;
    h.castT = act === "dash" || act === "self" || sk2.pose === "dash" || sk2.pose === "jump" ? 0 : sk2.ult ? 0.28 : 0.16;
    this.ev.push({ t: "cast", id: h.id, i, x: c.ax, z: c.az, again: !!re });
    this.sim.run(re && sk2.re.ops ? sk2.re.ops : sk2.ops, c);
    casted(this, h, !!re, () => {
      if (sk2.ops.some((o) => o.k === "dash" && o.mode === "blink")) return;
      this.ev.push({ t: "cast", id: h.id, i, x: c.ax, z: c.az, again: true });
      this.sim.run(sk2.ops, { ...c, ox: h.x, oz: h.z });
    });
    return true;
  }
  /** Which slot holds this battle spell, or -1 */
  slotOf(h, s) {
    return h.spells.indexOf(s);
  }
  useSpell(h, tx, tz, slot = 0) {
    const s = h.spells[slot];
    if (!h.alive || h.spellCds[slot] > 0 || this.over >= 0 || this.out(h) && s !== "cleanse" && s !== "barrier") return false;
    const x = h.x, z = h.z;
    let dx = tx - x, dz = tz - z;
    const d = hyp(dx, dz) || 1, foes = /* @__PURE__ */ __name(() => this.heroes.filter((u2) => this.hostile(h, u2) && u2.seen[h.team] && dist(u2, h) < 6.5), "foes");
    if (s === "flicker") {
      if (h.root > 0) return false;
      const m = Math.min(5.5, Math.max(2, d));
      h.x += dx / d * m;
      h.z += dz / d * m;
      collide(h, 0.5);
      h.px = h.x;
      h.pz = h.z;
      h.dash = null;
      this.halt(h);
    } else if (s === "retribution") {
      const t = this.units.filter((u2) => u2.alive && u2.team !== h.team && (u2.kind === "camp" || u2.kind === "minion" || u2.kind === "boss") && dist(u2, h) < 6 + u2.r).sort((a, b) => b.max - a.max)[0];
      if (!t) return false;
      dx = t.x;
      dz = t.z;
      this.hurt(h, t, (480 + h.lvl * 75) / 1.3, true);
      this.heal(h, 80 + h.lvl * 10);
    } else if (s === "execute") {
      const t = foes().sort((a, b) => a.hp - b.hp)[0];
      if (!t) return false;
      dx = t.x;
      dz = t.z;
      t.cutT = 4;
      t.dots.push({ v: (110 + h.lvl * 24) / 4, t: 4, src: h });
      this.hurt(h, t, 30 + h.lvl * 8, true);
    } else if (s === "exhaust") {
      const t = foes().sort((a, b) => dist(a, h) - dist(b, h))[0];
      if (!t) return false;
      dx = t.x;
      dz = t.z;
      t.slowV = Math.max(t.slowV, 0.4);
      t.slowT = Math.max(t.slowT, 3);
      t.weak = 0.35;
      t.weakT = 3;
    } else if (s === "heal") {
      const a = this.heroes.filter((o) => o !== h && o.team === h.team && o.alive && dist(o, h) < 9).sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
      for (const o of a ? [h, a] : [h]) {
        this.heal(o, 90 + h.lvl * 18);
        this.sim.buff(o, { dur: 1.5, ms: 0.3 }, null, 1);
      }
    } else if (s === "ghost") this.sim.buff(h, { dur: 6, ms: 0.4, look: "speed" }, null, 1);
    else if (s === "barrier") {
      h.shield = Math.max(h.shield, 130 + h.lvl * 24);
      h.shT = 2.5;
    } else this.clean(h);
    h.spellCds[slot] = SPELLS[s].cd;
    h.recall = 0;
    const self = s === "heal" || s === "ghost" || s === "barrier" || s === "cleanse", f = s === "flicker";
    this.ev.push({ t: "spell", id: h.id, s, x, z, x2: f ? h.x : self ? h.x : dx, z2: f ? h.z : self ? h.z : dz });
    return true;
  }
  clean(h) {
    h.stun = h.sleep = h.fear = h.charm = h.hex = h.root = h.mute = h.slowT = h.air = 0;
    h.dots = [];
    h.ten = 0.65;
    this.later.push({ at: this.t + 3, f: /* @__PURE__ */ __name(() => {
      h.ten = 0;
    }, "f") });
    this.sim.buff(h, { dur: 1.5, ms: 0.25 }, null, 1);
  }
  /** Uses the item in a bag slot: potions are spent, the rest go on cooldown */
  useItem(h, slot, tx = h.x, tz = h.z) {
    const id = h.items[slot], it = id && ITEMS[id];
    if (!it || !it.use || !h.alive || this.over >= 0 || (h.useCd[id] ?? 0) > 0) return false;
    if (this.out(h) && it.use !== "clean") return false;
    const near4 = /* @__PURE__ */ __name((r) => this.heroes.filter((a) => a.team === h.team && a.alive && dist(a, h) < r), "near");
    switch (it.use) {
      case "potion":
        if (h.regenT > 0 || h.hp >= h.max) return false;
        h.regenT = 6;
        h.regenV = (150 + h.max * 0.08) / 6;
        h.items.splice(slot, 1);
        break;
      case "elixir":
        h.elixir = 90;
        h.items.splice(slot, 1);
        this.stats(h);
        break;
      case "stasis":
        h.inv = 2.5;
        h.stun = 2.5;
        h.dots = [];
        break;
      case "clean":
        this.clean(h);
        break;
      case "rush":
        for (const a of id === "coroa" ? near4(8) : [h]) this.sim.buff(a, { dur: 4, ms: 0.45, look: "speed" }, null, 1);
        break;
      case "dome":
        for (const a of near4(8)) {
          a.shield = Math.max(a.shield, 160 + h.lvl * 20);
          a.shT = 3;
        }
        break;
      case "pray":
        this.later.push({ at: this.t + 1, f: /* @__PURE__ */ __name(() => {
          for (const a of near4(8)) this.heal(a, 120 + h.lvl * 16 + h.pow * 0.3);
        }, "f") });
        break;
      case "dash": {
        if (h.root > 0 || h.dash) return false;
        const dx = tx - h.x, dz = tz - h.z, d = hyp(dx, dz) || 1, dir = atan2(dx / d, dz / d);
        const c = { h, i: 0, sk: h.def0.kit[0], dmg: 90 + h.lvl * 8 + h.pow * 0.35 + h.atk * 0.3, ult: false, dir, ox: h.x, oz: h.z, ax: tx, az: tz, foe: null };
        this.sim.run([{ k: "dash", far: 4.2, v: 20, r: 0, end: [{ k: "hit", r: 3, wait: 0.02, look: "boom", anim: "ring" }], look: "smoke" }], c);
        break;
      }
    }
    if (it.cd) h.useCd[id] = it.cd * (1 - h.cdr * 0.5);
    this.ev.push({ t: "use", id: h.id, item: id, x: h.x, z: h.z });
    return true;
  }
  ward(h, tx, tz) {
    if (!h.alive || h.wards < 1 || this.out(h)) return false;
    const dx = tx - h.x, dz = tz - h.z, d = hyp(dx, dz) || 1, m = Math.min(6, d), mine = this.units.filter((u3) => u3.kind === "pet" && u3.sub === "ward" && u3.owner === h && u3.alive);
    if (mine.length > 1) mine[0].life = 0;
    const u2 = new Unit("pet", h.team, h.x + dx / d * m, h.z + dz / d * m);
    collide(u2, 0.3);
    u2.px = u2.x;
    u2.pz = u2.z;
    u2.sub = "ward";
    u2.owner = h;
    u2.look = "ward";
    u2.life = u2.life0 = 100;
    u2.max = u2.hp = 3;
    u2.r = 0.4;
    u2.stealth = 1e9;
    this.units.push(u2);
    h.wards--;
    return true;
  }
  startRecall(h) {
    if (!h.alive || this.out(h) || h.recall > 0) return false;
    h.recall = 4;
    h.wish = null;
    h.path = [];
    return true;
  }
  /** Price after discounting the parts already in the bag; `used` are the slots that would be spent */
  price(h, id) {
    const used = [], walk = /* @__PURE__ */ __name((q) => {
      const it = ITEMS[q];
      let c = it.cost;
      for (const f of it.from) {
        const k = h.items.findIndex((o, i) => o === f && !used.includes(i));
        if (k >= 0) {
          used.push(k);
          c -= ITEMS[f].cost;
        } else c -= ITEMS[f].cost - walk(f);
      }
      return c;
    }, "walk");
    const cost = walk(id);
    return { cost, used };
  }
  /** Why an item cannot be bought, or '' */
  why(h, id) {
    const t = ITEMS[id];
    if (!t) return "?";
    const p = this.price(h, id);
    if (t.boots && h.items.some((o, i) => ITEMS[o].boots && !p.used.includes(i))) return "J\xE1 tem um cal\xE7ado";
    if (t.tier === 3 && h.items.includes(id)) return "J\xE1 tem esse";
    if (h.items.length - p.used.length >= 6) return "Mochila cheia";
    if (h.gold < p.cost) return "Falta ouro";
    return "";
  }
  buy(h, id) {
    if (this.why(h, id)) return false;
    const p = this.price(h, id);
    h.gold -= p.cost;
    h.items = h.items.filter((_, i) => !p.used.includes(i));
    h.items.push(id);
    this.stats(h);
    this.ev.push({ t: "buy", id: h.id, item: id });
    return true;
  }
  sell(h, slot) {
    const id = h.items[slot];
    if (!id) return false;
    h.items.splice(slot, 1);
    h.gold += Math.round(ITEMS[id].cost * 0.7);
    this.stats(h);
    return true;
  }
  /** Next legendary of the recommended route */
  goal(h) {
    const b = h.build;
    for (const i of b) if (!h.items.includes(i)) return i;
    return null;
  }
  /** What to buy next: the goal itself, or the best part of it that fits the purse */
  nextItem(h, gold = h.gold) {
    const g2 = this.goal(h);
    if (!g2) return null;
    if (this.price(h, g2).cost <= gold) return g2;
    const miss = [], own = [...h.items], walk = /* @__PURE__ */ __name((q) => {
      for (const f of ITEMS[q].from) {
        const k = own.indexOf(f);
        if (k >= 0) own.splice(k, 1);
        else {
          miss.push(f);
          walk(f);
        }
      }
    }, "walk");
    walk(g2);
    const l = miss.filter((m) => this.price(h, m).cost <= gold && h.items.length - this.price(h, m).used.length < 6).sort((a, b) => ITEMS[b].cost - ITEMS[a].cost);
    return l[0] ?? null;
  }
  moveTo(u2, x, z) {
    if (u2 instanceof Hero2 && u2.bot) [x, z] = route(u2, x, z);
    if (hyp(u2.gx - x, u2.gz - z) < 1.2 && u2.path.length && u2.repath > this.t) return;
    u2.gx = x;
    u2.gz = z;
    u2.path = findPath(u2.x, u2.z, x, z);
    u2.pi = 0;
    u2.repath = this.t + 1.6;
  }
  halt(u2) {
    u2.path = [];
    u2.gx = 1e9;
  }
  /** Best thing to hit from here: heroes first, then nearly dead minions, then whatever is closest. */
  pick(h, r = this.reach(h) + 0.4) {
    let b = null, v = -1e9;
    for (const u2 of this.units) {
      if (!this.hostile(h, u2) || !this.canSee(h.team, u2)) continue;
      const d = dist(h, u2) - u2.r;
      if (d > r) continue;
      const s = (u2.kind === "hero" ? 60 - u2.hp / u2.max * 30 : u2.kind === "minion" ? 20 - Math.min(18, u2.hp / 40) : u2.kind === "core" ? 45 : u2.kind === "tower" ? 26 : u2.kind === "pet" ? 16 : 12) - d * 1.5 + (u2 === h.tgt ? 3 : 0);
      if (s > v) {
        v = s;
        b = u2;
      }
    }
    return b;
  }
  step(u2, vx, vz) {
    if (u2.root > 0) return;
    const l = hyp(vx, vz);
    if (l < 1e-3) return;
    const v = this.speed(u2) * TICK2;
    u2.x += vx / l * v;
    u2.z += vz / l * v;
    u2.dir = atan2(vx, vz);
    u2.moving = true;
  }
  follow(u2) {
    if (!u2.path.length) return;
    const x = u2.path[u2.pi * 2], z = u2.path[u2.pi * 2 + 1], dx = x - u2.x, dz = z - u2.z;
    if (hyp(dx, dz) < (u2.pi * 2 + 2 >= u2.path.length ? 0.35 : 0.7)) {
      if (++u2.pi * 2 >= u2.path.length) this.halt(u2);
      return;
    }
    this.step(u2, dx, dz);
  }
  inRange(u2, t, m = 0) {
    return dist(u2, t) - t.r <= this.reach(u2) + m;
  }
  fire(u2, t) {
    const h = u2 instanceof Hero2 ? u2 : null, cx = h ? crit(this, h) : 0, crit2 = !!cx || !!h && this.R() < h.crit, dmg = u2.atk * (1 + sum(u2, "atk")) * (crit2 ? Math.max(cx, h.rules.has("crit") ? 2.1 : 1.75) : 1);
    if (this.reach(u2) > 3.7) this.shots.push({ id: this.sid++, x: u2.x, z: u2.z, vx: 0, vz: 0, r: 0.3, far: 30, src: u2, team: u2.team, dmg, to: t, hit: /* @__PURE__ */ new Set(), crit: crit2, speed: u2.kind === "tower" || u2.kind === "core" ? 22 : 19, op: null, c: null, look: u2.kind === "pet" ? u2.look : "", age: 0, far0: 30, back: false, hop: 0, lx: 0, lz: 0, dir: 0, acc: 0, r0: 0.3 });
    else this.land(u2, t, dmg, crit2);
  }
  land(u2, t, dmg, crit2) {
    if (u2.kind === "tower" || u2.kind === "core") {
      if (t.kind === "hero") {
        if (u2.heatId !== t.id) {
          u2.heat = 0;
          u2.heatId = t.id;
        }
        dmg = (dmg + t.max * 0.035) * (1 + u2.heat * 0.4);
        u2.heat = Math.min(5, u2.heat + 1);
      } else u2.heat = 0;
    }
    if (u2.kind === "pet") {
      this.hurt(u2, t, dmg, true);
      if (u2.pet?.e && t.alive && u2.ctx) this.sim.afflict(u2.owner, t, u2.pet.e, u2.x, u2.z, u2.ctx);
      return;
    }
    this.hurt(u2, t, dmg, false, crit2);
    if (!(u2 instanceof Hero2)) return;
    const h = u2, solid3 = t.kind === "tower" || t.kind === "core";
    land(this, h, t, dmg);
    if (h.double > 0 && t.alive && !solid3 && t.kind !== "boss") {
      t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, 0.15);
      t.slowT = Math.max(t.slowT, 0.8);
    }
    if (h.clan === "Musichini" && ++h.combo % 4 === 0) {
      for (const o of this.enemies(h, 2.6, t.x, t.z)) if (o.kind !== "tower" && o.kind !== "core") this.hurt(h, o, h.atk * 0.5, true);
      this.ring(h, t, 2.6, "note");
    }
    for (const m of [...h.mods]) {
      const q = m.m.hit;
      if (!q || !m.c || solid3) continue;
      if (q.splash) {
        for (const o of this.enemies(h, q.splash, t.x, t.z)) this.sim.strike(h, o, m.c.dmg * q.m, q.e, h.x, h.z, m.c);
        this.ring(h, t, q.splash, q.look ?? "");
      } else {
        this.sim.strike(h, t, m.c.dmg * q.m, q.e, h.x, h.z, m.c);
        this.ring(h, t, 1.3, q.look ?? "");
      }
      if (q.n && --m.n <= 0) {
        m.t = 0;
      }
    }
    const r = h.rules;
    if (!r.size || solid3) return;
    if (r.has("curhp")) this.hurt(h, t, t.kind === "hero" ? t.hp * 0.04 : Math.min(45, t.hp * 0.04), true);
    if (r.has("blade") && h.bladeT > 0) {
      h.bladeT = 0;
      this.hurt(h, t, h.atk * 0.55 + h.pow * 0.45, true);
    }
    if (r.has("splash")) {
      for (const o of this.enemies(h, 2.6, t.x, t.z)) if (o !== t && o.kind !== "tower" && o.kind !== "core") this.hurt(h, o, h.atk * 0.45, true);
    }
    if (r.has("third")) {
      if (h.trioId !== t.id) {
        h.trioId = t.id;
        h.trio = 0;
      }
      if (++h.trio >= 3) {
        h.trio = 0;
        this.hurt(h, t, 50 + h.atk * 0.45, true);
        this.ring(h, t, 1.2, "magic");
      }
    }
    if (r.has("zap") && ++h.zapN >= 4) {
      h.zapN = 0;
      let a = t;
      const seen = /* @__PURE__ */ new Set([t]);
      this.hurt(h, t, 55 + h.lvl * 7, true);
      for (let i = 0; i < 3; i++) {
        const b = this.enemies(h, 5, a.x, a.z).filter((o) => !seen.has(o) && o.kind !== "tower" && o.kind !== "core").sort((p, q) => dist(p, a) - dist(q, a))[0];
        if (!b) break;
        seen.add(b);
        this.ev.push({ t: "bolt", id: h.id, x: a.x, z: a.z, x2: b.x, z2: b.z, look: "zap" });
        this.hurt(h, b, 55 + h.lvl * 7, true);
        a = b;
      }
    }
  }
  ring(h, t, r, look) {
    this.ev.push({ t: "boom", x: t.x, z: t.z, r, id: h.id, ult: false, look, shape: "circ", dir: h.dir, ang: 0, len: 0, anim: "tap", size: 1 });
  }
  combat(u2, t) {
    if (u2.wind > 0) {
      u2.wind -= TICK2;
      if (u2.wind <= 0 && u2.tgt?.alive && this.inRange(u2, u2.tgt, 1.6)) this.fire(u2, u2.tgt);
      return true;
    }
    if (!t || !t.alive || t.locked || t.inv > 0 || u2.hex > 0) return false;
    if (!this.inRange(u2, t)) return false;
    u2.dir = u2.kind === "tower" || u2.kind === "core" ? u2.dir : atan2(t.x - u2.x, t.z - u2.z);
    if (u2.cd > 0) return true;
    u2.tgt = t;
    u2.cd = 1 / (u2.as * (1 + sum(u2, "as") + (u2 instanceof Hero2 ? haste(u2) : 0)) * (u2.numbT > 0 ? 0.82 : 1));
    u2.wind = Math.min(0.16, u2.cd * 0.35);
    u2.reveal = 1.4;
    if (u2.stealth > 0) u2.stealth = 0;
    if (u2 instanceof Hero2) u2.recall = 0;
    this.ev.push({ t: "atk", id: u2.id, to: t.id });
    return true;
  }
  hero(h) {
    for (let i = 0; i < 4; i++) {
      if (h.cds[i] > 0) h.cds[i] -= TICK2;
      const r = h.re[i];
      if (r && (r.t -= TICK2) <= 0) h.re[i] = null;
    }
    for (const i of [0, 1]) if (h.spellCds[i] > 0) h.spellCds[i] -= TICK2;
    for (const k in h.useCd) if (h.useCd[k] > 0) h.useCd[k] -= TICK2;
    if (h.pad.t > 0) h.pad.t -= TICK2;
    if (h.bladeT > 0) h.bladeT -= TICK2;
    if (h.aimT > 0) h.aimT -= TICK2;
    if (h.elixir > 0 && (h.elixir -= TICK2) <= 0) this.stats(h);
    if (h.wards < 2 && (h.wardCd -= TICK2) <= 0) {
      h.wards++;
      h.wardCd = 75;
    }
    if (h.multiT > 0) h.multiT -= TICK2;
    if (h.hyper > 0 && (h.hyper -= TICK2) <= 0) this.stats(h);
    if (h.double > 0) h.double -= TICK2;
    if (h.alive) tick(this, h);
    if (h.pa.night && this.tick % 60 === 0) this.stats(h);
    const inc = (4 + (h.rules.has("gold") ? 1.2 : 0)) * TICK2;
    h.gold += inc;
    h.earned += inc;
    h.xp += (this.t > 20 ? 1.1 : 0) * TICK2;
    this.gain(h, 0, 0);
    if (h.pts && (h.bot || h.auto)) this.autoUp(h);
    if (!h.alive) {
      h.respawn -= TICK2;
      if (h.respawn <= 0) {
        h.alive = true;
        this.place(h);
        h.hp = h.max;
        h.stun = h.slowT = h.castT = h.cd = h.wind = 0;
        h.hist = [];
        h.path = [];
      }
      return;
    }
    const f = SPAWN[h.team], fd = hyp(h.x - f[0], h.z - f[1]);
    if (fd < 8.5) h.hp = Math.min(h.max, h.hp + h.max * 0.16 * TICK2);
    else if (hyp(h.x - SPAWN[1 - h.team][0], h.z - SPAWN[1 - h.team][1]) < 8.5) this.hurt(this.cores[1 - h.team].alive ? this.cores[1 - h.team] : null, h, 900 * TICK2, true);
    h.hp = Math.min(h.max, h.hp + ((h.combat > 0 ? 2e-3 : h.rules.has("warm") ? 0.045 : 9e-3) * h.max + h.hpr + sum(h, "regen") + (h.hyper > 0 ? 6 : 0) + (h.clan === "Oceanini" && inRiver(h.x, h.z) ? h.max * 6e-3 : 0) + (h.regenT > 0 ? h.regenV : 0)) * TICK2);
    if (h.regenT > 0) h.regenT -= TICK2;
    if (h.clan === "Robotini" && h.combat <= 0 && h.shield < h.max * 0.1) {
      h.shield = h.max * 0.1;
      h.shT = 9;
    }
    if (this.tick % 15 === 0) {
      h.hist.push({ x: h.x, z: h.z, hp: h.hp });
      if (h.hist.length > 7) h.hist.shift();
      const r = h.rules;
      if (r.has("aura") && h.combat > 0) {
        for (const o of this.enemies(h, 3.2)) if (o.kind !== "tower" && o.kind !== "core") this.hurt(h, o, (16 + h.max * 9e-3) * 0.5, true, false, true);
      }
      if (r.has("numb")) {
        for (const o of this.heroes) if (o.team !== h.team && dist(o, h) < 5.5) o.numbT = 0.7;
      }
      h.pactN = r.has("pact") ? h.combat > 0 ? Math.min(0.16, h.pactN + 0.012) : 0 : 0;
    }
    if ((this.out(h) || h.castT > 0) && !has(h, "free")) {
      h.wind = 0;
      return;
    }
    if (this.out(h)) {
      h.wind = 0;
      return;
    }
    if (h.wind > 0) {
      this.combat(h, h.tgt);
      return;
    }
    if (h.mx || h.mz) {
      h.recall = 0;
      this.halt(h);
      h.wish = null;
      const t2 = h.hold ? this.pick(h) : null;
      if (t2 && h.cd <= 0) {
        this.combat(h, t2);
        return;
      }
      this.step(h, h.mx, h.mz);
      return;
    }
    if (h.recall > 0) {
      h.recall -= TICK2;
      if (h.recall <= 0) {
        this.place(h);
        this.halt(h);
        this.ev.push({ t: "spell", id: h.id, s: "recall", x: h.x, z: h.z, x2: h.x, z2: h.z });
      }
      return;
    }
    let t = h.wish;
    if (t && (!t.alive || t.locked || t.inv > 0 || !this.canSee(h.team, t))) t = h.wish = null;
    if (!t && h.atkMove) {
      const q = this.pick(h, this.reach(h) + 2.5);
      if (q) {
        if (this.inRange(h, q)) {
          this.combat(h, q);
          return;
        }
        this.step(h, q.x - h.x, q.z - h.z);
        return;
      }
      if (!h.path.length) h.atkMove = false;
    }
    if (!t && h.hold) {
      t = this.pick(h) ?? this.pick(h, this.reach(h) + 4);
      if (t && !this.inRange(h, t)) {
        this.step(h, t.x - h.x, t.z - h.z);
        return;
      }
    }
    if (t) {
      if (this.inRange(h, t)) {
        if (h.cd <= 0 || !h.path.length) {
          this.combat(h, t);
          return;
        }
      } else if (h.chase) {
        this.moveTo(h, t.x, t.z);
        this.follow(h);
        return;
      }
    }
    this.follow(h);
  }
  petAI(u2) {
    if ((u2.life -= TICK2) <= 0 || !u2.owner.alive && u2.sub !== "ward") {
      u2.alive = false;
      if (u2.pet?.boom && u2.pet.ai === "decoy" && u2.owner.alive) this.sim.run(u2.pet.boom, { ...u2.ctx, bx: u2.x, bz: u2.z });
      this.ev.push({ t: "die", id: u2.id, by: 0 });
      return;
    }
    if (u2.sub === "ward") {
      u2.stealth = 9;
      u2.reveal = 0;
      return;
    }
    const ai = u2.pet.ai, h = u2.owner;
    if (ai === "decoy") {
      u2.x += sin(u2.dir) * 2.2 * TICK2;
      u2.z += cos(u2.dir) * 2.2 * TICK2;
      u2.moving = true;
      return;
    }
    if ((this.tick + u2.beat) % 6 === 0 || u2.tgt && (!u2.tgt.alive || u2.tgt.inv > 0)) {
      let b = null, v = 1e9;
      const far = ai === "turret" ? this.reach(u2) : 10;
      for (const o of this.units) {
        if (!this.hostile(u2, o) || o.kind === "tower" || o.kind === "core" || !this.canSee(u2.team, o)) continue;
        const d = dist(u2, o) - o.r;
        if (d > far) continue;
        const s = d - (o.kind === "hero" ? 4 : 0) - (o === h.tgt ? 5 : 0) - (o === u2.ctx?.foe ? 5 : 0);
        if (s < v) {
          v = s;
          b = o;
        }
      }
      u2.tgt = b;
    }
    const t = u2.tgt;
    if (ai === "bomb") {
      if (t) {
        if (dist(u2, t) < t.r + 1) {
          u2.alive = false;
          this.ev.push({ t: "die", id: u2.id, by: 0 });
          this.sim.run(u2.pet.boom ?? [], { ...u2.ctx, bx: u2.x, bz: u2.z });
        } else this.step(u2, t.x - u2.x, t.z - u2.z);
      }
      return;
    }
    if (this.combat(u2, t) || ai === "turret") return;
    if (t) this.step(u2, t.x - u2.x, t.z - u2.z);
    else if (dist(u2, h) > 3) this.step(u2, h.x - u2.x, h.z - u2.z);
  }
  minionAI(u2) {
    if ((this.tick + u2.beat) % 8 === 0 || u2.tgt && !u2.tgt.alive) {
      let b = null, v = 1e9;
      const rr = Math.max(u2.range + 1, 6.5);
      for (const o of this.units) {
        if (o.team === u2.team || o.team === 2 || !o.alive || o.locked || o.inv > 0 || o.sub === "ward" || !this.canSee(u2.team, o)) continue;
        const d = dist(u2, o) - o.r;
        if (d > rr + (o.kind === "tower" ? 1 : 0)) continue;
        const s = d + (o.kind === "hero" ? o.aggro > 0 ? 1 : 6 : o.kind === "tower" ? 3 : 0);
        if (s < v) {
          v = s;
          b = o;
        }
      }
      u2.tgt = b;
    }
    if (this.combat(u2, u2.tgt)) return;
    if (u2.tgt) {
      this.step(u2, u2.tgt.x - u2.x, u2.tgt.z - u2.z);
      return;
    }
    const p = u2.team ? [...PATHS[u2.lane]].reverse() : PATHS[u2.lane];
    if (u2.wp === 0) u2.wp = 1;
    const w = p[Math.min(u2.wp, p.length - 1)];
    if (hyp(w[0] - u2.x, w[1] - u2.z) < 3.5 && u2.wp < p.length - 1) u2.wp++;
    this.step(u2, w[0] - u2.x, w[1] - u2.z);
  }
  towerAI(u2) {
    if (u2.kind === "core" && u2.locked) return;
    if (u2.tgt && (!u2.tgt.alive || u2.tgt.inv > 0 || dist(u2, u2.tgt) - u2.tgt.r > u2.range || !this.canSee(u2.team, u2.tgt))) u2.tgt = null;
    const diver = this.heroes.find((h) => h.team !== u2.team && h.alive && h.inv <= 0 && h.aggro > 0 && h.seen[u2.team] && dist(h, u2) - h.r < u2.range);
    if (diver && u2.wind <= 0) u2.tgt = diver;
    if (!u2.tgt && (this.tick + u2.beat) % 3 === 0) {
      let v = 1e9;
      for (const o of this.units) {
        if (o.team === u2.team || o.team === 2 || !o.alive || o.inv > 0 || o.sub === "ward" || !this.canSee(u2.team, o)) continue;
        const d = dist(u2, o) - o.r;
        if (d > u2.range) continue;
        const s = d + (o.kind === "hero" ? 50 : 0);
        if (s < v) {
          v = s;
          u2.tgt = o;
        }
      }
    }
    this.combat(u2, u2.tgt);
    u2.hp = Math.min(u2.max, u2.hp + (u2.combat <= 0 ? 6 * TICK2 : 0));
  }
  beastAI(u2) {
    const hd = hyp(u2.x - u2.home[0], u2.z - u2.home[1]);
    if (u2.tgt && (!u2.tgt.alive || hd > (u2.act ? 14 : 9) || dist(u2, u2.tgt) > 11)) u2.tgt = null;
    if (u2.sub === "lord" || u2.sub === "turtle") {
      if (u2.tgt && !this.inRange(u2, u2.tgt)) {
        const o = this.heroes.filter((h) => h.alive && dist(h, u2) < u2.range + h.r && h.inv <= 0).sort((a, b) => dist(a, u2) - dist(b, u2))[0];
        if (o) u2.tgt = o;
      }
    }
    if ((u2.tgt || u2.act) && beast(this, u2)) return;
    if (u2.tgt) {
      if (!this.combat(u2, u2.tgt)) this.step(u2, u2.tgt.x - u2.x, u2.tgt.z - u2.z);
    } else if (hd > 0.6) {
      this.step(u2, u2.home[0] - u2.x, u2.home[1] - u2.z);
      u2.hp = Math.min(u2.max, u2.hp + u2.max * 0.12 * TICK2);
    } else if (u2.combat <= 0) u2.hp = Math.min(u2.max, u2.hp + u2.max * 0.1 * TICK2);
  }
  update() {
    if (this.over >= 0) return;
    this.enter();
    this.tick++;
    this.t += TICK2;
    this.night = Math.max(nightAt(this.t), this.dark > 0 ? Math.min(1, this.dark) : 0);
    if (this.dark > 0) this.dark -= TICK2;
    const turned = mazeTick(this.t);
    this.maze = phaseAt(this.t);
    if (turned) {
      this.ev.push({ t: "maze", phase: phaseAt(this.t) });
      for (const u2 of this.units) if (u2.alive && u2.path.length) {
        u2.path = findPath(u2.x, u2.z, u2.gx, u2.gz);
        u2.pi = 0;
      }
    }
    this.spawns();
    if (this.tick % 5 === 0) this.vision();
    const n2 = this.units.length, flip = Math.imul(this.tick + this.salt, 2654435761) >>> 31;
    for (let q = 0; q < n2; q++) {
      const u2 = this.units[flip ? n2 - 1 - q : q];
      u2.px = u2.x;
      u2.pz = u2.z;
      u2.moving = false;
      if (!u2.alive) {
        if (u2 instanceof Hero2) {
          this.hero(u2);
          for (const o of u2.mods) o.t -= TICK2;
        }
        continue;
      }
      this.timers(u2);
      if (!u2.alive) continue;
      let sx = 0, sz = 0;
      if (u2.pushT > 0) {
        u2.pushT -= TICK2;
        u2.x += u2.pvx * TICK2;
        u2.z += u2.pvz * TICK2;
        sx = u2.x;
        sz = u2.z;
      }
      if (u2.dash) this.sim.move(u2);
      else if (u2.kind === "tower" || u2.kind === "core") this.towerAI(u2);
      else if ((u2.fear > 0 || u2.charm > 0) && u2.stun <= 0 && u2.sleep <= 0 && u2.ccBy) {
        const s = u2.fear > 0 ? -1 : 1, dx = u2.ccBy.x - u2.x, dz = u2.ccBy.z - u2.z;
        if (s < 0 || hyp(dx, dz) > 1.6) {
          const q2 = u2.x, z = u2.z;
          this.step(u2, dx * s, dz * s);
          u2.x = q2 + (u2.x - q2) * 0.62;
          u2.z = z + (u2.z - z) * 0.62;
        }
        u2.wind = 0;
        if (u2 instanceof Hero2) this.hero(u2);
      } else if (u2 instanceof Hero2) this.hero(u2);
      else if (u2.stun > 0 || u2.sleep > 0) {
        u2.wind = 0;
        u2.act = null;
      } else if (u2.kind === "pet") this.petAI(u2);
      else if (u2.kind === "minion" || u2.kind === "boss" && u2.team < 2) this.minionAI(u2);
      else this.beastAI(u2);
      if (u2.alive && u2.kind !== "tower" && u2.kind !== "core" && !(u2.dash && (u2.dash.op.over || u2.dash.mode === "jump" || u2.dash.mode === "dive" || u2.dash.mode === "behind"))) {
        collide(u2, u2.kind === "hero" ? 0.55 : 0.4);
        if (this.walls.length) this.sim.walls(u2);
        for (const b of this.towers) if (b.alive && u2.x - b.x < 4 && b.x - u2.x < 4) this.bump(u2, b, b.r);
        this.bump(u2, this.cores[0], 3);
        this.bump(u2, this.cores[1], 3);
      }
      if (u2.slam) {
        if (sx || sz) {
          const wall = hyp(u2.x - sx, u2.z - sz) > 0.06;
          let o;
          if (wall || (o = this.units.find((q2) => q2 !== u2 && q2.team === u2.team && q2.alive && q2.kind !== "tower" && q2.kind !== "core" && dist(q2, u2) < q2.r + u2.r + 0.15 && u2.pushT < 0.17))) {
            const s = u2.slam, h = u2.slamBy, d = u2.slamD;
            u2.slam = 0;
            u2.pushT = 0;
            for (const q2 of o ? [u2, o] : [u2]) {
              q2.stun = Math.max(q2.stun, s * (q2 instanceof Hero2 ? 1 - q2.ten : 1));
              if (h) this.hurt(h, q2, d, true);
            }
            this.ev.push({ t: "slam", id: u2.id, x: u2.x, z: u2.z });
          }
        }
        if (u2.pushT <= 0) u2.slam = 0;
      }
    }
    toys(this);
    watch(this);
    this.spread();
    this.sim.update();
    if (this.tick % 15 === 0) this.units = this.units.filter((u2) => u2.alive || u2.kind === "hero" || u2.kind === "tower" || u2.kind === "core");
  }
  /** Attack pressed on a monster: a parry if it comes at the flash */
  parry(h) {
    return parry(this, h);
  }
  /** Bodies push each other apart. Works on flat arrays because this is the hottest loop of the game. */
  spread() {
    const l = SL;
    l.length = 0;
    let c = 0;
    for (const u2 of this.units) {
      if (!u2.alive || u2.dash || u2.kind === "tower" || u2.kind === "core") continue;
      if (c >= SX.length) break;
      l.push(u2);
      SX[c] = u2.x;
      SZ[c] = u2.z;
      SR[c] = u2.r * 0.85;
      SW[c++] = u2.kind === "boss" || u2.kind === "camp" ? 3 : u2.kind === "hero" ? 2 : 1;
    }
    for (let i = 0; i < c; i++) for (let j = i + 1; j < c; j++) {
      const dx = SX[j] - SX[i], m = SR[i] + SR[j];
      if (dx > m || dx < -m) continue;
      const dz = SZ[j] - SZ[i];
      if (dz > m || dz < -m) continue;
      const d = hyp(dx, dz);
      if (d >= m || d <= 1e-3) continue;
      const p = SW[i], q = SW[j], wa = p === 3 ? 0 : q === 3 ? 1 : p === q ? 0.5 : p === 2 ? 0.15 : 0.85, k = (m - d) / d * 0.35;
      SX[i] -= dx * k * wa;
      SZ[i] -= dz * k * wa;
      SX[j] += dx * k * (1 - wa);
      SZ[j] += dz * k * (1 - wa);
    }
    for (let i = 0; i < c; i++) {
      l[i].x = SX[i];
      l[i].z = SZ[i];
    }
  }
  timers(u2) {
    if (u2.cd > 0) u2.cd -= TICK2;
    if (u2.openT > 0) u2.openT -= TICK2;
    if (u2.combat > 0) u2.combat -= TICK2;
    if (u2.reveal > 0) u2.reveal -= TICK2;
    if (u2.aggro > 0) u2.aggro -= TICK2;
    if (u2.slowT > 0) u2.slowT -= TICK2;
    if (u2.stealth > 0) u2.stealth -= TICK2;
    if (u2.castT > 0) u2.castT -= TICK2;
    if (u2.inv > 0) u2.inv -= TICK2;
    if (u2.stun > 0) u2.stun -= TICK2;
    if (u2.air > 0) u2.air -= TICK2;
    if (u2.root > 0) u2.root -= TICK2;
    if (u2.mute > 0) u2.mute -= TICK2;
    if (u2.fear > 0) u2.fear -= TICK2;
    if (u2.charm > 0) u2.charm -= TICK2;
    if (u2.sleep > 0) u2.sleep -= TICK2;
    if (u2.hex > 0) u2.hex -= TICK2;
    if (u2.weakT > 0) u2.weakT -= TICK2;
    if (u2.shredT > 0) u2.shredT -= TICK2;
    if (u2.cutT > 0) u2.cutT -= TICK2;
    if (u2.numbT > 0) u2.numbT -= TICK2;
    if (u2.shT > 0 && (u2.shT -= TICK2) <= 0) u2.shield = 0;
    for (let i = u2.mods.length - 1; i >= 0; i--) {
      const o = u2.mods[i];
      o.t -= TICK2;
      if (o.t <= 0 || o.m.end && o.sh && u2.shield <= 0) {
        u2.mods.splice(i, 1);
        if (o.m.end && o.c) this.sim.run(o.m.end, { ...o.c, bx: void 0, bz: void 0, h: u2 });
      }
    }
    if (u2.dots.length) {
      for (const d of u2.dots) d.t -= TICK2;
      if ((this.tick + u2.id) % 15 === 0) {
        for (const d of [...u2.dots]) if (u2.alive) this.hurt(d.src, u2, d.v * 0.5, true, false, true);
      }
      u2.dots = u2.dots.filter((d) => d.t > 0);
    }
  }
  bump(u2, b, r) {
    const dx = u2.x - b.x, dz = u2.z - b.z, m = r + u2.r * 0.7;
    if (dx > m || dx < -m || dz > m || dz < -m) return;
    const d = hyp(dx, dz);
    if (d < m && d > 1e-3) {
      const k = (m - d) / d, w = b.x > b.z ? k * 0.25 : -k * 0.25;
      u2.x += dx * k + dz * w;
      u2.z += dz * k - dx * w;
    }
  }
};

// ../src/engine/orders.ts
var num = /* @__PURE__ */ __name((v, d = 0) => typeof v === "number" && Number.isFinite(v) ? v : d, "num");
var pos = /* @__PURE__ */ __name((v) => Math.max(-60, Math.min(60, num(v))), "pos");
var int = /* @__PURE__ */ __name((v, a, b) => {
  const n2 = Math.floor(num(v, a));
  return n2 < a ? a : n2 > b ? b : n2;
}, "int");
var DIRS = 64;
var dirX = [];
var dirZ = [];
for (let i = 0; i < DIRS; i++) {
  dirX.push(sin(i / DIRS * Math.PI * 2));
  dirZ.push(cos(i / DIRS * Math.PI * 2));
}
var calm = /* @__PURE__ */ __name((h) => {
  h.recall = 0;
  h.wish = null;
  h.atkMove = false;
  h.stop = false;
  h.hold = false;
}, "calm");
var isRoute = /* @__PURE__ */ __name((b) => Array.isArray(b) && b.length > 0 && b.length <= 6 && b.every((i) => typeof i === "string" && Object.hasOwn(ITEMS, i)), "isRoute");
function obey(w, h, o) {
  if (w.over >= 0 || !Array.isArray(o)) return false;
  const unit = /* @__PURE__ */ __name((id) => w.units.find((u2) => u2.id === id && u2.alive && u2.team !== h.team && w.canSee(h.team, u2)) ?? null, "unit");
  switch (o[0]) {
    case "t":
      return true;
    case "m": {
      const d = int(o[1], -1, DIRS - 1);
      h.mx = d < 0 ? 0 : dirX[d];
      h.mz = d < 0 ? 0 : dirZ[d];
      return true;
    }
    case "h":
      h.hold = !!o[1];
      if (o[1]) h.recall = 0;
      return true;
    case "g":
      if (!h.alive) return false;
      calm(h);
      h.gx = 1e9;
      w.moveTo(h, pos(o[1]), pos(o[2]));
      h.atkMove = !!o[3];
      return true;
    case "a": {
      if (!h.alive) return false;
      const t = unit(o[1]);
      if (!t) return false;
      if (t.kind === "camp" || t.kind === "boss") w.parry(h);
      calm(h);
      h.wish = t;
      h.chase = true;
      return true;
    }
    case "w": {
      const t = o[1] === -1 ? null : unit(o[1]);
      h.wish = t;
      if (t) {
        h.chase = true;
        h.recall = 0;
      }
      return true;
    }
    case "k":
      calm(h);
      w.halt(h);
      return true;
    case "s":
      calm(h);
      w.halt(h);
      h.stop = true;
      h.wind = 0;
      return true;
    case "p":
      calm(h);
      w.halt(h);
      h.hold = true;
      return true;
    case "c":
      return w.cast(h, int(o[1], 0, 3), pos(o[2]), pos(o[3]));
    case "d":
      return w.useSpell(h, pos(o[2]), pos(o[3]), int(o[1], 0, 1));
    case "u": {
      const i = int(o[1], 0, 5);
      return typeof o[4] === "string" && h.items[i] !== o[4] ? false : !!h.items[i] && w.useItem(h, i, pos(o[2]), pos(o[3]));
    }
    case "e":
      return w.ward(h, pos(o[1]), pos(o[2]));
    case "l":
      return w.up(h, int(o[1], 0, 3));
    case "b":
      calm(h);
      w.halt(h);
      return w.startRecall(h);
    case "y":
      return typeof o[1] === "string" && Object.hasOwn(ITEMS, o[1]) && w.buy(h, o[1]);
    case "v": {
      const i = int(o[1], 0, 5);
      return h.items[i] === o[2] && w.sell(h, i);
    }
    case "r": {
      const b = o.slice(1);
      if (!isRoute(b)) return false;
      h.build = [...b];
      return true;
    }
    case "n":
      h.auto = !!o[1];
      return true;
    case "q":
      w.parry(h);
      return true;
    case "z":
      h.bot = !!o[1];
      h.mx = h.mz = 0;
      calm(h);
      w.halt(h);
      return true;
  }
  return false;
}
__name(obey, "obey");
function digest(w) {
  let a = 2166136261;
  const f = /* @__PURE__ */ __name((v) => {
    a = Math.imul(a ^ (Math.round(v * 1e3) | 0), 16777619);
  }, "f");
  f(w.tick);
  f(w.units.length);
  for (const h of w.heroes) {
    f(h.x);
    f(h.z);
    f(h.hp);
    f(h.gold);
    f(h.xp);
    f(h.lvl * 8 + h.items.length);
  }
  for (const t of w.towers) f(t.hp);
  return a >>> 0;
}
__name(digest, "digest");

// ../src/ai/laneBots.ts
var LANE = { EXP: 0, Mid: 1, Gold: 2, Selva: 1, Roamer: 2 };
var D3 = /* @__PURE__ */ __name((a, b) => hyp(a.x - b.x, a.z - b.z), "D");
function lanePoint(lane, team, s) {
  const p = team ? [...PATHS[lane]].reverse() : PATHS[lane];
  let L = 0;
  for (let i = 1; i < p.length; i++) L += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  let r = Math.max(0, Math.min(1, s)) * L;
  for (let i = 1; i < p.length; i++) {
    const l = hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (r <= l) return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * r / l, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * r / l];
    r -= l;
  }
  return p[p.length - 1];
}
__name(lanePoint, "lanePoint");
function progress(lane, team, x, z) {
  const p = team ? [...PATHS[lane]].reverse() : PATHS[lane];
  let L = 0, at = 0, b = 1e9;
  for (let i = 1; i < p.length; i++) {
    const l = hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), d = seg(x, z, p[i - 1], p[i]);
    if (d < b) {
      b = d;
      at = L + Math.max(0, Math.min(l, ((x - p[i - 1][0]) * (p[i][0] - p[i - 1][0]) + (z - p[i - 1][1]) * (p[i][1] - p[i - 1][1])) / l));
    }
    L += l;
  }
  return at / L;
}
__name(progress, "progress");
var TeamMind = class {
  constructor(w, team) {
    this.w = w;
    this.team = team;
  }
  w;
  team;
  static {
    __name(this, "TeamMind");
  }
  goal = "lane";
  lane = 1;
  at = 0;
  think() {
    const w = this.w;
    if (w.t < this.at) return;
    this.at = w.t + 1.5;
    const us = w.heroes.filter((h) => h.team === this.team && h.alive), them = w.heroes.filter((h) => h.team !== this.team && h.alive), up = us.length - them.length, me = this.team, late = w.t > 272;
    const threat = w.units.filter((u2) => u2.team !== me && u2.team < 2 && u2.alive && u2.kind !== "tower" && hyp(u2.x - CORE[me][0], u2.z - CORE[me][1]) < 24);
    if (threat.length > 3 && threat.some((u2) => u2.kind === "hero" || u2.kind === "boss")) {
      this.goal = "defend";
      return;
    }
    const lord = w.units.find((u2) => u2.kind === "boss" && u2.team === me);
    if (lord) {
      this.goal = "push";
      this.lane = lord.lane;
      return;
    }
    if (w.boss && us.length >= 3 && (up >= 0 || w.boss.hp < w.boss.max * 0.5) && us.reduce((s, h) => s + h.hp / h.max, 0) / us.length > 0.55 && (w.bossKind === "turtle" || up > 0 || w.t > 367)) {
      this.goal = "boss";
      return;
    }
    if ((late || up >= 2) && us.length >= 3) {
      this.goal = "push";
      this.lane = w.weakest(1 - me);
      return;
    }
    this.goal = "lane";
  }
};
var Bot = class {
  constructor(w, h, mind, skill = 1) {
    this.w = w;
    this.h = h;
    this.mind = mind;
    this.skill = skill;
    this.aim = 1.6 - skill + (1 - skill) * 1.6;
    this.react = 0.16 + (1 - skill) * 0.95;
    this.nerve = 1 - (1 - skill) * 0.75;
    this.next = w.R() * 0.3;
  }
  w;
  h;
  mind;
  skill;
  static {
    __name(this, "Bot");
  }
  next = 0;
  orbit = 1;
  aim;
  react;
  /** 1 = knows when to leave and what a fight is worth; lower = overstays */
  nerve;
  retreat = false;
  gank = null;
  gankT = 0;
  foes(r) {
    return this.w.heroes.filter((o) => o.team !== this.h.team && o.alive && o.seen[this.h.team] && D3(o, this.h) < r);
  }
  mates(r) {
    return this.w.heroes.filter((o) => o !== this.h && o.team === this.h.team && o.alive && D3(o, this.h) < r);
  }
  strength(h) {
    return (h.hp + h.shield) * (h.atk * h.as + h.pow * 0.5 + (h.cds[3] <= 0 && h.ranks[3] > 0 ? 60 : 0) + 40);
  }
  tower(x, z) {
    return this.w.towers.concat(this.w.cores).find((t) => t.team !== this.h.team && t.alive && !t.locked && hyp(t.x - x, t.z - z) < t.range + 1);
  }
  tanked(t) {
    return this.w.units.filter((u2) => u2.team === this.h.team && u2.alive && u2 !== this.h && u2.kind !== "hero" && D3(u2, t) < t.range).length;
  }
  think() {
    const { w, h } = this;
    if (!h.bot) return;
    if (!h.alive) {
      this.retreat = false;
      this.shop();
      return;
    }
    const k = answer(w, h, this.skill * 0.72) ?? (face(w, h, this.skill * 0.7) ? "stay" : null);
    if (k) {
      h.wish = null;
      if (k === "stay") w.halt(h);
      else w.moveTo(h, k[0], k[1]);
      this.next = Math.max(this.next, w.t + 0.1);
      return;
    }
    if (w.t < this.next) return;
    this.next = w.t + this.react * (0.8 + w.R() * 0.4);
    this.mind.think();
    this.shop();
    if (h.recall > 0 && !this.foes(13).length) return;
    const hp = h.hp / h.max, foes = this.foes(12.5), mates = this.mates(11), home = SPAWN[h.team], atHome = hyp(h.x - home[0], h.z - home[1]) < 9;
    if (this.retreat && (hp > 0.92 || hp > 0.6 && !atHome && !foes.length && h.regenT > 0)) this.retreat = false;
    const us = this.strength(h) + mates.reduce((s, m) => s + this.strength(m), 0), them = foes.reduce((s, m) => s + this.strength(m), 0), ratio = them ? us / them / this.nerve : 9, tw = this.tower(h.x, h.z);
    if (!this.retreat && (hp < 0.22 * this.nerve || hp < 0.4 * this.nerve && foes.length && ratio < 1.1 || hp < 0.33 * this.nerve && !foes.length)) this.retreat = true;
    if (hp < 0.6 && h.regenT <= 0 && !atHome) this.active("potion", h.x, h.z);
    if (w.out(h) && Math.max(h.stun, h.sleep, h.fear, h.charm) > 0.7 && foes.length && w.R() < this.nerve) {
      this.active("clean", h.x, h.z);
      this.spell("cleanse", h.x, h.z);
    }
    if (hp < 0.35 && foes.length) {
      this.spell("barrier", h.x, h.z);
      this.spell("heal", h.x, h.z);
      this.active("dome", h.x, h.z);
      this.active("pray", h.x, h.z);
      if (hp < 0.2) this.active("stasis", h.x, h.z);
    }
    if (this.retreat) return this.flee(foes, home, hp);
    if (tw && tw.tgt === h && this.tanked(tw) < 1 && !(foes[0] && foes[0].hp < h.atk * 2.2 && hp > 0.5)) {
      const p = this.away(tw, 5);
      h.wish = null;
      w.moveTo(h, p[0], p[1]);
      return;
    }
    this.elixir();
    if (atHome && hp < 0.9) {
      h.wish = null;
      w.moveTo(h, home[0], home[1]);
      return;
    }
    if (foes.length && this.fight(foes, ratio, hp)) return;
    const g2 = this.mind.goal;
    if (foes.length && ratio < 0.62 && g2 !== "defend") {
      const p = this.away(foes[0], 6);
      h.wish = null;
      w.moveTo(h, p[0], p[1]);
      return;
    }
    if (g2 === "defend") {
      const t = w.units.filter((u2) => u2.team === 1 - h.team && u2.alive && u2.kind !== "tower" && u2.kind !== "core" && u2.seen[h.team] && hyp(u2.x - CORE[h.team][0], u2.z - CORE[h.team][1]) < 28).sort((a, b) => D3(a, h) - D3(b, h))[0];
      if (t) return this.hit(t, true);
    }
    if (g2 === "boss" && w.boss && (h.role !== "EXP" || w.bossKind === "lord") && (h.role !== "Gold" || w.t > 163 || w.bossKind === "lord")) return this.boss(w.boss);
    if (h.role === "Selva" && this.jungle()) return;
    if (h.role === "Roamer" && g2 === "lane") return this.roam();
    this.lane(g2 === "push" ? this.mind.lane : h.role === "Selva" ? w.weakest(1 - h.team) : LANE[h.role], g2 === "push");
  }
  elixir() {
    const { w, h } = this;
    if (h.gold < 900 || h.elixir > 0 || w.goal(h)) return;
    if (h.items.length < 6 && w.buy(h, "elixirf")) w.useItem(h, h.items.indexOf("elixirf"));
  }
  shopAt = 0;
  /** Buys from wherever it is, looking at the shop every couple of seconds; potions only near the base */
  shop() {
    const { w, h } = this;
    if (w.t < this.shopAt) return;
    this.shopAt = w.t + 1.5 + w.R();
    if (w.t < 1 && !h.items.length) {
      for (const i of START[h.role]) w.buy(h, i);
      return;
    }
    for (let k = 0; k < 4; k++) {
      if (h.items.length >= 6 && ITEMS[h.items[5]]) {
        const j = h.items.findIndex((i) => ITEMS[i].use === "potion" || ITEMS[i].tier === 1 && w.t > 340);
        if (j >= 0) w.sell(h, j);
      }
      const n2 = w.nextItem(h);
      if (!n2 || !w.buy(h, n2)) break;
    }
    const f = SPAWN[h.team];
    if ((!h.alive || hyp(h.x - f[0], h.z - f[1]) < 10) && w.t < 408 && h.gold > 50 && h.items.length < 5 && !h.items.includes("agua")) w.buy(h, "agua");
  }
  active(kind, x, z) {
    const { w, h } = this, k = h.items.findIndex((i) => ITEMS[i].use === kind && !((h.useCd[i] ?? 0) > 0));
    return k >= 0 && w.useItem(h, k, x, z);
  }
  spell(s, x, z) {
    const { w, h } = this, k = w.slotOf(h, s);
    return k >= 0 && h.spellCds[k] <= 0 && w.useSpell(h, x, z, k);
  }
  away(o, d) {
    const { h } = this, s = SPAWN[h.team], ax = h.x - o.x, az = h.z - o.z, al = hyp(ax, az) || 1, bx = s[0] - h.x, bz = s[1] - h.z, bl = hyp(bx, bz) || 1, x = ax / al + bx / bl * 1.3, z = az / al + bz / bl * 1.3, l = hyp(x, z) || 1;
    return [h.x + x / l * d, h.z + z / l * d];
  }
  flee(foes, home, hp) {
    const { w, h } = this;
    h.wish = null;
    const f = foes.sort((a, b) => D3(a, h) - D3(b, h))[0];
    h.def0.kit.forEach((k, i) => {
      if (!f || !w.ready(h, i)) return;
      const d = D3(f, h), re = h.re[i];
      if (re && k.re?.ops?.some((o) => o.k === "dash" && o.to)) {
        if (h.hp < h.max * 0.5 || hyp(h.pad.x - f.x, h.pad.z - f.z) > d) w.cast(h, i, h.x, h.z);
        return;
      }
      const dash = k.ops.find((o) => o.k === "dash"), blown = k.ops.some((o) => o.k === "dash" && o.away);
      if (d > 8.5) return;
      if (k.flee && dash && !blown) {
        if (k.aim === "foe") return;
        const p = this.away(f, 8);
        w.cast(h, i, p[0], p[1]);
      } else if (k.flee && k.aim === "self") w.cast(h, i, h.x, h.z);
      else if (!k.gap && i < 3) this.use(i, k, f);
    });
    if (f && D3(f, h) < 6) {
      const p = this.away(f, 8);
      if (hp < 0.2 && D3(f, h) < 5) this.spell("flicker", p[0], p[1]);
      this.spell("ghost", p[0], p[1]);
      this.spell("exhaust", f.x, f.z);
      this.active("rush", p[0], p[1]);
      this.active("dash", p[0], p[1]);
    }
    if (hyp(h.x - home[0], h.z - home[1]) > 26 && !this.foes(15).length && h.combat <= 0 && !this.tower(h.x, h.z)) {
      w.halt(h);
      w.startRecall(h);
      return;
    }
    w.moveTo(h, home[0], home[1]);
  }
  lead(t, time) {
    const vx = (t.x - t.px) * 30, vz = (t.z - t.pz) * 30, e = this.aim * 0.9;
    return [t.x + vx * time * 0.8 + (this.w.R() - 0.5) * e, t.z + vz * time * 0.8 + (this.w.R() - 0.5) * e];
  }
  use(i, k, t) {
    const { w, h } = this, d = D3(h, t) - t.r, re = h.re[i], first = (re && k.re?.ops ? k.re.ops : k.ops)[0];
    if (re && k.re?.ops?.some((o) => o.k === "dash" && o.to)) return false;
    if (first.k === "pop") return hyp(h.pad.x - t.x, h.pad.z - t.z) < 3.4 && w.cast(h, i, t.x, t.z);
    let ok = false, time = k.t || 0.1;
    if (k.aim === "dir") {
      const s = k.ops.find((o) => o.k === "shot"), sp = s && s.k === "shot" ? s.v ?? 17 : 0;
      ok = d < k.far * (k.ang ? 0.85 : 0.9);
      if (sp) time = d / sp;
      else if (first.k === "dash") time = d / (first.v ?? 21);
    } else if (k.aim === "point") ok = d < k.far + k.r * 0.3;
    else if (k.aim === "foe") ok = d < k.far;
    else ok = k.r ? d < k.r * (k.t > 0.5 ? 0.65 : 0.85) : d < Math.max(4.5, h.range + 1.5);
    if (!ok || w.R() > 0.1 + this.nerve * 0.9) return false;
    const p = this.lead(t, time);
    return w.cast(h, i, p[0], p[1]);
  }
  fight(foes, ratio, hp) {
    const { w, h } = this, sc = /* @__PURE__ */ __name((f) => D3(f, h) * 55 + f.hp + f.shield + (f.def0.ranged ? -120 : 0), "sc"), t = foes.sort((a, b) => sc(a) - sc(b))[0], d = D3(t, h), kill = t.hp < h.atk * 3 + (h.cds[0] <= 0 ? w.scale(h, h.def0.kit[0], h.ranks[0]) * 0.7 : 0), tw = this.tower(t.x, t.z), poke = d < 9;
    if (tw && !(kill && hp > 0.45 && t.hp / t.max < 0.25) && this.tanked(tw) < 3) {
      if (d < h.range + 1 && !this.tower(h.x, h.z)) {
        h.wish = t;
        h.chase = false;
      } else return false;
    }
    const go = ratio > (h.role === "Roamer" ? 0.82 : 0.95) || kill || this.mind.goal !== "lane" && ratio > 0.75;
    if (!go && !(poke && ratio > 0.6)) return false;
    const order = h.ranks[3] ? [3, 2, 1, 0] : [2, 1, 0];
    if (!w.out(h)) for (const i of order) {
      const k = h.def0.kit[i];
      if (!w.ready(h, i)) continue;
      if (i === 3 && !h.re[3]) {
        const near4 = foes.filter((f) => D3(f, t) < 4.5).length;
        if (!go || t.hp / t.max > 0.75 && near4 < 2 && ratio < 1.6 || kill && t.hp < h.atk * 1.2) continue;
      }
      if (!go && (k.gap || k.flee && k.ops[0].k !== "shot")) continue;
      if (go && k.flee && !k.gap && !k.dmg && hp > 0.75) continue;
      if (go && h.def0.ranged && k.flee && !k.gap && k.ops.some((o) => o.k === "dash" && !o.away) && d < h.range && hp > 0.5) continue;
      if (this.use(i, k, t)) break;
    }
    if (go) {
      if (d < 6.4 && t.hp / t.max < 0.5) this.spell("execute", t.x, t.z);
      if (d < 6 && ratio < 1.5) this.spell("exhaust", t.x, t.z);
      if (d > 4 && d < 12) {
        if (!h.def0.ranged) this.spell("ghost", t.x, t.z);
        this.active("rush", t.x, t.z);
      }
      if (d < 6 && (!h.def0.ranged || kill)) this.active("dash", t.x, t.z);
      if (this.mates(8).some((m) => m.hp < m.max * 0.5)) {
        this.active("dome", h.x, h.z);
        this.active("pray", h.x, h.z);
        this.spell("heal", h.x, h.z);
      }
    }
    if (kill && hp > 0.5 && d > h.range + 2 && d < h.range + 6 && t.hp < h.atk * 1.5 && !tw) this.spell("flicker", t.x, t.z);
    if (!go) return false;
    h.wish = t;
    h.chase = !h.def0.ranged || d > h.range;
    if (h.def0.ranged && h.cd > 0.25) {
      const close = foes.find((f) => !f.def0.ranged && D3(f, h) < 4.2);
      if (close && hp < 0.8) {
        const p = this.away(close, 3.2);
        h.chase = false;
        w.moveTo(h, p[0], p[1]);
      } else if (d < h.range * 0.7) {
        const p = this.away(t, 2);
        h.chase = false;
        w.moveTo(h, p[0], p[1]);
      } else w.halt(h);
    } else if (d <= h.range + 0.8) w.halt(h);
    return true;
  }
  hit(t, chase) {
    const { w, h } = this;
    h.wish = t;
    h.chase = chase;
    if (t.kind !== "tower" && t.kind !== "core") for (const i of [0, 1, 2]) {
      const k = h.def0.kit[i];
      if (!w.ready(h, i) || !k.dmg || k.flee || k.aim === "foe" && t.kind === "boss") continue;
      if (k.gap && t.kind === "minion") continue;
      if (t.kind === "minion" && w.enemies(h, Math.min(3, k.r || 1) + 1.5, t.x, t.z).filter((u2) => u2.kind === "minion").length < 3) continue;
      if (this.use(i, k, t)) break;
    }
    if ((t.kind === "boss" || t.kind === "camp" && (w.t < 136 || h.hp < h.max * 0.5)) && D3(t, h) < 6 && (t.kind !== "boss" || t.hp < 480 + h.lvl * 75)) this.spell("retribution", t.x, t.z);
  }
  boss(b) {
    const { w, h } = this;
    if (D3(b, h) > 9) {
      h.wish = null;
      w.moveTo(h, b.x, b.z);
      return;
    }
    const n2 = this.mates(12).length;
    if (n2 < 1 && b.hp > b.max * 0.35) {
      h.wish = null;
      const p = b.sub === "lord" ? PIT.lord : PIT.turtle;
      w.moveTo(h, p[0] + (h.team ? 5 : -5), p[1] + (h.team ? -5 : 5));
      return;
    }
    this.hit(b, true);
  }
  jungle() {
    const { w, h } = this;
    if (this.gank && (w.t > this.gankT || !this.gank.alive || !this.gank.seen[h.team] || this.tower(this.gank.x, this.gank.z))) this.gank = null;
    if (!this.gank && h.lvl >= 4 && h.hp > h.max * 0.6) {
      const g2 = w.heroes.filter((o) => o.team !== h.team && o.alive && o.seen[h.team] && !this.tower(o.x, o.z) && D3(o, h) < 30 && (o.hp / o.max < 0.62 || w.heroes.some((a) => a.team === h.team && a !== h && a.alive && D3(a, o) < 8))).sort((a, b) => a.hp - b.hp)[0];
      if (g2 && w.R() < 0.12) {
        this.gank = g2;
        this.gankT = w.t + 9;
      }
    }
    if (this.gank) {
      h.wish = this.gank;
      h.chase = true;
      return true;
    }
    if (this.mind.goal === "push" && w.t > 286) return false;
    const c = w.camps.filter((c2) => c2.u && (c2.side === h.team || w.t > 177 && this.mates(40).length > 2)).map((c2) => ({ c: c2, d: hyp(c2.p[0] - h.x, c2.p[1] - h.z) + (c2.side === h.team ? 0 : 14) - (c2.kind === "small" ? 0 : 10) })).sort((a, b) => a.d - b.d)[0];
    if (!c) return false;
    const u2 = c.c.u;
    if (D3(u2, h) > 7) {
      h.wish = null;
      w.moveTo(h, u2.x, u2.z);
    } else this.hit(u2, true);
    return true;
  }
  roam() {
    const { w, h } = this;
    if (h.wards && h.combat <= 0 && w.R() < 0.05) {
      const b = BUSHES.find((b2) => hyp(b2[0] - h.x, b2[1] - h.z) < 5);
      if (b && !w.units.some((u2) => u2.sub === "ward" && u2.alive && hyp(u2.x - b[0], u2.z - b[1]) < 6)) w.ward(h, b[0], b[1]);
    }
    const near4 = w.heroes.filter((o) => o.team === h.team && o.alive && o !== h && o.role !== "Roamer"), hurt = near4.find((o) => o.combat > 0 && w.heroes.some((e) => e.team !== h.team && e.alive && e.seen[h.team] && D3(e, o) < 9) && D3(o, h) < 30), a = hurt ?? near4.find((o) => o.role === (Math.floor(w.t / 45) % 3 === 2 ? "Mid" : "Gold")) ?? near4[0];
    if (!a) return this.lane(1, false);
    if (D3(a, h) > (h.bush >= 0 ? 9 : 4.5)) {
      h.wish = null;
      const p = SPAWN[1 - h.team], d = hyp(p[0] - a.x, p[1] - a.z) || 1;
      w.moveTo(h, a.x + (p[0] - a.x) / d * 1.5, a.z + (p[1] - a.z) / d * 1.5);
      return;
    }
    const t = w.pick(h, h.range + 2);
    if (t && t.kind !== "tower") this.hit(t, false);
    else if (t && this.tanked(t) > 1) this.hit(t, true);
    else {
      const b = h.combat <= 0 && BUSHES.filter((b2) => hyp(b2[0] - a.x, b2[1] - a.z) < 8).sort((p, q) => hyp(p[0] - h.x, p[1] - h.z) - hyp(q[0] - h.x, q[1] - h.z))[0];
      if (b && hyp(b[0] - h.x, b[1] - h.z) > b[2] * 0.5) w.moveTo(h, b[0], b[1]);
      else w.halt(h);
    }
  }
  lane(l, push2) {
    const { w, h } = this, mine = w.units.filter((u2) => u2.team === h.team && u2.alive && (u2.kind === "minion" || u2.kind === "boss") && u2.lane === l), foe = w.units.filter((u2) => u2.team === 1 - h.team && u2.alive && u2.kind === "minion" && u2.lane === l && u2.seen[h.team] && D3(u2, h) < 10);
    let front = 0;
    for (const m of mine) front = Math.max(front, progress(l, h.team, m.x, m.z));
    const tw = w.towers.concat(w.cores).filter((t) => t.team !== h.team && t.alive && !t.locked && (t.lane === l || t.kind === "core")).sort((a, b) => D3(a, h) - D3(b, h))[0], own = w.towers.filter((t) => t.team === h.team && t.alive && t.lane === l).sort((a, b) => a.tier - b.tier)[0], back = own ? progress(l, h.team, own.x, own.z) : 0.1;
    if (tw && D3(tw, h) < tw.range + 6 && this.tanked(tw) >= (push2 ? 1 : 2)) {
      const block = foe.filter((f) => D3(f, tw) < 9);
      if (!block.length || push2) return this.hit(tw, true);
    }
    if (foe.length) {
      const low = foe.filter((f) => f.hp < h.atk * 1.5).sort((a, b) => a.hp - b.hp)[0], t = low ?? foe.sort((a, b) => D3(a, h) - D3(b, h))[0], e2 = this.tower(t.x, t.z);
      if (!e2 || this.tanked(e2) > 1) {
        if (h.def0.ranged || low || mine.some((m) => D3(m, t) < 5) || push2) return this.hit(t, true);
      }
    }
    const s = Math.max(back + 0.015, front - (h.def0.ranged ? 0.035 : 0.015)), p = lanePoint(l, h.team, front ? Math.min(s, 0.97) : back), e = this.tower(p[0], p[1]);
    h.wish = null;
    if (e && this.tanked(e) < 1) {
      const q = lanePoint(l, h.team, progress(l, h.team, e.x, e.z) - 0.1);
      w.moveTo(h, q[0], q[1]);
    } else if (hyp(p[0] - h.x, p[1] - h.z) > 1.4) {
      const a = (h.slot % 3 - 1) * 0.8, b = h.slot % 2 - 0.5;
      w.moveTo(h, p[0] + (h.team ? b : a), p[1] + (h.team ? a : b));
    } else w.halt(h);
  }
};
function makeBots(w, skip, skill = [1, 1]) {
  const minds = [new TeamMind(w, 0), new TeamMind(w, 1)];
  return w.heroes.filter((h) => h !== skip).map((h) => new Bot(w, h, minds[h.team], skill[h.team]));
}
__name(makeBots, "makeBots");
function thinkAll(bots, w) {
  const back = Math.imul(w.tick + w.salt + 77, 2654435761) >>> 31, n2 = bots.length;
  for (let i = 0; i < n2; i++) bots[back ? n2 - 1 - i : i].think();
}
__name(thinkAll, "thinkAll");

// ../src/net/aura.ts
function auraDelta(c) {
  if (c.gone) return -30;
  const h = Math.min(5, c.people) / 5, tilt = c.people ? Math.max(-0.5, Math.min(0.5, (c.foes - c.mine) / 800)) : 0;
  if (!c.people) return c.won ? (c.mine < 600 ? 8 : 3) + (c.mvp ? 2 : 0) : -4;
  return c.won ? Math.round((12 + 16 * h) * (1 + tilt)) + (c.mvp ? 5 : 0) : -Math.round((7 + 11 * h) * (1 - tilt)) + (c.mvp ? 3 : 0);
}
__name(auraDelta, "auraDelta");

// ../src/net/proto.ts
var SIM = true ? "13a6f5cf5e" : "dev";
var TURN = 2;
var MAX_MATCH = 30 * 60;
var ROLES5 = ["EXP", "Mid", "Gold", "Selva", "Roamer"];

// room.ts
var DRAFT = 6e4;
var LOAD = 45e3;
var GRACE = 8e3;
var IDLE = 75e3;
var MS = 1e3 * TURN / 30;
var TURNS = Math.round(MAX_MATCH * 30 / TURN);
var SKILLS = [0.5, 0.75, 1];
var isRole = /* @__PURE__ */ __name((r) => ROLES5.includes(r), "isRole");
var isSpell = /* @__PURE__ */ __name((s) => typeof s === "string" && Object.hasOwn(SPELLS, s), "isSpell");
var Room = class {
  /** `invited`: ids that may enter a match made by the queue */
  constructor(code, kind, now, save2, invited = []) {
    this.code = code;
    this.kind = kind;
    this.now = now;
    this.save = save2;
    this.invited = invited;
    this.born = now();
    this.seed = Math.floor(Math.random() * 16777215) + 1;
    if (invited.length) {
      [...invited].sort((a, b) => b.aura - a.aura).forEach((w, i) => this.add(w, i % 4 === 0 || i % 4 === 3 ? 0 : 1));
      this.enter("draft");
    }
  }
  code;
  kind;
  now;
  save;
  invited;
  static {
    __name(this, "Room");
  }
  phase = "lobby";
  men = [];
  level = 1;
  world = null;
  seats = [];
  seed;
  turn = 0;
  log = [];
  closed = false;
  bad = 0;
  bots = [];
  queue = [];
  until = 0;
  t0 = 0;
  marks = /* @__PURE__ */ new Map();
  empty = 0;
  born;
  add(w, team) {
    const m = { ...w, team, host: !this.men.length, look: "", lock: null, peer: null, ready: false, seat: -1, lost: this.now(), heard: this.now(), msgs: 0, msgAt: 0, bot: false, botTicks: 0, left: false };
    this.men.push(m);
    return m;
  }
  no(p, why, code) {
    p.send(JSON.stringify({ t: "no", why, fatal: true, code }));
    p.close();
  }
  /** A player whose identity has been checked. Coming back takes the same seat, also in the middle of the match. */
  join(w, peer) {
    let m = this.men.find((x) => x.id === w.id);
    if (this.phase === "end") {
      this.no(peer, "Essa partida j\xE1 acabou", "gone");
      return false;
    }
    if (!m) {
      if (this.kind === "ranked" || this.phase !== "lobby") {
        this.no(peer, this.kind === "ranked" ? "Essa partida \xE9 de outros jogadores" : "A partida dessa sala j\xE1 come\xE7ou", "gone");
        return false;
      }
      const n2 = [0, 1].map((t) => this.men.filter((x) => x.team === t).length);
      if (n2[0] + n2[1] >= 10) {
        this.no(peer, "Sala cheia", "gone");
        return false;
      }
      m = this.add(w, n2[1] < n2[0] ? 1 : 0);
    }
    if (m.peer && m.peer !== peer) this.no(m.peer, "Voc\xEA entrou nessa partida em outra aba", "twice");
    m.peer = peer;
    m.lost = 0;
    m.left = false;
    m.heard = this.now();
    m.aura = w.aura;
    if (this.phase === "play" && m.bot) this.hand(m, false);
    if (this.phase === "load" || this.phase === "play") this.start(m);
    this.tell();
    return true;
  }
  /** The connection fell. In the lobby the place is freed; later it waits for the player. */
  drop(peer) {
    const m = this.men.find((x) => x.peer === peer);
    if (!m) return;
    m.peer = null;
    m.lost = this.now();
    if (this.phase === "lobby") this.out(m);
    this.tell();
  }
  out(m) {
    this.men = this.men.filter((x) => x !== m);
    if (m.host && this.men[0]) this.men[0].host = true;
  }
  view(m) {
    return { t: "room", code: this.code, kind: this.kind, phase: this.phase, level: this.level, left: this.until ? Math.max(0, Math.ceil((this.until - this.now()) / 1e3)) : 0, you: this.men.indexOf(m), members: this.men.map((x) => ({ name: x.name, aura: x.aura, team: x.team, host: x.host, on: !!x.peer, look: x.team === m.team || x.lock ? x.look : "", lock: x.lock })) };
  }
  tell() {
    for (const m of this.men) this.say(m, this.view(m));
  }
  say(m, x) {
    m.peer?.send(JSON.stringify(x));
  }
  enter(p) {
    this.phase = p;
    this.until = p === "draft" ? this.now() + DRAFT : p === "load" ? this.now() + LOAD : 0;
  }
  message(peer, x) {
    const m = this.men.find((q) => q.peer === peer), now = this.now();
    if (!m || !x || typeof x !== "object") return;
    if (now - m.msgAt > 1e3) {
      m.msgAt = now;
      m.msgs = 0;
    }
    if (++m.msgs > 60) return;
    switch (x.t) {
      case "ping":
        this.say(m, { t: "pong", c: Number(x.c) || 0 });
        return;
      case "bye":
        m.left = true;
        m.peer = null;
        m.lost = now - GRACE;
        if (this.phase === "lobby") this.out(m);
        peer.close();
        this.tell();
        return;
      case "side":
        if (this.phase === "lobby" && this.men.filter((o) => o.team !== m.team).length < 5) {
          m.team = 1 - m.team;
          this.tell();
        }
        return;
      case "level":
        if (this.phase === "lobby" && m.host && [0, 1, 2].includes(x.v)) {
          this.level = x.v;
          this.tell();
        }
        return;
      case "go":
        if (this.phase === "lobby" && m.host) {
          this.enter("draft");
          this.tell();
        }
        return;
      case "look":
        if (this.phase === "draft" && !m.lock && typeof x.id === "string" && Object.hasOwn(HERO, x.id) && m.look !== x.id) {
          m.look = x.id;
          this.tell();
        }
        return;
      case "lock":
        if (this.phase === "draft" && !m.lock) {
          const why = this.lock(m, x.pick);
          if (why) this.say(m, { t: "no", why });
          this.tell();
        }
        return;
      case "ready":
        m.ready = true;
        return;
      case "again":
        if (this.phase === "play" || this.phase === "load") this.start(m);
        return;
      case "h": {
        const d = this.marks.get(Number(x.k));
        if (d !== void 0 && d !== x.d) {
          this.bad++;
          console.log("desync", this.code, m.seat, x.k);
          this.say(m, { t: "desync" });
        }
        return;
      }
      case "o":
        if (this.phase !== "play" || !Array.isArray(x.o)) return;
        m.heard = now;
        if (m.bot) this.hand(m, false);
        for (const o of x.o.slice(0, 12)) if (Array.isArray(o) && o.length <= 7 && o[0] !== "z" && o.every((v) => typeof v === "number" ? Number.isFinite(v) : typeof v === "string" && v.length < 24) && this.queue.length < 400) this.queue.push([m.seat, o]);
        return;
    }
  }
  lock(m, p) {
    if (!p || typeof p.id !== "string" || !Object.hasOwn(HERO, p.id) || !isRole(p.role)) return "Escolha inv\xE1lida";
    if (this.men.some((o) => o.lock?.id === p.id)) return `${HERO[p.id].name} j\xE1 foi escolhido`;
    if (this.men.some((o) => o.team === m.team && o.lock?.role === p.role)) return "Algu\xE9m do seu time j\xE1 pegou essa rota";
    const s = p.spells;
    m.lock = { id: p.id, role: p.role, spells: Array.isArray(s) && isSpell(s[0]) && isSpell(s[1]) && s[0] !== s[1] ? [s[0], s[1]] : [...PAIR[p.role]], build: isRoute(p.build) ? [...p.build] : [...BUILDS[p.role][0]] };
    m.look = p.id;
    return "";
  }
  /** Whoever did not choose in time gets the hero they were looking at, or any free one; bots fill the rest */
  seal() {
    const R = rng(this.seed), used = new Set(this.men.flatMap((m) => m.lock ? [m.lock.id] : [])), pick = /* @__PURE__ */ __name((r) => {
      const l = ROSTER.filter((h) => h.role === r && !used.has(h.id));
      return l[Math.floor(R() * l.length)].id;
    }, "pick");
    for (const m of this.men) if (!m.lock) {
      const free = ROLES5.filter((r) => !this.men.some((o) => o.team === m.team && o.lock?.role === r)), want = m.look && !used.has(m.look) ? m.look : "", role = want && free.includes(HERO[want].role) ? HERO[want].role : free[0], id = want || pick(role);
      m.lock = { id, role, spells: [...PAIR[role]], build: [...BUILDS[role][0]] };
      m.look = id;
      used.add(id);
    }
    this.seats = [];
    for (const team of [0, 1]) for (const role of ROLES5) {
      const m = this.men.find((o) => o.team === team && o.lock.role === role);
      if (m) {
        m.seat = this.seats.length;
        this.seats.push({ ...m.lock, team, nick: m.name });
      } else {
        const id = pick(role);
        used.add(id);
        this.seats.push({ id, role, team, spells: [...PAIR[role]], build: [...BUILDS[role][Math.floor(R() * 3)]] });
      }
    }
    const skill = this.skill, w = this.world = new World(this.seats, this.seed);
    w.quiet = true;
    this.bots = makeBots(w, null, [skill, skill]);
    for (const m of this.men) w.heroes[m.seat].bot = false;
    this.enter("load");
    for (const m of this.men) this.start(m);
  }
  get skill() {
    return this.kind === "ranked" ? 0.8 : SKILLS[this.level];
  }
  start(m) {
    this.say(m, { t: "start", seats: this.seats, seed: this.seed, skill: this.skill, seat: m.seat, now: this.turn, log: this.log });
  }
  hand(m, bot) {
    m.bot = bot;
    this.queue.push([m.seat, ["z", bot ? 1 : 0]]);
  }
  /** Moves everything along with the clock; called many times a second during a match and once a second before it */
  step() {
    const now = this.now();
    if (this.closed) return;
    const here = this.men.some((m) => m.peer);
    if (here) this.empty = 0;
    else if (!this.empty) this.empty = now;
    if (this.phase === "end" || !here && now - this.empty > (this.phase === "lobby" ? 2e4 : 6e4) || this.phase === "lobby" && now - this.born > 30 * 6e4) {
      if (this.phase === "end") return;
      if (this.phase === "play") {
        this.finish(-1);
        return;
      }
      this.closed = true;
      for (const m of this.men) if (m.peer) this.no(m.peer, "A sala fechou por falta de movimento", "gone");
      return;
    }
    if (this.phase === "draft" && (now >= this.until || this.men.every((m) => m.lock || m.left))) this.seal();
    if (this.phase === "load" && (now >= this.until || this.men.every((m) => m.ready || !m.peer && now - m.lost > GRACE))) {
      this.phase = "play";
      this.until = 0;
      this.t0 = now;
      for (const m of this.men) m.heard = now;
      this.tell();
    }
    if (this.phase !== "play") return;
    let due = Math.floor((now - this.t0) / MS);
    if (due - this.turn > 20) {
      this.t0 += (due - this.turn - 20) * MS;
      due = this.turn + 20;
    }
    while (this.turn < due && this.phase === "play") this.play(now);
  }
  play(now) {
    const w = this.world;
    w.enter();
    for (const m of this.men) {
      if (!m.bot && (!m.peer && now - m.lost > GRACE || m.peer && now - m.heard > IDLE)) this.hand(m, true);
      if (m.bot) m.botTicks += TURN;
    }
    const n2 = this.turn++, q = this.queue;
    this.queue = [];
    for (const [s2, o] of q) obey(w, w.heroes[s2], o);
    let msg = n2;
    if (q.length) {
      msg = [n2, ...q];
      this.log.push(msg);
    }
    const s = JSON.stringify(msg);
    for (const m of this.men) m.peer?.send(s);
    for (let i = 0; i < TURN && w.over < 0; i++) {
      thinkAll(this.bots, w);
      w.update();
      w.ev.length = 0;
      if (w.tick % 300 === 0) {
        this.marks.set(w.tick, digest(w));
        this.marks.delete(w.tick - 6e3);
      }
    }
    if (w.over >= 0) this.finish(w.over);
    else if (n2 >= TURNS) this.finish(-1);
  }
  /** Out of time, or nobody left: the side with more standing wins */
  judge() {
    const w = this.world, v = /* @__PURE__ */ __name((t) => w.towers.filter((u2) => u2.team === t && u2.alive).length * 1e4 + w.cores[t].hp + w.score[t], "v");
    return v(0) >= v(1) ? 0 : 1;
  }
  finish(over) {
    const w = this.world, winner = over < 0 ? this.judge() : over, best = mvpOf(w, winner), team = /* @__PURE__ */ __name((t) => this.men.filter((m) => m.team === t), "team");
    this.phase = "end";
    const rows = this.men.map((m) => {
      const h = w.heroes[m.seat], foes = team(1 - m.team), won = m.team === winner, gone = m.left || !m.peer && this.now() - m.lost > GRACE || m.botTicks > w.tick * 0.35, mvp = h === best;
      return { m, h, won: won && !gone, gone, mvp: mvp && !gone, delta: this.kind === "ranked" ? auraDelta({ won, gone, mvp, mine: m.aura, foes: foes.reduce((s, f) => s + f.aura, 0) / Math.max(1, foes.length), people: foes.length }) : 0 };
    });
    const tell = /* @__PURE__ */ __name((auras) => {
      const out = rows.map((r) => ({ name: r.m.name, seat: r.m.seat, won: r.won, gone: r.gone, mvp: r.mvp, delta: r.delta, aura: auras?.[r.m.id] }));
      for (const m of this.men) this.say(m, { t: "over", winner, kind: this.kind, saved: !!auras, rows: out });
      this.closed = true;
    }, "tell");
    if (this.kind !== "ranked") {
      tell(null);
      return;
    }
    this.save({ id: crypto.randomUUID(), seconds: Math.round(w.t), winner, rows: rows.map((r) => ({ id: r.m.id, hero: r.h.def0.id, team: r.m.team, won: r.won, gone: r.gone, mvp: r.mvp, k: r.h.kills, d: r.h.deaths, a: r.h.assists, delta: r.delta })) }).then(tell, (e) => {
      console.log("save failed", String(e));
      tell(null);
    });
  }
};
function mvpOf(w, winner) {
  const s = /* @__PURE__ */ __name((h) => h.kills * 3 + h.assists * 1.4 - h.deaths * 1.5 + h.dmgDone / 5e3 + h.turretDmg / 4e3 + h.healed / 9e3 + h.dmgTaken / 14e3, "s");
  return w.heroes.filter((h) => h.team === winner).sort((a, b) => s(b) - s(a))[0];
}
__name(mvpOf, "mvpOf");
var Queue = class {
  constructor(now, open, patience = 25e3) {
    this.now = now;
    this.open = open;
    this.patience = patience;
  }
  now;
  open;
  patience;
  static {
    __name(this, "Queue");
  }
  line = [];
  told = 0;
  get size() {
    return this.line.length;
  }
  join(who, peer) {
    const o = this.line.find((x) => x.who.id === who.id);
    if (o) {
      this.line = this.line.filter((x) => x !== o);
      o.peer.send(JSON.stringify({ t: "no", why: "Voc\xEA entrou na fila em outra aba", fatal: true, code: "twice" }));
      o.peer.close();
    }
    this.line.push({ who, peer, at: this.now() });
    this.tell(true);
  }
  drop(peer) {
    this.line = this.line.filter((x) => x.peer !== peer);
  }
  tell(force = false) {
    const now = this.now();
    if (!force && now - this.told < 1e3) return;
    this.told = now;
    const left = this.line[0] ? Math.max(0, Math.ceil((this.line[0].at + this.patience - now) / 1e3)) : 0;
    for (const x of this.line) x.peer.send(JSON.stringify({ t: "wait", n: this.line.length, left }));
  }
  async step() {
    while (this.line.length >= 10 || this.line[0] && this.now() - this.line[0].at >= this.patience) {
      const g2 = this.line.splice(0, 10);
      try {
        const code = await this.open(g2.map((x) => x.who));
        for (const x of g2) x.peer.send(JSON.stringify({ t: "match", code }));
      } catch (e) {
        console.log("open failed", String(e));
        for (const x of g2) x.peer.send(JSON.stringify({ t: "no", why: "N\xE3o deu para criar a partida. Tente de novo.", fatal: true }));
      }
      for (const x of g2) x.peer.close();
    }
    this.tell();
  }
};

// worker.ts
var ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var newCode = /* @__PURE__ */ __name(() => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => ABC[b % ABC.length]).join(""), "newCode");
var base = /* @__PURE__ */ __name((env, path, token, body) => fetch(env.SUPABASE_URL + path, { method: body === void 0 ? "GET" : "POST", headers: { apikey: env.SUPABASE_KEY, "content-type": "application/json", ...token ? { authorization: "Bearer " + token } : {} }, body: body === void 0 ? void 0 : JSON.stringify(body), signal: AbortSignal.timeout(8e3) }), "base");
async function whois(env, token) {
  if (typeof token !== "string" || token.length < 10 || token.length > 4e3) return null;
  const r = await base(env, "/rest/v1/rpc/me", token, {});
  if (!r.ok) return null;
  const d = await r.json();
  return d?.id && d.name ? { id: d.id, name: d.name, aura: d.aura ?? 0 } : null;
}
__name(whois, "whois");
async function save(env, r) {
  for (let i = 0; i < 4; i++) {
    if (i) await new Promise((f) => setTimeout(f, 700 * 2 ** i));
    try {
      const q = await base(env, "/rest/v1/rpc/finish_match", null, { p_secret: env.SERVER_SECRET, p_id: r.id, p_seconds: r.seconds, p_winner: r.winner, p_rows: r.rows });
      if (q.ok) return await q.json();
      console.log("save", q.status, (await q.text()).slice(0, 200));
      if (q.status === 403) break;
    } catch (e) {
      console.log("save", String(e));
    }
  }
  return null;
}
__name(save, "save");
function greet(env, ws, enter, hear, gone) {
  let known = false, busy = false;
  const peer = { send: /* @__PURE__ */ __name((m) => {
    try {
      ws.send(m);
    } catch {
    }
  }, "send"), close: /* @__PURE__ */ __name(() => {
    try {
      ws.close(1e3);
    } catch {
    }
  }, "close") }, no = /* @__PURE__ */ __name((why, code) => {
    peer.send(JSON.stringify({ t: "no", why, fatal: true, code }));
    peer.close();
  }, "no");
  ws.accept();
  const late = setTimeout(() => {
    if (!known) peer.close();
  }, 1e4);
  ws.addEventListener("message", async (e) => {
    if (typeof e.data !== "string" || e.data.length > 4096) return;
    let m;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    if (known) {
      hear(peer, m);
      return;
    }
    if (busy || m?.t !== "hi") return;
    busy = true;
    if (m.sim !== SIM) {
      no("O jogo foi atualizado. Recarregue a p\xE1gina para jogar online.", "old");
      return;
    }
    let w = null;
    try {
      w = await whois(env, m.token);
    } catch {
      no("O servidor de contas n\xE3o respondeu. Tente de novo.", "gone");
      return;
    }
    if (!w) {
      no("Entre na sua conta de novo.", "auth");
      return;
    }
    known = true;
    clearTimeout(late);
    enter(w, peer);
  });
  const end = /* @__PURE__ */ __name(() => {
    clearTimeout(late);
    if (known) {
      known = false;
      gone(peer);
    }
  }, "end");
  ws.addEventListener("close", end);
  ws.addEventListener("error", end);
}
__name(greet, "greet");
var socket = /* @__PURE__ */ __name((f) => {
  const p = new WebSocketPair();
  f(p[1]);
  return new Response(null, { status: 101, webSocket: p[0] });
}, "socket");
var RoomDO = class extends DurableObject {
  static {
    __name(this, "RoomDO");
  }
  room = null;
  clock = null;
  pace = 0;
  wind() {
    const want = this.room && !this.room.closed ? this.room.phase === "play" ? 33 : 250 : 0;
    if (want === this.pace) return;
    this.pace = want;
    if (this.clock) clearInterval(this.clock);
    this.clock = want ? setInterval(() => {
      try {
        this.room?.step();
      } catch (e) {
        console.log("step", String(e.stack ?? e));
      }
      this.wind();
    }, want) : null;
  }
  async open(code, who) {
    if (this.room && !this.room.closed) return false;
    this.room = new Room(code, who.length ? "ranked" : "casual", () => Date.now(), (r) => save(this.env, r), who);
    this.wind();
    return true;
  }
  async fetch() {
    return socket((ws) => {
      const r = this.room;
      if (!r || r.closed) {
        ws.accept();
        ws.send(JSON.stringify({ t: "no", why: "Sala n\xE3o encontrada. Confira o c\xF3digo.", fatal: true, code: "gone" }));
        ws.close(1e3);
        return;
      }
      greet(this.env, ws, (w, p) => {
        r.join(w, p);
        this.wind();
      }, (p, m) => {
        r.message(p, m);
      }, (p) => r.drop(p));
    });
  }
};
var QueueDO = class extends DurableObject {
  static {
    __name(this, "QueueDO");
  }
  clock = null;
  q;
  busy = false;
  constructor(s, env) {
    super(s, env);
    this.q = new Queue(() => Date.now(), (who) => openRoom(env, who), Number(env.PATIENCE) || 25e3);
  }
  wind() {
    if (this.q.size && !this.clock) this.clock = setInterval(async () => {
      if (this.busy) return;
      this.busy = true;
      try {
        await this.q.step();
      } finally {
        this.busy = false;
      }
      if (!this.q.size && this.clock) {
        clearInterval(this.clock);
        this.clock = null;
      }
    }, 500);
  }
  async fetch() {
    return socket((ws) => greet(this.env, ws, (w, p) => {
      this.q.join(w, p);
      this.wind();
    }, (p, m) => {
      if (m.t === "bye") {
        this.q.drop(p);
        p.close();
      }
    }, (p) => this.q.drop(p)));
  }
};
async function openRoom(env, who) {
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    if (await env.ROOM.get(env.ROOM.idFromName(code), { locationHint: "sam" }).open(code, who)) return code;
  }
  throw new Error("no free code");
}
__name(openRoom, "openRoom");
var worker_default = {
  async fetch(q, env) {
    const u2 = new URL(q.url), from2 = q.headers.get("origin") ?? "", ok = env.ORIGINS.split(",").includes(from2), H2 = { "access-control-allow-origin": ok ? from2 : "null", "access-control-allow-headers": "authorization", "access-control-allow-methods": "POST", vary: "origin" };
    if (u2.pathname === "/") return new Response(`Brainrot Legends ${SIM}`);
    if (!ok) return new Response("Origem n\xE3o permitida", { status: 403 });
    if (q.method === "OPTIONS") return new Response(null, { headers: H2 });
    if (u2.pathname === "/create" && q.method === "POST") {
      const w = await whois(env, (q.headers.get("authorization") ?? "").slice(7)).catch(() => null);
      if (!w) return Response.json({ why: "Entre na sua conta de novo." }, { status: 401, headers: H2 });
      return Response.json({ code: await openRoom(env, []) }, { headers: H2 });
    }
    if (q.headers.get("upgrade") !== "websocket") return new Response("?", { status: 404 });
    if (u2.pathname === "/queue") return env.QUEUE.get(env.QUEUE.idFromName("main"), { locationHint: "sam" }).fetch(q);
    const m = /^\/room\/([A-Z0-9]{5})$/.exec(u2.pathname);
    return m ? env.ROOM.get(env.ROOM.idFromName(m[1]), { locationHint: "sam" }).fetch(q) : new Response("?", { status: 404 });
  }
};

// ../node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-J4KW7n/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx2, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx2, dispatch, tail);
    }
  };
  return head(request, env, ctx2, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx2, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx2, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-J4KW7n/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx2) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx2);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx2) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx2);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx2, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx2) => {
      this.env = env;
      this.ctx = ctx2;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  QueueDO,
  RoomDO,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
