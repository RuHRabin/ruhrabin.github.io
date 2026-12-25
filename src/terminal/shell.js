// the shell: quoting, variables, $(...), globs, pipes, redirects, && || ; and history expansion, close to how bash and zsh behave
import { machine, FsError } from './vfs.js';
import { COMMANDS, DESCRIBE } from './commands.js';

export class Abort extends Error {}
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');
export { strip };

function lex(src) {
  const T = []; let i = 0, w = null; const add = (s, q) => { w = w || []; const l = w[w.length - 1]; if (l && l.q === q && l.s !== undefined) l.s += s; else w.push({ s, q }); }, end = () => { if (w) { T.push({ w }); w = null; } };
  const until = (open, close) => { let d = 1, s = ''; while (i < src.length) { const c = src[i++]; if (open && c === open) d++; else if (c === close && --d === 0) return s; s += c; } throw new SyntaxError(`unexpected EOF while looking for matching \`${close}'`); };
  const dollar = (q) => { // after a $
    if (src[i] === '(') { i++; w = w || []; w.push({ cmd: until('(', ')'), q }); return; }
    if (src[i] === '{') { i++; w = w || []; w.push({ v: until('{', '}'), q }); return; }
    const m = /^(\w+|[?$#!@])/.exec(src.slice(i)); if (!m) return add('$', q); i += m[0].length; w = w || []; w.push({ v: m[0], q });
  };
  while (i < src.length) {
    const c = src[i++];
    if (c === ' ' || c === '\t') end();
    else if (c === '\n' || c === ';') { end(); T.push({ op: ';' }); }
    else if (c === '#' && !w) { while (i < src.length && src[i] !== '\n') i++; }
    else if (c === '\\') add(src[i++] ?? '', 2);
    else if (c === "'") { w = w || []; w.push({ s: until(null, "'"), q: 2 }); }
    else if (c === '"') { w = w || []; w.push({ s: '', q: 1 }); for (;;) { if (i >= src.length) throw new SyntaxError('unexpected EOF while looking for matching `"\''); const d = src[i++]; if (d === '"') break; if (d === '\\' && '"\\$`'.includes(src[i])) add(src[i++], 1); else if (d === '$') dollar(1); else if (d === '`') w.push({ cmd: until(null, '`'), q: 1 }); else add(d, 1); } }
    else if (c === '$') dollar(0);
    else if (c === '`') { w = w || []; w.push({ cmd: until(null, '`'), q: 0 }); }
    else if (c === '&') { if (src[i] === '&') { i++; end(); T.push({ op: '&&' }); } else if (src[i] === '>') { i++; end(); T.push({ op: '&>' }); } else { end(); T.push({ op: ';' }); } }
    else if (c === '|') { end(); if (src[i] === '|') { i++; T.push({ op: '||' }); } else T.push({ op: '|' }); }
    else if (c === '>') { let fd = ''; if (w && w.length === 1 && !w[0].q && /^[12]$/.test(w[0].s)) { fd = w[0].s; w = null; } else end(); let o = '>'; if (src[i] === '>') { i++; o = '>>'; } if (src[i] === '&') { i++; i += /^\d?/.exec(src.slice(i))[0].length; T.push({ op: fd === '2' ? '2>&1' : 'nop' }); } else T.push({ op: (fd === '2' ? '2' : '') + o }); }
    else if (c === '<') { end(); T.push({ op: '<' }); }
    else add(c, 0);
  }
  end(); return T;
}

export class Shell {
  constructor({ mac, data, io, history = [] }) {
    Object.assign(this, { mac, data, io, history, user: 'rabin', status: 0, prev: '', stack: [], sudoUntil: 0, lectured: false, t0: Date.now() });
    const m = machine({ mac, ...data, commands: DESCRIBE(mac), boot: () => data.bootLog || 'boot ok\n' }); Object.assign(this, { fs: m.fs, home: m.home, rootHome: m.rootHome, cwd: m.home });
    this.env = { USER: 'rabin', HOME: m.home, SHELL: mac ? '/bin/zsh' : '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin', TERM: 'xterm-256color', LANG: 'en_US.UTF-8', EDITOR: 'vim', LOCATION: 'Bangladesh', HOSTNAME: 'ruhrbin' };
    this.alias = { ll: 'ls -alF', la: 'ls -A', l: 'ls -CF', '..': 'cd ..' };
  }
  get name() { return this.mac ? 'zsh' : 'bash'; }
  get root() { return this.user === 'root'; }
  tilde(p = this.cwd) { const h = this.root ? this.rootHome : this.home; return p === h ? '~' : p.startsWith(h + '/') ? '~' + p.slice(h.length) : p; }
  path(p) { return this.fs.norm(p, this.cwd); }
  // names a command could have: builtins, plus the programs that still exist in /usr/bin
  find(cmd) { const c = COMMANDS[cmd]; if (!c || (c.mac !== undefined && c.mac !== this.mac)) return null; if (c.builtin) return c; return this.fs.has('/usr/bin/' + cmd) ? c : null; }
  names() { const b = this.fs.has('/usr/bin'); return [...new Set([...Object.keys(COMMANDS).filter((k) => COMMANDS[k].builtin && this.find(k)), ...(b ? b.c.keys() : []), ...Object.keys(this.alias)])].filter((k) => /^\w/.test(k)).sort(); }

  async word(parts, ctx) { // one word to zero or more arguments
    let out = [{ s: '', g: '' }]; let quoted = false;
    const put = (s, q) => { const l = out[out.length - 1]; l.s += s; l.g += q ? s.replace(/[*?[\]\\]/g, '\\$&') : s; };
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]; if (p.q) quoted = true; let v;
      if (p.cmd !== undefined) v = strip(await this.capture(p.cmd, ctx)).replace(/\n+$/, '');
      else if (p.v !== undefined) { const m = /^(\w+):-(.*)$/.exec(p.v); v = p.v === '?' ? String(this.status) : p.v === '$' ? '4242' : p.v === '#' ? '0' : p.v === '!' || p.v === '@' ? '' : m ? this.env[m[1]] || m[2] : p.v === 'PWD' ? this.cwd : p.v === 'RANDOM' ? String(Math.floor(Math.random() * 32768)) : this.env[p.v] ?? ''; }
      else { let s = p.s; if (i === 0 && !p.q && /^~(\/|$)/.test(s)) s = (this.root ? this.rootHome : this.home) + s.slice(1); put(s, p.q); continue; }
      if (p.q) put(v, true); else v.split(/\s+/).forEach((s, k) => { if (k) out.push({ s: '', g: '' }); put(s, false); });
    }
    if (!quoted) out = out.filter((o) => o.s !== '');
    return out.flatMap((o) => (/(^|[^\\])[*?[]/.test(o.g) ? this.glob(o.g) || [o.s] : [o.s]));
  }
  glob(pat) {
    const abs = pat[0] === '/', segs = pat.split('/').filter(Boolean); let acc = [abs ? '/' : ''];
    for (const s of segs) {
      const lit = s.replace(/\\(.)/g, '$1'), next = [];
      if (!/(^|[^\\])[*?[]/.test(s)) { for (const a of acc) { const p = a + (a && a !== '/' ? '/' : '') + lit; if (this.fs.has(this.path(p))) next.push(p); } }
      else {
        const re = new RegExp('^' + s.replace(/\\(.)|\[([!^]?)(\]?(?:\\.|[^\]\\])*)\]|([.+^${}()|[\]])|(\*)|(\?)/g, (m, e, no, set, k, st) => (e ? '\\' + e : set ? `[${no && '^'}${set.replace(/^\]/, '\\]')}]` : k ? '\\' + k : st ? '[^/]*' : '[^/]')) + '$');
        for (const a of acc) { let l = []; try { l = this.fs.list(this.path(a || '.'), this.user) || []; } catch { /* unreadable */ } for (const k of l) if (re.test(k) && (k[0] !== '.' || s[0] === '.')) next.push(a + (a && a !== '/' ? '/' : '') + k); }
      }
      acc = next;
    }
    return acc.length ? acc : null;
  }
  // $(...) and each part of a pipe run in a copy of the shell: a cd or a variable set there does not reach the prompt
  async sub(fn) { const { cwd, prev, user } = this, env = { ...this.env }, alias = { ...this.alias }, stack = [...this.stack]; try { return await fn(); } finally { Object.assign(this, { cwd, prev, user, env, alias, stack }); } }
  async capture(src, ctx) { let s = ''; await this.sub(() => this.exec(src, { ...ctx, tty: false, out: (x) => { s += x; } })); return s; }

  // history expansion (!!, !n, !text), then run and remember
  async run(line, sig) {
    let src = line; const last = this.history[this.history.length - 1] || '';
    if (/(^|\s)!(!|\d+|[a-z]\w*)/.test(src)) { src = src.replace(/(^|\s)!(!|\d+|[a-z]\w*)/g, (m, a, k) => { const h = k === '!' ? last : /^\d+$/.test(k) ? this.history[k - 1] : [...this.history].reverse().find((x) => x.startsWith(k)); return h ? a + h : m; }); if (src !== line) this.io.out(src + '\n'); }
    if (src.trim() && src !== last) this.history.push(src);
    const ctx = { stdin: null, tty: true, sig, out: (s) => this.io.out(s), err: (s) => this.io.out(s) };
    try { await this.exec(src, ctx); } catch (e) { if (e instanceof Abort) { this.status = 130; this.io.out('^C\n'); } else if (e instanceof SyntaxError) { this.status = 2; this.io.out(`${this.name}: ${e.message}\n`); } else throw e; }
  }
  async exec(src, ctx) {
    if (/^\s*:\s*\(\)\s*\{.*\|.*&.*\}\s*;\s*:\s*$/.test(src)) return this.io.crash('fork', this);
    const T = lex(src); let i = 0, go = true;
    while (i < T.length) {
      const pipe = [[]]; while (i < T.length && !['&&', '||', ';'].includes(T[i].op)) { if (T[i].op === '|') pipe.push([]); else pipe[pipe.length - 1].push(T[i]); i++; }
      const op = T[i]?.op; i++;
      if (pipe.length > 1 && pipe.some((p) => !p.length)) throw new SyntaxError("syntax error near unexpected token `|'");
      if (go && pipe[0].length) await this.pipeline(pipe, ctx);
      go = op === '&&' ? this.status === 0 : op === '||' ? this.status !== 0 : true; // a skipped command leaves the status as it was
    }
  }
  async pipeline(stages, ctx) {
    let stdin = ctx.stdin;
    for (let k = 0; k < stages.length; k++) {
      if (ctx.sig?.aborted) throw new Abort(); const last = k === stages.length - 1; let buf = '';
      const c = { ...ctx, stdin, tty: last && ctx.tty, out: last ? ctx.out : (s) => { buf += s; } }; await (stages.length > 1 ? this.sub(() => this.command(stages[k], c)) : this.command(stages[k], c)); stdin = strip(buf);
    }
  }
  async command(toks, ctx) {
    const words = [], red = []; for (let i = 0; i < toks.length; i++) { const t = toks[i]; if (t.w) words.push(t.w); else if (t.op === '2>&1' || t.op === 'nop') red.push([t.op]); else { const n = toks[++i]; if (!n?.w) throw new SyntaxError("syntax error near unexpected token `newline'"); red.push([t.op, (await this.word(n.w, ctx))[0]]); } }
    // aliases apply to the first plain word
    const f0 = words[0]; if (f0 && f0.length === 1 && !f0[0].q && this.alias[f0[0].s] && !ctx.noalias?.includes(f0[0].s)) { const a = lex(this.alias[f0[0].s]); return this.command([...a, ...toks.slice(toks.findIndex((t) => t.w === f0) + 1)], { ...ctx, noalias: [...(ctx.noalias || []), f0[0].s] }); }
    // NAME=value
    const set = {}; let ran = false; while (words.length && words[0][0].s !== undefined && !words[0][0].q && /^[A-Za-z_]\w*=/.test(words[0][0].s)) { const w = words.shift(), k = w[0].s.slice(0, w[0].s.indexOf('=')); ran ||= w.some((p) => p.cmd !== undefined); set[k] = (await this.word([{ s: w[0].s.slice(k.length + 1), q: 0 }, ...w.slice(1)].filter((p) => p.s !== ''), ctx)).join(' '); }
    if (!words.length) { Object.assign(this.env, set); if (!red.length) { if (!ran) this.status = 0; return; } }
    const argv = []; for (const w of words) argv.push(...(await this.word(w, ctx)));
    let { out, err, stdin, tty } = ctx; const files = [];
    try {
      for (const [op, f] of red) {
        if (op === '<') stdin = this.fs.read(this.path(f), this.user);
        else if (op === '2>&1') err = out; else if (op !== 'nop') { const p = this.path(f), b = { p, s: '' }; if (!op.endsWith('>>')) this.fs.write(p, '', this.user); files.push(b); const to = (s) => { b.s += strip(s); }; if (op === '&>') { out = err = to; tty = false; } else if (op[0] === '2') err = to; else { out = to; tty = false; } }
      }
    } catch (e) { if (!(e instanceof FsError)) throw e; ctx.err(`${this.name}: ${red.at(-1)[1]}: ${e.message}\n`); this.status = 1; return; }
    const old = {}; for (const k in set) { old[k] = this.env[k]; this.env[k] = set[k]; }
    if (argv.length) this.status = await this.call(argv, { ...ctx, out, err, stdin, tty });
    for (const k in set) { if (old[k] === undefined) delete this.env[k]; else this.env[k] = old[k]; }
    for (const b of files) if (b.s) this.fs.write(b.p, b.s, this.user, true);
  }
  async call([cmd, ...args], ctx) {
    if (ctx.sig?.aborted) throw new Abort();
    let name = cmd; if (cmd.includes('/')) { // a path: ./hello.py, /usr/bin/ls
      const p = this.path(cmd), n = this.fs.has(p); if (!n) { ctx.err(`${this.name}: ${cmd}: No such file or directory\n`); return 127; } if (n.t === 'd') { ctx.err(`${this.name}: ${cmd}: Is a directory\n`); return 126; } if (!(n.m & 0o111)) { ctx.err(`${this.name}: ${cmd}: Permission denied\n`); return 126; }
      if (p.startsWith('/usr/bin/') || p.startsWith('/bin/')) name = p.split('/').pop(); else { const src = this.fs.read(p, this.user); if (/\.py$/.test(p) || /^#!.*python/.test(src)) return this.call(['python3', cmd], ctx); await this.exec(src, ctx); return this.status; }
    }
    const c = this.find(name);
    if (!c) { ctx.err(this.mac ? `zsh: command not found: ${cmd}\n` : `bash: ${cmd}: command not found\n`); return 127; }
    try { return (await c.run({ ...ctx, name, args, sh: this, fs: this.fs, io: this.io })) || 0; }
    catch (e) { if (e instanceof FsError) { ctx.err(`${name}: ${e.message}\n`); return 1; } throw e; }
  }
  // Tab: returns { start, items } for the word before the cursor
  complete(text) {
    const m = /(?:^|[\s|;&><(])([^\s|;&><(]*)$/.exec(text), w = m[1], start = text.length - w.length, before = text.slice(0, start).trimEnd(), first = !before || /[|;&(]$/.test(before) || /(^|\s)(sudo|man|which|type)$/.test(before);
    if (first && !w.includes('/')) return { start, items: this.names().filter((n) => n.startsWith(w)).map((n) => n + ' ') };
    const cut = w.lastIndexOf('/') + 1, d = w.slice(0, cut), base = w.slice(cut); let l = []; try { l = this.fs.list(this.path((d || '.').replace(/^~/, this.root ? this.rootHome : this.home)), this.user) || []; } catch { /* unreadable */ }
    const dirs = /(^|\s)(cd|rmdir)$/.test(before.split(/[|;&]/).pop().trim().split(/\s+/)[0] || '');
    return { start, items: l.filter((k) => k.startsWith(base) && (base[0] === '.' || k[0] !== '.')).map((k) => { const n = this.fs.has(this.path((d || '.').replace(/^~/, this.root ? this.rootHome : this.home) + '/' + k)); return n?.t === 'd' ? d + k + '/' : dirs ? null : d + k + ' '; }).filter(Boolean) };
  }
}
