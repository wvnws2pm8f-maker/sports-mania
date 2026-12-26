# Beyond CLIL Science

中学校理科「Beyond CLIL × ナゾトキ探究」の教材データとWeb学習アプリ。
ルールはすべて [`DESIGN_RULES.md`](DESIGN_RULES.md) にあり、最優先で守る。

## 新しい単元の追加

1. 単元のフォルダに `episodes.json` を置く（例：`geology/episodes.json`）。これだけで単元の切り替えに現れる。
2. 表示名、色、ブロック名を変えるときは `app/src/units.json` を編集する。地学編は登録済み。
3. `app/` で `npm run check` を実行すると、形式のまちがいと設計ルールの注意点が日本語で出る。エラーがあると `npm run build` は止まる。

### `scaffolds` の書き方（植物編と同じ）

| scaffold_type | 使える type |
|---|---|
| `comparison_card` | `card`（label, detail）を2枚以上、`fill_in`（template） |
| `stepped_hints` | `hint`（text）、`fill_in`（template） |
| `matching` | `match_item`（item）、`choices`（options）、`extend`（text） |

`fill_in` と英語フレームでは、`[ ]` の部分が入力欄になる。`[理由]` のように書くと、欄の中に薄く表示される。

## 授業用のプリント

`plant/lessons/` の `ep03/` と `ep11/` に、指導案（`teacher.pdf`）とワークシート（`worksheet.pdf`）、切り分けて使うペアカード（`cards.pdf`）がある。植物編全体の物語の設計は `plant/story_design.md`。先生が内容を確認するためのチェック表は `plant/review/`。元の文章は同じ場所の `.html`。
指導案には解答がのっているので、生徒には配らない。

## 動かし方

`app/` フォルダで実行する。

    npm install
    npm run dev      # 手元で表示
    npm run build    # 公開用ファイルを app/dist/ に作る

## 開放ページの保存先

投稿と学習記録は、使っている端末のブラウザの中だけに保存される。別の端末とは、ギャラリー下部の「ほかの端末と投稿をやりとりする」でコードを受け渡す。
全員の投稿が自動で集まる形にするにはサーバーが必要で、そのときは `app/src/store.js` の保存処理を差し替える。
