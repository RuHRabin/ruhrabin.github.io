// a small in-memory file system with owners and permissions. it lives only in this tab: nothing a visitor does here leaves the page.
const NOW = Date.now(), HOUR = 36e5;
export const dir = (c = {}, o = 'root', m = 0o755) => ({ t: 'd', c: new Map(Object.entries(c)), o, m, at: NOW - 30 * HOUR });
export const file = (d = '', o = 'root', m = 0o644) => ({ t: 'f', d, o, m, at: NOW - 30 * HOUR });
export class FsError extends Error {}
const fail = (m) => { throw new FsError(m); };

export class Fs {
  constructor(root) { this.root = root; }
  norm(p, cwd = '/') { const out = []; for (const s of ((p[0] === '/' ? '' : cwd + '/') + p).split('/')) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s); } return '/' + out.join('/'); }
  // look a path up as a user; directories need the x bit to be entered
  get(abs, user = 'root', depth = 0) {
    let n = this.root; const parts = abs.split('/').filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      if (n.t !== 'd') fail('Not a directory'); if (!this.can(n, user, 1)) fail('Permission denied');
      n = n.c.get(parts[i]); if (!n) fail('No such file or directory');
      if (n.t === 'l' && (depth < 8)) n = this.get(this.norm(n.to, '/' + parts.slice(0, i).join('/')), user, depth + 1);
    }
    return n;
  }
  has(abs) { try { return this.get(abs); } catch { return null; } }
  can(n, user, bit) { return user === 'root' || !!((n.o === user ? n.m >> 6 : n.m) & bit); }
  parent(abs, user) { const i = abs.lastIndexOf('/'), n = this.get(abs.slice(0, i) || '/', user); if (n.t !== 'd') fail('Not a directory'); return [n, abs.slice(i + 1)]; }
  read(abs, user) { const n = this.get(abs, user); if (n.t === 'd') fail('Is a directory'); if (!this.can(n, user, 4)) fail('Permission denied'); return typeof n.d === 'function' ? n.d() : n.d; }
  list(abs, user) { const n = this.get(abs, user); if (n.t !== 'd') return null; if (!this.can(n, user, 4)) fail('Permission denied'); return [...n.c.keys()].sort((a, b) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, ''))); }
  write(abs, text, user, append) {
    const n = this.has(abs);
    if (n) { if (n.t === 'd') fail('Is a directory'); if (!this.can(n, user, 2)) fail('Permission denied'); if (n.dev) return; n.d = append ? (typeof n.d === 'function' ? n.d() : n.d) + text : text; n.at = Date.now(); return; }
    const [p, name] = this.parent(abs, user); if (!this.can(p, user, 2)) fail('Permission denied'); p.c.set(name, { ...file(text, user), at: Date.now() });
  }
  mkdir(abs, user, deep) {
    if (this.has(abs)) { if (deep) return; fail('File exists'); }
    if (deep) { const up = abs.slice(0, abs.lastIndexOf('/')); if (up && !this.has(up)) this.mkdir(up, user, true); }
    const [p, name] = this.parent(abs, user); if (!this.can(p, user, 2)) fail('Permission denied'); p.c.set(name, { ...dir({}, user), at: Date.now() });
  }
  put(abs, node, user) { const [p, name] = this.parent(abs, user); if (!this.can(p, user, 2)) fail('Permission denied'); p.c.set(name, node); }
  del(abs, user) { if (abs === '/') fail('Permission denied'); const [p, name] = this.parent(abs, user); if (!p.c.has(name)) fail('No such file or directory'); if (!this.can(p, user, 2)) fail('Permission denied'); p.c.delete(name); }
  copy(n, o) { return n.t === 'd' ? { ...n, o, at: Date.now(), c: new Map([...n.c].map(([k, v]) => [k, this.copy(v, o)])) } : { ...n, o, at: Date.now(), d: typeof n.d === 'function' ? n.d() : n.d }; }
  walk(abs, fn, user = 'root') { const n = this.has(abs); if (!n) return; if (fn(abs, n) === false) return; if (n.t === 'd') { let l = []; try { l = this.list(abs, user) || []; } catch { return; } for (const k of l) this.walk((abs === '/' ? '' : abs) + '/' + k, fn, user); } }
  size(n) { return n.t === 'd' ? 4096 : new TextEncoder().encode(typeof n.d === 'function' ? n.d() : n.d || '').length; }
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// build the machine: one tree for Linux, one for macOS. `commands` become programs in /usr/bin, so deleting them really removes them.
export function machine({ mac, projects, site, faq, commands, boot }) {
  const me = 'rabin', home = mac ? '/Users/rabin' : '/home/rabin', mine = (d) => file(d, me), bin = {};
  for (const [k, d] of Object.entries(commands)) bin[k] = file(`#!/usr/bin/env cosmos\n# ${k}: ${d}\n`, 'root', 0o755);
  const work = {};
  for (const p of projects) work[slug(p.name)] = dir({ 'README.md': mine(`# ${p.name}\n${p.kind}\n\n${p.blurb}\n\nBuilt with: ${p.tags.join(', ')}\n${p.live ? `Live:   ${p.live}\n` : ''}Source: ${site.github}/${p.repo}\n${p.case ? `Story:  ${site.url}/projects/${p.case}\n` : ''}`), '.git': dir({ HEAD: mine('ref: refs/heads/main\n') }, me) }, me);
  let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, what = ['telemetry nominal', 'solar wind 412 km/s', 'star tracker locked', 'dust impact, no damage', 'thermal cycle complete', 'gyro drift corrected', 'antenna pointing at Earth', 'cosmic ray hit, memory scrubbed'];
  const log = Array.from({ length: 420 }, (_, i) => { const t = new Date(NOW - (420 - i) * 97e3).toISOString().slice(0, 19); return i === 287 ? `${t} probe[77]: SIGNAL fragment 2 of 3: the` : `${t} probe[77]: ${what[Math.floor(r() * what.length)]}`; }).join('\n') + '\n';
  const h = dir({
    'about.txt': mine(`${site.name}\nPython & web developer, AI builder, Linux tinkerer\nBangladesh\n\nObsessed with how computers work at the lowest level.\nLinux is my playground, Python is my language, and curiosity is my fuel.\n`),
    'contact.txt': mine(`${site.email}\n${site.email2}\ngithub.com/RuHRabin\nx.com/RuHRabin\n`),
    'faq.txt': mine(faq.map((f) => `Q: ${f.q}\nA: ${f.a}\n`).join('\n')),
    'mission.txt': mine('MISSION 01: THE LOST SIGNAL\n\nA probe went quiet near Gargantua. Before it did, it left three words\nsomewhere on this machine.\n\n  1. The first is right here in this folder, but ls will not show it to you.\n     Hidden things need to be asked for by name.\n  2. The second is one line among hundreds in /var/log/cosmos.log.\n     Nobody reads a log from top to bottom.\n  3. The third belongs to root.\n\nWhen you have all three:  decode <first> <second> <third>\n'),
    '.signal': mine('fragment 1 of 3: cross\n'),
    projects: dir(work, me),
    'hello.py': file('import curiosity\n\nprint("Hello from Bangladesh")\n', me, 0o755),
    notes: dir({ 'ideas.txt': mine('light bends\nnumbers grow like sunflowers\nmagnitude hides its size\n'), 'todo.txt': mine('[x] build a universe\n[ ] do not delete the universe\n') }, me),
    [mac ? '.zshrc' : '.bashrc']: mine(`# ~/${mac ? '.zshrc' : '.bashrc'}\nalias ll='ls -alF'\nalias la='ls -A'\nalias l='ls -CF'\nexport EDITOR=vim\n`),
    ...(mac ? { Desktop: dir({}, me), Documents: dir({}, me), Downloads: dir({}, me) } : { '.config': dir({ 'hypr.conf': mine('monitor=,preferred,auto,1\n') }, me) }),
  }, me, 0o755);
  const etc = dir({
    hostname: file('ruhrbin\n'), hosts: file('127.0.0.1   localhost\n127.0.1.1   ruhrbin.site ruhrbin\n'), shells: file('/bin/sh\n/bin/bash\n/bin/zsh\n'),
    passwd: file(`root:x:0:0::/root:/bin/${mac ? 'sh' : 'bash'}\n${me}:x:1000:1000:${site.name}:${home}:/bin/${mac ? 'zsh' : 'bash'}\n`),
    shadow: file('root:$y$nice.try$:20000::::::\nrabin:$y$still.no$:20000::::::\n', 'root', 0o600), sudoers: file('root ALL=(ALL:ALL) ALL\n%wheel ALL=(ALL:ALL) ALL\n', 'root', 0o440), motd: file('Be curious. Be careful.\n'),
    ...(mac ? {} : { 'os-release': file('NAME="Arch Linux"\nPRETTY_NAME="Arch Linux"\nID=arch\nBUILD_ID=rolling\nHOME_URL="https://archlinux.org/"\n'), 'pacman.conf': file('[options]\nColor\nILoveCandy\n\n[core]\nInclude = /etc/pacman.d/mirrorlist\n') }),
  });
  const root = dir({
    bin: { t: 'l', to: '/usr/bin', o: 'root', m: 0o777, at: NOW }, etc, tmp: dir({}, 'root', 0o777), opt: dir(),
    dev: dir({ null: { ...file('', 'root', 0o666), dev: 1 }, zero: { ...file('', 'root', 0o666), dev: 1 }, random: { ...file(() => Array.from({ length: 200 }, () => String.fromCharCode(33 + Math.random() * 90)).join('') + '\n', 'root', 0o666), dev: 1 }, [mac ? 'disk0' : 'sda']: { ...file('', 'root', 0o660), dev: 1 } }),
    usr: dir({ bin: dir(bin), lib: dir({ 'libcosmos.so': file('\x7fELF'), 'libgravity.so': file('\x7fELF'), 'libm.so.6': file('\x7fELF') }), share: dir({ man: dir(), fonts: dir({ 'STIXTwoText.otf': file('OTTO') }) }) }),
    var: dir({ log: dir({ 'cosmos.log': file(log), 'boot.log': file(() => boot()) }) }),
    [mac ? 'Users' : 'home']: dir({ [me]: h }),
    [mac ? 'private' : 'root']: dir({ 'fragment3.txt': file('fragment 3 of 3: horizon\n', 'root', 0o600), '.profile': file('# with great power\n') }, 'root', 0o700),
    ...(mac ? { Applications: dir({ 'Gargantua.app': dir(), 'EarthPulse.app': dir(), 'Science.app': dir() }), System: dir({ Library: dir() }), Library: dir() } : {
      boot: dir({ 'vmlinuz-linux': file('MZ'), 'initramfs-linux.img': file('\x1f\x8b') }), lib: { t: 'l', to: '/usr/lib', o: 'root', m: 0o777, at: NOW },
      proc: dir({ cpuinfo: file(() => Array.from({ length: Math.min(8, globalThis.navigator?.hardwareConcurrency || 4) }, (_, i) => `processor\t: ${i}\nmodel name\t: Curiosity Engine @ 4.20GHz\ncache size\t: 137508 KB\n`).join('\n')), meminfo: file('MemTotal:       16777216 kB\nMemFree:         9437184 kB\nMemAvailable:   11534336 kB\n'), version: file('Linux version 6.18.2-cosmos1-1 (rabin@ruhrbin) (gcc 15.2.1) #1 SMP PREEMPT_DYNAMIC\n'), uptime: file(() => `${(performance.now() / 1000).toFixed(2)} 0.00\n`) }),
    }),
  });
  if (mac) root.c.set('var', dir({ log: root.c.get('var').c.get('log'), root: root.c.get('private') }));
  return { fs: new Fs(root), home, rootHome: mac ? '/var/root' : '/root' };
}
