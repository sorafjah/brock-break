// 画面の文字と図。漢字には ふりがな
const svg = (v, b, c = '') => `<svg viewBox="${v}" class="${c}" aria-hidden="true">${b}</svg>`;
export const IC = {
  on: svg('0 0 48 48', '<path d="M6 18h9l11-9v30l-11-9H6z" fill="#fff"/><path d="M32 17q6 7 0 14M37 11q11 13 0 26" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  off: svg('0 0 48 48', '<path d="M6 18h9l11-9v30l-11-9H6z" fill="#fff"/><path d="M32 18l11 12M43 18L32 30" stroke="#ff9d86" stroke-width="5" stroke-linecap="round"/>'),
};
const box = (x, y, c, d, e = '') => `<g transform="translate(${x} ${y})" ${e}><path d="M0 6l6-6h34l-6 6z" fill="${c}"/><path d="M0 6h34v16H0z" fill="${c}"/><path d="M34 6l6-6v16l-6 6z" fill="${d}"/><path d="M0 6l6-6h34l-6 6z" fill="#fff" opacity=".35"/></g>`;
// 動く絵：ゆびを左右に → 板がついてくる → 球が下のブロックをぬく → 塔が1段おちる
const demo = svg('0 0 240 200', `<rect x="14" y="6" width="212" height="188" rx="12" fill="#1d4a61" stroke="#c98f55" stroke-width="8"/>
<g class="d-up">${box(100, 22, '#f5c842', '#c79a1e')}${box(100, 38, '#f28c28', '#bd6512')}</g>${box(100, 54, '#e5484d', '#a92a30', 'class="d-out"')}
${box(52, 54, '#4cb272', '#2f8250')}${box(148, 54, '#4c9be8', '#2c6db0')}
<circle class="d-ball" r="7" fill="#fffbe0"/><g class="d-pad"><rect x="-32" y="140" width="64" height="13" rx="6" fill="#ff6b4a"/><rect x="-32" y="140" width="11" height="13" rx="5" fill="#fff1d6"/><rect x="21" y="140" width="11" height="13" rx="5" fill="#fff1d6"/>
<path d="M-4 160q0-6 5-6t5 6v11l12 3q5 2 4 8l-2 11H-3l-10-14q-2-5 3-5l6 4z" fill="#ffe0c2" stroke="#12303f" stroke-width="2.500"/></g>
<path d="M44 173h-17m6-6l-6 6 6 6M196 173h17m-6-6l6 6-6 6" stroke="#ffe08a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 'demo');
const pw = (bg, b, s) => `<li><i style="background:${bg}">${svg('0 0 128 128', b)}</i><span>${s}</span></li>`;
export const helpHTML = (easy, playing) => `<div class="card"><h1><b>３D</b>ブロックくずし</h1>${demo}
<p class="say">ゆびを <em>← →</em> に うごかす</p><p class="say s2">はなすと <ruby>球<rt>たま</rt></ruby>が とぶ</p><p class="kb">マウス、または キーボードの <kbd>←</kbd><kbd>→</kbd> で うごかす<br>クリックか <kbd>スペース</kbd>で <ruby>球<rt>たま</rt></ruby>が とぶ</p>
<ul>${pw('#2f7fd6', '<g fill="#fff"><circle cx="64" cy="40" r="20"/><circle cx="38" cy="84" r="20"/><circle cx="90" cy="84" r="20"/></g>', '<ruby>球<rt>たま</rt></ruby>が ふえる')}${pw('#d8343f', '<circle cx="60" cy="74" r="34" fill="#23263a"/><path d="M52 30h17v16H52z" fill="#23263a"/><path d="M61 31q9-19 27-7" stroke="#fff" stroke-width="7" fill="none"/><circle cx="96" cy="26" r="12" fill="#ffd84d"/>', 'ばくはつ')}${pw('#1f9a63', '<path d="M8 64l34-30v21h44V34l34 30-34 30V73H42v21z" fill="#fff"/>', '<ruby>板<rt>いた</rt></ruby>が ながく')}</ul>
<div class="sp"${playing ? ' hidden' : ''}><button data-e="1" class="${easy ? 'on' : ''}" aria-pressed="${easy}">ゆっくり</button><button data-e="0" class="${easy ? '' : 'on'}" aria-pressed="${!easy}">ふつう</button></div>
<button class="go">${playing ? 'つづける' : 'はじめる'}</button></div>`;
export const lifeHTML = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? '' : 'off'}"></i>`).join('');
export const endHTML = (s, best, nb) => `<div class="card end"><h2>${nb ? 'さいこう きろく！' : 'よく がんばりました'}</h2><div class="big">${s.score.toLocaleString()}<small>てん</small></div><p class="best">いままでの さいこう　${best.toLocaleString()}てん</p><p class="st">ステージ <b>${s.stage + 1}</b>　くずした ブロック <b>${s.broken}</b></p><button class="go b2" id="bCont">つづきから <span id="cn">10</span></button><button class="go" id="bAgain">もういちど</button></div>`;
