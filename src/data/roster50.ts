// The 50 heroes. Ranking, clan, power/speed/defense and skill names come from
// brainrotcharacters.net (snapshot of 21 Dec 2026). Skill behaviour, roles and numbers are ours.
export type Clan = 'Oceanini' | 'Bombardini' | 'Drinkellini' | 'Animalini' | 'Musichini' | 'Foodini' | 'Robotini' | 'Banditini' | 'Cosmicini';
export type Role = 'EXP' | 'Mid' | 'Gold' | 'Selva' | 'Roamer';
/** line: shot | circ: area at a point | dash: rush through | jump: leap and slam | nova: area around self
 *  cone: fan | buff: self | team: allies around | rain: area with repeated hits | pull: hook | ray: long instant line */
export type SkillType = 'line' | 'circ' | 'dash' | 'jump' | 'nova' | 'cone' | 'buff' | 'team' | 'rain' | 'pull' | 'ray';
export interface Skill {
  name: string; type: SkillType; cd: number; dmg: number;
  range: number; radius: number; delay: number; speed: number; hits: number; count: number;
  stun: number; slow: number; slowT: number; knock: number; pierce: boolean;
  shield: number; heal: number; ms: number; as: number; def: number; stealth: number; dur: number;
}
export interface HeroDef {
  id: string; name: string; clan: Clan; role: Role; auraRank: number; siteRank: number;
  baseStats: { power: number; speed: number; defense: number };
  modelPreset: string; colors: [string, string]; ranged: boolean; kit: [Skill, Skill, Skill];
}
export const CLANS: Record<Clan, { color: string; passive: string }> = {
  Oceanini: { color: '#35a7e8', passive: 'No rio: 18% mais rápido e recupera vida.' },
  Bombardini: { color: '#e8622c', passive: 'Causa 20% a mais de dano em torres e no Núcleo.' },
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
const D: Skill = { name: '', type: 'line', cd: 8, dmg: 0, range: 7, radius: 1, delay: 0, speed: 17, hits: 1, count: 1, stun: 0, slow: 0, slowT: 0, knock: 0, pierce: false, shield: 0, heal: 0, ms: 0, as: 0, def: 0, stealth: 0, dur: 0 };
type O = Partial<Skill>;
const mk = (type: SkillType, base: O) => (name: string, cd: number, dmg: number, o: O = {}): Skill => ({ ...D, type, ...base, name, cd, dmg, ...o });
const line = mk('line', { range: 9, radius: .7 }), circ = mk('circ', { range: 7.5, radius: 2.4, delay: .55 }), dash = mk('dash', { range: 5.5, radius: 1.3 }), jump = mk('jump', { range: 6, radius: 2.6 }),
  nova = mk('nova', { range: 0, radius: 3.4, delay: .2 }), cone = mk('cone', { range: 5.2, radius: .62 }), buff = mk('buff', { range: 0, dur: 4 }), team = mk('team', { range: 0, radius: 7, dur: 3.5 }),
  rain = mk('rain', { range: 8, radius: 3, hits: 5, delay: .4, dur: 2.5 }), pull = mk('pull', { range: 8.5, radius: .8, speed: 20, stun: .5 }), ray = mk('ray', { range: 16, radius: 1.2, delay: .75 });
let n = 0;
const H = (siteRank: number, id: string, name: string, clan: Clan, role: Role, stats: string, colors: string, kit: [Skill, Skill, Skill], ranged = role === 'Mid' || role === 'Gold'): HeroDef => {
  const [power, speed, defense] = stats.split('/').map(Number), [a, b] = colors.split(' ');
  return { id, name, clan, role, auraRank: ++n, siteRank, baseStats: { power, speed, defense }, modelPreset: id, colors: [a, b], ranged, kit };
};
export const ROSTER: HeroDef[] = [
  H(1, 'bombardino', 'Bombardino Crocodilo', 'Bombardini', 'Gold', '9/8/7', '#8c9078 #a52a22', [circ('Aerial Bombardment', 8, 270), cone('Propeller Shred', 10, 200, { knock: 2 }), rain('Bombardino Finale', 42, 900, { range: 12, radius: 3.8, hits: 6 })]),
  H(2, 'tung', 'Tung Tung Tung Sahur', 'Musichini', 'EXP', '10/7/9', '#8a4d22 #c98a4a', [cone('Sacred Bat Strike', 6.5, 250), nova('Kentongan Resonance', 11, 190, { slow: .35, slowT: 1.5 }), jump('Sahur Apocalypso', 40, 520, { range: 7, radius: 3.4, stun: 1 })]),
  H(3, 'orcalero', 'Orcalero Orcala', 'Oceanini', 'EXP', '8/7/7', '#20242c #f2f2f0', [jump('Tidal Slam', 9, 250, { slow: .3, slowT: 1.2 }), buff('Sonar Shield', 12, 0, { shield: 430, def: 15, dur: 3.5 }), nova('Abisso Orcalero', 42, 560, { radius: 5, delay: .5, stun: .9 })]),
  H(4, 'cappuccino', 'Cappuccino Assassino', 'Drinkellini', 'Selva', '7/10/4', '#f4f2ee #1d1d21', [dash('Twin Katana Blitz', 7, 270), buff('Shadow Brew Vanish', 14, 0, { stealth: 2.2, ms: .3, dur: 2.2 }), jump('Frapputora no Jutsu', 38, 640, { range: 6.5, radius: 2.2 })]),
  H(5, 'combination', 'La Grande Combination', 'Cosmicini', 'Mid', '10/7/10', '#8a8f86 #c86a32', [line('Sextuple Strike', 7, 260, { count: 3 }), team('Combinasion Aura', 14, 0, { shield: 260 }), circ('Combinasion Finale', 42, 720, { range: 9, radius: 3.8, delay: .8, stun: .8 })]),
  H(6, 'vaca', 'La Vaca Saturno Saturnita', 'Cosmicini', 'Mid', '10/6/10', '#8d86c8 #d9a93c', [circ('Planetary Stomp', 7.5, 310), buff('Ring Orbit Shield', 14, 0, { shield: 330, ms: .2, dur: 3 }), circ('Saturno Cosmico Finale', 44, 800, { range: 10, radius: 4, delay: 1, slow: .5, slowT: 2 })]),
  H(7, 'dragons', 'Los Dragons', 'Foodini', 'EXP', '8/7/7', '#3fc4d8 #f0b63a', [cone('Triple Breath', 7, 240, { range: 6, slow: .25, slowT: 1.2 }), buff('Craft Pad Recall', 15, 0, { heal: 300, def: 12, dur: 3 }), jump('Tre Draghi Finale', 41, 560, { radius: 3.6, knock: 2.5 })]),
  H(8, 'nuclearo', 'Nuclearo Dinossauro', 'Bombardini', 'Roamer', '10/6/9', '#6d7370 #b8c22a', [line('Atomic Breath', 9, 230, { pierce: true, slow: .35, slowT: 1.3 }), buff('Reactor Shield', 13, 0, { shield: 520, dur: 4 }), nova('Armageddon Nucleare', 44, 600, { radius: 5.2, delay: .9, stun: 1.1 })]),
  H(9, 'piccione', 'Piccione Macchina', 'Robotini', 'Gold', '7/8/7', '#9aa0a6 #4a6f5c', [line('Laser Volley', 7, 230, { count: 2, pierce: true }), circ('Quantum Rocket', 11, 260, { range: 9, slow: .35, slowT: 1.4 }), line('Sbadabim Finale', 40, 820, { count: 5, range: 12, pierce: true })]),
  H(10, 'garama', 'Garama and Madundung', 'Foodini', 'Roamer', '8/5/7', '#cfcfd6 #f0b63a', [cone('Salt Storm Sting', 8, 210, { slow: .3, slowT: 1.5 }), circ('Honey Trap Pour', 13, 160, { radius: 3, slow: .6, slowT: 2 }), team('Salt and Honey Finale', 46, 0, { heal: 380, shield: 380, radius: 8 })]),
  H(11, 'lirili', 'Lirilì Larilà', 'Animalini', 'Roamer', '7/4/8', '#5f8f3a #8a6a4a', [nova('Cactus Quake', 9, 220, { slow: .3, slowT: 1.4 }), circ('Chrono Pause', 14, 150, { radius: 2.6, stun: 1.1, delay: .7 }), nova('Tic Tac Eternale', 46, 420, { radius: 5.5, delay: .7, stun: 1.4 })]),
  H(12, 'tralalero', 'Tralalero Tralala', 'Oceanini', 'Selva', '7/9/4', '#5b7185 #1766e0', [cone('Tidal Uppercut', 7, 270, { range: 3.8 }), dash('Sneaker Sprint', 9, 190, { range: 6.5 }), dash('Tralalero Ultimato', 38, 620, { range: 9, radius: 1.7, stun: .6 })]),
  H(13, 'footera', 'Gangster Footera', 'Banditini', 'EXP', '6/5/5', '#e0a07c #18181b', [jump('Stomp Threat', 8, 260, { range: 5 }), circ('Sunglasses Gaze', 12, 170, { radius: 1.8, stun: .9, delay: .45 }), buff('Criminalera Infinita', 42, 0, { as: .7, ms: .25, shield: 480, dur: 6 })]),
  H(14, 'sammyni', 'Sammyni Spookyni', 'Banditini', 'Mid', '8/7/7', '#5a2f8a #f08a24', [line('Candy Toss', 6.5, 280), nova('Star Coat Swirl', 11, 240, { slow: .35, slowT: 1.5 }), rain('Dolcetto Finale', 42, 880, { radius: 3.6, slow: .25, slowT: .8 })]),
  H(15, 'cocofanto', 'Cocofanto Elefanto', 'Foodini', 'Roamer', '7/5/9', '#7a4a2a #f4efe6', [dash('Coconut Cannon', 9, 210, { range: 7, stun: .7 }), buff('Husk Armor', 14, 0, { shield: 380, def: 30, dur: 4 }), jump('Sound of Your Fear', 44, 430, { range: 7, radius: 3.8, stun: 1.2 })]),
  H(16, 'graipussi', 'Graipussi Medussi', 'Oceanini', 'Mid', '6/5/6', '#8a4fd0 #d7a8ff', [line('Memory Sting', 7, 270, { slow: .3, slowT: 1.2 }), circ('Champagne Burst', 11, 260, { radius: 2.8, knock: 2 }), team('Solar Eclipse Lullaby', 44, 480, { heal: 260, radius: 6.5, stun: .8 })]),
  H(17, 'plantbros', 'Plant Bros', 'Animalini', 'Gold', '9/6/7', '#d8327a #3f9a35', [cone('Petal Snap', 8, 230, { range: 4.5, slow: .3, slowT: 1.2 }), line('Stem Strike', 9, 260), rain('Giardino Finale', 42, 850, { range: 9, radius: 3.8, slow: .3, slowT: .7 })]),
  H(18, 'draculino', 'Draculino', 'Animalini', 'Selva', '8/9/6', '#6a4a8a #8a1a2a', [dash('Cape Vanish', 9, 220, { range: 6 }), jump('Night Dive', 8, 260, { range: 5 }), nova('Notte Eterna', 40, 560, { radius: 4.6, delay: .4, slow: .5, slowT: 2 })]),
  H(19, 'sahurcomb', 'La Sahur Combination', 'Musichini', 'Roamer', '8/4/9', '#c23b2e #e8a13a', [cone('Triple Beat Knock', 8, 220, { knock: 2.4 }), rain('Teapot Steam Cloud', 14, 330, { radius: 3.2, slow: .35, slowT: .8 }), nova('Sveglia Combinata Finale', 45, 480, { radius: 5, delay: .7, stun: 1.2 })]),
  H(20, 'seis7', '67', 'Musichini', 'Mid', '6/7/8', '#2f9fe8 #ffffff', [line('Seesaw Palm Wave', 6.5, 250, { count: 2, pierce: true }), buff('Blocky Digit Wall', 14, 0, { shield: 420, dur: 3 }), circ('Sei Sette Finale', 42, 767, { range: 9, radius: 3.6, delay: .9, stun: .7 })]),
  H(21, 'tatata', 'Ta Ta Ta Sahur', 'Musichini', 'EXP', '7/6/7', '#6b3226 #e0a07c', [nova('Bedug Drumming', 7.5, 240), cone('Scalding Steam Blast', 10, 230, { range: 6, slow: .3, slowT: 1.4 }), nova('Richiamo Finale', 42, 520, { radius: 5, delay: .5, knock: 3, shield: 300, dur: 4 })]),
  H(22, 'glorbo', 'Glorbo Fruttodrillo', 'Foodini', 'EXP', '8/5/7', '#3f7a2c #a8d05a', [dash('Melon Jaw Bite', 9, 240, { range: 4.5, slow: .3, slowT: 1.2 }), cone('Seed Shotgun', 7.5, 240, { range: 5.8 }), jump('Morso Sacro', 40, 580, { range: 5.5, radius: 2.8, heal: 350 })]),
  H(23, 'aipigeon', 'AI Pigeon', 'Animalini', 'Gold', '4/5/4', '#5f7a8a #4fae8a', [line('Close Lean', 7, 260), circ('Whispered Reminder', 12, 200, { radius: 2, stun: .7 }), ray('Sussurro Finale', 40, 760)]),
  H(24, 'treaters', 'Los Treaters', 'Banditini', 'Gold', '7/7/7', '#d83a7a #f08a24', [line('Three Door Knock', 7, 270, { count: 3 }), dash('Wagon Charge', 12, 180, { range: 5 }), rain('Dolcetto o Scherzetto', 42, 870, { range: 9, radius: 3.8, hits: 6 })]),
  H(25, 'gattino', 'Gattino Hydrantino', 'Animalini', 'Roamer', '8/6/9', '#d8281f #f2c22a', [line('Hydrant Blast', 9, 210, { pierce: true, knock: 2.6 }), buff('Cast Iron Stance', 13, 0, { shield: 420, def: 25, dur: 3.5 }), nova('Idrante Finale', 45, 460, { radius: 5, delay: .5, stun: 1.1 })]),
  H(26, 'celularcini', 'Celularcini Viciosini', 'Robotini', 'Mid', '7/4/6', '#f0f0f2 #ff7a3a', [line('Notification Storm', 6.5, 270, { count: 3 }), circ('Doom Scroll Lock', 13, 190, { radius: 1.8, stun: 1, delay: .5 }), rain('Vicio Infinito', 42, 900, { range: 9, radius: 3.8, slow: .35, slowT: .7 })]),
  H(27, 'skeletonini', 'Dragon Skeletonini', 'Cosmicini', 'Selva', '10/8/7', '#e6dfc8 #6f7f8a', [pull('Rib Cage Snare', 11, 200, { range: 6.5 }), cone('Bone Wing Sweep', 7, 270, { range: 4.6 }), nova('Ossario Finale', 40, 600, { radius: 4.8, delay: .6 })]),
  H(28, 'rexino', 'Rexino Ramino', 'Foodini', 'Mid', '8/6/7', '#9bc43a #d8322a', [cone('Boiling Spill', 7, 300, { range: 6, slow: .25, slowT: 1 }), pull('Noodle Whip', 13, 210, { range: 7.5 }), circ('Tre Minuti', 41, 760, { range: 8, radius: 3.8, delay: .9, knock: 2.5 })]),
  H(29, 'odin', 'Odin Din Din Dun', 'Foodini', 'EXP', '9/5/7', '#f08a24 #c8501a', [cone('Citrus Haymaker', 7.5, 270, { range: 3.8, knock: 2 }), line('Seed Barrage', 9, 200, { count: 3 }), nova('Pompa Arancia', 42, 480, { radius: 4.6, stun: .8, shield: 400, dur: 4 })]),
  H(30, 'bulbito', 'Bulbito Bandito Traktorito', 'Banditini', 'EXP', '8/6/7', '#8a7f3a #3f9a35', [nova('Tractor Drift', 8, 230, { slow: .3, slowT: 1.2 }), buff('Sausage Turbo', 13, 0, { ms: .45, as: .35, dur: 3.5 }), dash('Great Belarusian Field Drift', 40, 560, { range: 9, radius: 2, stun: .7 })]),
  H(31, 'patapim', 'Brr Brr Patapim', 'Animalini', 'Roamer', '7/4/8', '#5f7a3a #6b4a2e', [nova('Giant Foot Stomp', 9, 230, { stun: .5 }), circ('Forest Root Snare', 13, 170, { radius: 2.8, stun: 1, delay: .7 }), nova('Radice Eterna', 46, 420, { radius: 6, delay: .6, slow: .6, slowT: 3, shield: 450, dur: 5 })]),
  H(32, 'baselerina', 'Noooo My Baselerina', 'Bombardini', 'Roamer', '1/1/1', '#8a8478 #5f4a35', [cone('Collapsing Wall Slam', 8, 230, { stun: .4 }), buff('Debris Shield Shuffle', 13, 0, { shield: 520, dur: 4 }), nova('Crollo Totale Ballerina', 44, 560, { radius: 5.2, delay: .8, knock: 3 })]),
  H(33, 'skunki', 'Ski Ski Skunki', 'Animalini', 'Selva', '7/9/5', '#1e1e24 #c8323c', [dash('Downhill Rush', 7.5, 250, { range: 6.5 }), cone('Tail Cloud', 11, 200, { range: 5.5, slow: .45, slowT: 1.8 }), dash('Discesa Libera', 38, 600, { range: 10, radius: 1.8 })]),
  H(34, 'onipanda', 'Oni Oni Panda', 'Animalini', 'EXP', '9/7/8', '#26262c #b8262a', [cone('Ringed Club Swing', 7, 260, { range: 4.2 }), dash('Horn Charge', 11, 200, { range: 6, stun: .6 }), jump('Notte Oni', 41, 580, { radius: 3.2, slow: .4, slowT: 1.8 })]),
  H(35, 'colacat', 'Cola Cat', 'Drinkellini', 'Gold', '6/8/5', '#9a9aa4 #6b2a14', [cone('Fizz Burst', 9, 230, { knock: 2.4 }), line('Ice Cube Volley', 7, 260, { count: 2, slow: .3, slowT: 1.2 }), line('Caduta della Cola', 40, 780, { range: 12, radius: 1.9, pierce: true, slow: .3, slowT: 1.5 })]),
  H(36, 'cucaracha', 'La Cucaracha', 'Musichini', 'Selva', '6/9/7', '#8a4a1e #3f9a4a', [dash('Six Leg Scuttle', 7, 240, { range: 6.5 }), buff('Shell Harden', 13, 0, { shield: 320, def: 20, dur: 3 }), nova('Ya No Puede Caminar', 38, 580, { radius: 4.4, slow: .5, slowT: 2 })]),
  H(37, 'vampi', 'Vampi Ribbitini', 'Animalini', 'Selva', '6/7/6', '#5f9a3a #8a1a2a', [jump('Cape Leap', 8, 260, { range: 6.5, radius: 2.2 }), circ('Red Collar Stare', 13, 170, { radius: 1.7, stun: .9, delay: .45 }), nova('Notte di Rane', 39, 520, { radius: 4.8, heal: 380, delay: .3 })]),
  H(38, 'tralaleritos', 'Los Tralaleritos', 'Oceanini', 'Gold', '4/6/3', '#6fa8d0 #2b7fe0', [line('Swarm Rush', 7, 270, { count: 3 }), team('Chant Shield', 14, 0, { shield: 220, ms: .2 }), rain('Tralala Tornado Infinito', 41, 880, { range: 9, radius: 3.4, hits: 6 })]),
  H(39, 'mastodontico', 'Mastodontico Telepiedone', 'Cosmicini', 'Roamer', '9/5/8', '#6b4a2e #e0a07c', [line('Earth Kick', 9, 230, { radius: 1.1, stun: .6 }), nova('Static Broadcast', 12, 180, { radius: 4, slow: .45, slowT: 1.8 }), rain('Vortice Cosmico', 45, 520, { range: 7, radius: 4.2, slow: .5, slowT: .8 })]),
  H(40, 'espressona', 'Espressona Signora', 'Drinkellini', 'Mid', '5/6/4', '#1a1518 #f4efe6', [line('Espresso Shot', 6, 290), circ('Shadow Charm', 13, 180, { radius: 1.8, stun: 1, delay: .5 }), ray('Veleno Espresso Nero', 40, 780, { slow: .4, slowT: 2 })]),
  H(41, 'pengu', 'Pin Pin Pengu', 'Animalini', 'Selva', '6/7/7', '#26303c #f08a24', [ray('Helmet Lamp', 9, 240, { range: 9, delay: .35, radius: .9 }), dash('Belly Slide', 8, 230, { range: 7 }), jump('Giù nella Miniera', 39, 600, { range: 7.5, radius: 3, knock: 2 })]),
  H(42, 'puggies', 'Los Puggies', 'Animalini', 'Gold', '7/8/6', '#d8b07a #2a2222', [line('Triple Approach', 7, 270, { count: 3 }), dash('Tongue Out Charge', 12, 180, { range: 5 }), line('Tre Fratelli', 40, 800, { range: 12, radius: 1.6, pierce: true, stun: .5 })]),
  H(43, 'orcalitos', 'Los Orcalitos', 'Oceanini', 'Gold', '5/8/4', '#1e222a #f2f2f0', [dash('Sneaker Slide', 10, 200, { range: 5 }), line('Orcala Echo', 7, 250, { radius: 1, pierce: true }), circ('Tridente Orcala', 40, 780, { range: 10, radius: 3.4, delay: .8, slow: .4, slowT: 1.8 })]),
  H(44, 'gusini', 'Bombombini Gusini', 'Bombardini', 'Gold', '7/8/5', '#f2f2ee #5f6a4a', [rain('Grenade Barrage', 9, 330, { range: 8, radius: 2.6, hits: 3, dur: 1.2 }), buff('Jet Evasion', 13, 0, { ms: .5, as: .3, dur: 2.5 }), circ('Bombardino Fratello Finale', 41, 800, { range: 11, radius: 3.6, delay: .8 })]),
  H(46, 'chimpanzini', 'Chimpanzini Bananini', 'Animalini', 'EXP', '7/7/6', '#f0cc3a #3f8a35', [jump('Banana Slam', 8, 250, { range: 5 }), buff('Peel Shield', 13, 0, { shield: 420, ms: .2, dur: 3.5 }), nova('Bananino Ultimato', 41, 560, { radius: 4.6, delay: .4, stun: .9 })]),
  H(70, 'bobrito', 'Bobrito Bandito', 'Banditini', 'Selva', '6/8/5', '#6b4426 #2a2a30', [dash('Shadow Ambush', 7.5, 270, { range: 5.5 }), buff('Smoke Dam', 14, 0, { stealth: 2, ms: .25, dur: 2 }), line('Colpo di Stato', 38, 640, { count: 5, range: 8 })]),
  H(73, 'trippi', 'Trippi Troppi', 'Oceanini', 'Mid', '5/7/4', '#f0906a #7ad0c8', [line('Psychedelic Pulse', 6.5, 270, { radius: 1, pierce: true }), buff('Shell Shift', 14, 0, { shield: 330, ms: .3, dur: 2.5 }), rain('Troppa Trippa Infinita', 41, 900, { range: 9, radius: 3.8, slow: .3, slowT: .7 })]),
  H(87, 'ballerina', 'Ballerina Cappuccina', 'Drinkellini', 'Mid', '4/7/3', '#f0b8c4 #6b3d1e', [line('Pirouette Strike', 6.5, 270, { radius: 1.1, pierce: true }), dash('Graceful Evasion', 11, 170, { range: 5.5 }), nova('Cappuccina Mortale', 40, 640, { radius: 4.8, delay: .4 })]),
  H(199, 'bananita', 'Bananita Dolfinita', 'Oceanini', 'Selva', '5/8/5', '#f4d03a #3f8fd0', [jump('Golden Arc Splash', 7.5, 260, { range: 6 }), dash('Banana Slick Trail', 10, 200, { slow: .35, slowT: 1.5 }), jump('Frulli Finale Dorato', 38, 600, { range: 8, radius: 3.2, slow: .4, slowT: 1.5 })]),
  H(0, 'frigo', 'Frigo Camelo', 'Robotini', 'Roamer', '4/6/7', '#dfe8ec #d0a060', [cone('Cryo Blast', 9, 210, { range: 6, slow: .45, slowT: 1.6 }), team('Supply Cache', 14, 0, { heal: 240 }), nova('Fardello Glaciale', 45, 440, { radius: 5.2, delay: .6, stun: 1.3 })])
];
export const HERO = Object.fromEntries(ROSTER.map(h => [h.id, h])) as Record<string, HeroDef>;
