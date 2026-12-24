# 4教科 学習アプリ

小学5年生・中学受験向けの学習アプリ集。GitHub Pages で公開しています。
https://wing3dance.github.io/haru-study-apps/

## 構造（ホーム → 教科 → 単元）

```
index.html                 ホーム（4教科カード）
subjects/<教科id>.html     教科ページ（単元一覧）  例: subjects/rika.html
units/<単元id>.html        単元ページ（その単元だけ表示） 例: units/rika-taiyou.html
assets/units-data.js       教科・単元データ（自動生成）
scripts/units.json         教科・単元データの元（ここを編集する）
scripts/build-units.mjs    単元ページ生成スクリプト
rika.html / shakai.html / kokugo.html / sansu.html
                           教科アプリ本体（単元ページの生成元）。
                           直接開くと教科ページ／単元ページへリダイレクトする
```

## 単元の追加方法

1. 教科アプリ本体（例: `rika.html`）に、新しい単元のタブと内容を追加する。
   - 理科・社会は「タブボタン＋パネル（`panel-○○`）」形式
   - 国語・算数は「タブボタン（`data-tab="番号"`）＋JSのテーマ定義」形式
2. `scripts/units.json` の該当教科の `units` に1件追加する。

   ```json
   {
     "id": "rika-xxx",          // 単元ページのファイル名になる（units/rika-xxx.html）
     "hash": "xxx",             // 旧URL rika.html#xxx 用
     "name": "単元名",
     "emoji": "⭐",
     "desc": "一言説明",
     "tab": "[data-panel=\"panel-xxx\"]",  // 単元を開くタブボタンのセレクタ
     "panel": "panel-xxx"       // パネル型（理科・社会）のみ。国語・算数は不要
   }
   ```

   国語・算数の `tab` は `button.tab[data-tab="番号"]` の形。
3. 生成スクリプトを実行する。

   ```
   node scripts/build-units.mjs
   ```

   `units/<単元id>.html` と `assets/units-data.js` が更新される。
   ホームと教科ページは単元データを読み込むので、自動で新しい単元が並ぶ。
4. 旧URL `rika.html#xxx` でも開けるようにしたい場合は、教科HTML末尾の
   リダイレクト用 `map` に `"xxx": "units/rika-xxx.html"` を追加する。
5. 変更を main に push すると GitHub Pages に反映される。

## 注意

- 単元ページ（`units/` 配下）と `assets/units-data.js` は自動生成。
  直接編集せず、教科アプリ本体と `scripts/units.json` を直して再生成する。
- 個人情報（氏名・学校名）は入れない。
