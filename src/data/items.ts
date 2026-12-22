import type { Role } from './roster50';
export interface Item { id: string; name: string; cost: number; text: string; atk?: number; pow?: number; hp?: number; def?: number; as?: number; crit?: number; cdr?: number; ls?: number; ms?: number; regen?: number; pen?: number }
export const ITEMS: Record<string, Item> = Object.fromEntries(([
  { id: 'tenis', name: 'Tênis do Tralalero', cost: 700, ms: .55, hp: 150, text: 'Velocidade +11%, vida +150' },
  { id: 'taco', name: 'Taco Sagrado', cost: 1750, atk: 55, pen: .15, text: 'Ataque +55, 15% de penetração' },
  { id: 'helice', name: 'Hélice Turbo', cost: 1600, as: .35, crit: .15, text: 'Vel. de ataque +35%, crítico +15%' },
  { id: 'katana', name: 'Katana Espresso', cost: 1800, atk: 50, ls: .12, text: 'Ataque +50, roubo de vida 12%' },
  { id: 'bigode', name: 'Bigode Crítico', cost: 1950, atk: 45, crit: .25, text: 'Ataque +45, crítico +25%' },
  { id: 'machado', name: 'Machado do Drift', cost: 1700, atk: 35, hp: 550, cdr: .1, text: 'Ataque +35, vida +550, recarga -10%' },
  { id: 'anel', name: 'Anel de Saturno', cost: 1750, pow: 110, cdr: .1, text: 'Poder +110, recarga -10%' },
  { id: 'cristal', name: 'Cristal Delulu', cost: 1850, pow: 130, pen: .15, text: 'Poder +130, 15% de penetração' },
  { id: 'grimorio', name: 'Grimório do Chat', cost: 1650, pow: 90, hp: 350, ls: .08, text: 'Poder +90, vida +350, cura por dano 8%' },
  { id: 'casco', name: 'Casco de Coco', cost: 1500, def: 35, hp: 450, text: 'Defesa +35, vida +450' },
  { id: 'geladeira', name: 'Geladeira Blindada', cost: 1650, hp: 900, regen: 14, text: 'Vida +900, regeneração +14/s' },
  { id: 'colete', name: 'Colete Anti-Ratio', cost: 1600, def: 50, cdr: .08, text: 'Defesa +50, recarga -8%' }
] as Item[]).map(i => [i.id, i]));
export const BUILDS: Record<Role, string[]> = {
  EXP: ['tenis', 'machado', 'casco', 'katana', 'colete', 'taco'], Mid: ['tenis', 'anel', 'cristal', 'grimorio', 'anel', 'cristal'], Gold: ['tenis', 'helice', 'taco', 'katana', 'bigode', 'helice'],
  Selva: ['tenis', 'taco', 'machado', 'bigode', 'katana', 'casco'], Roamer: ['tenis', 'casco', 'geladeira', 'colete', 'machado', 'geladeira']
};
