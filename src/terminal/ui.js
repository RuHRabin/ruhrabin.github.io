// the terminal window: a line editor with a block cursor, colours, completion, history search, password prompts and full-screen programs
import { $, h, reduce, root, state } from '../scripts/lib.js';
import { Sfx, setSound } from '../scripts/sfx.js';
import { skin } from '../scripts/ui.js';
import { reopenAll, listWindows } from '../scripts/windows.js';
import { projects, site, faq } from '../data/site.js';
import GH from '../data/github.json';
import { Shell, Abort, strip } from './shell.js';
import '../styles/terminal.css';

const tty = $('#tty'), log = $('#log'), form = $('#tf'), inp = $('#ti'), ps = $('#ps'), mir = $('#mir'), MAX = 1400;
let sh = null, busy = false, ctl = null, asking = null, hi = 0, draft = '', search = null, tabAt = 0, closed = false, rows = 0, scr = null;

/* ---------- colours: the escape codes real programs print, turned into spans ---------- */
let sgr = {};
const X6 = (n) => { if (n < 16) return null; if (n > 231) { const g = 8 + (n - 232) * 10; return `rgb(${g},${g},${g})`; } const v = (x) => (x ? 55 + x * 40 : 0); n -= 16; return `rgb(${v(Math.floor(n / 36))},${v(Math.floor(n / 6) % 6)},${v(n % 6)})`; };
function ansi(str, st) {
  const f = document.createDocumentFragment();
  for (const p of str.split(/(\x1b\[[0-9;]*m)/)) {
    if (!p) continue; const m = /^\x1b\[([0-9;]*)m$/.exec(p);
    if (m) { const c = (m[1] || '0').split(';').map(Number); for (let i = 0; i < c.length; i++) { const n = c[i]; if (!n) for (const k in st) delete st[k]; else if (n === 1) st.b = 1; else if (n === 7) st.r = 1; else if (n === 38 && c[i + 1] === 5) { st.x = X6(c[i + 2]); i += 2; } else if (n >= 30 && n < 38) st.f = n - 30; else if (n >= 40 && n < 48) st.g = n - 40; } continue; }
    const cl = [st.b && 'tx-b', st.r && 'tx-r', st.f !== undefined && 'tx-f' + st.f, st.g !== undefined && 'tx-g' + st.g].filter(Boolean).join(' ');
    if (!cl && !st.x) f.append(p.replace(/\x1b/g, '')); else { const s = h('span', cl, p); if (st.x) s.style.color = st.x; f.append(s); }
  }
  return f;
}
let line = null, due = 0;
const bottom = () => { if (!due) due = requestAnimationFrame(() => { due = 0; tty.scrollTop = tty.scrollHeight; }); };
function out(s) { // text may arrive in pieces; a new row starts after every newline
  const L = String(s).split('\n');
  L.forEach((t, i) => { if (!line) { if (i === L.length - 1 && !t) return; line = h('div'); log.append(line); rows++; } if (t) line.append(ansi(t, sgr)); if (i < L.length - 1) { if (!line.firstChild) line.append('\u200b'); line = null; } });
  while (rows > MAX) { log.firstChild.remove(); rows--; } bottom();
}
let cw = 0, tw = 0; const cols = () => { if (!cw) { const m = h('span', 'meas', 'M'.repeat(40)); tty.append(m); cw = m.getBoundingClientRect().width / 40 || 8; m.remove(); } tw = tty.clientWidth || tw; return Math.max(24, Math.floor((tw - 40) / cw)); };
addEventListener('resize', () => { cw = 0; });

/* ---------- prompt and line editor ---------- */
const prompt = () => (sh.mac ? `${sh.user}@ruhrbin ${sh.tilde()} ${sh.root ? '#' : '%'}` : `[${sh.user}@ruhrbin ${sh.tilde().split('/').pop() || '/'}]${sh.root ? '#' : ' ›'}`);
function setPrompt() {
  if (asking) ps.textContent = asking.q; else if (search) ps.textContent = `(reverse-i-search)\`${search.q}': `; else ps.textContent = prompt(); ps.classList.toggle('ask', !!asking || !!search); ps.classList.toggle('su', !asking && !search && sh.root); form.classList.toggle('off', (busy && !asking) || closed); mirror();
}
function mirror() {
  const v = asking?.secret ? '' : inp.value, a = asking?.secret ? 0 : inp.selectionStart ?? v.length, b = asking?.secret ? 0 : inp.selectionEnd ?? a;
  mir.replaceChildren(v.slice(0, a), h('span', b > a ? 'sel' : 'cur', b > a ? v.slice(a, b) : v[a] || ' '), v.slice(b > a ? b : a + 1)); if (document.activeElement === inp) bottom();
}
const setLine = (v) => { inp.value = v; inp.setSelectionRange(v.length, v.length); mirror(); };
const echo = (v) => { const d = h('div'); d.append(h('span', sh.root ? 'p su' : 'p', prompt()), ' ' + v); line = null; log.append(d); rows++; };

async function run(v) {
  if (closed) { closed = false; hello(); setPrompt(); return; }
  echo(v); hi = 0; draft = ''; if (!v.trim()) { setPrompt(); bottom(); return; }
  busy = true; ctl = new AbortController(); setPrompt();
  try { await sh.run(v, ctl.signal); } catch (e) { console.warn(e); out(`${sh.name}: internal error: ${e.message}\n`); }
  if (line) { line = null; } sgr = {}; busy = false; ctl = null; setPrompt(); bottom();
  try { sessionStorage.setItem('tty-h', JSON.stringify(sh.history.slice(-200))); } catch { /* private mode */ }
}
function ask(q, { secret = false, sig, eof = false } = {}) {
  return new Promise((ok, no) => {
    if (line) line = null; asking = { q, secret, eof, done(v) { const d = h('div', '', q + (secret || v === null ? '' : v)); log.append(d); rows++; asking = null; setLine(''); setPrompt(); ok(v); } };
    setLine(''); setPrompt(); inp.focus({ preventScroll: true }); bottom();
    sig?.addEventListener('abort', () => { if (asking) { asking = null; setLine(''); setPrompt(); no(new Abort()); } }, { once: true });
  });
}
function screen(setup) { cols(); // hand the whole window to a program until it calls done()
  return new Promise((ok) => {
    const box = h('div', 'scr'); box.tabIndex = -1; box.setAttribute('data-lenis-prevent', ''); let clean = null, over = false; const done = () => { if (over) return; over = true; clean && clean(); box.remove(); scr = null; tty.classList.remove('hid'); inp.focus({ preventScroll: true }); ok(); };
    tty.classList.add('hid'); tty.after(box); scr = { box, done }; box.focus({ preventScroll: true }); Promise.resolve(setup(box, done)).then((f) => { clean = f; if (over && f) f(); });
  });
}
async function pager(name, text) { // less
  const L = text.replace(/\n$/, '').split('\n');
  await screen((box, done) => {
    const pre = h('pre', 'full'), bar = h('div', 'ed-bot'); pre.append(ansi(L.join('\n'), {})); box.append(pre, bar); let find = null, q = '';
    const show = (m) => { const end = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 4; bar.textContent = find !== null ? '/' + find : m || (end ? `${name} (END)` : ':') + '   q to quit'; }, lh = () => pre.scrollHeight / Math.max(1, L.length), next = () => { const at = Math.round(pre.scrollTop / lh()), i = L.findIndex((l, k) => k > at && strip(l).toLowerCase().includes(q)); if (i < 0) show('Pattern not found'); else { pre.scrollTop = i * lh(); show(); } };
    show(); pre.addEventListener('scroll', () => show()); bar.addEventListener('click', done);
    box.addEventListener('keydown', (e) => {
      const k = e.key; if (e.metaKey || k === 'Tab') return; if (find !== null) { e.preventDefault(); if (k === 'Enter') { q = find.toLowerCase(); find = null; next(); return; } if (k === 'Escape') find = null; else if (k === 'Backspace') find = find.slice(0, -1); else if (k.length === 1) find += k; show(); return; }
      const m = { q: done, Q: done, Escape: done, ' ': () => pre.scrollBy(0, pre.clientHeight - 20), f: () => pre.scrollBy(0, pre.clientHeight - 20), PageDown: () => pre.scrollBy(0, pre.clientHeight - 20), b: () => pre.scrollBy(0, -pre.clientHeight + 20), PageUp: () => pre.scrollBy(0, -pre.clientHeight + 20), j: () => pre.scrollBy(0, lh()), Enter: () => pre.scrollBy(0, lh()), ArrowDown: () => pre.scrollBy(0, lh()), k: () => pre.scrollBy(0, -lh()), ArrowUp: () => pre.scrollBy(0, -lh()), g: () => { pre.scrollTop = 0; }, Home: () => { pre.scrollTop = 0; }, G: () => { pre.scrollTop = pre.scrollHeight; }, End: () => { pre.scrollTop = pre.scrollHeight; }, '/': () => { find = ''; show(); }, n: next }[k]; if (m || (e.ctrlKey && k === 'c')) { e.preventDefault(); (m || done)(); }
    });
  });
}
let gpu = '';
const io = {
  out, cols, ask, screen, pager, paint: (el, s) => el.replaceChildren(ansi(s, {})),
  clear() { log.textContent = ''; line = null; rows = 0; },
  live() { line = null; const d = h('div'); log.append(d); rows++; return (s) => { if (s !== null) d.replaceChildren(ansi(s, {})); bottom(); }; },
  info() { if (!gpu) { try { const g = document.createElement('canvas').getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'); gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL).replace(/^ANGLE \((?:[^,]*, )?([^,(]*).*$/, '$1').trim().slice(0, 40) : 'Stellar Graphics'; g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { gpu = 'Stellar Graphics'; } } return { w: innerWidth, h: innerHeight, gpu }; },
  github: () => ({ total: GH.total, repos: GH.repos, followers: GH.followers, ...state.gh }), warp() { state.warp = 1; Sfx.whoosh(); }, go(u, tab) { setTimeout(() => (tab ? window.open(u, '_blank', 'noopener') : (location.href = u)), 350); },
  skin, sound: setSound, music: (d) => window.dispatchEvent(new CustomEvent('music:set', { detail: d })), windows: listWindows, reopen: reopenAll, close() { closed = true; setTimeout(() => { out('\nPress Enter to log in again.\n'); }, 0); }, wormhole: () => window.dispatchEvent(new Event('wormhole')),
  async crash(kind, s) { const m = await import('../crash/quake.js'); if (kind === 'fork') { for (let i = 0; i < 26; i++) { out(`${s.name}: fork: ${i > 8 ? 'Cannot allocate memory' : 'retry: Resource temporarily unavailable'}\n`); await wait(45 - i); } } else await flood(kind, s); await m.quake({ mac: s.mac, kind, from: tty }); fresh(true); },
  async power(how, s) { const m = await import('../crash/panic.js'); await m.power({ mac: s.mac, how }); fresh(); },
};
const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
async function flood(kind, s) { // rm -v, faster and faster, until the system itself is gone
  const all = s.gone || []; if (kind === 'disk') { out('writing zeros to the whole disk...\n'); await wait(500); }
  for (let i = 0, k = 1; i < all.length; k = Math.min(14, k * 1.12)) { const n = Math.floor(k); out(all.slice(i, i + n).map((p) => `removed '${p}'\n`).join('')); i += n; Sfx.hdd(); await wait(42); }
  for (const t of ["removed directory '/usr/lib'", "removed directory '/home'", "rm: cannot remove '/proc/1/gravity': Device or resource busy", "rm: cannot remove '/sys/universe': Device or resource busy"]) { out(t + '\n'); await wait(160); }
}

/* ---------- sessions ---------- */
function hello(after) {
  const d = new Date(), t = `${d.toDateString().slice(0, 10)} ${d.toTimeString().slice(0, 8)}`; if (sh.mac) out(`Last login: ${t} on ttys001\n`); else out(`Arch Linux 6.18.2-cosmos1-1 (pts/0)\n\nLast login: ${t}\n`);
  if (after) { let n = 1; try { n = +(localStorage.getItem('rr-ends') || 0) + 1; localStorage.setItem('rr-ends', n); } catch { /* private mode */ } out(`\nThe universe was restored from a backup.\nUniverses you have destroyed: \x1b[1;31m${n}\x1b[0m\n\n`); } else out(`Type \x1b[1;32mhelp\x1b[0m to look around, or \x1b[1;32mcat mission.txt\x1b[0m if you like a mystery.\n\n`);
}
function fresh(after) { let past = []; try { past = JSON.parse(sessionStorage.getItem('tty-h') || '[]'); } catch { /* none */ } past = sh ? sh.history : past; io.clear(); sh = new Shell({ mac: root.dataset.skin === 'mac', data: { projects, site, faq, repos: GH.list || [] }, io, history: past }); closed = false; hello(after); setPrompt(); }
new MutationObserver(() => { if (sh && (root.dataset.skin === 'mac') !== sh.mac) { if (busy) setTimeout(() => fresh(), 60); else fresh(); } }).observe(root, { attributes: true, attributeFilter: ['data-skin'] });

/* ---------- keys ---------- */
form.addEventListener('submit', (e) => { e.preventDefault(); Sfx.enter(); const v = inp.value; if (asking) { asking.done(v); return; } if (search) { search = null; } if (busy) return; setLine(''); run(v); });
function find(q, from) { for (let i = from; i >= 0; i--) if (sh.history[i].includes(q)) return i; return -1; }
inp.addEventListener('keydown', (e) => {
  Sfx.keyDown(e.key); const k = e.key, H = sh.history, a = inp.selectionStart, v = inp.value;
  if (e.ctrlKey && !e.altKey && !e.metaKey) {
    const c = k.toLowerCase(), kill = (s, p) => { inp.value = s; inp.setSelectionRange(p, p); mirror(); };
    if (c === 'c') { if (inp.selectionEnd > a || String(getSelection())) return; e.preventDefault(); if (search) { search = null; setLine(''); setPrompt(); return; } if (busy) { ctl?.abort(); return; } echo(v + '^C'); setLine(''); hi = 0; bottom(); return; }
    if (c === 'd' && !v) { e.preventDefault(); if (asking) { if (asking.eof) asking.done(null); } else if (!busy) run('exit'); return; }
    if (c === 'l') { e.preventDefault(); io.clear(); return; } if (asking?.secret) return;
    if (c === 'a') { e.preventDefault(); inp.setSelectionRange(0, 0); mirror(); } else if (c === 'e') { e.preventDefault(); inp.setSelectionRange(v.length, v.length); mirror(); } else if (c === 'u') { e.preventDefault(); kill(v.slice(a), 0); } else if (c === 'k') { e.preventDefault(); kill(v.slice(0, a), a); } else if (c === 'w') { e.preventDefault(); const l = v.slice(0, a).replace(/\S+\s*$/, ''); kill(l + v.slice(a), l.length); }
    else if (c === 'r' && !asking && !busy) { e.preventDefault(); if (search) { const i = find(search.q, search.i - 1); if (i >= 0) search.i = i; } else search = { q: '', i: H.length }; setLine(H[search.i] || ''); setPrompt(); } return;
  }
  if (search) { if (k === 'Escape' || k === 'ArrowLeft' || k === 'ArrowRight' || k === 'Tab') { e.preventDefault(); search = null; setPrompt(); return; } if (k === 'Backspace' || k.length === 1) { e.preventDefault(); search.q = k === 'Backspace' ? search.q.slice(0, -1) : search.q + k; const i = find(search.q, H.length - 1); if (i >= 0) search.i = i; setLine(H[search.i] || ''); setPrompt(); } return; }
  if (asking) return;
  if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); if (!hi) draft = v; hi = Math.max(0, Math.min(H.length, hi + (k === 'ArrowUp' ? 1 : -1))); setLine(hi ? H[H.length - hi] : draft); return; }
  if (k === 'Tab' && !e.shiftKey && v.trim() && !busy) { // an empty line lets Tab leave the terminal, so keyboard users are never trapped
    e.preventDefault(); const { start, items } = sh.complete(v.slice(0, a)); if (!items.length) return; let p = items[0]; for (const x of items) while (!x.startsWith(p)) p = p.slice(0, -1); const w = v.slice(start, a);
    if (p.length > w.length) { inp.value = v.slice(0, start) + p + v.slice(a); inp.setSelectionRange(start + p.length, start + p.length); mirror(); } else if (items.length > 1 && performance.now() - tabAt < 600) { echo(v); const n = items.map((x) => x.trim().replace(/\/$/, '').split('/').pop() + (x.endsWith('/') ? '/' : '')), wd = Math.max(...n.map((x) => x.length)) + 2, per = Math.max(1, Math.floor(cols() / wd)); for (let i = 0; i < n.length; i += per) out(n.slice(i, i + per).map((x) => x.padEnd(wd)).join('').trimEnd() + '\n'); } tabAt = performance.now();
  }
});
inp.addEventListener('keyup', (e) => { Sfx.keyUp(e.key); mirror(); }); ['input', 'click', 'select', 'focus', 'blur'].forEach((t) => inp.addEventListener(t, mirror)); inp.addEventListener('focus', () => tty.classList.add('foc')); inp.addEventListener('blur', () => tty.classList.remove('foc'));
// click anywhere to type, unless text is being selected; a tap anywhere leaves programs that need a key
tty.addEventListener('click', () => { if (!String(getSelection())) inp.focus({ preventScroll: true }); });
document.addEventListener('keydown', (e) => { if (busy && !asking && e.ctrlKey && e.key === 'c' && document.activeElement !== inp && !scr && !String(getSelection())) ctl?.abort(); });
$('.qs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || (busy && !asking)) return; if (b.dataset.stop !== undefined) return; if (asking) { ctl?.abort(); return; } inp.focus({ preventScroll: true }); type(b.dataset.c || b.textContent); });
async function type(v) { for (let i = 1; i <= v.length; i++) { setLine(v.slice(0, i)); Sfx.key(); await wait(24); } await wait(140); setLine(''); run(v); }
fresh(); form.hidden = false; $('#boot-tty')?.remove();
