// What the site and the match server say to each other, and the numbers both have to agree on.
import type { Role } from '../data/roster50';
import type { Spell } from '../engine/world';
import type { Order } from '../engine/orders';
/** Changes whenever the rules change (see tools/sim.mjs): a page opened before an update has to reload before playing online */
declare const __SIM__: string;
export const SIM: string = typeof __SIM__ === 'string' ? __SIM__ : 'dev';
/** Ticks of the match in each turn, the unit the server hands out: 15 turns a second */
export const TURN = 2, SEATS = 10, MAX_MATCH = 30 * 60, ROLES5: Role[] = ['EXP', 'Mid', 'Gold', 'Selva', 'Roamer'];
export type Phase = 'lobby' | 'draft' | 'load' | 'play' | 'end';
export type Kind = 'ranked' | 'casual';
export interface Pick { id: string; role: Role; spells: [Spell, Spell]; build: string[] }
export interface Seat extends Pick { team: number; /** player's name; bots have none */ nick?: string }
export interface Member { name: string; aura: number; team: number; host: boolean; on: boolean; /** hero being looked at */ look: string; lock: Pick | null }
export interface RoomView { t: 'room'; code: string; kind: Kind; phase: Phase; level: number; left: number; you: number; members: Member[] }
/** One turn: its number alone when nobody did anything, otherwise followed by [seat, order] pairs */
export type Turn = number | [number, ...[number, Order][]];
export interface StartMsg { t: 'start'; seats: Seat[]; seed: number; skill: number; seat: number; now: number; log: Exclude<Turn, number>[] }
export interface Row { name: string; seat: number; won: boolean; gone: boolean; mvp: boolean; delta: number; /** new total; missing when the match does not count or the ranking could not be reached */ aura?: number }
export interface OverMsg { t: 'over'; winner: number; kind: Kind; saved: boolean; rows: Row[] }
export type FromServer = Turn | RoomView | StartMsg | OverMsg | { t: 'wait'; n: number; left: number } | { t: 'match'; code: string } | { t: 'no'; why: string; fatal?: boolean; code?: 'old' | 'auth' | 'gone' | 'twice' } | { t: 'pong'; c: number } | { t: 'desync' };
export type FromPlayer = { t: 'hi'; token: string; sim: string } | { t: 'side' } | { t: 'level'; v: number } | { t: 'go' } | { t: 'look'; id: string } | { t: 'lock'; pick: Pick } | { t: 'ready' } | { t: 'o'; o: Order[] } | { t: 'h'; k: number; d: number } | { t: 'again' } | { t: 'ping'; c: number } | { t: 'bye' };
