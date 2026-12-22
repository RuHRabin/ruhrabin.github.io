// after the collapse: a kernel panic (or the macOS version of one), then the machine starts again
import { h, reduce, lockScroll, state } from '../scripts/lib.js';
import { Sfx } from '../scripts/sfx.js';
import './crash.css';

const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
const anyKey = (el, ms) => new Promise((ok) => { const end = () => { removeEventListener('keydown', k, true); el.removeEventListener('pointerdown', end); clearTimeout(t); ok(); }, k = (e) => { if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); end(); }, t = setTimeout(end, ms); addEventListener('keydown', k, true); el.addEventListener('pointerdown', end); });
const PANIC = { rm: 'Attempted to kill init! exitcode=0x00000009', fork: 'System is deadlocked on memory', disk: 'VFS: Unable to mount root fs on unknown-block(8,2)' };
const TRACE = ['panic+0x118/0x2f0', 'do_exit.cold+0x15/0x15', 'do_group_exit+0x2d/0x90', 'gravity_release+0x981/0x9c0 [cosmos]', 'galaxy_unlink_all+0x2328/0x2500 [cosmos]', '__x64_sys_unlinkat+0x35/0x60', 'do_syscall_64+0x82/0x190', 'entry_SYSCALL_64_after_hwframe+0x76/0x7e'];

export async function panic({ mac, kind = 'rm', over }) {
  const s = h('div', mac ? 'pan mac' : 'pan'); over.append(s); over.classList.add('panicked');
  if (mac) {
    const b = h('div', 'pmid'); b.append(h('i', 'pw')); for (const [l, t] of [['en', 'Your computer restarted because of a problem. Press a key or wait a few seconds to continue starting up.'], ['bn', 'একটি সমস্যার কারণে আপনার কম্পিউটার আবার চালু হয়েছে। চালিয়ে যেতে যেকোনো কী চাপুন।'], ['fr', 'Votre ordinateur a redémarré en raison d’un problème. Appuyez sur une touche ou patientez quelques secondes.'], ['de', 'Dein Computer wurde aufgrund eines Problems neu gestartet. Drücke eine Taste oder warte einige Sekunden.'], ['ja', '問題が起きたため、コンピュータを再起動しました。このまま続ける場合は、いずれかのキーを押すか、数秒間お待ちください。']]) { const p = h('p', '', t); p.lang = l; b.append(p); } s.append(b);
  } else {
    const t0 = (performance.now() / 1000), L = [`BUG: unable to handle page fault for address: 0000000000universe`.replace('universe', '42'), '#PF: supervisor read access in kernel mode', 'Oops: 0000 [#1] SMP PTI', 'CPU: 3 PID: 1 Comm: systemd Not tainted 6.18.2-cosmos1-1 #1', 'Hardware name: Ruhrabin Universe/COSMOS, BIOS 2.6 12/22/2026', 'Call Trace:', ' <TASK>', ...TRACE.map((x) => ' ' + x), ' </TASK>', 'gravity: constant lost', 'galaxy: 9000 stars offline', `Kernel panic - not syncing: ${PANIC[kind]}`, 'Kernel Offset: 0x1c000000 from 0xffffffff81000000', `---[ end Kernel panic - not syncing: ${PANIC[kind]} ]---`];
    const pre = h('pre'); s.append(pre); for (const [i, l] of L.entries()) { const d = h('div', /^Kernel panic|end Kernel/.test(l) ? 'hot' : ''); d.append(h('span', '', `[${(t0 + i * 0.0021).toFixed(6).padStart(12)}] `), l); pre.append(d); pre.scrollTop = pre.scrollHeight; await wait(i < 3 ? 120 : 34); }
  }
  s.append(h('p', 'pkey', 'Press any key to rebuild the universe')); await anyKey(s, 12000); s.remove(); await start({ mac, over });
}

async function start({ mac, over }) { // the machine comes back
  const s = h('div', mac ? 'pan mac st' : 'pan st'); over.append(s); let skip = false; const k = () => { skip = true; }; setTimeout(() => { addEventListener('keydown', k); s.addEventListener('pointerdown', k); }, 200); const w = async (ms) => { if (!skip) await wait(ms); };
  await w(500); Sfx.power();
  if (mac) { const b = h('div', 'pmid'), i = h('img'), bar = h('i', 'bar'), f = h('b'); i.src = '/icon-192.png'; i.alt = ''; bar.append(f); b.append(i, bar); s.append(b); for (const v of [8, 22, 31, 58, 74, 100]) { f.style.width = v + '%'; await w(300 + Math.random() * 260); } await w(260); }
  else {
    const pre = h('pre'); s.append(pre); const put = (t, c) => { const d = h('div', c || ''); d.append(...(Array.isArray(t) ? t : [t])); pre.append(d); pre.scrollTop = pre.scrollHeight; };
    put('COSMOS BIOS 2.6   Ruhrabin Universe'); put(''); await w(260); for (const x of ['Memory test: 16384 MB OK', 'Gravity: 9.81 m/s2 OK', 'Speed of light: 299792458 m/s OK', 'Curiosity: found']) { put(x); await w(110); } await w(340); pre.textContent = '';
    put('Loading Linux linux ...'); await w(200); put('Loading initial ramdisk ...'); await w(320); put(':: running early hook [udev]'); put(':: mounting /dev/sda2 on real root'); put('/dev/sda2: recovering journal'); await w(260); put('/dev/sda2: universe restored from backup, 9000/9000 stars, 0 lost', 'ok2'); await w(380);
    for (const x of ['Created slice System Slice', 'Reached target Local File Systems', 'Started Journal Service', 'Started Gravity Daemon', 'Mounted /home/rabin', 'Started Network Time', 'Started Galaxy, 9000 stars', 'Started Event Horizon Telescope', 'Started SIG assistant', 'Listening on curiosity.socket', 'Started Login Service', 'Reached target Multi-User System', 'Reached target Graphical Interface']) { const m = /^(\S+ (?:slice|target|on)?\s?)(.+)$/.exec(x); put(['[', h('b', '', '  OK  '), '] ', m[1], h('em', '', m[2]), '.']); await w(62); }
    await w(420);
  }
  removeEventListener('keydown', k); s.classList.add('bye'); over.classList.add('bye'); await wait(520);
}

// reboot, poweroff and shutdown: the same machine, without the earthquake
export async function power({ mac, how }) {
  lockScroll(true); const o = h('div', 'ruin dark'); document.body.append(o); Sfx.powerDown(); await wait(900);
  if (how === 'off') { const s = h('div', 'pan off'); s.append(h('p', 'pkey', 'The machine is off. Press any key to switch it on')); o.append(s); await anyKey(s, 6e5); s.remove(); } o.classList.add('panicked'); await start({ mac, over: o }); o.remove(); lockScroll(false); state.warp = 0.8; Sfx.chime();
}
