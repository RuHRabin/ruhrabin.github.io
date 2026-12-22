// the /projects/<slug> case-study pages: the shared shell, smooth scrolling, sound, and windows that fade in as you scroll
import { $$, reduce } from './lib.js';
import './sfx.js';
import './music-bind.js';
import './smooth.js';
import './shell.js';

const els = $$('.cs .rv');
if (reduce || !('IntersectionObserver' in window)) els.forEach((e) => e.classList.add('in'));
else {
  const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach((e) => io.observe(e));
}
