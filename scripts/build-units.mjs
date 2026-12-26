// 単元ページ生成スクリプト
// 使い方: node scripts/build-units.mjs
// scripts/units.json を読み、assets/units-data.js と units/<単元id>.html を生成します。
// 単元ページは教科HTML（rika.html等）の該当タブ内容を流用し、
// タブを隠してその単元だけを表示する独立ページにします。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = '20261226-rika1'; // キャッシュ回避用。更新時は全ページの ?v= と合わせて上げる
const data = JSON.parse(readFileSync(join(root, 'scripts/units.json'), 'utf8'));

// ホーム／教科ページが使う単元データ
mkdirSync(join(root, 'assets'), { recursive: true });
mkdirSync(join(root, 'units'), { recursive: true });
writeFileSync(
  join(root, 'assets/units-data.js'),
  '// 自動生成: scripts/build-units.mjs（元データは scripts/units.json）\n' +
    'window.STUDY_SUBJECTS = ' + JSON.stringify(data.subjects, null, 2) + ';\n'
);

const crumbStyle = `
<style id="haru-unit-style">
  html{visibility:hidden}
  .tabs,#tabs{display:none !important}
  #haru-crumb{max-width:960px;margin:10px auto 4px;padding:0 16px;font-family:"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif;font-size:clamp(16px,3.5vw,20px);font-weight:800;color:#555}
  #haru-crumb a{color:inherit;text-decoration:none}
  #haru-crumb .sep{margin:0 8px;opacity:.5}
  #haru-round{display:inline-block;margin-left:10px;background:#333;color:#ffd54d;font-size:clamp(13px,3vw,16px);font-weight:800;padding:4px 12px;border-radius:999px;vertical-align:middle}
  @media (prefers-color-scheme: dark){ #haru-crumb{color:#b8b4c8} }
  #haru-record-bar{position:fixed;right:12px;bottom:12px;z-index:9999;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end;font-family:"Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif}
  #haru-record-last{background:rgba(51,51,51,.85);color:#fff;font-weight:800;font-size:14px;padding:10px 14px;border-radius:999px}
  #haru-record-btn{background:#e08a1e;color:#fff;border:0;cursor:pointer;font-weight:800;font-size:17px;padding:12px 20px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.35);font-family:inherit}
  #haru-record-btn:active{transform:translateY(2px)}
  #haru-record-link{background:#333;color:#fff;text-decoration:none;font-weight:800;font-size:15px;padding:12px 16px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.35)}
  #haru-record-toast{position:fixed;right:12px;bottom:76px;background:#2e9e5b;color:#fff;font-weight:800;font-size:16px;padding:12px 18px;border-radius:16px;opacity:0;transition:opacity .3s;pointer-events:none}
</style>
<noscript><style>html{visibility:visible}</style></noscript>`;

for (const subject of data.subjects) {
  const source = readFileSync(join(root, subject.source), 'utf8');
  // 社会の歴史写真は教科アプリ本体（shakai.html）の PHOTOS に定義する。
  // 単元ページ生成で消えないよう、生成元に写真定義と写真クイズがあることを確認する。
  if (!source.includes('id="haru-input-compat"')) {
    throw new Error(subject.source + ' にペン入力互換（haru-input-compat）がありません');
  }
  if (subject.id === 'sansu' && (!source.includes('id="themeArt"') || !source.includes('assets/math-art.js'))) {
    throw new Error('sansu.html に算数アニメ静止画（themeArt / math-art.js）がありません');
  }
  if (subject.id === 'shakai' && (!source.includes('var PHOTOS') || !source.includes('id="photo-quiz"'))) {
    throw new Error('shakai.html に歴史写真（PHOTOS）または写真クイズがありません');
  }
  for (const unit of subject.units) {
    // 単元専用ソース（例: 計算バースト battle.html）がある場合はそちらを使う
    let html = unit.source ? readFileSync(join(root, unit.source), 'utf8') : source;
    if (unit.standalone && (!html.includes('id="battleKills"') || !html.includes('id="haru-input-compat"'))) {
      throw new Error(unit.source + ' にバトル単元本体（battleKills / haru-input-compat）がありません');
    }
    if (unit.source === 'battle.html' && (!html.includes('id="stage3d"') || !html.includes('id="battle-3d"'))) {
      throw new Error(unit.source + ' に計算バースト3D演出（stage3d / battle-3d）がありません');
    }
    if (unit.source === 'douon-battle.html' && (!html.includes('id="choices"') || !html.includes('id="stage3d"') || !html.includes('id="douon-3d"'))) {
      throw new Error(unit.source + ' に同音バースト選択肢（choices）または3D演出（stage3d / douon-3d）がありません');
    }
    if (unit.source === 'jinbutsu-battle.html' && (!html.includes('id="choices"') || !html.includes('id="stage3d"') || !html.includes('id="jinbutsu-3d"'))) {
      throw new Error(unit.source + ' に人物バースト選択肢（choices）または3D演出（stage3d / jinbutsu-3d）がありません');
    }
    if (unit.source === 'rika-battle.html' && (!html.includes('id="choices"') || !html.includes('id="keypad"') || !html.includes('id="diagram"') || !html.includes('id="stage3d"') || !html.includes('id="rika-3d"'))) {
      throw new Error(unit.source + ' に理科バースト選択肢・テンキー・図（choices / keypad / diagram）または3D演出（stage3d / rika-3d）がありません');
    }

    // タイトルを単元名に
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${unit.name}｜${subject.name} 学習アプリ</title>`);

    // タブ非表示＋他単元パネル非表示（パネル型の教科のみ）
    const panelCss = unit.panel
      ? `\n  .panel{display:none !important}\n  #${unit.panel}{display:block !important}`
      : '';
    html = html.replace('</head>', crumbStyle.replace('</style>', panelCss + '\n</style>') + '\n</head>');

    // パンくずを body 先頭に
    const crumb =
      `<nav id="haru-crumb" aria-label="現在地">` +
      `<a href="../index.html?v=${VERSION}">🏠 ホーム</a><span class="sep">＞</span>` +
      `<a href="../subjects/${subject.id}.html?v=${VERSION}">${subject.emoji} ${subject.name}</a><span class="sep">＞</span>` +
      `<span>${unit.emoji} ${unit.name}</span>` +
      (unit.round ? `<span id="haru-round">📖 ${unit.round}</span>` : '') + `</nav>`;
    html = html.replace(/<body[^>]*>/, (m) => m + '\n' + crumb);

    // 算数アニメ静止画の参照を1階層上へ
    html = html.replace('src="assets/math-art.js', 'src="../assets/math-art.js');

    // ホームリンクを1階層上へ
    html = html.replace(/id="haru-home-link" href="index\.html(\?v=[^"]*)?"/, 'id="haru-home-link" href="../index.html?v=' + VERSION + '"');

    // 末尾のハッシュ／リダイレクトスクリプトを「この単元に固定」スクリプトへ差し替え
    const lock = unit.standalone
      ? `<script id="haru-unit-lock">(function(){function go(){document.documentElement.style.visibility="visible";}` +
        `if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(go,30)});else setTimeout(go,30);})();</script>`
      : `<script id="haru-unit-lock">(function(){function go(){` +
        `var el=document.querySelector(${JSON.stringify(unit.tab)});if(el)el.click();` +
        `document.documentElement.style.visibility="visible";}` +
        `if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(go,30)});else setTimeout(go,30);})();</script>`;
    const tailScript = /<script>(?:(?!<\/script>)[\s\S])*?(?:location\.hash|haru-redirect)(?:(?!<\/script>)[\s\S])*?<\/script>/;
    // 学習記録（assets/records.js）: 単元ID等を渡して自動記録＋記録ボタンを付ける
    const tabIndex = unit.tab ? (unit.tab.match(/data-tab="(\d+)"/) || [])[1] : null;
    const recordCfg = {
      id: unit.id, subject: subject.id, name: unit.name,
      panel: unit.panel || null, index: tabIndex != null ? +tabIndex : null,
      mode: unit.standalone ? 'battle' : null,
    };
    const recordScripts =
      `<script>window.HARU_UNIT=${JSON.stringify(recordCfg)};</script>` +
      `<script src="../assets/favicon.js?v=${VERSION}"></script>` +
      `<script src="../assets/records.js?v=${VERSION}"></script>`;
    if (tailScript.test(html)) {
      html = html.replace(tailScript, lock + recordScripts);
    } else {
      html = html.replace('</body>', lock + recordScripts + '\n</body>');
    }

    writeFileSync(join(root, 'units', unit.id + '.html'), html);
    console.log('units/' + unit.id + '.html');
  }
}
console.log('assets/units-data.js');
