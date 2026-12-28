import { render } from 'preact';
import '@fontsource/cinzel/latin-700.css'; import '@fontsource/cinzel/latin-900.css'; import '@fontsource/barlow-condensed/latin-500.css'; import '@fontsource/barlow-condensed/latin-600.css'; import '@fontsource/barlow-condensed/latin-700.css'; import '@fontsource/anton/latin-400.css';
import './ui/style.css';
import { Game } from './game';
import { App } from './ui/hud';
const $ = (i: string) => document.getElementById(i)!, root = $('ui'); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
// The browser's own right-click menu never opens over the game, whatever is under the mouse; only the account and room code fields keep it, for pasting. The wheel button does not start scrolling either
document.addEventListener('contextmenu', e => { if (!(e.target as Element).closest?.('.fld input, .way input')) e.preventDefault(); }, true); document.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }, true);
const fail = (t: string) => { root.innerHTML = ''; const d = document.createElement('div'); d.className = 'fail'; d.textContent = t; root.append(d); };
try { const g = new Game($('view') as HTMLCanvasElement, $('over') as HTMLCanvasElement); (window as any).game = g; render(<App g={g} />, root); g.boot().catch(e => { console.error(e); fail('Não foi possível carregar a arena. Recarregue a página.'); }); } catch (e) { console.error(e); fail('Este navegador não conseguiu iniciar o WebGL 2, necessário para o jogo.'); }
