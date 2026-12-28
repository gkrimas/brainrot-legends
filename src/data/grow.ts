// What every skill gets better at when it goes up a rank. A damage skill grows its damage; one made to hold, protect, heal
// or move grows that instead, and its damage grows little or not at all.
import type { Eff, Mod, Op, Skill } from './ops';
/** How a number is written: seconds, a share, metres, a plain amount, healing or a shield (both also depend on the hero), a count */
type Fmt = 's' | '%' | 'm' | 'n' | 'hp' | 'x';
/** word: [label, how it is written, the numbers it changes] */
type Pick = (o: any) => [any, string | number][];
const eff = (k: keyof Eff, i = -1): Pick => o => i < 0 ? [[o, k]] : Array.isArray(o[k]) ? [[o[k], i]] : [], of = (kind: Op['k'][], k: string): Pick => o => kind.includes(o.k) ? [[o, k]] : [];
const isMod = (o: any) => o.k === 'self' || o.k === 'team' || (!o.k && 'dur' in o), mod = (k: keyof Mod): Pick => o => isMod(o) ? [[o, k]] : [];
export const WORDS: Record<string, [string, Fmt, Pick]> = {
  stun: ['Atordoamento', 's', eff('stun')], root: ['Tempo preso', 's', eff('root')], mute: ['Silêncio', 's', eff('mute')], fear: ['Medo', 's', eff('fear')], charm: ['Encanto', 's', eff('charm')], sleep: ['Sono', 's', eff('sleep')], hex: ['Tempo de abóbora', 's', eff('hex')], up: ['Tempo no ar', 's', eff('up')], slam: ['Atordoamento na batida', 's', eff('slam')], see: ['Tempo revelado', 's', eff('see')],
  slow: ['Lentidão', '%', eff('slow', 0)], weak: ['Fraqueza', '%', eff('weak', 0)], shred: ['Corte de defesa', 'n', eff('shred', 0)], burn: ['Queimadura', '%', eff('burn', 0)], miss: ['Bônus em ferido', '%', eff('miss')], combo: ['Bônus em preso ou lento', '%', eff('combo')], knock: ['Empurrão', 'm', eff('knock')], steal: ['Roubo de vida', '%', o => [[o, 'steal']]],
  shield: ['Escudo', 'hp', mod('shield')], heal: ['Cura', 'hp', o => isMod(o) || o.k === 'zone' ? [[o, 'heal']] : []], regen: ['Vida por segundo', 'n', mod('regen')], tank: ['Resistência', '%', mod('tank')], def: ['Defesa', 'n', mod('def')], reflect: ['Dano devolvido', '%', mod('reflect')], ms: ['Velocidade', '%', mod('ms')], as: ['Velocidade de ataque', '%', mod('as')], atk: ['Ataque', '%', mod('atk')], range: ['Alcance extra', 'm', mod('range')], stealth: ['Invisibilidade', 's', mod('stealth')], inv: ['Proteção total', 's', mod('inv')],
  dur: ['Duração', 's', of(['self', 'team'], 'dur')], zone: ['Duração da área', 's', of(['zone'], 'dur')], wall: ['Duração da parede', 's', of(['wall'], 'dur')], life: ['Tempo em campo', 's', of(['pet'], 'dur')], hp: ['Vida dos ajudantes', 'n', of(['pet'], 'hp')], pull: ['Puxão', 'm', of(['zone'], 'pull')],
  far: ['Alcance', 'm', of(['shot', 'dash'], 'far')], r: ['Raio', 'm', o => (o.k === 'hit' || o.k === 'zone') && (!o.shape || o.shape === 'circ') ? [[o, 'r']] : []],
  shots: ['Tiros', 'x', of(['shot'], 'n')], hits: ['Impactos', 'x', of(['hit', 'flurry'], 'n')], jumps: ['Alvos', 'x', o => o.k === 'bolt' ? [[o, 'n']] : o.k === 'shot' ? [[o, 'hop']] : []], split: ['Pedaços', 'x', of(['shot'], 'split')], pets: ['Ajudantes', 'x', of(['pet'], 'n')], traps: ['Armadilhas', 'x', of(['trap'], 'n')], blows: ['Ataques', 'x', o => isMod(o) && o.hit ? [[o.hit, 'n']] : []]
};
/** Beside the words above: `d` damage grows in full, `h` by half, `cd` the wait drops twice as fast; `word=1,2,3,4` gives the value at each rank */
const GROW: Record<string, [string, string, string, string]> = {
  bombardino: ['d up', 'shred h', 'far cd h', 'd r'], tung: ['knock slam h', 'stun d', 'fear h', 'as dur h'], orcalero: ['far h', 'shield reflect slow', 'd steal', 'd up pull'],
  cappuccino: ['d', 'stealth dur ms h', 'jumps=1,2,3,4 h', 'hits=5,6,7 h'], combination: ['d', 'stun r h', 'shield ms h', 'd root up'], vaca: ['d pull', 'shield ms', 'up r', 'd knock'],
  dragons: ['d slow burn', 'heal def ms', 'wall knock', 'hp life h'], nuclearo: ['d slow', 'shield h', 'weak zone h', 'd tank'], piccione: ['d', 'slow zone far', 'd slow', 'range as dur h'],
  garama: ['weak zone', 'slow root zone', 'shield reflect', 'heal tank zone'], lirili: ['d up', 'stun r', 'cd h', 'stun slow h'], tralalero: ['jumps=2,3,4,5 slow h', 'ms knock h', 'up h', 'd miss'],
  footera: ['d stun', 'far stun cd', 'fear weak', 'shield atk dur h'], sammyni: ['split=2,3,4,5 h', 'd slow', 'fear h', 'd fear slow'], cocofanto: ['stun far', 'pull knock slam h', 'def shield reflect', 'fear far h'],
  graipussi: ['sleep burn h', 'jumps=1,2,3,4 h', 'life hp slow h', 'sleep heal'], plantbros: ['life hp h', 'root far', 'traps=2,3,4,5 slow h', 'd r slow'], draculino: ['far cd h', 'jumps=3,4,5,6 steal', 'd steal slow', 'steal as h'],
  sahurcomb: ['d up', 'zone ms h', 'wall knock', 'stun as'], seis7: ['d', 'far h', 'wall cd h', 'd up'], tatata: ['d knock', 'd weak', 'heal zone', 'shield charm h'],
  glorbo: ['stun steal far', 'shots=5,6,8,9', 'ms tank h', 'd miss steal'], aipigeon: ['d far', 'zone r slow h', 'mute slow h', 'd miss'], treaters: ['d stun', 'far h', 'hex far', 'hits=10,12,14 h'],
  gattino: ['pull slow h', 'tank reflect stun', 'slow up zone', 'd up'], celularcini: ['shots=4,5,6,7', 'charm far', 'stun h', 'd slow'], skeletonini: ['d', 'd knock', 'wall slow', 'dur hp as'],
  rexino: ['d slow', 'stun far', 'blows=3,4,5,6 as h', 'd up'], odin: ['knock slam h', 'd', 'shield ms slow', 'shield atk def h'], bulbito: ['d knock', 'slow ms zone', 'ms as heal', 'd stun'],
  patapim: ['d up', 'root h', 'knock slam regen', 'shield regen root'], baselerina: ['d stun', 'inv dur shield', 'tank ms h', 'heal regen stun h'], skunki: ['ms slow zone h', 'weak slow h', 'd knock', 'd slow'],
  onipanda: ['d steal', 'up far', 'charm tank def', 'atk steal ms h'], colacat: ['d stun slow', 'knock h', 'up h', 'd knock slow'], cucaracha: ['far cd', 'as h', 'dur tank ms', 'pets=4,6,8 root h'],
  vampi: ['far cd h', 'far steal slow h', 'charm far', 'd steal'], tralaleritos: ['d', 'far ms', 'shield h', 'd pull slow'], mastodontico: ['d up', 'mute zone', 'far slow cd', 'stun pull h'],
  espressona: ['d slow', 'd slow', 'charm far', 'd burn slow'], pengu: ['knock slam h', 'slow see h', 'd knock', 'd up'], puggies: ['d', 'steal as far', 'sleep r', 'pets=2,3,4 as h'],
  orcalitos: ['split=3,4,6,7 h', 'blows=2,3,4,5 as', 'd slow', 'd slow wall'], gusini: ['hits=3,4,5,6', 'ms as slow', 'traps=1,2,3,4 root', 'd slow'], chimpanzini: ['up far h', 'stun far', 'shield knock ms', 'd stun tank'],
  bobrito: ['d combo', 'zone ms slow', 'wall slow', 'd slow'], trippi: ['d fear', 'jumps=3,4,5,6 h', 'stealth dur ms slow', 'd root hex'], ballerina: ['d ms', 'd', 'stun h', 'd charm up'],
  bananita: ['far slow ms h', 'traps=2,3,4,5 ms', 'mute shred', 'd pull tank'], frigo: ['slow stun h', 'heal ms', 'wall slow up', 'stun slow h']
};
const E4 = [.8, .93, 1.07, 1.2], R4 = [.9, .97, 1.03, 1.1], E3 = [.8, 1, 1.2], R3 = [.92, 1, 1.08], TOP: Record<string, number> = { slow: .8, tank: .7, weak: .6, reflect: .6 };
export interface Grown extends Skill { /** damage curve: full, half, none */ curve: 'd' | 'h' | ''; /** cooldown lost per rank */ cut: number; /** what the tip lists: label, how to write it, value at this rank */ rows: [string, Fmt, number][] }
/** Which hero and slot a skill belongs to is kept on the skill itself, so any copy can be looked up */
const made = new WeakMap<Skill, Grown[]>(), words = new WeakMap<Skill, string>();
export function teach(id: string, kit: Skill[]) { kit.forEach((s, i) => words.set(s, GROW[id][i])); }
const walk = (o: any, f: (o: any) => void) => { if (Array.isArray(o)) for (const q of o) { if (q && typeof q === 'object') walk(q, f); } else if (o && typeof o === 'object') { f(o); for (const k in o) if (o[k] && typeof o[k] === 'object') walk(o[k], f); } };
const copy = (o: any): any => Array.isArray(o) ? o.map(copy) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, copy(v)])) : o;
/** The skill as it is at a rank (1 and up). Made once and shared: steps are compared by identity while a match runs */
export function grown(s: Skill, rank: number): Grown {
  let l = made.get(s); if (!l) {
    const n = s.ult ? 3 : 4, w = (words.get(s) ?? 'd').split(' '); l = Array.from({ length: n }, (_, i) => {
      const c: Grown = { ...s, ops: copy(s.ops), re: s.re && { ...s.re, ops: s.re.ops && copy(s.re.ops) }, curve: w.includes('d') ? 'd' : w.includes('h') ? 'h' : '', cut: s.ult ? .13 : w.includes('cd') ? .12 : .06, rows: [] };
      for (const q of w) {
        const [k, list] = q.split('='), W = WORDS[k]; if (!W) continue; const f = (k === 'far' || k === 'r' ? s.ult ? R3 : R4 : s.ult ? E3 : E4)[i]; let top = 0, neg = false;
        walk([c.ops, c.re?.ops ?? []], o => { for (const [t, p] of W[2](o)) { const v = t[p]; if (typeof v !== 'number' || (!v && !list)) continue; if (list && k !== 'traps' && k !== 'pets' && k !== 'jumps' && v < 2) continue; if (k === 'ms' && v < 0) continue; const x = list ? +list.split(',')[i] : W[1] === 'n' || W[1] === 'hp' ? Math.round(v * f) : Math.round(v * f * 1000) / 1000; t[p] = TOP[k] ? Math.min(TOP[k], x) : x; top = Math.max(top, Math.abs(t[p])); neg ||= t[p] < 0; } });
        if (k === 'far') { c.far = Math.round(s.far * f * 100) / 100; top = c.far; } if (k === 'r') { c.r = Math.round(s.r * f * 100) / 100; if (s.w === s.r) c.w = c.r; } if (k === 'jumps' && s.ops[0].k === 'shot') top++; c.rows.push([k === 'pull' && neg ? 'Empurrão' : W[0], W[1], top]);
      }
      return c;
    }); made.set(s, l);
  }
  return l[Math.min(l.length, Math.max(1, rank)) - 1];
}
/** Hero ids and words, for the check in tools/grow.ts */
export const TABLE = GROW;
