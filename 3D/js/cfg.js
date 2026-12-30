// 調整値はここにまとめる（単位：盤の よこはば 10）
export const VERSION = '2026-12-30c';
export const CFG = {
  W: 5, TOP: 15.2,                         // 盤の 右はし（左は -W）と おく
  ball: { r: .28, max: 3 },                // 球の半径、同時に出る球の数
  pad: { y: 1.0, h: .3, grace: .22, deep: .55, ang: 56, key: 13, follow: 34 }, // grace＝見た目より外でも打てる幅、deep＝少し遅れても打てる深さ、ang＝はしで打ったときの角度
  easy: { speed: 6.6, padW: 3.1, balls: 4, mark: true },   // mark＝球が来る所に しるしを出す
  normal: { speed: 8.8, padW: 2.4, balls: 3, mark: false },
  warm: .72,                               // 打ち出した直後の速さ（warmT 秒で ふつうの速さへ）
  warmT: 3,
  up: .006, upMax: 1.18,                   // 打つたびに少しずつ速く・その上限
  lap: .08, stage: .016,                   // 1周ごと・1ステージごとに速く
  bh: .62, cw: 1.2, ch: .95, bw: 1.12, bd: .87, y0: 7.6, // ブロックの高さ・ます目・大きさ・いちばん手前の列
  wideT: 14, wideK: 1.5,
  boom: 4,                                 // ばくだんが こわす となりの塔の数（まわり8つの中から）
  boomR: 1.75,
  aim: { few: 7, dry: 1, deg: 26 },        // のこり few 本、または dry 回つづけて空ぶりしたら、近い塔のほうへ deg 度まで寄せる
  ease: { miss: .11, min: .68, clear: .04, pad: .9 }, // 落とすと少しゆっくり・板も少し長くなり、クリアすると もどる
  stages: 10,                              // 1周のステージ数
  animal: { from: 4, first: 3, gap: [4, 9], max: 3, daze: .55, dazeT: 1.3 }, // 動物：何面から出るか・最初に来るまで・次が来るまでの秒数・同時に出る最大（1周目1匹、2周目2匹、3周目から3匹）・当たった球の遅さと、もどるまでの秒数
  contTime: 10,
  score: { block: 10, clear: 200 },
};
