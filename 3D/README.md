# ３Dブロックくずし

https://sorafjah.github.io/brock-break/3D/

指（マウス・←→キー）で板を動かすだけの 3D ブロックくずし。球が塔のいちばん下のブロックをぬくと、上の段が落ちてきます。

- 調整値は `js/cfg.js`、ステージは `js/levels.js`（色と高さを文字でならべる）
- `js/sim.js` は画面なしで動く。`window.__game.api` で自動テストができる
- 更新するときは `?v=日付`、`VERSION`、`index.html` の build コメントをそろえる
