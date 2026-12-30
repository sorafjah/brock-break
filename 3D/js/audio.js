// 音はすべて その場で合成する。木琴のような音で、つづけて当てるほど高くなる
const hz = s => 261.63 * 2 ** (s / 12), P = [0, 2, 4, 7, 9];
const pent = (n = 0) => P[n % 5] + 12 * Math.floor(n / 5);
export class Snd {
  constructor() { this.on = true; this.step = 0; this.nx = 0; }
  init() { if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(), m = this.m = c.createGain(), k = c.createDynamicsCompressor(); m.gain.value = this.on ? .8 : 0; k.threshold.value = -15; k.ratio.value = 5; m.connect(k); k.connect(c.destination); this.bg = c.createGain(); this.bg.gain.value = .3; this.bg.connect(m); const b = this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } this.c.resume?.(); }
  mute(on) { this.on = on; if (this.c) this.m.gain.setTargetAtTime(on ? .8 : 0, this.c.currentTime, .02); }
  tone(f, f1, d, v, type = 'sine', at = 0, to = this.m, abs) { const c = this.c; if (!c) return; const t = abs ?? c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + d + .02); }
  noise(d, v, f, f1 = f, at = 0) { const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b); b.connect(g); g.connect(this.m); s.start(t, Math.random() * .4); s.stop(t + d + .02); }
  xylo(s, v = .3, at = 0, to, abs) { const f = hz(s); this.tone(f, f, .4, v, 'sine', at, to, abs); this.tone(f * 4, f * 4, .09, v * .35, 'sine', at, to, abs); }
  pad(o) { this.tone(210, 120, .1, .5, 'triangle'); this.noise(.04, .4, 1100); this.tone(420 + Math.abs(o) * 160, 420, .07, .16); }
  wall() { this.tone(330, 260, .05, .16, 'triangle'); this.noise(.025, .16, 1800); }
  block(n) { this.noise(.045, .5, 1500, 700); this.tone(190, 90, .09, .4, 'triangle'); this.xylo(7 + pent(Math.max(0, Math.min(n - 1, 12))), .3); }
  boom() { this.noise(.6, 1, 700, 90); this.tone(130, 38, .5, .8, 'triangle'); }
  multi() { [0, 4, 7, 12].forEach((s, i) => this.xylo(12 + s, .26, i * .06)); }
  wide() { this.tone(260, 780, .3, .26, 'triangle'); this.xylo(19, .24, .22); }
  launch() { this.tone(260, 620, .16, .28, 'triangle'); }
  drop() { this.noise(.05, .3, 500, 260); this.tone(140, 80, .08, .25, 'triangle'); }
  miss() { [7, 4, 0].forEach((s, i) => this.tone(hz(s), hz(s) * .97, .28, .22, 'triangle', i * .15)); }
  clear() { [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => this.xylo(s + 7, .3, i * .1)); for (const s of [0, 4, 7, 12]) this.tone(hz(s - 5), hz(s - 5), 1.1, .09, 'triangle', .75); }
  end() { [0, 4, 7, 4, 7, 12].forEach((s, i) => this.xylo(s, .26, i * .15)); }
  shock() { this.tone(420, 1250, .13, .34, 'triangle'); this.noise(.05, .3, 2200); }
  voice(k, v) { // 動物の声
    const T = (...a) => { a[3] *= v; this.tone(...a); }; if (k === 'chick') for (let i = 0; i < 3; i++) T(2300, 3100, .07, .16, 'sine', .1 + i * .11); else if (k === 'dog') for (let i = 0; i < 2; i++) { T(520, 260, .11, .32, 'sawtooth', .08 + i * .19); } else if (k === 'cat') { T(620, 940, .16, .16, 'sawtooth', .08); T(940, 540, .26, .16, 'sawtooth', .23); } else if (k === 'sheep') for (let i = 0; i < 7; i++) T(395 - i * 6, 355 - i * 6, .075, .2, 'sawtooth', .08 + i * .062); else { T(230, 330, .12, .3, 'triangle', .08); T(330, 210, .16, .3, 'triangle', .2); } }
  tap() { this.xylo(12, .2); }
  bgm(play) { // ひかえめな伴奏
    const c = this.c; if (!c) return; if (!play || this.nx < c.currentTime - .3) this.nx = c.currentTime + .08; if (!play) return; const T = 60 / 108 / 2;
    while (this.nx < c.currentTime + .2) { const s = this.step++, q = s % 8, b = (s >> 3) % 4, r = [0, -3, -7, -5][b]; if (q === 0 || q === 3) this.tone(hz(r - 12), hz(r - 12), .4, .5, 'triangle', 0, this.bg, this.nx); if (q === 2 || q === 4 || q === 7) this.xylo([[0, 4, 7], [-3, 0, 4], [-3, 0, 5], [-1, 2, 7]][b][q === 2 ? 0 : q === 4 ? 1 : 2] + 12, .26, 0, this.bg, this.nx); this.nx += T; }
  }
}
