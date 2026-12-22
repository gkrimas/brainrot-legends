// One passive per hero. The rules are data; engine/talent.ts runs them. Icons are props from effects/propdata.ts.
import type { Eff, Mod } from './ops';
/** Bonuses in the same units as item stats, except hp and atk, which are fractions */
export interface Gain { atk?: number; pow?: number; hp?: number; def?: number; as?: number; ms?: number; range?: number; ls?: number; cdr?: number }
export interface Passive {
  name: string; text: string; icon: string;
  /** every level: gets bigger */ grow?: Gain & { size: number };
  /** permanent stacks */ stack?: Gain & { on: 'takedown' | 'last'; cap: number; size?: number; lose?: number };
  /** every n-th basic attack */ nth?: { n: number; m: number; splash?: number; e?: Eff; pair?: boolean; gold?: number; look: string };
  /** chance on basic attacks */ crit?: { p: number; x: number }; bash?: { p: number; m: number; s: number; look: string }; twin?: { p: number; look: string };
  /** chance to ignore basics, or everything */ dodge?: number; blur?: number;
  /** each spell cast */ spell?: Gain & { n: number; dur: number }; over?: { m: number; e?: Eff; look: string }; quake?: { r: number; m: number; stun: number; look: string }; mist?: { p: number; dur: number }; twice?: number; wet?: { r: number; heal: number };
  /** skill hits */ drain?: number; scald?: number; weight?: number;
  /** same target again and again */ focus?: { m: number; cap: number }; venom?: { v: number; cap: number }; combo?: { n: number; hits: number; m: number; ls: number }; frost?: { n: number; e: Eff; look: string }; steal?: { as: number; cap: number };
  /** defence */ shell?: number; block?: number; back?: number; stink?: Eff; bank?: { p: number; cap: number }; panic?: { at: number; cd: number }; reborn?: { cd: number; k: number }; boom?: { m: number; r: number };
  /** always around you */ burn?: { r: number; v: number }; ally?: { r: number; as?: number; cool?: number; def?: number }; foe?: { r: number; ms: number; as: number }; trample?: number; feast?: { r: number; heal: number; gold: number };
  auraMod?: Mod; /** the rest */ night?: Gain; solo?: { r: number; m: number }; bounce?: { n: number; k: number }; split?: { n: number; k: number }; run?: { m: number; far: number; e?: Eff; look: string }; guise?: boolean; bounty?: number; ambush?: number; reset?: number; rage?: { as: number; ls: number };
}
const pc = (v: number) => `${Math.round(v * 100)}%`;
export const PASSIVES: Record<string, Passive> = {
  bombardino: { name: 'Sobrou Bomba', text: 'Cada 4º ataque deixa cair uma bomba que explode em volta do alvo.', icon: 'bomb', nth: { n: 4, m: .75, splash: 2.6, look: 'bomb' } },
  tung: { name: 'Tora Crescente', text: 'Cresce a cada nível. Fica com mais vida e bate mais forte, mas o taco fica pesado e o ritmo cai um pouco.', icon: 'giantbat', grow: { size: .045, hp: .012, atk: .02, as: -.008 } },
  orcalero: { name: 'Couro de Kraken', text: 'Ao perder 16% da vida em pouco tempo, sacode o corpo: limpa controles e lentidão e ganha escudo.', icon: 'shell2', shell: .16 },
  cappuccino: { name: 'Golpe de Misericórdia', text: '13% de chance de um ataque causar 240% de dano.', icon: 'katana1', crit: { p: .13, x: 2.4 } },
  combination: { name: 'Mais Um na Fusão', text: 'Cada spell usada acelera você e fortalece as próximas. Junta até 4 cargas.', icon: 'fusion', spell: { n: 4, dur: 7, ms: .18, pow: 11 } },
  vaca: { name: 'Peso de Planeta', text: 'Suas spells também arrancam 3% da vida atual do alvo.', icon: 'planet', weight: .03 },
  dragons: { name: 'Sangue de Dragão', text: 'Os ataques queimam em leque quem estiver atrás do alvo.', icon: 'dragon', nth: { n: 1, m: .26, splash: 2.6, look: '' } },
  nuclearo: { name: 'Vazamento', text: 'Irradia quem fica por perto o tempo todo. Quanto mais nível, mais tóxico.', icon: 'atom', burn: { r: 3.6, v: 5 } },
  piccione: { name: 'Mira Zoom', text: 'O alcance dos ataques aumenta a cada nível.', icon: 'camera', grow: { size: .004, range: .09 } },
  garama: { name: 'Mesa Farta', text: 'Quando um inimigo cai perto de você, os aliados em volta comem: recuperam vida e ganham um trocado.', icon: 'honey', feast: { r: 9, heal: .015, gold: 6 } },
  lirili: { name: 'Nem Aconteceu', text: '14% de chance de voltar no tempo e ignorar qualquer dano.', icon: 'clock', blur: .14 },
  tralalero: { name: 'Pega Embalo', text: 'Depois de correr 7 metros, o próximo ataque é uma bicuda que dói mais e deixa lento.', icon: 'sneaker', run: { m: .7, far: 7, e: { slow: [.3, 1] }, look: 'sneaker' } },
  footera: { name: 'Respeito Acumulado', text: 'Cada abate ou assistência dá vida para sempre, e ele vai ficando maior.', icon: 'chain', stack: { on: 'takedown', cap: 14, hp: .016, atk: .006, size: .018, lose: 0 } },
  sammyni: { name: 'Bala Carregada', text: 'Depois de usar uma spell, o próximo ataque estoura em doces e deixa lento.', icon: 'candy', over: { m: .55, e: { slow: [.35, .8] }, look: 'candy' } },
  cocofanto: { name: 'Casca Grossa', text: 'Todo golpe perde uma parte fixa do dano na casca. Ótimo contra ataques rápidos.', icon: 'cocoshell', block: 14 },
  graipussi: { name: 'Muitos Braços', text: 'Os ataques atingem mais 2 inimigos por perto com 45% do dano.', icon: 'octopus', split: { n: 2, k: .45 } },
  plantbros: { name: 'Seiva Venenosa', text: 'Cada ataque soma veneno no alvo, até 5 vezes.', icon: 'poison', venom: { v: 5, cap: 5 } },
  draculino: { name: 'Bicho da Noite', text: 'À noite corre mais, ataca mais rápido e suga mais vida.', icon: 'bats', night: { ms: .55, as: .28, ls: .08 } },
  sahurcomb: { name: 'Batuque Geral', text: 'Aliados por perto atacam 12% mais rápido e aguentam mais.', icon: 'drum', ally: { r: 9, as: .12, def: 6 } },
  seis7: { name: 'Seis Sete', text: 'O 6º e o 7º ataques de cada série são dobrados. Six seveeen.', icon: 'seven', nth: { n: 7, m: 1, pair: true, look: 'seven' } },
  tatata: { name: 'Insistência', text: 'Bater no mesmo alvo dói cada vez mais, até 8 vezes.', icon: 'bat', focus: { m: .055, cap: 8 } },
  glorbo: { name: 'Costas de Melancia', text: 'Golpes pelas costas causam 30% menos dano.', icon: 'melon', back: .3 },
  aipigeon: { name: 'Atirador Solitário', text: 'Sem inimigos num raio de 5 metros, os ataques causam 22% a mais.', icon: 'eye', solo: { r: 5, m: .22 } },
  treaters: { name: 'Doce ou Imposto', text: 'Cada 4º ataque em um herói cobra ouro dele e causa dano extra.', icon: 'moeda', nth: { n: 4, m: .55, gold: 14, look: 'gold' } },
  gattino: { name: 'Vazou!', text: 'Cada spell sua respinga água e cura os aliados por perto.', icon: 'hydrant', wet: { r: 7, heal: .03 } },
  celularcini: { name: 'Mais um Seguidor', text: 'Cada abate ou assistência dá poder de spell para sempre.', icon: 'like', stack: { on: 'takedown', cap: 16, pow: 7, lose: 0 } },
  skeletonini: { name: 'Osso Duro', text: 'Ao morrer, se remonta com 30% da vida. Volta a funcionar depois de 240 s.', icon: 'skeleton', reborn: { cd: 240, k: .3 } },
  rexino: { name: 'Caldo Fervendo', text: 'Spells deixam o alvo queimando por 3 s conforme a vida máxima dele.', icon: 'noodle', scald: .024 },
  odin: { name: 'Tremor', text: 'Cada spell faz o chão tremer: dano em volta e um tranco de 0,35 s.', icon: 'quake', quake: { r: 3.4, m: .5, stun: .35, look: 'orange' } },
  bulbito: { name: 'Sai da Frente', text: 'Atropela quem encostar enquanto anda. Quanto mais rápido, mais dói.', icon: 'tractor', trample: 1 },
  patapim: { name: 'Virou Mato', text: 'Parado por 1,5 s fora de combate, ou dentro de um arbusto, fica invisível. Sai mais rápido.', icon: 'tree', guise: true },
  baselerina: { name: 'Guarda Rancor', text: 'Guarda 25% do dano que leva e devolve tudo no próximo ataque.', icon: 'house', bank: { p: .25, cap: .12 } },
  skunki: { name: 'Fedor Defensivo', text: 'Quem acerta você de perto fica lento e bate mais fraco.', icon: 'stink', stink: { slow: [.18, 1], weak: [.12, 1.5] } },
  onipanda: { name: 'Briga de Bar', text: '14% de chance de desviar de um ataque e 14% de acertar um crítico de 200%.', icon: 'club', dodge: .14, crit: { p: .14, x: 2 } },
  colacat: { name: 'Muito Gás', text: 'Cada spell dá velocidade de ataque por 6 s. Junta até 4 cargas.', icon: 'cola', spell: { n: 4, dur: 6, as: .12 } },
  cucaracha: { name: 'Barata Voa', text: 'Ao cair abaixo de 25% da vida, some e dispara por 1,6 s. Recarrega em 35 s.', icon: 'roach', panic: { at: .25, cd: 35 } },
  vampi: { name: 'Pega Emprestado', text: 'Cada ataque em herói rouba cadência e velocidade por 5 s, até 8 vezes.', icon: 'fang', steal: { as: .045, cap: 8 } },
  tralaleritos: { name: 'Somos Três', text: '18% de chance de um irmão aparecer no ataque e morder junto por 5 s.', icon: 'minishark', twin: { p: .18, look: 'minishark' } },
  mastodontico: { name: 'Telepisão', text: '17% de chance de um ataque virar pisão: dano extra e 0,6 s de atordoamento.', icon: 'foot', bash: { p: .17, m: .6, s: .6, look: 'foot' } },
  espressona: { name: 'Cafeína no Ar', text: 'Spells suas e dos aliados por perto recarregam 12% mais rápido.', icon: 'espresso', ally: { r: 9, cool: .12 } },
  pengu: { name: 'Ponta de Gelo', text: 'O 4º ataque no mesmo alvo congela por 0,7 s.', icon: 'icecube', frost: { n: 4, e: { stun: .7 }, look: 'ice' } },
  puggies: { name: 'Pega a Bolinha', text: 'Os ataques quicam em até 2 inimigos, perdendo força a cada salto.', icon: 'beachball', bounce: { n: 2, k: .55 } },
  orcalitos: { name: 'Cardume', text: 'Cada último golpe chama mais um para o cardume: +1,5 de ataque, até 36. Metade foge quando você morre.', icon: 'dolphin', stack: { on: 'last', cap: 24, lose: .5 } },
  gusini: { name: 'Ovo Podre', text: 'Ao morrer, explode com tudo. Abates e assistências cortam 25% das recargas.', icon: 'egg', boom: { m: 1, r: 4 }, reset: .25 },
  chimpanzini: { name: 'Bastão do Macaco', text: 'Depois de 4 ataques no mesmo alvo, os 4 seguintes batem 45% mais forte e curam.', icon: 'banana', combo: { n: 4, hits: 4, m: .45, ls: .3 } },
  bobrito: { name: 'Procura-se', text: 'Abates rendem 35% mais ouro. O primeiro golpe fora de combate causa 60% a mais.', icon: 'tommy', bounty: .35, ambush: .6 },
  trippi: { name: 'Falha na Matrix', text: '22% de chance de uma spell sair duas vezes, de graça.', icon: 'swap', twice: .22 },
  ballerina: { name: 'Pirueta', text: 'Depois de uma spell, desvia de 60% dos ataques por 1,6 s e ganha velocidade.', icon: 'tutu', mist: { p: .6, dur: 1.6 } },
  bananita: { name: 'Escorregou, Perdeu', text: 'Abates e assistências cortam 60% das recargas em andamento.', icon: 'peel', reset: .6 },
  frigo: { name: 'Porta Aberta', text: 'O frio que sai da geladeira deixa inimigos por perto mais lentos para andar e atacar.', icon: 'fridge', foe: { r: 5.5, ms: .12, as: .15 } }
};
/** Flat attack for last-hit stacks (orcalitos) */
export const LAST_ATK = 1.5;
/** Short lines with the numbers that change during the match */
export const passiveNow = (p: Passive, n: number, lvl: number) => p.grow ? `Agora: ${pc((lvl - 1) * p.grow.size)} maior` : p.stack ? `Cargas: ${n}/${p.stack.cap}` : p.spell ? `Cargas: ${n}/${p.spell.n}` : '';
