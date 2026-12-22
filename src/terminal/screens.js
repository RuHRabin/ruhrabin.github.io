// full-window programs: the editors, htop, the matrix and the train. c.io.screen(setup) hands over the whole terminal and
// resolves when the program calls done(); setup(el, done) returns a function that cleans up.
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

export async function edit(c, kind) {
  const p = c.args.find((x) => x[0] !== '-' && x[0] !== '+'), abs = p && c.sh.path(p); let text = '', fresh = true;
  if (abs) { const n = c.fs.has(abs); if (n?.t === 'd') { c.err(`${kind}: ${p}: is a directory\n`); return 1; } if (n) { text = c.fs.read(abs, c.sh.user); fresh = false; } }
  if (!c.tty) { c.err(`${kind}: output is not to a terminal\n`); return 1; }
  await c.io.screen((box, done) => {
    const top = el('div', 'ed-top', kind === 'nano' ? `  GNU nano 8.7        ${p || 'New Buffer'}` : ''), ta = el('textarea', 'ed'), msg = el('div', 'ed-msg'), bot = el('div', 'ed-bot'); let name = p, saved = text, mode = 'normal', cmd = null, pend = '', quitting = 0;
    ta.value = text; ta.spellcheck = false; ta.setAttribute('autocapitalize', 'none'); ta.setAttribute('aria-label', `${kind}, editing ${p || 'a new file'}`); if (kind === 'nano') box.append(top); box.append(ta, msg, bot); const dirty = () => ta.value !== saved, rows = () => ta.value.split('\n').length;
    const save = (to) => { const f = to || name; if (!f) { msg.textContent = kind === 'nano' ? 'No file name. Start nano with one: nano file.txt' : 'E32: No file name'; return false; } try { c.fs.write(c.sh.path(f), ta.value, c.sh.user); } catch (x) { msg.textContent = kind === 'nano' ? `[ Error writing ${f}: ${x.message} ]` : `"${f}" E212: Can't open file for writing (${x.message})`; return false; } name = f; saved = ta.value; msg.textContent = kind === 'nano' ? `[ Wrote ${rows()} lines ]` : `"${f}" ${rows()}L, ${ta.value.length}B written`; return true; };
    let onKey;
    if (kind === 'nano') {
      const b = (k, t, f) => { const x = el('button', '', ''); x.type = 'button'; x.append(el('b', '', k), ' ' + t); x.addEventListener('click', f); return x; }, quit = () => { if (dirty() && !quitting) { quitting = 1; msg.textContent = 'Save modified buffer?  Y to save, N to discard, Ctrl+C to cancel'; ta.readOnly = true; bot.replaceChildren(b('Y', 'Yes', () => { if (save()) done(); }), b('N', 'No', done), b('^C', 'Cancel', back)); return; } done(); }, menu = () => bot.replaceChildren(b('^O', 'Write Out', () => save()), b('^X', 'Exit', quit)), back = () => { quitting = 0; ta.readOnly = false; msg.textContent = ''; menu(); ta.focus(); };
      menu(); msg.textContent = fresh ? '[ New File ]' : `[ Read ${rows()} lines ]`;
      onKey = (e) => { const k = e.key.toLowerCase(); if (quitting) { e.preventDefault(); if (k === 'y') { if (save()) done(); else back(); } else if (k === 'n') done(); else if (k === 'escape' || (e.ctrlKey && k === 'c')) back(); return; } if (e.ctrlKey && k === 'x') { e.preventDefault(); quit(); } else if (e.ctrlKey && (k === 'o' || k === 's')) { e.preventDefault(); save(); } };
    } else {
      const status = () => { bot.textContent = cmd !== null ? ':' + cmd : mode === 'insert' ? '-- INSERT --' : ''; ta.readOnly = mode !== 'insert'; ta.classList.toggle('norm', mode !== 'insert'); }, at = () => ta.selectionStart, go = (n) => { const x = Math.max(0, Math.min(ta.value.length, n)); ta.setSelectionRange(x, x + (ta.value[x] && ta.value[x] !== '\n' ? 1 : 0)); }, sol = (i) => ta.value.lastIndexOf('\n', i - 1) + 1, eol = (i) => { const k = ta.value.indexOf('\n', i); return k < 0 ? ta.value.length : k; }, undo = []; const cut = (a, b) => { undo.push([ta.value, a]); ta.value = ta.value.slice(0, a) + ta.value.slice(b); go(a); };
      msg.textContent = fresh ? `"${p || '[No Name]'}" [New]` : `"${p}" ${rows()}L, ${text.length}B`; status(); setTimeout(() => go(0), 40);
      const exec = (s) => { cmd = null; const m = /^(w|wq|x|q|q!|wq!|qa!?|\d+)(?:\s+(\S+))?$/.exec(s.trim()); if (!m) msg.textContent = s.trim() === 'help' ? 'i to type, Esc to stop, :wq to save and leave, :q! to leave without saving' : `E492: Not an editor command: ${s}`; else if (/^\d+$/.test(m[1])) { let i = 0; for (let k = 1; k < +m[1]; k++) i = eol(i) + 1; go(i); } else if (/^(w|wq!?|x)$/.test(m[1])) { if (save(m[2]) && m[1] !== 'w') return done(); } else if (m[1] === 'q' && dirty()) msg.textContent = 'E37: No write since last change (add ! to override)'; else return done(); status(); };
      onKey = (e) => {
        const k = e.key; if (mode === 'insert') { if (k === 'Escape' || (e.ctrlKey && k === '[')) { e.preventDefault(); mode = 'normal'; msg.textContent = ''; status(); go(Math.max(sol(at()), at() - 1)); } return; }
        if (e.metaKey || (e.ctrlKey && k !== 'c' && k !== 'r')) return; if (k === 'Tab') return; e.preventDefault(); if (k === 'Shift') return;
        if (cmd !== null) { if (k === 'Enter') return exec(cmd); if (k === 'Escape') cmd = null; else if (k === 'Backspace') cmd = cmd ? cmd.slice(0, -1) : null; else if (k.length === 1) cmd += k; return status(); }
        const i = at(), ins = (n) => { undo.push([ta.value, i]); mode = 'insert'; msg.textContent = ''; status(); ta.setSelectionRange(n, n); }, put = (t, a, n) => { ins(n); ta.value = ta.value.slice(0, a) + t + ta.value.slice(a); ta.setSelectionRange(n, n); }, seq = pend + k; pend = '';
        if (seq === 'dd') return cut(sol(i), Math.min(ta.value.length, eol(i) + 1)); if (seq === 'gg') return go(0); if (seq === 'dw') return cut(i, i + (/^\s*\S+\s*/.exec(ta.value.slice(i))?.[0].length || 1)); if (k === 'd' || k === 'g') { pend = k; return; }
        const col = i - sol(i); ({ ':': () => { cmd = ''; msg.textContent = ''; status(); }, i: () => ins(i), a: () => ins(Math.min(eol(i), i + 1)), I: () => ins(sol(i)), A: () => ins(eol(i)), o: () => put('\n', eol(i), eol(i) + 1), O: () => put('\n', sol(i), sol(i)), h: () => go(Math.max(sol(i), i - 1)), l: () => go(Math.min(eol(i), i + 1)), j: () => { const n = eol(i) + 1; if (n <= ta.value.length) go(Math.min(eol(n), n + col)); }, k: () => { const s = sol(i); if (s) { const q = sol(s - 1); go(Math.min(s - 1, q + col)); } }, 0: () => go(sol(i)), $: () => go(Math.max(sol(i), eol(i) - 1)), G: () => go(sol(ta.value.length)), w: () => go(i + (/^\S*\s*/.exec(ta.value.slice(i))[0].length || 1)), b: () => go(ta.value.slice(0, i).search(/\S+\s*$/)), x: () => cut(i, i + 1), D: () => cut(i, eol(i)), u: () => { const u = undo.pop(); if (u) { ta.value = u[0]; go(u[1]); } else msg.textContent = 'Already at oldest change'; }, Escape: () => { msg.textContent = ''; }, c: () => { if (e.ctrlKey) msg.textContent = 'Type  :q!  and press <Enter> to abandon all changes and exit Vim'; }, ArrowLeft: () => go(Math.max(sol(i), i - 1)), ArrowRight: () => go(Math.min(eol(i), i + 1)), ArrowDown: () => { const n = eol(i) + 1; if (n <= ta.value.length) go(Math.min(eol(n), n + col)); }, ArrowUp: () => { const s = sol(i); if (s) go(Math.min(s - 1, sol(s - 1) + col)); } }[k] || (() => {}))();
      };
      // phones have no Esc or colon keys within reach
      const t = el('div', 'ed-touch'); for (const [n, f] of [['Esc', () => { mode = 'normal'; cmd = null; status(); }], ['i', () => { mode = 'insert'; status(); ta.focus(); }], [':wq', () => exec('wq')], [':q!', () => exec('q!')]]) { const x = el('button', '', n); x.type = 'button'; x.addEventListener('click', f); t.append(x); } box.append(t);
    }
    box.addEventListener('keydown', onKey); setTimeout(() => ta.focus({ preventScroll: true }), 30); return () => box.removeEventListener('keydown', onKey);
  });
  return 0;
}

export async function htop(c) {
  if (!c.tty) { c.err('top: needs a terminal\n'); return 1; }
  await c.io.screen((box, done) => {
    const pre = el('pre', 'full'); box.append(pre); const cores = Math.min(8, navigator.hardwareConcurrency || 4), load = Array.from({ length: cores }, () => Math.random() * 40), P = [[204, 'rabin', 'galaxy --stars=9000 --rearrange', 13], [137, 'root', 'gravityd --lensing=on', 6], [311, 'rabin', 'curiosity --forever', 4], [512, 'rabin', 'earth --rotate', 3], [420, 'rabin', 'sig --assistant', 1], [77, 'root', 'probe --listen', 1], [1, 'root', c.sh.mac ? 'launchd' : 'init', 0], [4242, c.sh.user, c.sh.name, 0], [4301, c.sh.user, c.name, 1]];
    const draw = () => {
      const w = c.io.cols(), W = Math.max(10, Math.min(40, w - 16)); load.forEach((v, i) => { load[i] = Math.max(1, Math.min(99, v + (Math.random() - 0.5) * 22)); }); const bar = (l, v, t) => { const k = Math.round((v / 100) * W); return `  ${l}[\x1b[32m${'|'.repeat(k)}\x1b[0m${' '.repeat(W - k)} ${t}]`; }, mem = 31 + Math.random() * 2;
      const s = P.map((p) => [...p.slice(0, 3), Math.max(0, p[3] + (Math.random() - 0.4) * p[3] * 0.6)]).sort((a, b) => b[3] - a[3]);
      c.io.paint(pre, [...load.map((v, i) => bar(String(i).padStart(2), v, `${v.toFixed(1)}%`.padStart(6))), bar('Mem', mem, '5.1G/16G'), '', `  Tasks: ${P.length}, 9000 stars; 1 running    Uptime: ${Math.floor((Date.now() - c.sh.t0) / 1000)}s`, '', '\x1b[30;42m' + '    PID USER       CPU%  MEM%  Command'.padEnd(w) + '\x1b[0m', ...s.map((p) => `${String(p[0]).padStart(7)} ${p[1].padEnd(9)} ${p[3].toFixed(1).padStart(5)} ${(0.3 + p[0] % 7 / 5).toFixed(1).padStart(5)}  ${p[2]}`.slice(0, w)), '', '\x1b[7m q \x1b[0m Quit'].join('\n'));
    };
    draw(); const t = setInterval(draw, 1000), k = (e) => { if (e.key === 'q' || e.key === 'F10' || e.key === 'Escape' || (e.ctrlKey && e.key === 'c')) { e.preventDefault(); done(); } }; box.addEventListener('keydown', k); pre.addEventListener('click', done); return () => clearInterval(t);
  });
}

export async function matrix(c) {
  if (!c.tty) return 1;
  await c.io.screen((box, done) => {
    const cv = el('canvas', 'full'), g = cv.getContext('2d'); box.append(cv); const D = Math.min(2, devicePixelRatio || 1), W = (cv.width = box.clientWidth * D), H = (cv.height = box.clientHeight * D), F = 15 * D, n = Math.ceil(W / F), y = Array.from({ length: n }, () => -Math.random() * 40), G = 'অআইঈউএওকখগঘচছজঝটঠডঢতথদধনপফবভমযরলশষসহ0123456789+*<>=';
    g.fillStyle = '#04060a'; g.fillRect(0, 0, W, H); g.font = `${F * 0.9}px monospace`; let r = 0, last = 0; const f = (t) => { r = requestAnimationFrame(f); if (t - last < 50) return; last = t; g.fillStyle = 'rgba(4,6,10,.13)'; g.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { const ch = G[Math.floor(Math.random() * G.length)]; g.fillStyle = '#d6ffe4'; g.fillText(ch, i * F, y[i] * F); g.fillStyle = '#35d07f'; g.fillText(G[Math.floor(Math.random() * G.length)], i * F, (y[i] - 1) * F); y[i]++; if (y[i] * F > H && Math.random() > 0.96) y[i] = -Math.random() * 12; } }; r = requestAnimationFrame(f);
    const k = (e) => { if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); done(); }; box.addEventListener('keydown', k); cv.addEventListener('click', done); return () => cancelAnimationFrame(r);
  });
}

const TRAIN = ['      ====        ________                ___________ ', '  _D _|  |_______/        \\__I_I_____===__|_________| ', '   |(_)---  |   H\\________/ |   |        =|___ ___|   ', '   /     |  |   H  |  |     |   |         ||_| |_||   ', '  |      |  |   H  |__--------------------| [___] |   ', '  | ________|___H__/__|_____/[][]~\\_______|       |   ', '  |/ |   |-----------I_____I [][] []  D   |=======|__ '], WHEEL = [['__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__ ', ' |/-=|___|=    ||    ||    ||    |_____/~\\___/        ', '  \\_/      \\O=====O=====O=====O_/      \\_/            '], ['__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__ ', ' |/-=|___|=O=====O=====O=====O   |_____/~\\___/        ', '  \\_/      \\__/  \\__/  \\__/  \\__/      \\_/            ']];
export async function train(c) {
  if (!c.tty) return 1;
  await c.io.screen((box, done) => {
    const pre = el('pre', 'full'); box.append(pre); const w = c.io.cols(); let x = w, k = 0; const t = setInterval(() => { const sm = [' '.repeat(6 + (k % 6)) + '(  ) (@@) ( )  (@)  ()', ' '.repeat(4 + (k % 4)) + '(@@@)   (    )', ''], L = [...sm, ...TRAIN, ...WHEEL[Math.floor(k / 2) % 2]]; pre.textContent = '\n\n' + L.map((l) => (x >= 0 ? ' '.repeat(x) + l : l.slice(-x)).slice(0, w)).join('\n'); x -= 1; k++; if (x < -56) done(); }, 38); return () => clearInterval(t); // like the real one, it cannot be stopped
  });
}
