# 湯けむり三番勝負

温泉宿の番頭になって競う、2〜4人用のブラウザボードゲーム。湯は木の樋(とい)を流れるほど**安く、ぬるく**なります。いつ、どの湯をくみ、だれをもてなすかを考えて、3つの勝ち方のどれか1つを先に達成した人の勝ちです。

**遊ぶ:** https://kumakoubou006.github.io/yukemuri-sanban/

- 勝ち方は、名湯(湯舟4種類)・評判(30)・長者(コイン38枚)の3つ。数値は準備画面で変えられます
- CPUの強さは3段階。招待リンクとランダムマッチで、オンライン対戦もできます
- 無料。登録・課金・広告はありません
- 作者: [@kuma_koubou006](https://x.com/kuma_koubou006)

ゲーム内のコインと評判は架空のもので、お金や景品とは交換できません。現実の賭けに使わないでください。

- [利用規約](https://kumakoubou006.github.io/yukemuri-sanban/terms.html)
- [プライバシーポリシー](https://kumakoubou006.github.io/yukemuri-sanban/privacy.html)

## しくみ

`index.html` 1つで動く静的ページです(ほかは共有画像と規約ページ)。絵は canvas、音は Web Audio で作っています。オンライン対戦は WebRTC の直接通信で、相手を見つけるときだけ公開の Nostr リレーを使います。運営者のサーバーはありません。

## 開発

`src/` を直して組み立てます。`index.html` は直接編集しません。

```
npm install
pip install fonttools brotli
python3 tools/build.py       # index.html を作る
python3 tools/pages.py       # 規約ページを作る
node tools/og.js             # ogp.png を作る(Playwright が必要)
node tools/sim.js 400 4 0    # CPUどうしの自動対戦(回数 人数 温泉街)
node tools/rush.js 100 4     # 1つの勝ち方に一直線で進んだときの速さ
node test/rules.js           # ルールの確認
node test/auto.js            # 画面を動かして最後まで遊ぶ
node test/drag.js            # つかんだ札が残らないことの確認
node test/online.js          # オンライン対戦の確認
node test/shot.js 出力先     # 各場面のスクリーンショット
```

数値を決めたときの記録は [docs/balance.md](docs/balance.md) にあります。

## ライセンス

ゲーム本体(プログラム・絵・音・文章)の権利は作者に帰属します。同梱しているものは次のとおりです。全文は `licenses/` にあります。

| 名前 | ライセンス |
|---|---|
| [Trystero](https://github.com/dmotz/trystero) 0.27.0 | MIT License, © Dan Motzenbecker |
| [@noble/secp256k1](https://github.com/paulmillr/noble-secp256k1) | MIT License, © Paul Miller |
| フォント [Potta One](https://fonts.google.com/specimen/Potta+One) | SIL Open Font License 1.1 |
| フォント [Zen Kaku Gothic New](https://fonts.google.com/specimen/Zen+Kaku+Gothic+New) | SIL Open Font License 1.1 |
