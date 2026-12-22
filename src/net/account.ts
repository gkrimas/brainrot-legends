// The player's account: user name, password and an e-mail to get it back. Talks straight to Supabase; the session stays on this device.
import { NET, ONLINE } from './config';
export interface Card { id?: string; name: string; aura: number; best: number; wins: number; losses: number; mvps: number; kills: number; deaths: number; assists: number; streak: number; hero: string | null; place?: number | null }
interface Session { a: string; r: string; exp: number }
const KEY = 'bl-session', OFFLINE = 'Sem conexão com o servidor. Confira a internet e tente de novo.';
export class Fault extends Error { }
type Reply = { access_token?: string; refresh_token?: string; expires_in?: number; error_code?: string; code?: string; msg?: string; message?: string };
const TEXT: Record<string, string> = { user_already_exists: 'Esse e-mail já tem conta. Tente entrar ou recuperar a senha.', email_exists: 'Esse e-mail já tem conta. Tente entrar ou recuperar a senha.', weak_password: 'Senha fraca: use pelo menos 8 letras ou números.', email_address_invalid: 'Esse e-mail não parece válido.', validation_failed: 'Confira o e-mail digitado.', invalid_credentials: 'Usuário ou senha não conferem.', over_email_send_rate_limit: 'Muitos e-mails enviados agora há pouco. Espere alguns minutos.', over_request_rate_limit: 'Muitas tentativas. Espere um pouco.', same_password: 'Essa já é a sua senha.', email_address_not_authorized: 'O envio de e-mail ainda não foi ligado no servidor.' };
export class Account {
  me: Card | null = null; /** came from the link in the e-mail and has to choose a new password */ renew = false; private s: Session | null = null; private busy: Promise<string | null> | null = null;
  constructor(private changed: () => void) {
    if (!ONLINE) return; const h = new URLSearchParams(location.hash.slice(1)); if (h.get('access_token')) { this.keep({ access_token: h.get('access_token')!, refresh_token: h.get('refresh_token') ?? '', expires_in: +(h.get('expires_in') ?? 3600) }); this.renew = h.get('type') === 'recovery'; history.replaceState(null, '', location.pathname + location.search); } else try { this.s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { /* storage blocked */ }
  }
  get in() { return !!this.s; }
  private keep(r: Reply | null) { this.s = r?.access_token ? { a: r.access_token, r: r.refresh_token ?? '', exp: Date.now() + (r.expires_in ?? 3600) * 1000 } : null; try { if (this.s) localStorage.setItem(KEY, JSON.stringify(this.s)); else localStorage.removeItem(KEY); } catch { /* storage blocked */ } }
  private async call<T>(path: string, body: unknown, o: { token?: string | null; method?: string } = {}): Promise<T> {
    let r: Response; try { r = await fetch(NET.supabase + path, { method: o.method ?? 'POST', headers: { apikey: NET.key, 'content-type': 'application/json', ...(o.token ? { authorization: 'Bearer ' + o.token } : {}) }, body: JSON.stringify(body), signal: AbortSignal.timeout(12000) }); } catch { throw new Fault(OFFLINE); }
    const t = await r.text(); let d: unknown = null; try { d = t ? JSON.parse(t) : null; } catch { /* not JSON */ } if (r.ok) return d as T; const e = (d ?? {}) as Reply, code = e.error_code ?? e.code ?? ''; if (e.message === 'wait') throw new Fault('Muitas tentativas com esse usuário. Espere dez minutos ou entre com o e-mail.'); throw Object.assign(new Fault(TEXT[code] ?? (r.status === 429 ? TEXT.over_request_rate_limit : r.status >= 500 ? 'O servidor não respondeu direito. Tente de novo.' : 'Não deu certo. Tente de novo.')), { status: r.status });
  }
  /** A token that still works, renewed when about to end; null when signed out */
  async token(): Promise<string | null> { const s = this.s; if (!s) return null; if (s.exp > Date.now() + 60e3) return s.a; return this.busy ??= this.call<Reply>('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.r }).then(r => { this.keep(r); return r.access_token ?? null; }).catch(e => { if ((e as { status?: number }).status) { this.keep(null); this.me = null; this.changed(); return null; } throw e; }).finally(() => { this.busy = null; }); }
  private rpc<T>(f: string, b: unknown = {}, token?: string | null) { return this.call<T>('/rest/v1/rpc/' + f, b, { token }); }
  async load(): Promise<Card | null> { const t = await this.token(); if (!t) return null; this.me = await this.rpc<Card | null>('me', {}, t); if (!this.me) this.keep(null); this.changed(); return this.me; }
  async signUp(name: string, email: string, pass: string) { if (pass.length < 8) throw new Fault(TEXT.weak_password); if (!/^\S+@\S+\.\S{2,}$/.test(email)) throw new Fault(TEXT.email_address_invalid); const why = await this.rpc<string>('name_problem', { p_name: name }); if (why) throw new Fault(why); const r = await this.call<Reply>('/auth/v1/signup', { email, password: pass, data: { name } }); if (!r.access_token) throw new Fault('Conta criada. Confirme pelo e-mail que enviamos e depois entre.'); this.keep(r); await this.load(); }
  /** With the user name or the e-mail */
  async signIn(who: string, pass: string) { const email = who.includes('@') ? who : await this.rpc<string | null>('login_email', { p_name: who, p_pass: pass }); if (!email) throw new Fault(TEXT.invalid_credentials); this.keep(await this.call<Reply>('/auth/v1/token?grant_type=password', { email, password: pass })); await this.load(); }
  async recover(email: string) { if (!/^\S+@\S+\.\S{2,}$/.test(email)) throw new Fault(TEXT.email_address_invalid); await this.call('/auth/v1/recover?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { email }); }
  async newPass(pass: string) { if (pass.length < 8) throw new Fault(TEXT.weak_password); await this.call('/auth/v1/user', { password: pass }, { token: await this.token(), method: 'PUT' }); this.renew = false; await this.load(); }
  signOut() { const t = this.s?.a; this.keep(null); this.me = null; this.changed(); if (t) void this.call('/auth/v1/logout', {}, { token: t }).catch(() => { /* the session here is gone anyway */ }); }
  async remove() { await this.rpc('delete_me', {}, await this.token()); this.keep(null); this.me = null; this.changed(); }
  ranking() { return this.rpc<Card[]>('ranking'); }
}
