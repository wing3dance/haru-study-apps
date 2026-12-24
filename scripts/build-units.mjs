// 単元ページ生成スクリプト
// 使い方: node scripts/build-units.mjs
// scripts/units.json を読み、assets/units-data.js と units/<単元id>.html を生成します。
// 単元ページは教科HTML（rika.html等）の該当タブ内容を流用し、
// タブを隠してその単元だけを表示する独立ページにします。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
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
  @media (prefers-color-scheme: dark){ #haru-crumb{color:#b8b4c8} }
</style>
<noscript><style>html{visibility:visible}</style></noscript>`;

for (const subject of data.subjects) {
  const source = readFileSync(join(root, subject.source), 'utf8');
  for (const unit of subject.units) {
    let html = source;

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
      `<a href="../index.html">🏠 ホーム</a><span class="sep">＞</span>` +
      `<a href="../subjects/${subject.id}.html">${subject.emoji} ${subject.name}</a><span class="sep">＞</span>` +
      `<span>${unit.emoji} ${unit.name}</span></nav>`;
    html = html.replace(/<body[^>]*>/, (m) => m + '\n' + crumb);

    // ホームリンクを1階層上へ
    html = html.replace('id="haru-home-link" href="index.html"', 'id="haru-home-link" href="../index.html"');

    // 末尾のハッシュ／リダイレクトスクリプトを「この単元に固定」スクリプトへ差し替え
    const lock =
      `<script id="haru-unit-lock">(function(){function go(){` +
      `var el=document.querySelector(${JSON.stringify(unit.tab)});if(el)el.click();` +
      `document.documentElement.style.visibility="visible";}` +
      `if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(go,30)});else setTimeout(go,30);})();</script>`;
    const tailScript = /<script>(?:(?!<\/script>)[\s\S])*?(?:location\.hash|haru-redirect)(?:(?!<\/script>)[\s\S])*?<\/script>/;
    if (tailScript.test(html)) {
      html = html.replace(tailScript, lock);
    } else {
      html = html.replace('</body>', lock + '\n</body>');
    }

    writeFileSync(join(root, 'units', unit.id + '.html'), html);
    console.log('units/' + unit.id + '.html');
  }
}
console.log('assets/units-data.js');
