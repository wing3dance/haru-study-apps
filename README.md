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
     "round": "予習シリーズ 5年下 第16回「電流と磁界」",  // 早稲アカの回表示（下記）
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

## 早稲アカの回表示（round）

- `scripts/units.json` の各単元の `round` に、予習シリーズの回を書く
  （例: `"予習シリーズ 5年下 第16回「電流と磁界」"`）。
  複数回にまたがる単元は `"予習シリーズ 5年下 第16〜18回「…」"` のように範囲で書く。
- 回が特定できない単元（知識・計算の基礎など）は、推測で回番号を付けず
  `"知識・ことばの基礎"` のような表示にする。`round` を省略すると表示されない。
- 表示場所: 単元ページのパンくず横のバッジ、教科ページの単元ボタン、
  ホームの教科カード、記録ページの一覧と詳細。
- 単元を追加したら `round` を指定して `node scripts/build-units.mjs` で再生成する。

## ファビコン（DIO）

- 全ページ共通で `assets/favicon.js` が DIO のアイコン
  （`rel="icon"` と `apple-touch-icon`、180×180 PNG）を設定する。
  iPadでホーム画面に追加したときもこのアイコンになる。
- GitHubコネクタの push はテキスト（UTF-8）のみでバイナリPNGを送れないため、
  画像は base64 で `assets/favicon.js` に埋め込んでいる。
  元画像は `assets/media-generation-dio-favicon-*.webp`（リポジトリには含めない）。

## 社会の歴史写真（パブリックドメイン）

- 社会3単元（年表ならべ・因果の流れ・人物マッチ）の写真・風刺画・肖像は、
  教科アプリ本体 `shakai.html` の `PHOTOS` に定義する。
  `node scripts/build-units.mjs` で単元ページへそのままコピーされるため、
  生成後の `units/shakai-*.html` を直接編集しない。
- 画像ファイルはリポジトリに入れず、Wikimedia Commons の安定した
  サムネイルURL（`thumb.wikimedia.org`、一部は `upload.wikimedia.org` の原寸）を
  直接表示する。GitHubコネクタ push がテキストのみであること、base64埋め込みにすると
  HTMLが重くなること、Wikimediaのサムネイルは表示サイズに合わせて軽くできることが理由。
  オフラインでは写真だけ表示されない。
- 写真を追加するときは、次をすべて確認する。
  1. Wikimedia Commons等のファイルページで、パブリックドメイン（著作権切れ）であること。
     作者・制作年・所蔵元と、PDの根拠（旧写真、作者没後年数、団体名義の公表年など）を確認する。
     ライセンスが不明な画像、教科書・問題集の写真は使わない。
  2. `PHOTOS` に `title`（題名）、`caption`（一言解説）、`alt`、`credit`（小さい出典表記）、
     `page`（CommonsファイルページURL）、`thumb`（カード用）、`large`（拡大用）を書く。
  3. 年表は `eventPhotos`、因果の流れはステップの `photo`、人物マッチは人物の `photo` に
     `PHOTOS` のキーを指定する。写真クイズへ足す場合は `PHOTO_QUIZ` にも追加する。
  4. `node scripts/build-units.mjs` で再生成し、公開ページでサムネイル・拡大・出典表記を確認する。
- 現在の写真は、岩倉使節団、鹿鳴館、ノルマントン号事件の風刺画、米騒動（鈴木商店）、
  関東大震災、普通選挙ポスター、満州事変、原敬、吉野作造の9点。
  各画像の出典は画面上の小さい表記と、拡大表示のCommonsファイルページリンクで確認できる。

## 学習記録（きろく）

- 各単元ページで、クイズ完了時（全問正解・全問回答など）とページを離れるときに、
  点数（何問中何問正解・星の数）と日時が自動で記録される。
  右下の「📝 きろくする」ボタンで手動記録もできる。
- 記録は `records.html`（ホームの「きろく」）で見られる。
  単元ごとの最新点数と日時の一覧、単元を選ぶと履歴と点数推移グラフが出る。
- 保存先は iPad のブラウザ内（localStorage、キー `haru-study-records-v1`）。
  サーバーには送られない。ブラウザのデータを消去すると記録も消える。
  記録1件は `{unit: 単元ID, at: 日時, score: 点数, max: 満点}` の形で、
  単元が増えてもそのまま記録できる（`assets/records.js`）。
- 点数の読み取りは教科ごとの表示（理科の星、社会のクイズ結果、
  国語の星数／問題数、算数の星数／取り組んだ問題数）から行う。
  新しい教科形式を足す場合は `assets/records.js` の `readScore` に分岐を追加する。

## 注意

- 単元ページ（`units/` 配下）と `assets/units-data.js` は自動生成。
  直接編集せず、教科アプリ本体と `scripts/units.json` を直して再生成する。
- 個人情報（氏名・学校名）は入れない。


## キャッシュとペン入力（20261226-douon3d1）
- 全ページに `?v=20261226-douon3d1` のバージョンクエリと no-cache メタを入れ、古いJS/HTMLを掴まないようにしています。更新時は全ファイルのバージョン文字列を一括置換し、`scripts/build-units.mjs` の VERSION も合わせてください。
- 教科HTML末尾の `haru-input-compat` ブロックが、pointerdown が来ない環境で touch から pointer イベントを合成し、画面左下に小さな診断表示「入力: pen/touch/mouse」を出します。ペン動作確認が済んだらこのブロックごと削除できます（削除時は build-units.mjs の存在チェックも外すこと）。
- 社会「年表ならべ」「因果の流れ」は、こたえ合わせ後に並べ替え・入れ直しをしても
  ○×・ヒント・年号表示を消さず、その時点の並びで再判定して更新する（20261226-douon3d1）。
  表示を消すのは「シャッフルしてやり直す」「やり直す」とセット／流れ切替のときだけ。

## 算数のアニメ風静止画（20261226-douon3d1）
- 算数5単元（濃さ・比・速さ・立体・逆算）の問題文の上に、単元ごとのアニメ風静止画を表示する。
  画像は表示サイズに縮小・圧縮（720px幅・WebP、1枚47〜71KB）して `assets/math-art.js` に
  base64埋め込み（GitHubコネクタがバイナリpush不可のため）。元画像は `assets/math-art/`（リポジトリには含めない）。
- 差し替え時は元画像を同じ手順で圧縮し直して `assets/math-art.js` を作り直し、バージョンを上げる。
  `sansu.html` の THEMES の `art` キー（kosa/hi/hayasa/rittai/gyakusan）と対応する。

## 計算バースト（20261226-run1）
- 算数の新規単元 `sansu-battle`（計算バースト）。Roblox「九九バースト！」の仕組み
  （テンキー自力入力・制限時間・2秒以内正解でクリティカル・10問連続正解で必殺ワザ・
  レベルで制限時間短縮・ハート3つ・撃破数スコア）を中学受験の即答系
  （四則混合・逆算・分数小数変換・3.14の倍数・平方数・単位換算）に置き換えたWeb版。
- 本体は単元専用ソース `battle.html`（`scripts/units.json` の `source`/`standalone`）。
  `node scripts/build-units.mjs` で `units/sansu-battle.html` が生成される。
  `battle.html` を直接開くと単元ページへリダイレクトする。
- 間違えた問題は終了時に解説付きで一覧表示。自己ベスト（撃破数）は
  localStorage キー `haru-battle-best-v1`。学習記録は撃破数／答えた問題数で
  `assets/records.js` の `mode:"battle"` 分岐が記録する。
- 3D演出（20261226-run1）: Three.js（cdnjs r128）をCDN読み込みし、
  主人公は待機中も止まらずステージ内を走り回り（脚・腕の振り・前傾・土煙、
  カメラが追従）、正解で敵へ突っ込んで斬って走り抜け、必殺は走りながら
  大回りの回転斬りで一掃する。
  神社・鳥居・桜・月夜のステージで忍者主人公が敵の大群（14体）を斬り飛ばす
  無双風演出。正解で斬撃＋敵が吹っ飛ぶ、クリティカルで金色粒子・画面シェイク・
  近くの敵も巻き込む、必殺で衝撃波＋敵一掃＋カメラズーム、間違いで敵が迫る。
  連続正解で足元オーラが育つ。CDN読み込み失敗・WebGL不可時は従来の2D表示に
  自動フォールバックする（`battle.html` の `id="battle-3d"` が本体、
  ゲーム側は `window.Battle3D` の attack/burst/hurt/setStreak/setPaused/reset を呼ぶ）。

## 同音バースト（20261226-run1）
- 国語の新規単元 `kokugo-douon-battle`（同音バースト）。計算バーストと同型の
  バトル形式（制限時間・2秒以内正解でクリティカル・10問連続正解で必殺ワザ・
  レベルで制限時間短縮・ハート3つ・撃破数スコア）で、文の空欄に合う漢字を
  2〜4択で選ぶ選択式。保障／保険／保証を最優先に多め（重み4）に出し、
  開放／解放、対象／対照／対称、意思／意志、計る／測る／量る／図る、
  機関／期間、勤める／務める／努める等、全66問。
- 本体は単元専用ソース `douon-battle.html`（`scripts/units.json` の
  `source`/`standalone`）。`node scripts/build-units.mjs` で
  `units/kokugo-douon-battle.html` が生成される。直接開くと単元ページへ
  リダイレクトする。
- 3D演出（20261226-run1）: 計算バーストと同じThree.js（cdnjs r128）無双演出を
  （主人公が常時走り回り、正解で突っ込んで斬り、必殺は走りながら回転斬り）
  一段リアル寄りにしたもの。月明かりの影（PCFSoftシャドウ）＋石灯籠の暖色光と
  ちらつき、手続きテクスチャ（草・石畳・鳥居の木目・瓦屋根・着物柄）、
  空のグラデーションと霧、反った笠木・しめ縄・紙垂のある鳥居、本殿、
  袴・袖・帯結び・髷・鍔付き刀と鞘の主人公、牙・眉・爪・光る目の敵14体、
  蛍と花びらテクスチャの桜吹雪、2重の斬撃弧、必殺時のカメラ寄り＋回り込み。
  正解で斬撃＋敵が吹っ飛ぶ、クリティカルで金色粒子・シェイク・巻き込み、
  必殺で衝撃波＋敵一掃、間違いで敵が迫る。CDN読み込み失敗・WebGL不可時は
  従来の2D表示に自動フォールバックする（`douon-battle.html` の
  `id="douon-3d"` が本体、ゲーム側は `window.Battle3D` の
  attack/burst/hurt/setStreak/setPaused/reset を呼ぶ）。
- 間違えた問題は終了時に意味の違いの解説付きで一覧表示。自己ベスト（撃破数）は
  localStorage キー `haru-douon-battle-best-v1`。学習記録は撃破数／答えた問題数で
  `assets/records.js` の `mode:"battle"` 分岐が記録する。
