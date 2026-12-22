// The match server on Cloudflare: one Durable Object per room, one for the queue. Everything lives in memory while the match lasts.
import { DurableObject } from 'cloudflare:workers';
import { Queue, Room, SIM, type Peer, type Result, type Who } from './room';
import type { FromPlayer } from '../src/net/proto';
interface Env { ROOM: DurableObjectNamespace<RoomDO>; QUEUE: DurableObjectNamespace<QueueDO>; SUPABASE_URL: string; SUPABASE_KEY: string; SERVER_SECRET: string; ORIGINS: string; PATIENCE?: string }
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => ABC[b % ABC.length]).join('');
const base = (env: Env, path: string, token: string | null, body?: unknown) => fetch(env.SUPABASE_URL + path, { method: body === undefined ? 'GET' : 'POST', headers: { apikey: env.SUPABASE_KEY, 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(8000) });
/** Asks Supabase whose token this is */
async function whois(env: Env, token: unknown): Promise<Who | null> { if (typeof token !== 'string' || token.length < 10 || token.length > 4000) return null; const r = await base(env, '/rest/v1/rpc/me', token, {}); if (!r.ok) return null; const d = await r.json() as { id?: string; name?: string; aura?: number } | null; return d?.id && d.name ? { id: d.id, name: d.name, aura: d.aura ?? 0 } : null; }
async function save(env: Env, r: Result): Promise<Record<string, number> | null> { for (let i = 0; i < 4; i++) { if (i) await new Promise(f => setTimeout(f, 700 * 2 ** i)); try { const q = await base(env, '/rest/v1/rpc/finish_match', null, { p_secret: env.SERVER_SECRET, p_id: r.id, p_seconds: r.seconds, p_winner: r.winner, p_rows: r.rows }); if (q.ok) return await q.json(); console.log('save', q.status, (await q.text()).slice(0, 200)); if (q.status === 403) break; } catch (e) { console.log('save', String(e)); } } return null; }
/** Socket of someone who has not yet said who they are: ten seconds to do it */
function greet(env: Env, ws: WebSocket, enter: (w: Who, p: Peer) => void, hear: (p: Peer, m: FromPlayer) => void, gone: (p: Peer) => void) {
  let known = false, busy = false; const peer: Peer = { send: m => { try { ws.send(m); } catch { /* already closed */ } }, close: () => { try { ws.close(1000); } catch { /* already closed */ } } }, no = (why: string, code: string) => { peer.send(JSON.stringify({ t: 'no', why, fatal: true, code })); peer.close(); }; ws.accept(); const late = setTimeout(() => { if (!known) peer.close(); }, 10e3);
  ws.addEventListener('message', async e => {
    if (typeof e.data !== 'string' || e.data.length > 4096) return; let m: FromPlayer; try { m = JSON.parse(e.data); } catch { return; } if (known) { hear(peer, m); return; } if (busy || m?.t !== 'hi') return; busy = true; if (m.sim !== SIM) { no('O jogo foi atualizado. Recarregue a página para jogar online.', 'old'); return; }
    let w: Who | null = null; try { w = await whois(env, m.token); } catch { no('O servidor de contas não respondeu. Tente de novo.', 'gone'); return; } if (!w) { no('Entre na sua conta de novo.', 'auth'); return; } known = true; clearTimeout(late); enter(w, peer);
  });
  const end = () => { clearTimeout(late); if (known) { known = false; gone(peer); } }; ws.addEventListener('close', end); ws.addEventListener('error', end);
}
const socket = (f: (ws: WebSocket) => void) => { const p = new WebSocketPair(); f(p[1]); return new Response(null, { status: 101, webSocket: p[0] }); };
export class RoomDO extends DurableObject<Env> {
  private room: Room | null = null; private clock: ReturnType<typeof setInterval> | null = null; private pace = 0;
  private wind() { const want = this.room && !this.room.closed ? this.room.phase === 'play' ? 33 : 250 : 0; if (want === this.pace) return; this.pace = want; if (this.clock) clearInterval(this.clock); this.clock = want ? setInterval(() => { try { this.room?.step(); } catch (e) { console.log('step', String((e as Error).stack ?? e)); } this.wind(); }, want) : null; }
  async open(code: string, who: Who[]): Promise<boolean> { if (this.room && !this.room.closed) return false; this.room = new Room(code, who.length ? 'ranked' : 'casual', () => Date.now(), r => save(this.env, r), who); this.wind(); return true; }
  async fetch(): Promise<Response> {
    return socket(ws => { const r = this.room; if (!r || r.closed) { ws.accept(); ws.send(JSON.stringify({ t: 'no', why: 'Sala não encontrada. Confira o código.', fatal: true, code: 'gone' })); ws.close(1000); return; } greet(this.env, ws, (w, p) => { r.join(w, p); this.wind(); }, (p, m) => { r.message(p, m); }, p => r.drop(p)); });
  }
}
export class QueueDO extends DurableObject<Env> {
  private clock: ReturnType<typeof setInterval> | null = null; private q: Queue; private busy = false;
  constructor(s: DurableObjectState, env: Env) { super(s, env); this.q = new Queue(() => Date.now(), who => openRoom(env, who), Number(env.PATIENCE) || 25e3); }
  private wind() { if (this.q.size && !this.clock) this.clock = setInterval(async () => { if (this.busy) return; this.busy = true; try { await this.q.step(); } finally { this.busy = false; } if (!this.q.size && this.clock) { clearInterval(this.clock); this.clock = null; } }, 500); }
  async fetch(): Promise<Response> { return socket(ws => greet(this.env, ws, (w, p) => { this.q.join(w, p); this.wind(); }, (p, m) => { if (m.t === 'bye') { this.q.drop(p); p.close(); } }, p => this.q.drop(p))); }
}
async function openRoom(env: Env, who: Who[]): Promise<string> { for (let i = 0; i < 5; i++) { const code = newCode(); if (await env.ROOM.get(env.ROOM.idFromName(code), { locationHint: 'sam' }).open(code, who)) return code; } throw new Error('no free code'); }
export default {
  async fetch(q: Request, env: Env): Promise<Response> {
    const u = new URL(q.url), from = q.headers.get('origin') ?? '', ok = env.ORIGINS.split(',').includes(from), H = { 'access-control-allow-origin': ok ? from : 'null', 'access-control-allow-headers': 'authorization', 'access-control-allow-methods': 'POST', vary: 'origin' };
    if (u.pathname === '/') return new Response(`Brainrot Legends ${SIM}`); if (!ok) return new Response('Origem não permitida', { status: 403 }); if (q.method === 'OPTIONS') return new Response(null, { headers: H });
    if (u.pathname === '/create' && q.method === 'POST') { const w = await whois(env, (q.headers.get('authorization') ?? '').slice(7)).catch(() => null); if (!w) return Response.json({ why: 'Entre na sua conta de novo.' }, { status: 401, headers: H }); return Response.json({ code: await openRoom(env, []) }, { headers: H }); }
    if (q.headers.get('upgrade') !== 'websocket') return new Response('?', { status: 404 }); if (u.pathname === '/queue') return env.QUEUE.get(env.QUEUE.idFromName('main'), { locationHint: 'sam' }).fetch(q); const m = /^\/room\/([A-Z0-9]{5})$/.exec(u.pathname); return m ? env.ROOM.get(env.ROOM.idFromName(m[1]), { locationHint: 'sam' }).fetch(q) : new Response('?', { status: 404 });
  }
} satisfies ExportedHandler<Env>;
