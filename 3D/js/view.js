// 盤・ブロック・板・球の見た目とカメラ
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CFG as C } from './cfg.js?v=20261230d';
import { COL } from './levels.js?v=20261230d';
const V = (x, y, h = 0) => new THREE.Vector3(x, h, -y), R = C.ball.r, MAXB = 170;
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function wood(base, dark) { return cv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const y = Math.random() * h; g.strokeStyle = dark; g.globalAlpha = .04 + Math.random() * .1; g.lineWidth = .6 + Math.random() * 3; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .012 + i) * 5 + Math.sin(x * .031 + i * 2) * 2); g.stroke(); } }); }
const ICON = { // とくべつブロックの絵。どの向きから見ても同じ絵が見える
  M: ['#2f7fd6', g => { for (const [x, y] of [[64, 40], [38, 84], [90, 84]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#ffe58a'; g.beginPath(); g.arc(x - 5, y - 6, 8, 0, 7); g.fill(); } }],
  B: ['#d8343f', g => { g.fillStyle = '#23263a'; g.beginPath(); g.arc(60, 74, 34, 0, 7); g.fill(); g.fillRect(52, 30, 17, 16); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(60, 74, 23, 3.4, 4.5); g.stroke(); g.strokeStyle = '#f4ead6'; g.beginPath(); g.moveTo(61, 31); g.quadraticCurveTo(70, 12, 88, 24); g.stroke(); g.fillStyle = '#ffd84d'; for (let i = 0; i < 8; i++) { g.save(); g.translate(95, 27); g.rotate(i * .785); g.fillRect(-3, 5, 6, 13); g.restore(); } }],
  W: ['#1f9a63', g => { g.fillStyle = '#fff'; g.fillRect(34, 55, 60, 18); for (const s of [0, 1]) { g.save(); if (s) { g.translate(128, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(8, 64); g.lineTo(42, 34); g.lineTo(42, 94); g.fill(); g.restore(); } }],
};
export class View {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; this.maxDpr = 2;
    const s = this.s = new THREE.Scene(); s.background = cv(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#26556b'); q.addColorStop(1, '#122c3d'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .42; this.cam = new THREE.PerspectiveCamera(30, 1, 1, 120);
    s.add(new THREE.HemisphereLight(0xfff6e6, 0x24455a, 1.1)); const k = this.key = new THREE.DirectionalLight(0xfff0d8, 2.5); k.position.copy(V(-6, 3, 17)); k.target.position.copy(V(0, 8)); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -8, right: 8, top: 11, bottom: -10, near: 2, far: 32 }); k.shadow.bias = -.0005; k.shadow.normalBias = .025; k.shadow.radius = 3; s.add(k, k.target);
    this.board(); this.blocks(); this.paddle(); this.balls(); this.fxs(); this.M4 = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(); this.E = new THREE.Euler(); this.K = new THREE.Color(); this.v = new THREE.Vector3();
  }
  mesh(g, m, x = 0, y = 0, h = 0, cast = true) { const q = new THREE.Mesh(g, m); q.position.copy(V(x, y, h)); q.castShadow = cast; q.receiveShadow = true; this.s.add(q); return q; }
  board() {
    const y0 = -.7, len = C.TOP - y0, felt = cv(512, 800, (g, w, h) => { g.fillStyle = '#1d4a61'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? '#ffffff08' : '#00000010'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.strokeStyle = '#8fc6cf38'; g.lineWidth = 4; g.strokeRect(17, 17, w - 34, h - 34); });
    this.mesh(new THREE.BoxGeometry(C.W * 2 + 1, len, .5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: felt, roughness: .92 }), 0, y0 + len / 2, -.25, false);
    const w = new THREE.MeshStandardMaterial({ map: wood('#c98f55', '#5d3413'), roughness: .5 }), H = .85, th = .6;
    for (const s of [-1, 1]) this.mesh(new RoundedBoxGeometry(th, H + .5, len + th, 3, .14), w, s * (C.W + th / 2), y0 + (len + th) / 2, (H - .5) / 2);
    this.mesh(new RoundedBoxGeometry(C.W * 2 + .1, H + .5, th, 3, .14), w, 0, C.TOP + th / 2, (H - .5) / 2);
  }
  blocks() {
    const g = new RoundedBoxGeometry(C.bw, C.bh - .03, C.bd, 3, .075), m = new THREE.MeshStandardMaterial({ map: wood('#ffffff', '#6b5a4a'), roughness: .38 });
    const I = n => { const q = new THREE.InstancedMesh(g, m, n); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.setColorAt(0, new THREE.Color(1, 1, 1)); q.count = 0; this.s.add(q); return q; };
    this.bl = I(MAXB); this.fl = I(60); this.fly = []; this.sp = {}; this.spM = {};
    for (const k in ICON) { const [bg, f] = ICON[k], t = cv(128, 128, q => { q.fillStyle = bg; q.fillRect(0, 0, 128, 128); f(q); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; this.spM[k] = new THREE.MeshStandardMaterial({ map: t, roughness: .35, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 }); }
    this.gb = g; this.tw = [];
  }
  build(sim) { // 塔を上から順に落として ならべる
    for (const t of this.tw) if (t.top) this.s.remove(t.top); this.tw = sim.towers.map(t => { const o = { t, off: 0, v: 0, d: .15 + (sim.towers[0].j + t.j) * .07 + Math.abs(t.i - 3.5) * .05, h: 11, sh: .9 + Math.random() * .16 }; if (t.s) { o.top = this.mesh(this.gb, this.spM[t.s], t.x, t.y, 0); } return o; }); this.ty = 0;
  }
  paddle() {
    const m = new THREE.MeshStandardMaterial({ color: 0xff6b4a, roughness: .3 }), e = new THREE.MeshStandardMaterial({ color: 0xffc12e, roughness: .3 }), p = this.pad = new THREE.Group(); this.pc = new THREE.Mesh(new RoundedBoxGeometry(1, .56, .5, 2, .03), m); this.pe = [-1, 1].map(() => new THREE.Mesh(new RoundedBoxGeometry(.5, .56, .5, 2, .03), e)); p.add(this.pc, ...this.pe); for (const c of p.children) { c.castShadow = c.receiveShadow = true; c.position.y = .3; } this.s.add(p); this.rec = 0;
    this.mark = this.mesh(new THREE.RingGeometry(.3, .44, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe58a, transparent: true, opacity: .75, depthWrite: false }), 0, C.pad.y + .55, .03, false); this.mark.receiveShadow = false;
  }
  balls() {
    const g = new THREE.SphereGeometry(R, 28, 20), m = new THREE.MeshStandardMaterial({ color: 0xfffdf0, roughness: .2, emissive: 0xffe9a0, emissiveIntensity: .62 }), x = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: .6, depthFunc: THREE.GreaterDepth, depthWrite: false });
    this.ba = Array.from({ length: C.ball.max }, () => { const q = this.mesh(g, m), z = new THREE.Mesh(g, x); z.renderOrder = 5; q.add(z); q.visible = false; q.h = []; return q; }); // z＝塔のうしろに かくれた球も すけて見える
    this.tr = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .16, depthWrite: false }), 60); this.tr.frustumCulled = false; this.tr.renderOrder = 3; this.s.add(this.tr);
  }
  fxs() {
    this.dn = 240; this.db = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .5 }), this.dn); this.db.setColorAt(0, new THREE.Color()); this.db.frustumCulled = false; this.db.castShadow = true; this.s.add(this.db); this.dp = []; this.rings = Array.from({ length: 8 }, () => { const q = this.mesh(new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }), 0, 0, 0, false); q.visible = false; q.receiveShadow = false; q.l = 0; return q; }); this.ri = 0;
  }
  bits(x, y, h, n, col, sp = 3, up = 5, size = .2) { for (let i = 0; i < n; i++) { if (this.dp.length >= this.dn) this.dp.shift(); const a = Math.random() * 6.28, v = sp * (.3 + Math.random()); this.dp.push({ x, y, h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: up * (.4 + Math.random()), r: Math.random() * 6, w: 4 + Math.random() * 8, s: size * (.5 + Math.random() * .8), l: 1 + Math.random() * .5, c: Array.isArray(col) ? col[Math.random() * col.length | 0] : col }); } }
  ring(x, y, col, r, h = .06, life = .4) { const q = this.rings[this.ri++ % 8]; q.position.copy(V(x, y, h)); q.material.color.set(col); q.l = q.L = life; q.r = r; q.visible = true; }
  knock(e) { // 下の1段が とびだす
    const o = this.tw[e.id]; if (!e.s) { const k = Math.hypot(e.dx, e.dy) || 1; if (this.fly.length > 58) this.fly.shift(); this.fly.push({ x: e.x, y: e.y, h: C.bh / 2, vx: e.dx / k * 3 + (Math.random() - .5) * 3, vy: e.dy / k * 3 + (Math.random() - .5) * 2, vh: 9 + Math.random() * 3, r: [0, 0, 0], w: [(Math.random() - .5) * 14, (Math.random() - .5) * 8, (Math.random() - .5) * 14], l: .8, c: COL[e.c], sh: o.sh }); }
    if (e.n > 0) { o.off += C.bh; o.v = 0; } if (e.n === 0 && o.top) o.top.visible = false; this.bits(e.x, e.y, .4, e.boom ? 3 : 6, e.s ? 0xffe08a : COL[e.c], 3, 5, .17);
  }
  resize(w, h, ins) { // 盤ぜんたいが 画面の空いた所（ins）に ぴったり入る位置へ
    this.w = w; this.h = h; const c = this.cam; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.maxDpr)); this.r.setSize(w, h, false); c.aspect = w / h; c.clearViewOffset(); const aw = w - ins.l - ins.r, ah = h - ins.t - ins.b, el = Math.max(46, Math.min(68, 46 + (ah / aw - .95) * 38)) * Math.PI / 180, dir = new THREE.Vector3(0, Math.sin(el), Math.cos(el)), pts = []; this.el = el;
    const e = C.W + .6; for (const x of [-e, e]) pts.push(V(x, -.75, 0), V(x, -.75, .85), V(x, .1, 0), V(x, .1, .85), V(x, C.TOP + .6, .85), V(x, C.TOP, 2)); const at = V(0, 7.5), v = new THREE.Vector3(); let d = 30, b;
    const box = () => { c.position.copy(at).addScaledVector(dir, d); c.lookAt(at); c.updateMatrixWorld(); c.updateProjectionMatrix(); b = [9, -9, 9, -9]; for (const p of pts) { v.copy(p).project(c); b[0] = Math.min(b[0], v.x); b[1] = Math.max(b[1], v.x); b[2] = Math.min(b[2], v.y); b[3] = Math.max(b[3], v.y); } };
    for (let i = 0; i < 14; i++) { box(); d *= Math.max((b[1] - b[0]) / 2 * w / aw, (b[3] - b[2]) / 2 * h / ah); } box();
    const ox = (b[0] + b[1]) / 4 * w - (ins.l - ins.r) / 2, oy = -(b[2] + b[3]) / 4 * h - (ins.t - ins.b) / 2; c.setViewOffset(w, h, ox, oy, w, h); c.updateProjectionMatrix(); const X = x => this.px(x, C.pad.y, .3).x; this.x0 = X(0); this.ppu = X(1) - X(0);
  }
  px(x, y, h = 0) { const v = this.v.copy(V(x, y, h)).project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h }; }
  wx(sx, gain) { return (sx - this.x0) / this.ppu * gain; }
  put(m, i, x, y, h, rx, ry, rz, s, col) { this.M4.compose(this.P.set(x, h, -y), this.Q.setFromEuler(this.E.set(rx, ry, rz)), typeof s === 'number' ? this.S.setScalar(s) : s); m.setMatrixAt(i, this.M4); if (col != null) m.setColorAt(i, col); }
  update(dt, sim, t) {
    let n = 0, landed = 0; const K = this.K; this.ty += dt;
    for (const o of this.tw) { if (o.h > 0) { if (this.ty > o.d) { o.dv = (o.dv || 0) + 60 * dt; o.h -= o.dv * dt; if (o.h <= 0) { o.h = 0; landed++; } } } if (o.off > 0 || o.v) { o.v -= 34 * dt; o.off += o.v * dt; if (o.off <= 0) { o.off = 0; if (o.v < -3) o.v *= -.22; else o.v = 0; } }
      const N = o.t.n; for (let k = 0; k < N; k++) { const h = (k + .5) * C.bh + o.off * 1 + o.h; if (o.top && k === N - 1) { o.top.position.y = h; continue; } if (n < MAXB) this.put(this.bl, n++, o.t.x, o.t.y, h, 0, 0, 0, 1, K.setHex(COL[o.t.c]).multiplyScalar(o.sh * ((N - k) % 2 ? 1 : .8))); } }
    this.bl.count = n; this.bl.instanceMatrix.needsUpdate = true; this.bl.instanceColor.needsUpdate = true;
    n = 0; this.fly = this.fly.filter(f => (f.l -= dt) > 0); for (const f of this.fly) { f.vh -= 22 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.h += f.vh * dt; for (let i = 0; i < 3; i++) f.r[i] += f.w[i] * dt; this.put(this.fl, n++, f.x, f.y, f.h, ...f.r, Math.min(1, f.l * 2.6), K.setHex(f.c).multiplyScalar(f.sh)); } this.fl.count = n; this.fl.instanceMatrix.needsUpdate = true; this.fl.instanceColor.needsUpdate = true;
    n = 0; this.dp = this.dp.filter(f => (f.l -= dt) > 0); for (const f of this.dp) { f.vh -= 16 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.h += f.vh * dt; if (f.h < f.s / 2 && f.y > -.6 && Math.abs(f.x) < C.W) { f.h = f.s / 2; f.vh *= -.4; f.vx *= .7; f.vy *= .7; } f.r += f.w * dt; this.put(this.db, n++, f.x, f.y, f.h, f.r, f.r * .7, 0, f.s * Math.min(1, f.l * 2.5), K.set(f.c)); } this.db.count = n; this.db.instanceMatrix.needsUpdate = true; this.db.instanceColor.needsUpdate = true;
    this.rec += (0 - this.rec) * Math.min(1, dt * 13); const w = sim.padW; this.pad.position.set(sim.px, 0, -(C.pad.y - this.rec * .28)); this.pc.scale.x = w - .98; this.pe.forEach((e, i) => e.position.x = (i ? 1 : -1) * (w / 2 - .25));
    let q = 0; const sc = new THREE.Vector3(); this.ba.forEach((m, i) => { const b = sim.balls[i]; m.visible = !!b; if (!b) { m.h.length = 0; return; } if (m.b !== b) { m.b = b; m.h.length = 0; } const h = b.y < -.7 ? R - (-.7 - b.y) * 2.5 : R; m.position.set(b.x, b.held ? h + Math.abs(Math.sin(t * 4)) * .12 : h, -b.y); m.h.push(b.x, b.y); if (m.h.length > 36) m.h.splice(0, 2); if (!b.held) for (let k = 0; k < m.h.length / 2 - 1 && q < 60; k++) this.put(this.tr, q++, m.h[k * 2], m.h[k * 2 + 1], R, 0, 0, 0, sc.setScalar(.2 + .7 * k / 18)); }); this.tr.count = q; this.tr.instanceMatrix.needsUpdate = true;
    const lb = sim.m.mark && sim.balls.filter(b => b.vy < -.05 && b.y < C.y0 && b.y > C.pad.y).sort((a, b) => a.y - b.y)[0], lx = lb ? sim.land(lb) : null; this.mark.visible = lx != null; if (lx != null) { this.mark.position.x = lx; this.mark.scale.setScalar(1 + Math.sin(t * 9) * .1); }
    for (const r of this.rings) if (r.l > 0) { r.l -= dt; const u = 1 - Math.max(0, r.l / r.L); r.scale.setScalar(.3 + r.r * (1 - (1 - u) ** 3)); r.material.opacity = (1 - u) * .7; if (r.l <= 0) r.visible = false; }
    return landed;
  }
  render() { this.r.render(this.s, this.cam); }
}
