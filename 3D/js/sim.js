// あそびの中身（画面なしで node だけでも動く）
import { CFG as C } from './cfg.js?v=20261230c';
import { Critters } from './critters.js?v=20261230c';
import { LEVELS } from './levels.js?v=20261230c';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, R = C.ball.r, D2R = Math.PI / 180;
export class Sim {
  constructor(rnd = Math.random) { this.rnd = rnd; this.ev = []; this.stage = 0; this.zoo = new Critters(this); this.reset(false); }
  get m() { return this.easy ? C.easy : C.normal; }
  get padW() { return this.m.padW * (1 + (1 - this.ease) * C.ease.pad) * (1 + (C.wideK - 1) * this.wideK); }
  get spd() { return this.m.speed * (1 + C.lap * Math.floor(this.stage / LEVELS.length) + (this.easy ? 0 : C.stage) * (this.stage % LEVELS.length)) * this.ease; }
  reset(easy) { this.easy = easy; this.ease = 1; this.stage = 0; this.score = 0; this.broken = 0; this.left = this.m.balls; this.px = this.tx = 0; this.pv = 0; this.wide = 0; this.wideK = 0; this.t = 0; this.build(); }
  build() {
    const L = LEVELS[this.stage % LEVELS.length], n = L.map.length; this.towers = []; this.grid = new Map();
    for (let j = 0; j < n; j++) for (let i = 0; i < 8; i++) { const c = L.map[j][i]; if (c === '.') continue; const s = 'MBW'.includes(c) ? c : null, t = { id: this.towers.length, i, j, x: (i - 3.5) * C.cw, y: C.y0 + (n - 1 - j) * C.ch + (7 - n) * .45, n: +L.h[j][i], c: s ? 'w' : c, s }; this.towers.push(t); this.grid.set(i + ',' + j, t); }
    this.zoo.reset(); this.total = this.towers.reduce((a, t) => a + t.n, 0); this.balls = []; this.ready();
    this.ev.push({ t: 'stage', n: this.stage });
  }
  ready() { this.balls = [{ x: this.px, y: C.pad.y + C.pad.h + R, vx: 0, vy: 0, held: true, combo: 0, dry: 0, age: 0, k: 1, idle: 0 }]; this.wait = 0; this.armed = false; this.wide = 0; }
  arm(wait = 0) { if (!this.armed && this.balls[0]?.held) { this.armed = true; this.wait = wait; } } // 遊ぶ人の合図で 球が出る（wait＝ブロックが ならび終わるまでの残り）
  get alive() { let n = 0; for (const t of this.towers) if (t.n) n++; return n; }
  move(x) { this.tx = x; }
  launch(b) { b.held = false; b.age = 0; const a = (this.rnd() < .5 ? -1 : 1) * (12 + this.rnd() * 10) * D2R; b.vx = Math.sin(a); b.vy = Math.cos(a); this.ev.push({ t: 'launch', x: b.x, y: b.y }); }
  step(dt) {
    this.t += dt; this.zoo.step(dt); const lim = C.W - this.padW / 2, p0 = this.px; this.wide = Math.max(0, this.wide - dt); this.wideK += ((this.wide > 0 ? 1 : 0) - this.wideK) * Math.min(1, dt * 8);
    this.tx = clamp(this.tx, -lim, lim); this.px = clamp(p0 + (this.tx - p0) * (1 - Math.exp(-C.pad.follow * dt)), -lim, lim); this.pv = (this.px - p0) / dt;
    if (this.armed && this.balls[0]?.held && (this.wait -= dt) <= 0) this.launch(this.balls[0]);
    for (const b of this.balls) {
      if (b.held) { b.x = this.px; continue; }
      b.age += dt; b.idle += dt; if (b.daze > 0) b.daze = Math.max(0, b.daze - dt / C.animal.dazeT); const warm = Math.min(1, C.warm + (1 - C.warm) * b.age / C.warmT), v = b.v = this.spd * warm * b.k * (1 - (b.daze || 0) * (1 - C.animal.daze)), n = Math.max(1, Math.ceil(v * dt / (R * .25))), h = dt / n; // 1きざみは球の半径の4分の1まで。すり抜けない
      for (let s = 0; s < n && !b.dead; s++) this.sub(b, v * h, p0 + (this.px - p0) * (s + 1) / n);
      if (b.idle > 7) { b.idle = 4; const a = Math.atan2(b.vx, b.vy) + (this.rnd() - .5) * .5; b.vx = Math.sin(a); b.vy = Math.cos(a); } // 同じ所を行ったり来たりしたら 向きを少し変える
      this.level(b);
    }
    if (this.balls.some(b => b.dead)) { this.balls = this.balls.filter(b => !b.dead); if (!this.balls.length) this.miss(); }
  }
  level(b) { const m = .3; if (Math.abs(b.vy) < m) { b.vy = (b.vy < 0 ? -1 : 1) * m; b.vx = Math.sign(b.vx || 1) * Math.sqrt(1 - m * m); } } // 真横に近い動きは さける
  sub(b, d, px) {
    const oy = b.y; b.x += b.vx * d; b.y += b.vy * d;
    if (b.x < -C.W + R) { b.x = -C.W + R; if (b.vx < 0) { b.vx *= -1; this.ev.push({ t: 'wall', x: b.x - R, y: b.y }); } }
    if (b.x > C.W - R) { b.x = C.W - R; if (b.vx > 0) { b.vx *= -1; this.ev.push({ t: 'wall', x: b.x + R, y: b.y }); } }
    if (b.y > C.TOP - R) { b.y = C.TOP - R; if (b.vy > 0) { b.vy *= -1; this.ev.push({ t: 'wall', x: b.x, y: b.y + R }); } }
    const top = C.pad.y + C.pad.h + R;
    if (b.vy < 0 && b.y <= top && b.y > top - C.pad.deep && Math.abs(b.x - px) < this.padW / 2 + R + C.pad.grace) return this.paddle(b, px, top);
    if (b.y < -1.6) { b.dead = true; return; }
    if (this.zoo.list.length && this.zoo.hit(b)) return;
    if (b.y > C.y0 - 1 && oy) this.blocks(b);
  }
  paddle(b, px, top) {
    const off = clamp((b.x - px) / (this.padW / 2 + R), -1, 1); let a = off * C.pad.ang * D2R + (this.rnd() - .5) * .06; b.y = top; b.dry++; b.k = Math.min(C.upMax, b.k + C.up); b.idle = 0;
    if (b.dry > C.aim.dry || this.alive <= C.aim.few) a = this.aim(b, a); b.vx = Math.sin(a); b.vy = Math.cos(a); b.combo = 0; this.ev.push({ t: 'pad', x: b.x, y: C.pad.y + C.pad.h, off });
  }
  aim(b, a) { // 近い角度の塔へ そっと寄せる（壁で1回はね返る道も見る）
    let best = 1e9, to = a; for (const t of this.towers) if (t.n) for (const x of [t.x, 2 * (C.W - R) - t.x, -2 * (C.W - R) - t.x]) { const q = Math.atan2(x - b.x, t.y - b.y), d = Math.abs(q - a); if (Math.abs(q) < 1.1 && d < best) { best = d; to = q; } } const m = C.aim.deg * D2R * (b.dry > 3 ? 1.7 : 1); return a + clamp(to - a, -m, m);
  }
  blocks(b) {
    let hit = null, best = 0; for (const t of this.towers) { if (!t.n) continue; const ex = C.bw / 2, ey = C.bd / 2, dx = b.x - t.x, dy = b.y - t.y; if (Math.abs(dx) > ex + R || Math.abs(dy) > ey + R) continue; const qx = dx - clamp(dx, -ex, ex), qy = dy - clamp(dy, -ey, ey), l = Math.hypot(qx, qy); if (l >= R) continue; const pen = R - l; if (pen > best) { best = pen; hit = { t, dx, dy, ex, ey, qx, qy, l }; } }
    if (!hit) return; const { t, dx, dy, ex, ey, qx, qy, l } = hit, has = (i, j) => this.grid.get(i + ',' + j)?.n > 0; let nx = 0, ny = 0;
    if (l > 1e-6 && qx && qy) { const sx = Math.sign(qx), sy = Math.sign(qy), hx = has(t.i + sx, t.j), hy = has(t.i, t.j - sy); if (hx && !hy) ny = sy; else if (hy && !hx) nx = sx; else if (Math.abs(qx) > Math.abs(qy)) nx = sx; else ny = sy; } // となりとの つなぎ目では まっすぐ はね返す
    else if (ex - Math.abs(dx) < ey - Math.abs(dy)) nx = Math.sign(dx) || 1; else ny = Math.sign(dy) || 1;
    if (nx) { b.x = t.x + nx * (ex + R + .001); if (b.vx * nx < 0) b.vx *= -1; } else { b.y = t.y + ny * (ey + R + .001); if (b.vy * ny < 0) b.vy *= -1; }
    b.combo++; b.dry = 0; b.idle = 0; this.knock(t, b, -nx, -ny);
  }
  knock(t, b, dx, dy, boom) { // だるま落とし：いちばん下が ぬけて、上が1段 おちる
    if (!t.n) return; t.n--; this.broken++; const c = b ? b.combo : 1, v = C.score.block * Math.min(10, c); this.score += v; const s = t.n === 0 ? t.s : null;
    this.ev.push({ t: 'block', id: t.id, x: t.x, y: t.y, c: t.c, s, dx, dy, combo: c, v, n: t.n, boom: !!boom });
    if (s === 'M') { let k = 0; while (this.balls.length < C.ball.max && k < 2) { const a = Math.atan2(b?.vx || 0, 1) + (k ? .5 : -.5), sy = -1; this.balls.push({ x: t.x, y: t.y, vx: Math.sin(a), vy: Math.cos(a) * sy, held: false, combo: 0, dry: 0, age: C.warmT * .3, k: 1, idle: 0 }); k++; } this.ev.push({ t: 'multi', x: t.x, y: t.y }); }
    if (s === 'W') { this.wide = C.wideT; this.ev.push({ t: 'wide', x: t.x, y: t.y }); }
    if (s === 'B') { this.ev.push({ t: 'boom', x: t.x, y: t.y }); const near = this.towers.filter(o => o.n && Math.abs(o.i - t.i) <= 1 && Math.abs(o.j - t.j) <= 1).map(o => [this.rnd() + (o.s ? .4 : 0), o]).sort((a, b) => a[0] - b[0]); for (const [, o] of near.slice(0, C.boom)) while (o.n) this.knock(o, null, o.x - t.x, o.y - t.y, true); }
    if (!this.done && !this.towers.some(o => o.n)) { this.done = true; this.zoo.clear(); this.score += C.score.clear; this.ev.push({ t: 'clear', n: this.stage, x: t.x, y: t.y }); }
  }
  next() { this.done = false; this.ease = Math.min(1, this.ease + C.ease.clear); this.stage++; if (this.left < this.m.balls) this.left++; this.build(); }
  miss() { if (this.done) return; this.left--; this.ease = Math.max(C.ease.min, this.ease - C.ease.miss); this.ev.push({ t: 'miss', left: this.left }); if (this.left > 0) this.ready(); else this.ev.push({ t: 'over' }); }
  cont() { this.left = this.m.balls; this.ready(); }
  land(b) { // 球が板の高さに来る場所（しるし用）
    if (!b || b.held || b.vy > -.05) return null; const y = C.pad.y + C.pad.h + R, w = C.W - R; let x = b.x + b.vx / -b.vy * (b.y - y); while (Math.abs(x) > w) x = Math.sign(x) * 2 * w - x; return x; }
}
