import { CFG as C, VERSION } from './cfg.js?v=20261230b';
import { Sim } from './sim.js?v=20261230b';
import { LEVELS } from './levels.js?v=20261230b';
import { View } from './view.js?v=20261230b';
import { Animals } from './animals.js?v=20261230b';
import { Snd } from './audio.js?v=20261230b';
import { IC, helpHTML, lifeHTML, endHTML } from './ui.js?v=20261230b';
const $ = i => document.getElementById(i), sim = new Sim(), vw = new View($('c')), au = new Snd(), an = new Animals(vw, sim.zoo);
const G = { state: 'boot', easy: false, best: 0, shown: 0, t: 0, frames: 0, playing: false, contT: 0, slow: 0, clearT: 0, key: 0 };
$('ver').textContent = 'v' + VERSION;
function layout() {
  const w = innerWidth, h = document.documentElement.clientHeight || innerHeight, wide = w > h, cs = getComputedStyle($('safe')), s = k => parseFloat(cs[k]) || 0, tall = h / w, hud = $('hud').getBoundingClientRect();
  vw.resize(w, h, wide ? { l: 10, r: 10, t: 12, b: 14 } : { l: 4, r: 4, t: hud.bottom + 6, b: s('paddingBottom') + Math.max(26, Math.min(h * .13, (tall - 1.1) * h * .16)) }); // たて長の画面では 下に指を置く場所をあける
}
addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 250));
const showScore = () => { $('score').textContent = G.shown.toLocaleString(); };
function hud() { $('life').innerHTML = lifeHTML(sim.left, sim.m.balls); $('life').setAttribute('aria-label', 'のこりの球 ' + sim.left); $('stage').textContent = sim.stage + 1; }
let msgT = 0; function msg(a, b, t = 1.4, c = '') { const m = $('msg'); m.innerHTML = a + (b ? `<small>${b}</small>` : ''); m.className = 'on ' + c; msgT = t; }
const els = Array.from({ length: 10 }, () => { const e = document.createElement('div'); $('pops').appendChild(e); return e; }); let ei = 0;
function pop(s, x, y, k) { const e = els[ei++ % 10], p = vw.px(x, y, 1.2); e.textContent = s; e.style.left = Math.max(40, Math.min(vw.w - 40, p.x)) + 'px'; e.style.top = p.y + 'px'; e.style.fontSize = (17 + Math.min(10, k) * 1.5) * (vw.w > 700 ? 1.4 : 1) + 'px'; e.className = ''; void e.offsetWidth; e.className = 'go1'; }
// ── 画面 ──
function help() {
  if (G.state === 'help') return; G.back = G.state; G.state = 'help'; const p = $('help'); p.innerHTML = helpHTML(G.easy, G.playing); p.hidden = false; document.body.classList.add('paused');
  p.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { G.easy = b.dataset.e === '1'; p.querySelectorAll('[data-e]').forEach(q => { q.classList.toggle('on', q === b); q.setAttribute('aria-pressed', q === b); }); au.init(); au.tap(); });
  p.querySelector('.go').onclick = () => { au.init(); au.tap(); p.hidden = true; document.body.classList.remove('paused'); if (G.playing) { G.state = G.back; if (G.state === 'play' && !sim.balls[0]?.held) { G.hold = 1; msg('いくよ！', '', .9); } } else begin(); };
}
function begin() { sim.ev.length = 0; sim.reset(G.easy); sim.done = false; G.shown = 0; showScore(); G.playing = true; G.state = 'play'; G.contT = 0; G.slow = 0; G.hold = 0; $('end').hidden = true; events(); }
function end() {
  G.state = 'end'; const nb = G.best > 0 && sim.score > G.best; G.best = Math.max(G.best, sim.score); const e = $('end'); e.innerHTML = endHTML(sim, G.best, nb); e.hidden = false; G.contT = C.contTime; au.end();
  $('bCont').onclick = () => { au.tap(); e.hidden = true; G.state = 'play'; sim.cont(); hud(); }; $('bAgain').onclick = () => { au.tap(); begin(); };
}
$('bHelp').onclick = help; const mute = () => { $('bMute').innerHTML = au.on ? IC.on : IC.off; $('bMute').setAttribute('aria-label', au.on ? '音を けす' : '音を だす'); }; $('bMute').onclick = () => { au.init(); au.mute(!au.on); mute(); }; mute();
// ── 操作：指（マウス）のある所へ板が来る。キーボードは矢印 ──
const can = () => G.state === 'play' && !sim.done, GAIN = 1.14, fire = () => { if (can() && !(G.hold > 0)) sim.arm(Math.max(0, .9 - vw.ty)); }; // 指を画面のはしまで動かさなくても 板がはしへ届く
let pid = null, set = false; /* set＝球が板の上にあるときに押した。はなすと球が出る */ const cvs = $('c'), aim = e => { if (!can()) return; sim.move(vw.wx(e.clientX, e.pointerType === 'mouse' ? 1 : GAIN)); };
cvs.addEventListener('pointerdown', e => { e.preventDefault(); au.init(); pid = e.pointerId; set = can() && !!sim.balls[0]?.held; aim(e); }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pointerId === pid) aim(e); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerId === pid) { pid = null; if (set && k === 'pointerup') fire(); set = false; } });
const keys = new Set(), KD = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
addEventListener('keydown', e => { const go = e.code === 'Space' || e.code === 'Enter'; if (G.state !== 'play') { if (go && !e.repeat && !document.activeElement?.matches?.('button')) { e.preventDefault(); document.querySelector('.pan:not([hidden]) .go:last-child')?.click(); } return; } if (KD[e.code]) { keys.add(e.code); e.preventDefault(); au.init(); } else if (go && !document.activeElement?.matches?.('button')) { e.preventDefault(); au.init(); if (!e.repeat) fire(); } });
addEventListener('keyup', e => keys.delete(e.code));
for (const k of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick']) document.addEventListener(k, e => e.preventDefault(), { passive: false }); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); let lt = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (n - lt < 300 && !e.target.closest('button')) e.preventDefault(); lt = n; }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.clear(); if (G.state === 'play') help(); au.c?.suspend?.(); } else au.c?.resume?.(); }); addEventListener('blur', () => keys.clear());
const vib = n => { try { au.on && navigator.vibrate?.(n); } catch { } };
// ── できごと → 音・光・動き ──
const CONF = [0xe5484d, 0xf5c842, 0x4cb272, 0x4c9be8, 0xf28bb0, 0xfff1d6];
const on = {
  stage() { vw.build(sim); hud(); if (sim.stage >= 1) an.load(); /* 動物は 2面から少しずつ読みこんでおく */ msg('ステージ ' + (sim.stage + 1), LEVELS[sim.stage % LEVELS.length].name, 1.5, 'mid'); },
  hello(e) { au.voice(e.k, .5); }, shock(e) { au.shock(); au.voice(e.k, 1); vw.ring(e.x, e.y, 0xffffff, 1.3, .1, .35); vib(16); },
  launch(e) { au.launch(); vw.ring(e.x, e.y, 0xffe08a, 1); },
  wall(e) { au.wall(); }, pad(e) { au.pad(e.off); vw.rec = 1; vw.ring(e.x, e.y, 0xffc7a8, .7, .1, .25); vib(8); },
  block(e) { vw.knock(e); if (!e.boom) { au.block(e.combo); vw.ring(e.x, e.y, 0xffffff, 1.1, .1, .28); vib(10); if (e.combo > 2) pop(e.combo + 'れんぞく', e.x, e.y, e.combo); } },
  boom(e) { au.boom(); vw.ring(e.x, e.y, 0xffb45a, C.boomR * 1.6, .1, .5); vw.bits(e.x, e.y, .6, 26, [0xffd84d, 0xff8a3a, 0xfff1d6], 6, 7, .24); msg('ドカーン！', '', 1); vib(40); },
  multi() { au.multi(); msg('<ruby>球<rt>たま</rt></ruby>が ふえた！', '', 1.2); }, wide() { au.wide(); msg('<ruby>板<rt>いた</rt></ruby>が ながくなった！', '', 1.2); },
  clear(e) { G.slow = .5; G.clearT = 2.5; au.clear(); msg(e.n % LEVELS.length === LEVELS.length - 1 ? 'ぜんぶ クリア！' : 'クリア！', e.n % LEVELS.length === LEVELS.length - 1 ? 'つぎは すこし はやいよ' : '', 2.2, 'mid big'); for (let i = 0; i < 5; i++) vw.bits(-4 + i * 2, 9, .5, 18, CONF, 3.5, 11, .24); vib([20, 40, 40]); },
  miss(e) { au.miss(); hud(); if (e.left) msg('おしい！', 'もういちど いくよ', 1.4); }, over() { end(); },
};
function events() { for (let i = 0; i < sim.ev.length; i++) on[sim.ev[i].t]?.(sim.ev[i]); sim.ev.length = 0; }
// ── 1コマ ──
function frame(dt) {
  G.t += dt; const play = G.state === 'play'; let d = dt; if (G.slow > 0) { G.slow -= dt; d = dt * .35; }
  if (play) {
    let k = 0; for (const c of keys) k += KD[c]; k = Math.sign(k); G.key += (k - G.key) * Math.min(1, dt * 16); if (k || Math.abs(G.key) > .05) sim.move(sim.tx + G.key * C.pad.key * dt);
    if (G.hold > 0) G.hold -= dt; else if (!sim.done) sim.step(d); else { sim.zoo.step(d); if ((G.clearT -= dt) <= 0) sim.next(); else if (G.clearT < 1.9) sim.balls = []; } events();
  }
  if (G.state === 'end' && G.contT > 0) { G.contT -= dt; const n = $('cn'); if (n) n.textContent = Math.ceil(Math.max(0, G.contT)); if (G.contT <= 0) $('bCont')?.remove(); }
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on');
  if (G.shown < sim.score) { G.shown = Math.min(sim.score, G.shown + Math.max(5, Math.ceil((sim.score - G.shown) * dt * 9 / 5) * 5)); showScore(); }
  $('hint').hidden = !(play && sim.balls[0]?.held && !sim.armed); if (!$('hint').hidden) { $('hint').classList.toggle('dn', set); $('hint').style.left = vw.x0 + 'px'; $('hint').style.top = vw.px(0, C.pad.y).y + 'px'; }
  if (G.state !== 'help' || !G.playing) { const l = vw.update(d, sim, G.t); an.update(d, sim, vw.tw); if (l && play) au.drop(); } au.bgm(play); G.frames++;
}
let last = 0, avg = 0, n = 0, auto = true;
function loop(now) { if (!auto) return; requestAnimationFrame(loop); const raw = now - last; last = now; frame(Math.min(1 / 30, Math.max(0, raw / 1000))); vw.render(); if (raw < 200 && G.state === 'play') { avg = avg * .97 + raw * .03; if (++n > 90 && avg > 23 && vw.maxDpr > 1) { vw.maxDpr = Math.max(1, Math.min(vw.maxDpr, devicePixelRatio) - .35); n = 0; avg = 16; layout(); } } }
// テスト用フック：api.stop() で自動の描画を止め、tick(コマ数, 秒) で進める。球と塔は sim の内部データで動く
window.__game = Object.assign(G, { sim, view: vw, audio: au, animals: an, camera: vw.cam, get entities() { return sim.balls; }, api: { tick(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) frame(dt); }, render: () => vw.render(), stop() { auto = false; }, move: x => { sim.move(x); sim.arm(); }, aim: x => sim.move(x), launch: fire, begin, get: () => ({ state: G.state, stage: sim.stage, score: sim.score, left: sim.left, balls: sim.balls.length, alive: sim.alive }) } });
sim.ev.length = 0; vw.build(sim); hud(); layout(); document.fonts?.ready.then(layout); help(); frame(1 / 60); vw.render(); G.ready = true; $('boot').remove(); requestAnimationFrame(t => { last = t; loop(t); });
