// 動物の見た目。モデルは sorafjah/threejs のもの（model/ に置いてある）。位置と しぐさは critters.js が決める
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const Q = '?v=20261230d', M = 'model/', S = Math.sin;
const std = (c, r = .6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
// 動きつき glb。map＝しぐさ → [クリップ名, 速さ]
const clips = (file, size, map) => async () => {
  const f = await new GLTFLoader().loadAsync(M + file + Q), g = new THREE.Group(), mx = new THREE.AnimationMixer(f.scene), A = {}; let cur = null; g.add(f.scene); f.scene.scale.setScalar(size);
  f.scene.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } }); for (const a of f.animations) A[a.name] = mx.clipAction(a);
  return { g, act(k) { const [n, v] = map[k] || [k, 1], a = A[n]; if (!a) return; a.timeScale = v; if (a !== cur) { a.reset().play(); if (cur) a.crossFadeFrom(cur, .18, false); cur = a; } }, update(dt) { mx.update(dt); } };
};
function chick() { // ひよこ：形は threejs の piyo.js。羽と足を動かせるように組みなおした
  const g = new THREE.Group(), b = new THREE.Group(), hd = new THREE.Group(), Y = std(0xffcf45), W = std(0xf6d743), O = std(0xf58d1f), K = std(0x1a1a1a, .3); const m = (geo, mat, x, y, z, p = b) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; }, s = (r) => new THREE.SphereGeometry(r, 18, 14);
  g.add(b); m(s(.55), Y, 0, .75, 0); hd.position.set(0, 1.2, .04); b.add(hd); m(s(.4), Y, 0, .15, .04, hd); for (const i of [-1, 1]) { m(s(.06), K, i * .15, .22, .39, hd); const br = m(s(.5), std(0x73450c), i * .17, .34, .35, hd); br.scale.set(.17, .04, .045); br.rotation.set(-.25, i * .33, i * -.1); } m(new THREE.ConeGeometry(.09, .2, 12), O, 0, .12, .46, hd).rotation.x = 1.855; m(s(.13), std(0xff50a0), 0, .5, -.12, hd).scale.set(.63, .94, 1.19); m(s(.13), W, 0, .5, -.42).scale.set(1.43, .6, 1.7);
  const wing = [-1, 1].map(i => { const p = new THREE.Group(); p.position.set(i * .46, .98, -.02); b.add(p); const q = m(s(.3), W, i * .05, -.17, 0, p); q.scale.set(.35, 1, .62); return p; }), foot = [-1, 1].map(i => m(new THREE.BoxGeometry(.2, .07, .32), O, i * .2, .22, .06, g)); g.scale.setScalar(.95); let k = 'look', t = 0; const base = .19; b.position.y = -base;
  const o = new THREE.Group(); o.add(g); return { g: o, act(a) { if (a !== k) { k = a; t = 0; } }, update(dt) { t += dt; const run = k === 'run' || k === 'walk', w = k === 'run' ? 30 : 21, fl = k === 'jump' || k === 'shock' || k === 'flap' || k === 'run'; b.position.y = -base + (run ? Math.abs(S(t * w / 2)) * .09 : 0); b.rotation.z = run ? S(t * w / 2) * .1 : 0; b.rotation.x = k === 'peck' ? .55 + .25 * S(t * 15) : 0; hd.rotation.x = k === 'peck' ? .5 + .4 * S(t * 15) : 0; hd.rotation.y = k === 'look' ? Math.sign(S(t * 4)) * .6 * Math.min(1, Math.abs(S(t * 4)) * 5) : 0; foot.forEach((f, i) => { f.position.y = .03 + (run ? Math.max(0, S(t * w / 2 + i * Math.PI)) * .14 : 0); f.position.z = .06 + (run ? Math.cos(t * w / 2 + i * Math.PI) * .13 : 0); }); wing.forEach((p, i) => p.rotation.z = (i ? 1 : -1) * (fl ? 1.1 + S(t * 45) * .7 : .12)); } };
}
async function cat() { // ネコちん（neko.js は グローバルの THREE を使う）
  if (!window.THREE) window.THREE = THREE; if (!window.Models?.neko) await new Promise((ok, ng) => { const s = document.createElement('script'); s.src = M + 'neko.js' + Q; s.onload = ok; s.onerror = ng; document.head.append(s); });
  const g = new THREE.Group(), n = window.Models.neko({ size: 5.6, shells: 5 }), u = n.userData; await u.ready; g.add(n); u.light({ dir: [-.45, 1, .3], color: [1.15, 1.02, .86], sky: [.55, .6, .66], ground: [.3, .33, .36] }); let k = '', t = 0;
  const map = { run: 'walk', look: 'sit', jump: 'walk', shock: 'walk' }; return { g, act(a) { const w = map[a] || a; if (w !== k) { k = w; u.act(w); } }, update(dt, c) { t += dt; u.update(t); }, look: p => u.lookAt(p) };
}
// ひつじの毛：同じ形を少しずつふくらませて4枚重ね、つぶつぶに穴をあける
const wool = f => async () => {
  const a = await f(), L = []; a.g.traverse(o => { if (o.isMesh && ['moko', 'knot', 'tail'].includes(o.name)) L.push(o); });
  for (let i = 1; i <= 4; i++) { const s = i / 4, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); m.color.setScalar(.8 + s * .24);
    m.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=position;transformed+=normalize(objectNormal)*${(s * .085).toFixed(4)};transformed.y-=${(s * s * .02).toFixed(4)};`);
      q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <map_fragment>', `#include <map_fragment>\nif(nn(vO*vec3(15.,12.,15.)+7.)*.65+nn(vO*34.)*.35<${(.3 + s * .3).toFixed(3)})discard;`); }; m.customProgramCacheKey = () => 'wool' + i;
    for (const o of L) { const c = new THREE.Mesh(o.geometry, m); c.frustumCulled = false; c.receiveShadow = true; o.add(c); } }
  for (const o of L) { o.material = o.material.clone(); o.material.color.setScalar(.74); } return a;
};
const LOAD = { dog: clips('corgi.glb', 2.4, { walk: ['Run', .75], run: ['Run', 1.25], look: ['Stand', 1], jump: ['Run', .7], shock: ['Stand', 3] }), panda: clips('panda-anime.glb', 2.05, { walk: ['Walk', 1.1], run: ['Walk', 2.6], look: ['Sit', 1], jump: ['Sit', 1], shock: ['Back', 2] }), sheep: wool(clips('sheep-pyon.glb', 2, { walk: ['Walk', 1.1], run: ['Walk', 2.6], look: ['Stand', 1], jump: ['Walk', 1.6], shock: ['Flop', 2] })), chick, cat };
export class Animals {
  constructor(vw, zoo) { this.vw = vw; this.zoo = zoo; this.m = {}; this.used = null; this.v = new THREE.Vector3();
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 8, 64, 64, 62); r.addColorStop(0, '#0008'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); this.bt = new THREE.CanvasTexture(c);
    const d = document.createElement('canvas'); d.width = d.height = 128; const e = d.getContext('2d'); e.fillStyle = '#fff'; e.strokeStyle = '#12303f'; e.lineWidth = 7; e.beginPath(); e.arc(64, 56, 48, .5, 2.3); e.lineTo(56, 122); e.arc(64, 56, 48, 2.0, .9 + 6.283); e.closePath(); e.beginPath(); e.arc(64, 56, 48, 1.9, 1.24 + 6.283); e.lineTo(60, 122); e.closePath(); e.fill(); e.stroke(); e.fillStyle = '#e5333a'; e.beginPath(); e.moveTo(52, 22); e.lineTo(76, 22); e.lineTo(69, 66); e.lineTo(59, 66); e.fill(); e.beginPath(); e.arc(64, 82, 9, 0, 7); e.fill(); this.et = new THREE.CanvasTexture(d); this.et.colorSpace = THREE.SRGBColorSpace; }
  async load() { if (this.going) return; this.going = true; for (const k of ['chick', 'dog', 'sheep', 'panda', 'cat']) try { const a = await LOAD[k](), s = this.vw.s; a.g.visible = false; s.add(a.g); a.sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.bt, transparent: true, depthWrite: false })); a.sh.renderOrder = 2; a.sh.visible = false; a.ex = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.et, depthTest: false, transparent: true })); a.ex.renderOrder = 9; a.ex.visible = false; s.add(a.sh, a.ex); this.m[k] = a; a.act('look'); a.update(1 / 60, {}); a.g.visible = true; a.g.position.set(0, -60, 0); await this.vw.r.compileAsync(s, this.vw.cam).catch(() => { }); a.g.visible = false; this.zoo.ready.add(k); } catch (e) { console.warn('動物を読みこめませんでした', k, e); } } // 読みこめた動物から 出てくる
  update(dt, sim, tw) {
    for (const k in this.m) { const a = this.m[k], c = this.zoo.list.find(c => c.k === k); a.g.visible = a.sh.visible = !!c; a.ex.visible = false; if (!c) continue;
      const jump = c.fly, off = c.on ? tw[c.on.id].off + tw[c.on.id].h : 0; a.t = (a.t || 0) + dt; if (a.id !== c.id) { a.id = c.id; a.e = 0; } a.act(c.act); a.update(dt, c);
      a.g.position.set(c.x, c.h, -c.y); a.g.rotation.set(-Math.max(.12, (this.vw.el - .75) * .85) * (k === 'cat' ? .35 : 1), c.dir, 0); /* 上から見ても顔が見えるように 少しあおむける */  let sx = 1, sy = 1; if (jump) { const u = c.fly.t / c.fly.T, q = S(u * Math.PI); sy = 1 + q * .1; sx = 1 - q * .06; a.land = .22; } else if (a.land > 0) { a.land -= dt; const q = S(Math.max(0, a.land) / .22 * Math.PI) * .14; sy = 1 - q; sx = 1 + q * .7; } a.g.scale.set(sx, sy, sx);
      const over = Math.abs(c.x) < 5, gd = c.on ? c.on.n * .62 : 0; a.sh.visible = over && c.y > -.5; a.sh.position.set(c.x, gd + .025, -c.y); a.sh.scale.setScalar(c.K.r * 2.7 * (1 - Math.min(.5, Math.max(0, c.h - gd) * .25)));
      if (c.shockT == null && c.st === 'shock') c.shockT = .001; if (c.shockT != null) { c.shockT += dt; if (c.shockT < 1.1) { const p = Math.min(1, c.shockT * 9), b = p < 1 ? p * 1.25 : 1 + .25 * Math.max(0, 1 - (c.shockT - .11) * 8); a.ex.visible = true; a.ex.position.set(c.x, c.h + c.K.r * 1.3 + 2.3, -c.y - .9); a.ex.scale.setScalar(1.6 * b); } }
      if (a.look) { const b = sim.balls[0]; a.look(b && !b.held ? this.v.set(b.x, .3, -b.y) : null); }
    }
  }
}
