// Jenko Palmer — "Ink & Voltage" prototype
// Plain ES modules, no build step. Sections:
// 1. data  2. audio engine  3. pen line & boil  4. figure travel + halftone dots
// 4b. aurora  5. lightning + neon  6. pen-nib cursor  7. releases shelf  8. player
// 9. about prints  10. router (darkroom transition)  11. boot

import { HERO_PATH, HERO_VIEWBOX } from './assets/hero-path.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DPR = Math.min(window.devicePixelRatio || 1, 2);

/* ------------------------------------------------------------------ */
/* 1. Data: releases in chronological order (numbered like the Drive files) */
/* Audio is a generated placeholder groove per release until real previews arrive. */
const RELEASES = [
  { n: 1, title: 'Sunrise Jazz', slug: 'sunrise-jazz', type: 'official', accent: '#f0601e', tint: '#12305a',
    synth: { bpm: 92, root: 50, swing: 0.22, wave: 'triangle', bright: 1400,
      chords: [[0, 4, 7, 11, 14], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]],
      kick: 'x.........x.....', clap: '....x.......x...', hat: '..x...x...x...xo', bass: 'x.....x...x.....', stab: 'x.....x..x......' } },
  { n: 2, title: 'Party Tonight', slug: 'party-tonight', type: 'official', accent: '#f7a800', tint: '#5a0a05',
    synth: { bpm: 124, root: 45, swing: 0.04, wave: 'sawtooth', bright: 2200,
      chords: [[0, 3, 7, 10], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]],
      kick: 'x...x...x...x...', clap: '....x.......x...', hat: '..o...o...o...o.', bass: '..x...x...x.x.x.', stab: '...x.....x....x.' } },
  { n: 3, title: 'Caribe Tropical', slug: 'caribe-tropical', type: 'official', accent: '#f2be4f', tint: '#5c0f0b',
    synth: { bpm: 104, root: 48, swing: 0.08, wave: 'triangle', bright: 3000,
      chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [5, 9, 12]],
      kick: 'x..x..x...x..x..', clap: '...x..x....x..x.', hat: 'x.x.x.x.x.x.x.x.', bass: 'x..x..x.x..x..x.', stab: '.x.x.x.x.x.x.x.x' } },
  { n: 4, title: 'Monkey Loop', slug: 'monkey-loop', type: 'official', accent: '#f2bb4a', tint: '#2a1470',
    synth: { bpm: 118, root: 43, swing: 0.14, wave: 'square', bright: 1700,
      chords: [[0, 3, 7, 10], [0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14]],
      kick: 'x.....x.x.......', clap: '....x.......x..x', hat: 'xxx.xxx.xxx.xxxo', bass: 'x.xx..x.x.x..xx.', stab: '..x.....x.x.....' } },
  { n: 5, title: 'Locante Clubba', slug: 'locante-clubba', type: 'official', accent: '#e5682a', tint: '#0b3b2e',
    synth: { bpm: 122, root: 46, swing: 0.1, wave: 'square', bright: 1200,
      chords: [[0, 3, 7, 10, 14], [-2, 2, 5, 9], [-4, 0, 3, 7], [-2, 2, 5, 9]],
      kick: 'x...x...x...x...', clap: '....x.......x...', hat: '..x...x...x...x.', bass: 'x..x..x...x..x..', stab: 'x.....x.....x...' } },
  { n: 6, title: 'Feeling', slug: 'feeling', type: 'official', accent: '#2b4bff', tint: '#101c4a', missingArt: true,
    synth: { bpm: 100, root: 52, swing: 0.18, wave: 'triangle', bright: 1100,
      chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]],
      kick: 'x......xx.......', clap: '....x.......x...', hat: '..x...x...x...x.', bass: 'x......xx.......', stab: 'x.......x.......' } },
  { n: 7, title: 'Solitaire', slug: 'solitaire', type: 'official', accent: '#ff86d0', tint: '#4d0820',
    synth: { bpm: 112, root: 47, swing: 0.06, wave: 'sawtooth', bright: 2600,
      chords: [[0, 4, 7, 11], [5, 9, 12, 16], [4, 7, 11, 14], [2, 5, 9, 12]],
      kick: 'x...x...x...x...', clap: '....x.......x...', hat: 'o.o.o.o.o.o.o.o.', bass: 'x.x.x.x.x.x.x.x.', stab: '..x...x...x...x.' } },
  { n: 8, title: 'Danger', slug: 'danger', type: 'official', accent: '#e5457f', tint: '#4a2a06',
    synth: { bpm: 128, root: 41, swing: 0.0, wave: 'sawtooth', bright: 2800,
      chords: [[0, 3, 7], [0, 3, 7], [1, 5, 8], [-2, 3, 7]],
      kick: 'x...x...x...x...', clap: '....x.......x...', hat: '..x.x.x...x.x.xx', bass: '.xx..xx..xx..xx.', stab: 'x..x..x...x..x..' } },
];
const LATEST = RELEASES[RELEASES.length - 1];
const coverSrc = (r) => `assets/covers/${r.slug}.jpg`;

const PHOTOS = [
  { src: 'portrait-front', cap: 'orange room', fx: 0.02, fy: 0.06, r: -4 },
  { src: 'motion-red-black', cap: 'red room, long exposure', fx: 0.3, fy: 0.0, r: 3, mark: true },
  { src: 'studio', cap: 'studio · July 2026', fx: 0.58, fy: 0.1, r: -2 },
  { src: 'motion-vans', cap: 'shutter drag', fx: 0.86, fy: 0.02, r: 5 },
  { src: 'portrait-side', cap: 'orange room, take 2', fx: 0.16, fy: 0.62, r: 6 },
  { src: 'motion-blur', cap: 'blur is a mood', fx: 0.7, fy: 0.66, r: -6 },
];

/* ------------------------------------------------------------------ */
/* 2. Audio engine: a tiny step sequencer per release + interface sounds */
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const engine = {
  ctx: null, playing: false, release: null, hits: [],
  ensure() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      const ctx = (this.ctx = new C());
      this.master = ctx.createGain(); this.master.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
      this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 1024;
      this.master.connect(comp).connect(this.analyser).connect(ctx.destination);
      this.music = ctx.createGain(); this.music.gain.value = 0; this.music.connect(this.master);
      this.fx = ctx.createGain(); this.fx.gain.value = 0.35; this.fx.connect(this.master);
      const len = ctx.sampleRate; const b = ctx.createBuffer(1, len, ctx.sampleRate); const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = b; this.buf = new Uint8Array(this.analyser.fftSize);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  play(rel) {
    const ctx = this.ensure(); if (!ctx) return;
    this.release = rel; this.step = 0; this.t = ctx.currentTime + 0.08; this.started = this.t;
    this.music.gain.cancelScheduledValues(ctx.currentTime);
    this.music.gain.setTargetAtTime(0.85, ctx.currentTime, 0.04);
    clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 25);
    this.playing = true;
  },
  pause() {
    if (!this.ctx) return;
    this.playing = false; clearInterval(this.timer);
    this.music.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
  },
  tick() {
    const s = this.release.synth; const spb = 60 / s.bpm / 4;
    while (this.t < this.ctx.currentTime + 0.12) {
      const off = this.step % 2 ? s.swing * spb : 0;
      this.schedule(this.step, this.t + off, spb);
      this.step++; this.t += spb;
    }
  },
  schedule(step, t, spb) {
    const s = this.release.synth; const i = step % 16; const bar = Math.floor(step / 16) % s.chords.length;
    const chord = s.chords[bar].map((x) => x + s.root + 12);
    if (s.kick[i] === 'x') { this.kick(t); this.hits.push(t); }
    if (s.clap[i] === 'x' && step >= 16) this.clap(t);
    if (s.hat[i] === 'x' || s.hat[i] === 'o') this.hat(t, s.hat[i] === 'o');
    if (s.bass[i] === 'x' && step >= 8) this.bass(t, s.root + s.chords[bar][0] - 12 + (i % 8 === 6 ? 7 : 0), spb * 1.6);
    if (s.stab[i] === 'x' && step >= 32) this.chord(t, chord, s.wave, s.bright);
  },
  out() { return this.music; },
  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g).connect(this.out()); o.start(t); o.stop(t + 0.4);
  },
  noiseHit(t, type, freq, q, gain, decay, dest = this.out()) {
    const c = this.ctx, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + decay);
    n.connect(f).connect(g).connect(dest); n.start(t, Math.random() * 0.5); n.stop(t + decay + 0.02);
    return f;
  },
  clap(t) { [0, 0.011, 0.022].forEach((d, k) => this.noiseHit(t + d, 'bandpass', 1500, 0.9, k === 2 ? 0.55 : 0.3, k === 2 ? 0.2 : 0.02)); },
  hat(t, open) { this.noiseHit(t, 'highpass', 7500, 0.7, open ? 0.14 : 0.1, open ? 0.22 : 0.045); },
  bass(t, note, len) {
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = mtof(note);
    f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(140, t + len); f.Q.value = 6;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(f).connect(g).connect(this.out()); o.start(t); o.stop(t + len + 0.05);
  },
  chord(t, notes, wave, bright) {
    const c = this.ctx, f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.setValueAtTime(bright, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.3); f.Q.value = 2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    f.connect(g).connect(this.out());
    notes.forEach((m, k) => { const o = c.createOscillator(); o.type = wave; o.frequency.value = mtof(m); o.detune.value = (k % 2 ? 6 : -6); o.connect(f); o.start(t); o.stop(t + 0.45); });
  },
  level() {
    if (!this.ctx || !this.playing) return 0;
    this.analyser.getByteTimeDomainData(this.buf); let sum = 0;
    for (let i = 0; i < this.buf.length; i += 4) { const v = (this.buf[i] - 128) / 128; sum += v * v; }
    return Math.sqrt(sum / (this.buf.length / 4));
  },
  progress() { return this.ctx && this.release ? ((this.ctx.currentTime - this.started) % 30) / 30 : 0; },
  // interface sounds: a pen scratch and a short blip, only when Sound is on
  scratch() { const c = this.ctx; if (!c) return; const t = c.currentTime; const f = this.noiseHit(t, 'bandpass', 2600, 1.6, 0.35, 0.07, this.fx); f.frequency.exponentialRampToValueAtTime(1100, t + 0.07); },
  blip(step = 0) {
    const c = this.ctx; if (!c) return; const t = c.currentTime; const o = c.createOscillator(), g = c.createGain();
    const scale = [0, 3, 5, 7, 10, 12]; o.type = 'triangle'; o.frequency.value = mtof(72 + scale[step % scale.length]);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g).connect(this.fx); o.start(t); o.stop(t + 0.14);
  },
};

let soundOn = false;
let blipStep = 0;
function uiSound() { if (soundOn && engine.ctx) { engine.scratch(); engine.blip(blipStep++); } }

/* ------------------------------------------------------------------ */
/* 3. Line boil (shimmer on every drawn line) + frame sizing */
const boilNoise = $('#boilNoise');
if (!RM) {
  let seed = 1;
  setInterval(() => { if (!document.hidden) boilNoise.setAttribute('seed', String((seed = (seed % 6) + 1))); }, 120);
}
const frameSvg = $('.frame'), frameRect = $('.frame__line');
function sizeFrame() {
  const r = frameSvg.getBoundingClientRect();
  frameSvg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
  Object.entries({ x: 2, y: 2, width: Math.max(0, r.width - 4), height: Math.max(0, r.height - 4) }).forEach(([k, v]) => frameRect.setAttribute(k, v));
}

/* ------------------------------------------------------------------ */
/* 4. Figure: drawn as one pen line, then travels to the corner on scroll */
const figure = $('.figure'), slot = $('.hero__slot'), trace = $('.figure__trace'), figSvg = $('.figure__line'), dock = $('.dock');
trace.setAttribute('d', HERO_PATH);
let figScale = 1, figP = 0;
function layoutFigure() {
  const desktop = innerWidth >= 900;
  const r = slot.getBoundingClientRect();
  const w = r.width, h = r.height;
  figure.style.width = `${w}px`; figure.style.height = `${h}px`;
  let x, y, s;
  if (desktop) {
    figP = clamp(scrollY / (innerHeight * 0.85), 0, 1);
    const e = easeInOut(figP);
    // dock: a hairline box under the nav, top right (the reference's logo box)
    const endH = clamp(innerHeight * 0.22, 150, 210), endS = endH / h, endW = w * endS;
    const inset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frame-inset')) || 12;
    const boxW = endW + 28, boxH = endH + 34, boxX = innerWidth - inset - 22 - boxW, boxY = inset + 8 + 60;
    Object.assign(dock.style, { left: `${boxX}px`, top: `${boxY}px`, width: `${boxW}px`, height: `${boxH}px` });
    const ex = boxX + 14, ey = boxY + 28;
    x = lerp(r.left, ex, e); y = lerp(r.top, ey, e); s = lerp(1, endS, e);
    figure.style.position = 'fixed';
  } else {
    figP = 0; x = r.left; y = r.top + scrollY; s = 1;
    figure.style.position = 'absolute';
  }
  figure.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
  figScale = s;
  const svgScale = Math.min(w / HERO_VIEWBOX[0], h / HERO_VIEWBOX[1]);
  trace.style.strokeWidth = String(clamp((desktop ? 3.2 : 2.4) / (svgScale * s), 2, 60));
  document.body.classList.toggle('is-scrolled', desktop && figP > 0.55);
}

/* Halftone: the cut-out sampled into a grid of dots, sized by brightness.
   They breathe, swell with the music, and a neon scan band sweeps through them as you scroll. */
const dotsCv = $('.figure__dots'), dctx = dotsCv.getContext('2d');
let dots = null, dotsBorn = 0, dotsDirty = true;
function buildDots() {
  const img = $('.figure__photo'); const w = slot.offsetWidth, h = slot.offsetHeight;
  if (!img.naturalWidth || !w || !h) return;
  const step = w < 360 ? 5 : clamp(Math.round(h / 118), 5, 9);
  const cols = Math.floor(w / step), rows = Math.floor(h / step);
  const off = document.createElement('canvas'); off.width = cols; off.height = rows;
  const o = off.getContext('2d', { willReadFrequently: true }); o.drawImage(img, 0, 0, cols, rows);
  const px = o.getImageData(0, 0, cols, rows).data;
  const xs = [], ys = [], vs = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const k = (y * cols + x) * 4; const a = px[k + 3] / 255; if (a < 0.45) continue;
    const lum = (0.3 * px[k] + 0.59 * px[k + 1] + 0.11 * px[k + 2]) / 255;
    xs.push((x + 0.5) * step + (y % 2 ? step * 0.25 : -step * 0.25)); ys.push((y + 0.5) * step);
    vs.push(clamp(0.05 + Math.pow(clamp((lum - 0.1) * 1.6, 0, 1), 1.25) * 0.95, 0, 1));
  }
  const rowStart = new Uint32Array(rows + 1); let k = 0;
  for (let r = 0; r <= rows; r++) { while (k < ys.length && ys[k] < r * step) k++; rowStart[r] = k; }
  dots = { xs: Float32Array.from(xs), ys: Float32Array.from(ys), vs: Float32Array.from(vs), step, w, h, rowStart };
  for (const c of [dotsCv, scanCv]) { c.width = Math.round(w * DPR); c.height = Math.round(h * DPR); }
  dotsDirty = true;
}
const scanCv = $('.figure__scan'), scx = scanCv.getContext('2d');
let scanT = 0;
function dotRadius(i, lv = 0) {
  const v = dots.vs[i];
  return Math.min(dots.step * 0.5 * (0.12 + v * 0.95) * (1 + lv * 0.6 * v), dots.step * 0.6);
}
// the whole halftone: breathes slowly, so ~15 fps is plenty
function drawDots(now) {
  if (!dots || world !== 'home') return;
  if (dotsBorn === 0 && document.body.classList.contains('is-ready')) dotsBorn = now;
  const { xs, ys, w, h } = dots;
  const reveal = RM ? 2 : clamp((now - (dotsBorn || now)) / 1600, 0, 1) * 1.25; // rises from the feet up
  dctx.setTransform(DPR, 0, 0, DPR, 0, 0); dctx.clearRect(0, 0, w, h);
  const base = new Path2D();
  for (let i = 0; i < xs.length; i++) {
    if ((1 - ys[i] / h) > reveal) continue;
    const r = dotRadius(i); if (r < 0.55) continue;
    base.moveTo(xs[i] + r, ys[i]); base.arc(xs[i], ys[i], r, 0, 6.2832);
  }
  dctx.fillStyle = 'rgba(242, 237, 228, 0.92)'; dctx.fill(base);
}
// the neon scan band: only the few rows it covers, redrawn often
function drawScan(now) {
  if (!dots || world !== 'home' || RM) return;
  const { xs, ys, step, w, h, rowStart } = dots;
  const t = now / 1000, lv = engine.playing ? engine.level() : 0;
  scanT += (engine.playing ? 160 : 90) * (1 + neon * 2) / 60;
  const bandY = ((scrollY * 1.1 + scanT) % (h * 1.5)) - h * 0.25;
  const amt = 0.35 + neon * 0.9 + lv * 1.2, spread = step * (3.2 + Math.min(lv, 0.5) * 3);
  scx.setTransform(DPR, 0, 0, DPR, 0, 0); scx.clearRect(0, 0, w, h);
  if (now - dotsBorn < 1600) return;
  const r0 = clamp(Math.floor((bandY - spread * 1.6) / step), 0, rowStart.length - 1), r1 = clamp(Math.ceil((bandY + spread * 1.6) / step), 0, rowStart.length - 1);
  const lit = new Path2D(), halo = new Path2D();
  for (let i = rowStart[r0]; i < rowStart[r1]; i++) {
    const d = (ys[i] - bandY) / spread; const b = Math.exp(-d * d) * amt; if (b < 0.28) continue;
    const r = Math.min(dotRadius(i, lv) + b * step * 0.18, step * 0.66);
    lit.moveTo(xs[i] + r, ys[i]); lit.arc(xs[i], ys[i], r, 0, 6.2832);
    halo.moveTo(xs[i] + r * 2, ys[i]); halo.arc(xs[i], ys[i], r * 2, 0, 6.2832);
  }
  scx.fillStyle = accentHex; scx.globalAlpha = 0.22; scx.fill(halo); scx.globalAlpha = 1; scx.fill(lit);
}

/* ------------------------------------------------------------------ */
/* 4b. Aurora: soft ribbons of smoke-blue, steel and ember, drawn small and stretched to the screen.
   It leans toward the cover you hover, glows with the music and brightens as you scroll. */
const aur = $('.aurora'), actx = aur.getContext('2d');
const AW = 256, AH = 144; aur.width = AW; aur.height = AH;
const hexRgb = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
let accentHex = '#f5e10a';
const auroraTint = { cur: hexRgb('#1e2f6b'), to: hexRgb('#1e2f6b') };
const auroraAcc = { cur: hexRgb('#e07a3a'), to: hexRgb('#e07a3a') };
const RIBBONS = [
  { c: [70, 112, 196], x: 0.64, y: 0.34, ax: 0.2, ay: 0.14, sx: 0.85, sy: 0.2, f: 0.07, p: 0.0, a: 0.95, rot: -0.7 },
  { c: [150, 166, 196], x: 0.46, y: 0.58, ax: 0.24, ay: 0.18, sx: 0.6, sy: 0.16, f: 0.05, p: 2.1, a: 0.6, rot: 0.6 },
  { tint: true, x: 0.28, y: 0.3, ax: 0.2, ay: 0.2, sx: 0.7, sy: 0.4, f: 0.04, p: 4.0, a: 0.9, rot: 0.2 },
  { acc: true, x: 0.58, y: 0.62, ax: 0.18, ay: 0.12, sx: 0.32, sy: 0.14, f: 0.09, p: 1.2, a: 0.55, rot: -0.3 },
  { c: [40, 60, 130], x: 0.82, y: 0.76, ax: 0.15, ay: 0.12, sx: 0.8, sy: 0.3, f: 0.03, p: 5.3, a: 0.85, rot: 0.9 },
  { c: [110, 130, 180], x: 0.2, y: 0.8, ax: 0.16, ay: 0.1, sx: 0.5, sy: 0.12, f: 0.06, p: 3.3, a: 0.5, rot: -1.1 },
];
function setAuroraTint(hex) { auroraTint.to = hexRgb(hex); }
function drawAurora(now) {
  if (world !== 'home') return;
  const t = RM ? 12 : now / 1000, lv = engine.playing ? engine.level() : 0;
  for (const o of [auroraTint, auroraAcc]) for (let k = 0; k < 3; k++) o.cur[k] = lerp(o.cur[k], o.to[k], 0.04);
  const sy = scrollY / Math.max(1, innerHeight);
  actx.setTransform(1, 0, 0, 1, 0, 0); actx.globalCompositeOperation = 'source-over';
  actx.fillStyle = '#07080b'; actx.fillRect(0, 0, AW, AH);
  actx.globalCompositeOperation = 'lighter';
  RIBBONS.forEach((b, i) => {
    const c = b.tint ? auroraTint.cur.map((v) => Math.min(255, v * 1.9 + 20)) : b.acc ? auroraAcc.cur : b.c;
    const x = AW * (b.x + b.ax * Math.sin(t * b.f * 6.28 + b.p) - 0.04 * sy * (i % 2 ? 1 : -1));
    const y = AH * (b.y + b.ay * Math.cos(t * b.f * 5.1 + b.p * 1.3) - 0.12 * sy);
    const a = b.a * (0.9 + neon * 0.5 + (b.acc || b.tint ? lv * 0.9 : lv * 0.25));
    actx.setTransform(b.sx * AW * 0.5, 0, 0, b.sy * AW * 0.5, x, y); actx.rotate(b.rot + Math.sin(t * 0.11 + i) * 0.35);
    const g = actx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp(a, 0, 1)})`);
    g.addColorStop(0.55, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp(a * 0.28, 0, 1)})`);
    g.addColorStop(1, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0)`);
    actx.fillStyle = g; actx.fillRect(-1, -1, 2, 2);
  });
  actx.setTransform(1, 0, 0, 1, 0, 0); actx.globalCompositeOperation = 'source-over';
  // vignette so the edges stay inky
  const v = actx.createRadialGradient(AW / 2, AH / 2, AH * 0.3, AW / 2, AH / 2, AW * 0.62);
  v.addColorStop(0, 'rgba(7,8,11,0)'); v.addColorStop(1, 'rgba(7,8,11,0.7)'); actx.fillStyle = v; actx.fillRect(0, 0, AW, AH);
}

/* Scroll speed → neon. Smoothed so it surges and decays like a gas tube. */
let neon = 0, skew = 0, lastY = scrollY, lastNeon = -1, lastSkew = 0, lastRail = -1;
const rail = $('.rail span'), neonEls = [$('.name'), $('.shelf')];
function scrollNeon() {
  const dy = scrollY - lastY; lastY = scrollY;
  neon = lerp(neon, clamp(Math.abs(dy) / 28, 0, 1), Math.abs(dy) > 0 ? 0.25 : 0.06);
  skew = RM ? 0 : lerp(skew, clamp(dy * 0.08, -3.5, 3.5), 0.18);
  if (Math.abs(neon - lastNeon) > 0.008) { neonEls.forEach((el) => el.style.setProperty('--neon', neon.toFixed(3))); lastNeon = neon; }
  if (Math.abs(skew - lastSkew) > 0.02) { neonEls[1].style.setProperty('--skew', skew.toFixed(2)); lastSkew = skew; }
  const prog = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), 0, 1);
  if (Math.abs(prog - lastRail) > 0.002) { rail.style.transform = `scaleY(${prog})`; lastRail = prog; }
}

/* ------------------------------------------------------------------ */
/* 5. Lightning: crackles along his outline, jumps to what you hover, follows the beat */
const sparks = $('.sparks'), sctx = sparks.getContext('2d');
let outline = []; // points along the outline in SVG units
function sampleOutline() {
  const L = trace.getTotalLength(); const step = L / 340; outline = [];
  for (let d = 0; d <= L; d += step) { const p = trace.getPointAtLength(d); outline.push([p.x, p.y]); }
}
function toScreen() {
  // preserveAspectRatio xMidYMax meet: map SVG units to the screen box of the svg
  const r = figSvg.getBoundingClientRect();
  const s = Math.min(r.width / HERO_VIEWBOX[0], r.height / HERO_VIEWBOX[1]);
  const ox = r.left + (r.width - HERO_VIEWBOX[0] * s) / 2, oy = r.top + (r.height - HERO_VIEWBOX[1] * s);
  return { s, map: ([x, y]) => [ox + x * s, oy + y * s] };
}
const bolts = [];
function jag(a, b, rough, depth) {
  if (depth === 0) return [a, b];
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1; const off = (Math.random() - 0.5) * rough * len;
  const m = [mx - (dy / len) * off, my + (dx / len) * off];
  return [...jag(a, m, rough, depth - 1).slice(0, -1), ...jag(m, b, rough, depth - 1)];
}
function crackle(power = 1) {
  if (!outline.length || document.body.dataset.world !== 'home' || RM) return;
  const { s, map } = toScreen();
  const len = Math.floor(6 + Math.random() * 18 * power);
  const i0 = Math.floor(Math.random() * Math.max(1, outline.length - len));
  const amp = clamp(9 * s * 1.6, 2, 14) * (0.6 + power * 0.6);
  const pts = [];
  for (let i = i0; i < i0 + len && i < outline.length; i++) {
    const [x, y] = map(outline[i]); pts.push([x + (Math.random() - 0.5) * amp, y + (Math.random() - 0.5) * amp]);
  }
  if (pts.length > 1) bolts.push({ pts, born: performance.now(), life: 140 + Math.random() * 160, w: clamp(1.4 + power, 1.2, 3) });
}
function strike(target) {
  if (!outline.length || document.body.dataset.world !== 'home' || RM) return;
  const { map } = toScreen(); const r = target.getBoundingClientRect();
  const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
  let best = null, bd = Infinity;
  for (let i = 0; i < outline.length; i += 3) { const p = map(outline[i]); const d = (p[0] - tx) ** 2 + (p[1] - ty) ** 2; if (d < bd) { bd = d; best = p; } }
  if (!best) return;
  const pts = jag(best, [tx, ty], 0.32, 6);
  bolts.push({ pts, born: performance.now(), life: 260, w: 2.4, arc: true });
  const k = Math.floor(pts.length * (0.3 + Math.random() * 0.4));
  bolts.push({ pts: jag(pts[k], [pts[k][0] + (Math.random() - 0.5) * 120, pts[k][1] + (Math.random() - 0.2) * 90], 0.4, 4), born: performance.now(), life: 180, w: 1.2 });
}
function sizeCanvas(c, ctx) { c.width = innerWidth * DPR; c.height = innerHeight * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
// neon comets run round his outline; scrolling speeds them up and lights the whole tube
let cometPos = 0;
function drawNeon(now, dt) {
  if (!outline.length || world !== 'home' || RM || !document.body.classList.contains('is-drawn')) return;
  const { map } = toScreen(); const n = outline.length;
  cometPos = (cometPos + dt * (0.00004 + neon * 0.0009)) % 1;
  sctx.lineCap = 'round'; sctx.lineJoin = 'round';
  if (neon > 0.04) {
    sctx.beginPath(); for (let i = 0; i < n; i += 2) { const [x, y] = map(outline[i]); i ? sctx.lineTo(x, y) : sctx.moveTo(x, y); }
    sctx.strokeStyle = '#f5e10a';
    sctx.globalAlpha = neon * 0.14; sctx.lineWidth = 18 + neon * 10; sctx.stroke();
    sctx.globalAlpha = neon * 0.3; sctx.lineWidth = 8; sctx.stroke();
    sctx.globalAlpha = neon * 0.85; sctx.lineWidth = 2.5 + neon * 2; sctx.stroke();
  }
  [[0, '#fffbe0'], [0.5, accentHex]].forEach(([o, col]) => {
    const head = Math.floor(((cometPos + o) % 1) * n), len = Math.floor(n * (0.05 + neon * 0.08));
    sctx.beginPath();
    for (let k = 0; k < len; k++) { const [x, y] = map(outline[(head - k + n) % n]); k ? sctx.lineTo(x, y) : sctx.moveTo(x, y); }
    const lw = figScale < 0.5 ? 2 : 3.2, a = 0.55 + neon * 0.45; sctx.strokeStyle = col;
    sctx.globalAlpha = a * 0.25; sctx.lineWidth = lw * 4; sctx.stroke();
    sctx.globalAlpha = a; sctx.lineWidth = lw; sctx.stroke();
  });
  sctx.globalAlpha = 1; sctx.shadowBlur = 0;
}
function drawBolts(now, dt = 16) {
  sctx.clearRect(0, 0, innerWidth, innerHeight);
  drawNeon(now, dt);
  if (!bolts.length) return;
  const volt = '#f5e10a';
  sctx.lineCap = 'round'; sctx.lineJoin = 'round';
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i]; const age = now - b.born;
    if (age > b.life) { bolts.splice(i, 1); continue; }
    const a = (1 - age / b.life) * (0.65 + Math.random() * 0.35);
    if (b.arc && Math.random() < 0.35) b.pts = jag(b.pts[0], b.pts[b.pts.length - 1], 0.32, 6);
    sctx.beginPath(); b.pts.forEach(([x, y], k) => (k ? sctx.lineTo(x, y) : sctx.moveTo(x, y)));
    sctx.strokeStyle = volt;
    sctx.globalAlpha = a * 0.18; sctx.lineWidth = b.w * 9; sctx.stroke();
    sctx.globalAlpha = a; sctx.lineWidth = b.w * 2.2; sctx.stroke();
    sctx.strokeStyle = '#fffbe0'; sctx.lineWidth = b.w * 0.7; sctx.stroke();
  }
  sctx.globalAlpha = 1;
}
let nextIdle = 0, lastBeat = 0;
function lightningTick(now) {
  if (!document.body.classList.contains('is-drawn')) return;
  if (engine.playing && engine.ctx) {
    const ct = engine.ctx.currentTime;
    while (engine.hits.length && engine.hits[0] <= ct) { engine.hits.shift(); crackle(1.3); if (Math.random() < 0.6) crackle(0.9); }
    const lv = engine.level();
    if (lv > 0.12 && now - lastBeat > 110) { lastBeat = now; crackle(clamp(lv * 3, 0.4, 1.4)); }
  } else if (now > nextIdle) {
    crackle(0.6 + Math.random() * 0.5); nextIdle = now + 700 + Math.random() * 2000;
  }
}

/* ------------------------------------------------------------------ */
/* 6. Pen-nib cursor with a drying ink trail (its shadow is the "cursor shadow") */
const ink = $('.ink'), ictx = ink.getContext('2d'), nib = $('.nib');
const trail = [];
if (FINE && !RM) {
  document.body.classList.add('has-nib');
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    const now = performance.now();
    for (const ev of evs) trail.push({ x: ev.clientX, y: ev.clientY, t: now });
    nib.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    const hot = e.target.closest && e.target.closest('a, button, .print, .release__btn');
    document.body.classList.toggle('nib-hot', !!hot);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { nib.style.transform = 'translate(-100px,-100px)'; });
}
function drawInk(now) {
  ictx.clearRect(0, 0, innerWidth, innerHeight);
  while (trail.length && now - trail[0].t > 520) trail.shift();
  if (trail.length < 2) return;
  const about = document.body.dataset.world === 'about';
  ictx.lineCap = 'round'; ictx.lineJoin = 'round';
  ictx.shadowColor = about ? 'rgba(60,40,20,0.35)' : 'rgba(0,0,0,0.55)'; ictx.shadowOffsetX = 3; ictx.shadowOffsetY = 4; ictx.shadowBlur = 3;
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1], b = trail[i]; const life = 1 - (now - b.t) / 520;
    ictx.globalAlpha = life; ictx.strokeStyle = about ? '#0e0e0e' : getComputedStyle(document.body).getPropertyValue('--accent');
    ictx.lineWidth = 0.6 + life * 2.6;
    ictx.beginPath(); ictx.moveTo(a.x, a.y); ictx.lineTo(b.x, b.y); ictx.stroke();
  }
  ictx.globalAlpha = 1; ictx.shadowColor = 'transparent';
}

/* ------------------------------------------------------------------ */
/* 7. Releases shelf: Gallery (crate) and Focus views, filters, drag, FLIP */
const shelf = $('.shelf'), track = $('.shelf__track'), empty = $('.shelf__empty');
const SERVICES = ['Spotify', 'SoundCloud', 'Apple Music', 'YouTube'];
function artMarkup(r) {
  if (r.missingArt) {
    return `<div class="release__cover release__cover--missing" role="img" aria-label="Artwork for ${r.title} coming soon">
      <svg viewBox="0 0 300 300"><rect x="8" y="8" width="284" height="284" rx="6" fill="#16203f" stroke="#f2ede4" stroke-width="3" stroke-dasharray="10 8"/>
      <text x="150" y="140" text-anchor="middle" font-family="Bagel Fat One, sans-serif" font-size="46" fill="#f5e10a">${r.title}</text>
      <text x="150" y="186" text-anchor="middle" font-family="Caveat, cursive" font-size="22" fill="#f2ede4">artwork coming soon</text></svg></div>`;
  }
  return `<img class="release__cover" src="${coverSrc(r)}" alt="${r.title} cover art" width="1200" height="1200" loading="lazy" decoding="async">`;
}
track.innerHTML = RELEASES.map((r, i) => `
  <li class="release" data-n="${r.n}" data-type="${r.type}" style="--tilt:${[-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5][i % 8]}deg;--c:${r.accent}">
    <span class="release__num" aria-hidden="true">No.${String(r.n).padStart(2, '0')}</span>
    <button class="release__btn" type="button" aria-label="Play ${r.title}">
      <div class="release__art"><div class="vinyl" aria-hidden="true"><div class="vinyl__disc"><div class="vinyl__label" style="background-image:url(${r.missingArt ? '' : coverSrc(r)});background-color:${r.accent}"></div></div></div>${artMarkup(r)}</div>
    </button>
    <div class="release__info">
      <h3 class="release__title">${r.title}</h3>
      <p class="release__type">${r === LATEST ? 'Latest · ' : ''}Official release · No.${String(r.n).padStart(2, '0')}</p>
      <div class="release__links">${SERVICES.map((s) => `<a class="link-sticker" href="#" data-bolt aria-label="${r.title} on ${s} (link to come)">${s}</a>`).join('')}</div>
    </div>
  </li>`).join('');
$$('.release__cover--missing svg').forEach((s) => { s.style.width = '100%'; s.style.height = '100%'; });

const counts = { all: RELEASES.length, official: RELEASES.filter((r) => r.type === 'official').length, ep: 0, remix: 0 };
$$('.chip[data-filter]').forEach((c) => c.insertAdjacentHTML('beforeend', `<span class="count">${counts[c.dataset.filter]}</span>`));

function flip(mutate, { duration = 650 } = {}) {
  const items = $$('.release', track).filter((el) => el.offsetParent);
  const first = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
  mutate();
  if (RM) return;
  $$('.release', track).forEach((el) => {
    if (!el.offsetParent) return;
    const a = first.get(el); const b = el.getBoundingClientRect();
    if (!a) { el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: getComputedStyle(el).transform }], { duration: 400, easing: 'cubic-bezier(0.23,1,0.32,1)' }); return; }
    const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / (b.width || 1);
    const end = getComputedStyle(el).transform; const endT = end === 'none' ? '' : end;
    el.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}) ${endT}` }, { transformOrigin: '0 0', transform: endT || 'none' }],
      { duration, easing: 'cubic-bezier(0.22,1,0.36,1)' });
  });
}

$$('.view-btn').forEach((btn) => btn.addEventListener('click', () => {
  if (btn.getAttribute('aria-pressed') === 'true') return;
  uiSound();
  $$('.view-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  flip(() => { shelf.dataset.view = btn.dataset.view; shelf.classList.remove('has-focus'); track.scrollLeft = 0; });
}));
$$('.chip[data-filter]').forEach((chip) => chip.addEventListener('click', () => {
  uiSound();
  $$('.chip[data-filter]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  const f = chip.dataset.filter;
  flip(() => {
    let shown = 0;
    $$('.release', track).forEach((el) => { const on = f === 'all' || el.dataset.type === f; el.hidden = !on; shown += on; });
    empty.hidden = shown > 0; track.scrollLeft = 0;
  }, { duration: 450 });
}));

// hover / focus: tint the world with the cover, reveal the record
function setTint(r) { document.body.style.setProperty('--tint', r.tint); setAuroraTint(r.tint); }
function focusRelease(li) {
  $$('.release.is-focus', track).forEach((el) => el !== li && el.classList.remove('is-focus'));
  li.classList.add('is-focus'); shelf.classList.add('has-focus');
  setTint(RELEASES[li.dataset.n - 1]);
}
track.addEventListener('pointerover', (e) => { const li = e.target.closest('.release'); if (li && e.pointerType === 'mouse' && !drag.moved) focusRelease(li); });
track.addEventListener('focusin', (e) => { const li = e.target.closest('.release'); if (li) focusRelease(li); });
track.addEventListener('pointerleave', () => {
  shelf.classList.remove('has-focus'); $$('.release.is-focus', track).forEach((el) => el.classList.remove('is-focus'));
  document.body.style.setProperty('--tint', current ? current.tint : '#1a1612'); setAuroraTint(current ? current.tint : '#1e2f6b');
});

// drag to scroll with a little inertia (mouse only; touch scrolls natively)
const drag = { down: false, moved: false, x: 0, sl: 0, v: 0, lx: 0, lt: 0 };
track.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  Object.assign(drag, { down: true, moved: false, x: e.clientX, sl: track.scrollLeft, v: 0, lx: e.clientX, lt: performance.now() });
});
addEventListener('pointermove', (e) => {
  if (!drag.down) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 6 && !drag.moved) { drag.moved = true; shelf.classList.add('is-dragging'); }
  if (drag.moved) {
    track.scrollLeft = drag.sl - dx; const now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
  }
});
addEventListener('pointerup', () => {
  if (!drag.down) return; drag.down = false; shelf.classList.remove('is-dragging');
  if (drag.moved && !RM) { let v = drag.v * 16; const glide = () => { if (Math.abs(v) < 0.4) return; track.scrollLeft -= v; v *= 0.93; requestAnimationFrame(glide); }; glide(); }
  setTimeout(() => (drag.moved = false), 0);
});
track.addEventListener('click', (e) => { if (drag.moved) { e.preventDefault(); e.stopPropagation(); } }, true);
track.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  const max = track.scrollWidth - track.clientWidth;
  if ((e.deltaY > 0 && track.scrollLeft < max - 1) || (e.deltaY < 0 && track.scrollLeft > 0)) { e.preventDefault(); track.scrollLeft += e.deltaY; }
}, { passive: false });
track.addEventListener('keydown', (e) => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const btns = $$('.release:not([hidden]) .release__btn', track); const i = btns.indexOf(document.activeElement);
  if (i < 0) return; e.preventDefault();
  const next = btns[clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, btns.length - 1)];
  next.focus(); next.scrollIntoView({ inline: 'center', block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
});
track.addEventListener('click', (e) => {
  const btn = e.target.closest('.release__btn'); if (!btn) return;
  const r = RELEASES[btn.closest('.release').dataset.n - 1];
  togglePlay(r);
});
track.addEventListener('click', (e) => { if (e.target.closest('.link-sticker')) e.preventDefault(); });
new IntersectionObserver((es) => es.forEach((en) => en.isIntersecting && en.target.classList.add('is-in')), { threshold: 0.25 }).observe($('.releases'));

/* ------------------------------------------------------------------ */
/* 8. Player: the hero button, the shelf and the bar share one state */
const player = $('.player'), latest = $('.latest'), playBig = $('.play-big');
let current = null;
$('.latest__cover').src = coverSrc(LATEST); $('.latest__cover').alt = `${LATEST.title} cover art`;
$('.latest__title').textContent = LATEST.title;
$('.latest .vinyl__label').style.backgroundImage = `url(${coverSrc(LATEST)})`;
function togglePlay(r) {
  if (current === r && engine.playing) { engine.pause(); render(); return; }
  current = r; engine.play(r); render();
}
function render() {
  const on = engine.playing; const r = current;
  document.body.classList.toggle('is-playing', on);
  if (r) {
    document.body.style.setProperty('--accent', r.accent); setTint(r);
    accentHex = r.accent; auroraAcc.to = hexRgb(r.accent);
    player.hidden = false; player.classList.toggle('is-on', on);
    $('.player__title').textContent = r.title;
    const img = $('.player__disc img'); img.src = r.missingArt ? coverSrc(LATEST) : coverSrc(r); img.alt = '';
    $('.player__toggle').setAttribute('aria-label', on ? `Pause ${r.title}` : `Play ${r.title}`);
    const next = [1, 2, 3].map((k) => RELEASES[(r.n - 1 + k) % RELEASES.length]);
    $('.player__list').innerHTML = next.map((q) => `<li><button type="button" data-n="${q.n}" aria-label="Play ${q.title}">
      <img src="${coverSrc(q.missingArt ? LATEST : q)}" alt="" width="30" height="30"><span>${q.title}</span><span class="no">No.${String(q.n).padStart(2, '0')}</span></button></li>`).join('');
  }
  const latestOn = on && r === LATEST;
  latest.classList.toggle('is-on', latestOn); playBig.classList.toggle('is-on', latestOn);
  $('.latest .vinyl').classList.toggle('is-spinning', latestOn && !RM);
  $('.play-big__text').innerHTML = latestOn ? 'Pause' : 'Hear <span class="long">the new one</span><span class="short">it</span>';
  $$('.release', track).forEach((li) => {
    const mine = on && r && +li.dataset.n === r.n;
    li.classList.toggle('is-playing', mine);
    li.querySelector('.vinyl').classList.toggle('is-spinning', mine && !RM);
    const rel = RELEASES[li.dataset.n - 1];
    li.querySelector('.release__btn').setAttribute('aria-label', `${mine ? 'Pause' : 'Play'} ${rel.title}`);
  });
}
playBig.addEventListener('click', () => togglePlay(LATEST));
$('.player__toggle').addEventListener('click', () => current && togglePlay(current));
$('.player__list').addEventListener('click', (e) => { const b = e.target.closest('button[data-n]'); if (b) { uiSound(); togglePlay(RELEASES[b.dataset.n - 1]); } });
const bar = $('.player__bar span');

$('.sound').addEventListener('click', (e) => {
  soundOn = !soundOn; engine.ensure();
  e.currentTarget.setAttribute('aria-pressed', String(soundOn));
  $('.sound__label').textContent = soundOn ? 'Sound on' : 'Sound off';
  if (soundOn) engine.blip(4);
});

// hover feedback on the main buttons: colour flood from the side you came in, a bolt, a sound
function wireBolts(root = document) {
  $$('[data-bolt]', root).forEach((el) => {
    if (el.dataset.wired) return; el.dataset.wired = '1';
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--fx', `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty('--fy', `${((e.clientY - r.top) / r.height) * 100}%`);
      strike(el); uiSound();
    });
  });
}

/* ------------------------------------------------------------------ */
/* 9. About: prints on a table you can drag, or tidy into a contact sheet */
const prints = $('.prints');
prints.innerHTML = PHOTOS.map((p, i) => `
  <figure class="print" data-i="${i}" style="--r:${p.r}deg">
    <img src="assets/photos/${p.src}.jpg" alt="Jenko Palmer, ${p.cap}" loading="lazy" decoding="async">
    <figcaption>${p.cap}</figcaption>
    <span class="frame-no">${14 + i}A</span>
    ${p.mark ? '<svg class="mark" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M18 20C40 2 92 8 94 60c2 52-38 80-70 70C-4 120 0 40 30 14"/></svg>' : ''}
  </figure>`).join('');
const printEls = $$('.print', prints);
const pos = printEls.map(() => ({ x: 0, y: 0, r: 0 }));
let sheet = false, z = 10;
function placeScattered() {
  const W = prints.clientWidth, H = prints.clientHeight;
  printEls.forEach((el, i) => { const p = PHOTOS[i]; const pw = el.offsetWidth, ph = el.offsetHeight; Object.assign(pos[i], { x: p.fx * (W - pw), y: p.fy * (H - ph), r: p.r }); apply(el, i); });
}
function placeSheet() {
  const W = prints.clientWidth; const cols = 3; const pw = printEls[0].offsetWidth, ph = printEls[0].offsetHeight;
  const gap = (W - cols * pw) / (cols - 1 || 1);
  printEls.forEach((el, i) => { Object.assign(pos[i], { x: (i % cols) * (pw + Math.min(gap, 40)) + Math.max(0, (W - cols * pw - 2 * Math.min(gap, 40)) / 2), y: Math.floor(i / cols) * (ph + 26), r: 0 }); apply(el, i); });
}
function apply(el, i) { el.style.setProperty('--x', `${pos[i].x}px`); el.style.setProperty('--y', `${pos[i].y}px`); el.style.setProperty('--r', `${pos[i].r}deg`); }
function layoutPrints(animate) {
  if (innerWidth < 900) return;
  if (animate && !RM) printEls.forEach((el) => { el.style.transition = 'transform 700ms cubic-bezier(0.22,1,0.36,1), box-shadow 200ms'; setTimeout(() => (el.style.transition = ''), 720); });
  sheet ? placeSheet() : placeScattered();
}
$('[data-arrange]').addEventListener('click', (e) => {
  sheet = !sheet; uiSound(); e.currentTarget.setAttribute('aria-pressed', String(sheet));
  e.currentTarget.textContent = sheet ? 'Scatter' : 'Contact sheet';
  prints.classList.toggle('is-sheet', sheet); layoutPrints(true);
});
printEls.forEach((el, i) => {
  let sx, sy, ox, oy, lastX, vx = 0;
  el.addEventListener('pointerdown', (e) => {
    if (sheet || innerWidth < 900) return;
    el.setPointerCapture(e.pointerId); el.classList.add('is-held'); el.style.zIndex = String(++z);
    sx = e.clientX; sy = e.clientY; ox = pos[i].x; oy = pos[i].y; lastX = e.clientX; uiSound();
  });
  el.addEventListener('pointermove', (e) => {
    if (!el.classList.contains('is-held')) return;
    vx = lerp(vx, e.clientX - lastX, 0.3); lastX = e.clientX;
    pos[i].x = ox + e.clientX - sx; pos[i].y = oy + e.clientY - sy;
    el.style.setProperty('--r', `${PHOTOS[i].r + clamp(vx * 0.8, -10, 10)}deg`);
    el.style.setProperty('--x', `${pos[i].x}px`); el.style.setProperty('--y', `${pos[i].y}px`);
  });
  const release = () => { if (!el.classList.contains('is-held')) return; el.classList.remove('is-held'); vx = 0; el.style.transition = 'transform 400ms cubic-bezier(0.23,1,0.32,1)'; el.style.setProperty('--r', `${pos[i].r}deg`); setTimeout(() => (el.style.transition = ''), 420); };
  el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);
});

/* ------------------------------------------------------------------ */
/* 10. Router: Music ⇄ About, with a darkroom "develop" transition */
const home = $('#home'), about = $('#about'), darkroom = $('.darkroom');
let world = 'home', busy = false;
function routeFromHash() { return location.hash === '#about' ? 'about' : 'home'; }
function markNav() {
  $$('.nav__links [data-route]').forEach((a) => (a.dataset.route === world ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
}
async function go(to, instant = false) {
  if (to === world || busy) return;
  busy = true;
  const swap = () => {
    world = to; document.body.dataset.world = to;
    home.hidden = to !== 'home'; about.hidden = to !== 'about';
    figure.toggleAttribute('inert', to !== 'home');
    scrollTo(0, 0); layoutFigure(); if (to === 'about') layoutPrints(false); else dotsDirty = true;
    markNav();
  };
  if (instant || RM) { swap(); if (to === 'about') document.body.classList.add('is-developed'); busy = false; return; }
  document.body.classList.remove('is-developed');
  darkroom.style.background = to === 'about' ? '' : '#0e0e0e';
  await darkroom.animate([{ opacity: 0 }, { opacity: 1 }], { duration: to === 'about' ? 420 : 300, easing: 'cubic-bezier(0.77,0,0.175,1)', fill: 'forwards' }).finished;
  swap();
  if (to === 'about') { about.classList.add('is-developing'); setTimeout(() => { about.classList.remove('is-developing'); document.body.classList.add('is-developed'); }, 1300); }
  await darkroom.animate([{ opacity: 1 }, { opacity: 0 }], { duration: to === 'about' ? 900 : 500, easing: 'cubic-bezier(0.22,1,0.36,1)', fill: 'forwards' }).finished;
  if (to === 'about') document.body.classList.add('is-developed');
  busy = false;
  const h = to === 'about' ? $('.about__title') : $('.name'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
}
addEventListener('hashchange', () => { if (location.hash === '#releases') return; go(routeFromHash()); });
$('.scroll-hint').addEventListener('click', (e) => { e.preventDefault(); $('#releases').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });
$$('[data-goto="releases"]').forEach((a) => a.addEventListener('click', async (e) => {
  e.preventDefault();
  if (world !== 'home') { history.replaceState(null, '', '#music'); await go('home'); }
  $('#releases').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
}));
$$('[data-route]').forEach((a) => a.addEventListener('click', (e) => {
  if (a.dataset.route === 'home' && world === 'home') { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); history.replaceState(null, '', '#music'); }
}));

/* ------------------------------------------------------------------ */
/* 11. Boot */
function onResize() { sizeFrame(); sizeCanvas(sparks, sctx); sizeCanvas(ink, ictx); layoutFigure(); layoutPrints(false); if (!dots || dots.w !== slot.offsetWidth || dots.h !== slot.offsetHeight) buildDots(); }
addEventListener('resize', onResize);
addEventListener('scroll', layoutFigure, { passive: true });
let lastNow = performance.now(), frameNo = 0;
const PERF = location.search.includes('perf') ? (window.__loopMs = []) : null;
function loop(now) {
  const t0 = PERF && performance.now();
  const dt = Math.min(64, now - lastNow); lastNow = now;
  scrollNeon(); frameNo++;
  if (frameNo % 2 === 0) drawAurora(now);
  // the full halftone only redraws while it rises in (or after a resize); the music lives in the scan band
  const rising = dotsBorn === 0 || now - dotsBorn < 1700;
  if ((rising || dotsDirty) && frameNo % 4 === 1) { drawDots(now); dotsDirty = false; }
  if (frameNo % 2 === 1) drawScan(now);
  lightningTick(now); drawBolts(now, dt); drawInk(now);
  if (engine.playing) bar.style.transform = `scaleX(${engine.progress()})`;
  if (PERF) PERF.push(performance.now() - t0);
  requestAnimationFrame(loop);
}
async function boot() {
  wireBolts();
  onResize(); sampleOutline();
  if (routeFromHash() === 'about') go('about', true); else markNav();
  try { await $('.figure__photo').decode(); } catch (_) { /* draw anyway */ }
  buildDots();
  document.body.classList.remove('is-loading');
  requestAnimationFrame(() => document.body.classList.add('is-ready'));
  setTimeout(() => document.body.classList.add('is-drawn'), RM ? 0 : 2300);
  requestAnimationFrame(loop);
}
boot();
