// 動物の性格と動き（画面なしで node だけでも動く）。c.x / c.y / c.h（高さ）/ c.dir（向き。0＝手前）/ c.act（しぐさ）を animals.js が絵にする
import { CFG as C } from './cfg.js?v=20261230d';
const A = C.animal, WALL = C.W + .32, WH = 1.05, OUT = C.W + 3.2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// r＝当たる大きさ、walk・run＝速さ、up＝ブロックに乗る気、stay＝いる秒数、go＝時間が来たとき帰る気、idle＝[しぐさ, 最短, 最長, 出やすさ]、top＝ブロックの上でのしぐさ
export const KIND = {
  dog: { r: .85, walk: 3.4, run: 7, hop: 1.1, up: 0, stay: [14, 24], go: .6, roam: .3, idle: [['Sit', 1.6, 3, 3], ['Stand', .8, 1.6, 1]], chase: .6 },          // 球を追いかけて走り、つかれると おすわり
  cat: { r: .8, walk: 1.5, run: 6, hop: 1.9, up: .62, stay: [22, 40], go: .3, roam: .5, slow: .9, idle: [['sit', 2.5, 5, 2], ['groom', 4, 6, 2], ['yawn', 2.5, 3.5, 1]], top: [['loaf', 6, 11, 3], ['nap', 7, 12, 2], ['groom', 4, 6, 1], ['sit', 3, 5, 1]] }, // 気まま。高い所で丸くなる
  panda: { r: 1.05, walk: 1, run: 3.4, hop: .7, up: 0, stay: [20, 32], go: .45, roam: .3, roll: .3, idle: [['Eat', 4, 7, 4], ['Sit', 2, 4, 2], ['Sleep', 5, 8, 1], ['Back', 3, 5, 1]] },   // まん中にすわって もぐもぐ。でんぐりがえり
  sheep: { r: .9, walk: 1.9, run: 5, hop: 1.5, bounce: .75, up: .3, stay: [16, 28], go: .5, roam: .5, idle: [['Eat', 2, 4, 3], ['Baa', 1.6, 1.7, 2], ['Stand', 1, 2, 1], ['Jump', 1.9, 2, 3]], top: [['Baa', 1.6, 1.7, 2], ['Sleep', 5, 9, 2], ['Stand', 1.5, 3, 1]] }, // こひつじ ぴょん。ぴょんぴょん はねて動きまわる
  chick: { r: .65, walk: 2.8, run: 5.5, hop: 1.3, up: .4, stay: [14, 26], go: .6, roam: .7, idle: [['peck', 1, 2, 3], ['look', .5, 1.2, 3]], top: [['peck', 1, 2, 2], ['look', .8, 1.6, 2], ['flap', .8, 1, 1]] },   // ちょこちょこ走っては つつく
};
const EXTRA = Object.keys(KIND);
export class Critters {
  constructor(sim) { this.sim = sim; this.list = []; this.ready = new Set(); this.bag = []; this.id = 0; this.reset(); }
  reset() { this.list.length = 0; this.wait = A.first; }
  R(a, b) { return a + this.sim.rnd() * (b - a); }
  pick(L) { let s = 0; for (const x of L) s += x[3]; let k = this.sim.rnd() * s; for (const x of L) if ((k -= x[3]) <= 0) return x; return L[0]; }
  get max() { const s = this.sim.stage, lap = Math.floor(s / C.stages); return lap ? Math.min(A.max, 1 + lap) : s >= A.from - 1 ? 1 : 0; }
  say(t, c, o) { this.sim.ev.push({ t, k: c.k, id: c.id, x: c.x, y: c.y, h: c.h, ...o }); }
  // ── 出入り ──
  enter(k) {
    if (!k) { if (!this.bag.some(x => this.ready.has(x))) this.bag = EXTRA.slice().sort(() => this.sim.rnd() - .5); const i = this.bag.findIndex(x => this.ready.has(x) && !this.list.some(c => c.k === x)); if (i < 0) return null; k = this.bag.splice(i, 1)[0]; }
    const s = this.sim.rnd() < .5 ? -1 : 1, y = this.R(4.6, 6.8), K = KIND[k], c = { id: ++this.id, k, K, x: s * OUT, y, h: -2.5, dir: 0, act: 'jump', st: 'in', left: this.R(...K.stay), cool: 0, on: null };
    this.list.push(c); this.arc(c, s * WALL, y, WH, .55, () => { this.set(c, 'perch', this.R(.5, 1.1), 'look'); this.say('hello', c); c.then = () => this.arc(c, s * this.R(2.6, 3.8), y + this.R(-.4, .4), 0, .5, () => this.think(c)); }); return c;
  }
  leave(c, scared) { // いちばん近い わくを こえて 帰る
    if (c.st === 'out') return; c.scared = scared; const s = c.x < 0 ? -1 : 1, go = () => { c.st = 'out'; this.arc(c, s * WALL, c.y, WH, scared ? .34 : .5, () => this.arc(c, s * OUT, c.y, -3, .6, () => { c.gone = true; })); };
    if (c.on) { c.on = null; this.arc(c, clamp(c.x, -3.8, 3.8), this.front - .5, 0, .5, () => this.leave2(c, s, go, scared)); } else this.leave2(c, s, go, scared);
  }
  leave2(c, s, go, scared) { c.st = 'out'; this.walk(c, s * 3.9, clamp(c.y, 3.4, this.front - .4), scared ? c.K.run : c.K.walk, go); }
  // ── 動き ──
  set(c, st, t, act) { c.st = c.st === 'out' ? 'out' : st; c.t = t; c.act = act; c.then = null; c.path = c.fly = null; }
  bounce(c, x, y, v, then) { const dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy); if (d < .08) return then(); const T = v > c.K.walk * 1.3 ? .27 : .44, m = Math.min(1, v * T * 1.35 / d); this.arc(c, c.x + dx * m, c.y + dy * m, 0, T, () => this.bounce(c, x, y, v, then), c.K.bounce); }
  walk(c, x, y, v, then) { if (c.K.bounce) return this.bounce(c, x, y, v, then || (() => this.think(c))); const from = c.act; this.set(c, 'walk', 0, v > c.K.walk * 1.3 ? 'run' : 'walk'); c.delay = c.K.slow && !['walk', 'run', 'jump'].includes(from) && !c.scared ? c.K.slow : 0; c.path = { x, y, v }; c.then = then; }
  arc(c, x, y, h, T, then, hop) { this.set(c, 'jump', 0, 'jump'); c.fly = { x0: c.x, y0: c.y, h0: c.h, x, y, h, T, t: 0, up: Math.max(c.h, h) + (hop || c.K.hop * (T > .4 ? 1 : .6)) }; c.then = then; }
  get front() { let y = 99; for (const t of this.sim.towers) if (t.n && t.y < y) y = t.y; return Math.min(y - C.ch, 8.4); } // 塔のすぐ手前
  spot(c) { return [this.R(-3.7, 3.7), this.R(3.7, Math.max(4.6, this.front - .5))]; }
  think(c) { // つぎに なにをするか
    const S = this.sim, K = c.K, r = S.rnd(); c.st = 'free'; c.on = null; c.h = 0;
    if (S.done || (c.left <= 0 && S.rnd() < K.go)) return this.leave(c); if (c.left <= 0) c.left = this.R(6, 14); // 気が向かなければ まだいる
    const b = S.balls.find(b => !b.held); if (K.chase && b && r < K.chase) { c.st = 'chase'; c.t = this.R(1.6, 3.2); c.act = 'run'; c.then = null; c.path = c.fly = null; return; }
    if (r < K.up) { const L = S.towers.filter(t => t.n && t.n < 4 && !S.towers.some(o => o.n && o.i === t.i && o.y < t.y - .1) && !this.list.some(o => o.on === t)); if (L.length) { const t = L[S.rnd() * L.length | 0]; return this.walk(c, clamp(t.x, -4, 4), t.y - C.ch * 1.35, K.walk, () => { if (!t.n || this.list.some(o => o.on === t)) return this.think(c); this.arc(c, t.x, t.y, t.n * C.bh, .55, () => this.top(c, t)); }); } }
    const q = S.rnd(); if (K.roll && q < K.roll) { const s = c.x > 0 ? -1 : 1; this.set(c, 'roll', 0, 'Roll'); c.path = { x: clamp(c.x + s * 3.2, -3.6, 3.6), y: c.y, v: 1.9, keep: true }; c.then = () => this.idle(c, K.idle); return; }
    if (K.skip && q < K.skip) { const [x, y] = this.spot(c), d = Math.hypot(x - c.x, y - c.y) || 1, m = Math.min(1.8, d); return this.arc(c, c.x + (x - c.x) / d * m, c.y + (y - c.y) / d * m, 0, .5, () => this.idle(c, K.idle)); }
    if (q < K.roam + .25) { const [x, y] = this.spot(c); return this.walk(c, x, y, K.walk, () => S.rnd() < K.roam ? this.think(c) : this.idle(c, K.idle)); }
    this.idle(c, K.idle);
  }
  idle(c, L) { const [a, t0, t1] = this.pick(L); this.set(c, 'idle', this.R(t0, t1), a); c.look = this.R(-.6, .6); c.then = () => c.on ? this.topThink(c) : this.think(c); }
  top(c, t) { if (!t.n) return this.lost(c); c.on = t; c.vh = 0; this.idle(c, c.K.top); }
  topThink(c) { // ブロックの上：となりへ移るか、おりるか、まだいるか
    const S = this.sim, t = c.on, r = S.rnd(); if (S.done || c.left <= 0 && S.rnd() < c.K.go) return this.leave(c); const L = S.towers.filter(o => o.n && o !== t && Math.abs(o.i - t.i) + Math.abs(o.j - t.j) === 1 && Math.abs(o.n - t.n) < 3 && !this.list.some(q => q !== c && q.on === o));
    if (L.length && r < .45) { const o = L[S.rnd() * L.length | 0]; c.on = null; return this.arc(c, o.x, o.y, o.n * C.bh, .4, () => this.top(c, o)); }
    if (r < .65) { c.on = null; return this.arc(c, clamp(t.x, -3.9, 3.9), this.front - .6, 0, .5, () => this.think(c)); } this.idle(c, c.K.top);
  }
  lost(c) { c.on = null; this.shock(c); } // 足もとの塔が なくなった
  shock(c) { // 「！」びっくりして 帰っていく
    if (c.scared) return; this.say('shock', c); c.scared = true; const h = c.h, y = c.y > this.front ? this.front - .4 : c.y; c.on = null; c.scared = false; this.arc(c, clamp(c.x, -4, 4), y, 0, h > .3 ? .6 : .5, () => { c.scared = false; this.leave(c, true); }); c.act = 'shock'; c.st = 'shock';
  }
  // ── 1コマ ──
  step(dt) {
    const S = this.sim, n = this.list.filter(c => c.st !== 'out').length, playing = S.balls.some(b => !b.held);
    if (!S.done && playing && n < this.max && (this.wait -= dt) <= 0) { this.wait = this.R(...A.gap); this.enter(); }
    for (const c of this.list) { c.left -= dt; c.cool -= dt; this.act(c, dt); } if (this.list.some(c => c.gone)) this.list = this.list.filter(c => !c.gone);
  }
  turn(c, to, dt, k = 9) { let d = (to - c.dir) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; c.dir += d * Math.min(1, dt * k); }
  done(c) { const f = c.then; c.then = null; c.path = c.fly = null; f ? f() : this.think(c); }
  act(c, dt) {
    const S = this.sim;
    if (c.fly) { const f = c.fly; f.t += dt; const u = Math.min(1, f.t / f.T), a = f.up - f.h0, b = f.up - f.h, m = Math.sqrt(Math.max(.01, a)) / (Math.sqrt(Math.max(.01, a)) + Math.sqrt(Math.max(.01, b))); c.x = f.x0 + (f.x - f.x0) * u; c.y = f.y0 + (f.y - f.y0) * u; c.h = u < m ? f.up - a * (1 - u / m) ** 2 : f.up - b * ((u - m) / (1 - m)) ** 2; if (Math.hypot(f.x - f.x0, f.y - f.y0) > .3) this.turn(c, Math.atan2(f.x - f.x0, -(f.y - f.y0)), dt, 14); if (u >= 1) this.done(c); return; }
    if (c.on) { // 塔が1段おちたら いっしょに落ちる
      if (!c.on.n) return this.lost(c); const h = c.on.n * C.bh; if (c.h > h) { c.vh = (c.vh || 0) - 34 * dt; c.h = Math.max(h, c.h + c.vh * dt); } else { c.h = h; c.vh = 0; }
    }
    if (c.st === 'chase') { const b = S.balls.filter(b => !b.held).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; c.t -= dt; if (!b || c.t <= 0) return this.idle(c, c.K.idle); const x = clamp(b.x, -3.8, 3.8), y = clamp(b.y - .4, 3.8, this.front - .4), d = Math.hypot(x - c.x, y - c.y); c.act = d > .35 ? 'run' : 'Stand'; if (d > .15) { const v = Math.min(c.K.walk * 1.25 * dt, d); c.x += (x - c.x) / d * v; c.y += (y - c.y) / d * v; this.turn(c, Math.atan2(x - c.x, -(y - c.y)), dt); } return; }
    if (c.path) { if (c.delay > 0) { c.delay -= dt; return; } const p = c.path, dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy); if (d < .06) return this.done(c); const v = Math.min(p.v * dt, d); c.x += dx / d * v; c.y += dy / d * v; if (d > .2) this.turn(c, Math.atan2(dx, -dy), dt); return; }
    this.turn(c, c.look || 0, dt, 4); if ((c.t -= dt) <= 0) this.done(c);
  }
  hit(b) { // 球が当たった：球は 変な方へ、動物は びっくり
    for (const c of this.list) {
      if (c.cool > 0 || c.h > .55 || c.st === 'out' || c.st === 'shock' || Math.abs(c.x) > C.W - .3) continue; const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), r = c.K.r + C.ball.r; if (d > r) continue;
      c.cool = 1; const nx = dx / (d || 1), ny = dy / (d || 1), a = Math.atan2(nx, ny) + (this.sim.rnd() < .5 ? -1 : 1) * this.R(.3, 1.1); b.x = clamp(c.x + nx * r, -C.W + C.ball.r, C.W - C.ball.r); b.y = c.y + ny * r; b.vx = Math.sin(a); b.vy = Math.cos(a); b.daze = 1; b.idle = 0;
      this.shock(c); return true;
    }
  }
  clear() { for (const c of this.list) if (c.st !== 'out') { c.left = -1; this.leave(c); } }
}
