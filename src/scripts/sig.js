// SIG, the visitor assistant. it answers from sig-brain.js with live GitHub data. if PUBLIC_SIG_ENDPOINT is set, questions the brain can't
// answer go to that AI model, together with the current facts, and are marked as such.
import { $, $$, h, root, lite } from './lib.js';
import { Sfx, setSound } from './sfx.js';
import { site, faq } from '../data/site.js';
import { facts } from '../data/facts.js';
import { cases } from '../data/cases.js';
import { mergeWork } from '../data/work.js';
import GH from '../data/github.json';
import { fetchLive, fetchRepos } from './live.js';
import { answer, knowledge, brief } from './sig-brain.js';

const ENDPOINT = import.meta.env.PUBLIC_SIG_ENDPOINT || '', box = $('#sig'), log = $('#sigl'), inp = $('#sigi'), title = $('.wtt', box), quick = $('.sq', box);
const make = (live) => knowledge({ snapshot: GH, live, work: mergeWork, site, faq, facts, cases, ai: !!ENDPOINT });
let K = make(null), mem = {}, busy = false, asked = 0, chat = [], fresh = null, at = 0;
// live data is fetched when SIG opens and again after ten minutes (live.js keeps its own cache, so this is cheap)
function sync() { if (fresh && Date.now() - at < 6e5) return fresh; at = Date.now(); const use = (d) => { if (d) K = make(d); if (title) title.textContent = K.live ? 'SIG, live' : 'SIG, offline'; box.dataset.live = K.live ? '1' : '0'; };
  fetchRepos().then((r) => { if (r && !K.live) use({ repos: r }); }).catch(() => {}); fresh = fetchLive().catch(() => null).then(use); return fresh; } // the projects first, the rest when it arrives
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function add(text, me) { const d = h('div', 'm' + (me ? ' u' : ''), text); log.append(d); log.scrollTop = log.scrollHeight; return d; }
const outside = (u) => /^https?:/.test(u) && !u.startsWith(site.url + '/#');
function links(d, L) { if (!L?.length) return; const w = h('div', 'ml'); for (const [t, u] of L.slice(0, 4)) { const a = h('a', '', t); a.href = u; if (outside(u)) { a.target = '_blank'; a.rel = 'noopener'; } if (u[0] === '#') a.addEventListener('click', () => { if (lite) open(false); }); w.append(a); } d.append(w); }
function chips(N) { if (!N?.length) return; quick.replaceChildren(...N.slice(0, 4).map((t) => { const b = h('button', '', t); b.type = 'button'; return b; })); }
function act(a) {
  if (!a) return; if (a.go) { const e = document.getElementById(a.go); if (e) { if (lite) open(false); window.__lenis ? window.__lenis.scrollTo(e, { offset: -8, duration: 1.7 }) : e.scrollIntoView({ behavior: 'smooth' }); setTimeout(() => { if (Math.abs(e.getBoundingClientRect().top) > 160 && !window.__lenis) e.scrollIntoView({ behavior: 'smooth' }); }, 1300); /* sections above may have grown while loading */ } }
  if (a.url) setTimeout(() => { location.href = a.url; }, 450);
  if (a.open) { const w = window.open(a.open, '_blank'); if (w) w.opener = null; else location.href = a.open; } // some phones block new tabs, so it opens here instead
  if (a.skin) import('./ui.js').then((m) => m.skin(a.skin)); if (a.sound !== undefined) setSound(a.sound);
}
async function model(q, bubble) { // the optional AI model, always given today's facts first
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000), messages = [...brief(K).map((content) => ({ role: 'user', content })), { role: 'assistant', content: 'Understood. I will use these current facts.' }, ...chat.slice(-3), { role: 'user', content: q }];
  try {
    const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }), signal: ac.signal }); if (!r.ok) throw new Error(String(r.status));
    if ((r.headers.get('content-type') || '').includes('json')) { const j = await r.json(); return j.reply || j.response || ''; }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', out = '';
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); const L = buf.split('\n'); buf = L.pop(); for (const l of L) { if (!l.startsWith('data:')) continue; const d = l.slice(5).trim(); if (d === '[DONE]') return out; try { const j = JSON.parse(d), x = j.response ?? j.choices?.[0]?.delta?.content ?? ''; if (x) { out += x; bubble.textContent = out; log.scrollTop = log.scrollHeight; } } catch { /* half a line */ } } }
    return out;
  } finally { clearTimeout(to); }
}
async function ask(q) {
  q = q.trim().slice(0, 300); if (!q || busy) return; busy = true; add(q, true); const b = add('', false); b.classList.add('wait');
  try {
    await Promise.race([Promise.all([sync(), wait(260)]), wait(3500)]); const r = answer(q, K, mem); let text = r.text, note = '';
    if (r.miss && ENDPOINT && ++asked < 20) { try { const t = await model(q, b); if (t) { text = t; note = 'Written by an AI model from the facts on this site. It can be wrong.'; } } catch { /* keep the honest "I don't know" */ } }
    if (r.project) mem = { project: r.project, step: r.step ?? -1 }; b.classList.remove('wait'); b.textContent = text; if (note) b.append(h('small', '', note)); links(b, note ? [] : r.links); chips(r.next); chat.push({ role: 'user', content: q }, { role: 'assistant', content: text }); chat = chat.slice(-8); act(r.do); Sfx.reply(); log.scrollTop = log.scrollHeight;
  } catch (e) { console.warn('SIG:', e); b.classList.remove('wait'); b.textContent = 'Something went wrong on my side. Please try again.'; } finally { busy = false; }
}
export function open(v) {
  box.classList.toggle('open', v); if (!v) return; sync(); if (!log.children.length) { const b = add('', false); b.classList.add('wait'); Promise.race([sync(), wait(2500)]).then(() => { b.classList.remove('wait'); const r = answer('hello', K, mem); b.textContent = r.text; chips(r.next); }); } if (!lite) setTimeout(() => inp.focus(), 60); // on phones the keyboard would cover the greeting
}
$$('[data-sig]').forEach((b) => b.addEventListener('click', () => open(!box.classList.contains('open')))); $('#sigx').addEventListener('click', () => open(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open') && !root.classList.contains('boot') && !document.querySelector('.wm-ov,#pal.open')) open(false); });
$('#sigf').addEventListener('submit', (e) => { e.preventDefault(); const v = inp.value; inp.value = ''; ask(v); });
inp.addEventListener('keydown', (e) => Sfx.keyDown(e.key)); inp.addEventListener('keyup', (e) => Sfx.keyUp(e.key));
quick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
