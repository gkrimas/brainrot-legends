// Aura won and lost in the open queue, and the titles it gives. Beating people is worth much more than beating bots.
export interface Case { won: boolean; /** left, or let a bot play most of the match */ gone: boolean; mvp: boolean; mine: number; /** average Aura of the people on the other side */ foes: number; /** how many people were there, 0 to 5 */ people: number }
export function auraDelta(c: Case): number {
  if (c.gone) return -30; const h = Math.min(5, c.people) / 5, tilt = c.people ? Math.max(-.5, Math.min(.5, (c.foes - c.mine) / 800)) : 0;
  if (!c.people) return c.won ? (c.mine < 600 ? 8 : 3) + (c.mvp ? 2 : 0) : -4;
  return c.won ? Math.round((12 + 16 * h) * (1 + tilt)) + (c.mvp ? 5 : 0) : -Math.round((7 + 11 * h) * (1 - tilt)) + (c.mvp ? 3 : 0);
}
export const TITLES: [number, string, string][] = [[0, 'Sem aura', '#a99d8a'], [60, 'Farmando', '#7dff8a'], [180, 'Rizzler', '#4ab8ff'], [400, 'Sigma', '#b98aff'], [750, 'Mogador', '#ff8a4a'], [1200, 'Lenda do Lore', '#ff5a7a'], [2000, 'Aura Infinita', '#ffd84a']];
export const titleOf = (aura: number) => TITLES.reduce((b, t) => aura >= t[0] ? t : b);
export const nextTitle = (aura: number) => TITLES.find(t => t[0] > aura) ?? null;
