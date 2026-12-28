// The 50 heroes. Ranking, clan, power/speed/defense and skill names come from
// brainrotcharacters.net (snapshot of 21 Dec 2026). Skill behaviour, roles and numbers are ours.
import { KITS } from './kits';
import { teach } from './grow';
import type { Skill } from './ops';
export type Clan = 'Oceanini' | 'Bombardini' | 'Drinkellini' | 'Animalini' | 'Musichini' | 'Foodini' | 'Robotini' | 'Banditini' | 'Cosmicini';
export type Role = 'EXP' | 'Mid' | 'Gold' | 'Selva' | 'Roamer';
export interface HeroDef {
  id: string; name: string; clan: Clan; role: Role; auraRank: number; siteRank: number;
  baseStats: { power: number; speed: number; defense: number };
  modelPreset: string; colors: [string, string]; ranged: boolean; kit: Skill[];
}
export const CLANS: Record<Clan, { color: string; passive: string }> = {
  Oceanini: { color: '#35a7e8', passive: 'No rio: 18% mais rápido e recupera vida.' },
  Bombardini: { color: '#e8622c', passive: 'Causa 20% a mais de dano em torres e no data center.' },
  Drinkellini: { color: '#b9793f', passive: 'Habilidades recarregam 10% mais rápido.' },
  Animalini: { color: '#6cbf3c', passive: 'Causa 3% a mais de dano por aliado perto (até 9%).' },
  Musichini: { color: '#c65be0', passive: 'Todo 4º ataque ressoa e atinge inimigos em volta.' },
  Foodini: { color: '#f2b632', passive: 'Abater qualquer inimigo recupera 4% da vida máxima.' },
  Robotini: { color: '#8fa6b8', passive: 'Fora de combate, ganha escudo de 10% da vida máxima.' },
  Banditini: { color: '#d63b4c', passive: '10% de crítico. À noite, 8% mais rápido.' },
  Cosmicini: { color: '#7f6bf0', passive: 'Ganha 30% a mais de Aura, e ela rende mais.' }
};
export const ROLES: Record<Role, { label: string; lane: string }> = {
  EXP: { label: 'Lutador EXP', lane: 'EXP Lane' }, Mid: { label: 'Mago Mid', lane: 'Mid Lane' }, Gold: { label: 'Atirador Gold', lane: 'Gold Lane' },
  Selva: { label: 'Assassino da Selva', lane: 'Selva' }, Roamer: { label: 'Tanque Roamer', lane: 'Livre' }
};
let n = 0;
const H = (siteRank: number, id: string, name: string, clan: Clan, role: Role, stats: string, colors: string, ranged = role === 'Mid' || role === 'Gold'): HeroDef => {
  const [power, speed, defense] = stats.split('/').map(Number), [a, b] = colors.split(' ');
  return { id, name, clan, role, auraRank: ++n, siteRank, baseStats: { power, speed, defense }, modelPreset: id, colors: [a, b], ranged, kit: KITS[id] };
};
export const ROSTER: HeroDef[] = [
  H(1, 'bombardino', 'Bombardino Crocodilo', 'Bombardini', 'Gold', '9/8/7', '#8c9078 #a52a22'),
  H(2, 'tung', 'Tung Tung Tung Sahur', 'Musichini', 'EXP', '10/7/9', '#8a4d22 #c98a4a'),
  H(3, 'orcalero', 'Orcalero Orcala', 'Oceanini', 'EXP', '8/7/7', '#20242c #f2f2f0'),
  H(4, 'cappuccino', 'Cappuccino Assassino', 'Drinkellini', 'Selva', '7/10/4', '#f4f2ee #1d1d21'),
  H(5, 'combination', 'La Grande Combination', 'Cosmicini', 'Mid', '10/7/10', '#8a8f86 #c86a32'),
  H(6, 'vaca', 'La Vaca Saturno Saturnita', 'Cosmicini', 'Mid', '10/6/10', '#8d86c8 #d9a93c'),
  H(7, 'dragons', 'Los Dragons', 'Foodini', 'EXP', '8/7/7', '#3fc4d8 #f0b63a'),
  H(8, 'nuclearo', 'Nuclearo Dinossauro', 'Bombardini', 'Roamer', '10/6/9', '#6d7370 #b8c22a'),
  H(9, 'piccione', 'Piccione Macchina', 'Robotini', 'Gold', '7/8/7', '#9aa0a6 #4a6f5c'),
  H(10, 'garama', 'Garama and Madundung', 'Foodini', 'Roamer', '8/5/7', '#cfcfd6 #f0b63a'),
  H(11, 'lirili', 'Lirilì Larilà', 'Animalini', 'Roamer', '7/4/8', '#5f8f3a #8a6a4a'),
  H(12, 'tralalero', 'Tralalero Tralala', 'Oceanini', 'Selva', '7/9/4', '#5b7185 #1766e0'),
  H(13, 'footera', 'Gangster Footera', 'Banditini', 'EXP', '6/5/5', '#e0a07c #18181b'),
  H(14, 'sammyni', 'Sammyni Spookyni', 'Banditini', 'Mid', '8/7/7', '#5a2f8a #f08a24'),
  H(15, 'cocofanto', 'Cocofanto Elefanto', 'Foodini', 'Roamer', '7/5/9', '#7a4a2a #f4efe6'),
  H(16, 'graipussi', 'Graipussi Medussi', 'Oceanini', 'Mid', '6/5/6', '#8a4fd0 #d7a8ff'),
  H(17, 'plantbros', 'Plant Bros', 'Animalini', 'Gold', '9/6/7', '#d8327a #3f9a35'),
  H(18, 'draculino', 'Draculino', 'Animalini', 'Selva', '8/9/6', '#6a4a8a #8a1a2a'),
  H(19, 'sahurcomb', 'La Sahur Combination', 'Musichini', 'Roamer', '8/4/9', '#c23b2e #e8a13a'),
  H(20, 'seis7', '67', 'Musichini', 'Mid', '6/7/8', '#2f9fe8 #ffffff'),
  H(21, 'tatata', 'Ta Ta Ta Sahur', 'Musichini', 'EXP', '7/6/7', '#6b3226 #e0a07c'),
  H(22, 'glorbo', 'Glorbo Fruttodrillo', 'Foodini', 'EXP', '8/5/7', '#3f7a2c #a8d05a'),
  H(23, 'aipigeon', 'AI Pigeon', 'Animalini', 'Gold', '4/5/4', '#5f7a8a #4fae8a'),
  H(24, 'treaters', 'Los Treaters', 'Banditini', 'Gold', '7/7/7', '#d83a7a #f08a24'),
  H(25, 'gattino', 'Gattino Hydrantino', 'Animalini', 'Roamer', '8/6/9', '#d8281f #f2c22a'),
  H(26, 'celularcini', 'Celularcini Viciosini', 'Robotini', 'Mid', '7/4/6', '#f0f0f2 #ff7a3a'),
  H(27, 'skeletonini', 'Dragon Skeletonini', 'Cosmicini', 'Selva', '10/8/7', '#e6dfc8 #6f7f8a'),
  H(28, 'rexino', 'Rexino Ramino', 'Foodini', 'Mid', '8/6/7', '#9bc43a #d8322a'),
  H(29, 'odin', 'Odin Din Din Dun', 'Foodini', 'EXP', '9/5/7', '#f08a24 #c8501a'),
  H(30, 'bulbito', 'Bulbito Bandito Traktorito', 'Banditini', 'EXP', '8/6/7', '#8a7f3a #3f9a35'),
  H(31, 'patapim', 'Brr Brr Patapim', 'Animalini', 'Roamer', '7/4/8', '#5f7a3a #6b4a2e'),
  H(32, 'baselerina', 'Noooo My Baselerina', 'Bombardini', 'Roamer', '1/1/1', '#8a8478 #5f4a35'),
  H(33, 'skunki', 'Ski Ski Skunki', 'Animalini', 'Selva', '7/9/5', '#1e1e24 #c8323c'),
  H(34, 'onipanda', 'Oni Oni Panda', 'Animalini', 'EXP', '9/7/8', '#26262c #b8262a'),
  H(35, 'colacat', 'Cola Cat', 'Drinkellini', 'Gold', '6/8/5', '#9a9aa4 #6b2a14'),
  H(36, 'cucaracha', 'La Cucaracha', 'Musichini', 'Selva', '6/9/7', '#8a4a1e #3f9a4a'),
  H(37, 'vampi', 'Vampi Ribbitini', 'Animalini', 'Selva', '6/7/6', '#5f9a3a #8a1a2a'),
  H(38, 'tralaleritos', 'Los Tralaleritos', 'Oceanini', 'Gold', '4/6/3', '#6fa8d0 #2b7fe0'),
  H(39, 'mastodontico', 'Mastodontico Telepiedone', 'Cosmicini', 'Roamer', '9/5/8', '#6b4a2e #e0a07c'),
  H(40, 'espressona', 'Espressona Signora', 'Drinkellini', 'Mid', '5/6/4', '#1a1518 #f4efe6'),
  H(41, 'pengu', 'Pin Pin Pengu', 'Animalini', 'Selva', '6/7/7', '#26303c #f08a24'),
  H(42, 'puggies', 'Los Puggies', 'Animalini', 'Gold', '7/8/6', '#d8b07a #2a2222'),
  H(43, 'orcalitos', 'Los Orcalitos', 'Oceanini', 'Gold', '5/8/4', '#1e222a #f2f2f0'),
  H(44, 'gusini', 'Bombombini Gusini', 'Bombardini', 'Gold', '7/8/5', '#f2f2ee #5f6a4a'),
  H(46, 'chimpanzini', 'Chimpanzini Bananini', 'Animalini', 'EXP', '7/7/6', '#f0cc3a #3f8a35'),
  H(70, 'bobrito', 'Bobrito Bandito', 'Banditini', 'Selva', '6/8/5', '#6b4426 #2a2a30'),
  H(73, 'trippi', 'Trippi Troppi', 'Oceanini', 'Mid', '5/7/4', '#f0906a #7ad0c8'),
  H(87, 'ballerina', 'Ballerina Cappuccina', 'Drinkellini', 'Mid', '4/7/3', '#f0b8c4 #6b3d1e'),
  H(199, 'bananita', 'Bananita Dolfinita', 'Oceanini', 'Selva', '5/8/5', '#f4d03a #3f8fd0'),
  H(0, 'frigo', 'Frigo Camelo', 'Robotini', 'Roamer', '4/6/7', '#dfe8ec #d0a060')
];
export const HERO = Object.fromEntries(ROSTER.map(h => [h.id, h])) as Record<string, HeroDef>;
for (const h of ROSTER) teach(h.id, h.kit);
