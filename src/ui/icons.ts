// Skill and item pictures come from two sheets drawn by `npm run sheets`.
import { ROSTER } from '../data/roster50';
import { ITEMS } from '../data/items';
const HI = new Map(ROSTER.map((h, i) => [h.id, i])), II = new Map(Object.keys(ITEMS).map((k, i) => [k, i]));
const cell = (url: string, c: number, r: number, C: number, R: number) => ({ backgroundImage: `url(./${url})`, backgroundSize: `${C * 100}% ${R * 100}%`, backgroundPosition: `${c / (C - 1) * 100}% ${r / (R - 1) * 100}%` });
export const skillStyle = (id: string, i: number) => { const j = HI.get(id) ?? 0; return cell('skills.webp', j % 5 * 5 + i, Math.floor(j / 5), 25, 10); };
export const itemStyle = (id: string) => { const j = II.get(id) ?? 0; return cell('items.webp', j % 10, Math.floor(j / 10), 10, 8); };
