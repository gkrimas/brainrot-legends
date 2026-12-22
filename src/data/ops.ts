// The vocabulary skills are written in. A skill is a list of small steps; the engine (engine/cast.ts) runs them and
// the renderer (effects/) draws them. `m` is always a multiplier of the skill's damage, per hit.
/** What happens to each enemy struck */
export interface Eff {
  stun?: number; root?: number; mute?: number; fear?: number; charm?: number; sleep?: number; hex?: number; /** thrown in the air, seconds */ up?: number;
  /** [fraction, seconds] */ slow?: [number, number]; /** metres away from the centre; negative pulls in */ knock?: number; /** stun when a knocked enemy hits a wall or another enemy */ slam?: number;
  /** [total damage multiplier, seconds] */ burn?: [number, number]; /** [defence, seconds] */ shred?: [number, number]; /** [fraction of damage lost, seconds] */ weak?: [number, number];
  /** stacks needed, then extra multiplier and effect */ mark?: [number, number, Eff?]; /** extra damage: fraction of target's max life */ hp?: number; /** up to this much more damage as the target's life drops */ miss?: number; /** heals this fraction of the damage */ steal?: number;
  /** extra multiplier when the target is already slowed, stunned or burning */ combo?: number; /** reveals */ see?: number;
}
export type At = 'me' | 'aim' | 'foe' | 'pad';
export interface Mod { dur: number; shield?: number; heal?: number; regen?: number; ms?: number; as?: number; def?: number; atk?: number; range?: number; steal?: number; tank?: number; reflect?: number; stealth?: number; inv?: number; undying?: boolean; /** falling only knocks down: gets up with half life */ rise?: boolean; size?: number; free?: boolean; /** the next n basic attacks (0 = all while it lasts) */ hit?: { n: number; m: number; e?: Eff; splash?: number; look?: string }; end?: Op[]; look?: string }
export type Op =
  | { k: 'shot'; n?: number; fan?: number; gap?: number; r?: number; v?: number; far?: number; m?: number; e?: Eff; pierce?: boolean; back?: boolean; hop?: number; split?: number; end?: Op[]; home?: boolean; wave?: number; grow?: number; drag?: boolean; hook?: 'pull' | 'go'; trail?: Op; look: string; looks?: string[]; size?: number; wide?: boolean; side?: number }
  | { k: 'hit'; at?: At; shape?: 'circ' | 'cone' | 'line' | 'ring'; r: number; ang?: number; len?: number; wait?: number; m?: number; e?: Eff; n?: number; gap?: number; step?: number; start?: number; scatter?: number; follow?: boolean; grow?: number; turn?: number; look: string; looks?: string[]; anim?: string; size?: number; /** one on every enemy hero this close */ each?: number }
  | { k: 'zone'; at?: At; shape?: 'circ' | 'line' | 'cone'; r: number; len?: number; ang?: number; dur: number; every?: number; wait?: number; m?: number; e?: Eff; pull?: number; go?: number; follow?: boolean; turn?: number; ramp?: number; ally?: Mod; heal?: number; end?: Op[]; look: string; anim?: string; size?: number }
  | { k: 'wall'; at?: At; len?: number; ring?: number; dur: number; guard?: boolean; go?: number; look: string; size?: number }
  | { k: 'dash'; far?: number; v?: number; r?: number; m?: number; e?: Eff; mode?: 'run' | 'jump' | 'blink' | 'dive' | 'behind'; carry?: boolean; first?: boolean; over?: boolean; away?: boolean; to?: 'pad'; end?: Op[]; trail?: Op; every?: number; inv?: boolean; look?: string }
  | ({ k: 'self' } & Mod) | ({ k: 'team'; r: number; one?: boolean; me?: boolean } & Mod)
  | { k: 'pet'; n?: number; at?: At; hp: number; m: number; dur: number; ms?: number; range?: number; as?: number; ai: 'chase' | 'turret' | 'bomb' | 'decoy'; e?: Eff; boom?: Op[]; look: string; size?: number; r?: number }
  | { k: 'trap'; n?: number; at?: At; r?: number; dur: number; gap?: number; spread?: number; trail?: boolean; ally?: Mod; boom?: Op[]; look: string; size?: number }
  | { k: 'bolt'; n?: number; r?: number; m?: number; e?: Eff; fall?: number; look: string }
  | { k: 'tie'; dur: number; far: number; m?: number; e?: Eff; end?: Op[]; look: string }
  | { k: 'flurry'; n: number; r: number; gap: number; m: number; e?: Eff; look: string }
  | { k: 'swap'; look: string } | { k: 'rewind' } | { k: 'pad'; dur: number; look: string } | { k: 'night'; dur: number } | { /** sets off your own traps now */ k: 'pop' }
  | { k: 'wait'; s: number; ops: Op[] };
export interface Skill {
  name: string; text: string; cd: number; dmg: number; /** dir: a direction; point: a spot; foe: locks the enemy nearest the aim; self: around the hero */ aim: 'dir' | 'point' | 'foe' | 'self';
  far: number; r: number; ops: Op[]; /** cast again within `win` seconds: n more times, running `ops` (or the same steps) */ re?: { win: number; n: number; ops?: Op[] };
  /** little model on the button */ icon: string; pose: 'throw' | 'swing' | 'spin' | 'dash' | 'jump' | 'power' | 'point'; /** good for running away */ flee?: boolean; /** starts a fight up close */ gap?: boolean; /** seconds until it lands */ t: number; /** width of the arrow for `dir` */ w: number; ang: number; ult: boolean;
}
