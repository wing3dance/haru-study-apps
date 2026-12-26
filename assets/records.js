// 学習記録（iPadのブラウザ内 localStorage に保存）
// 記録1件: { unit: 単元ID, at: 日時(ISO), score: 点数, max: 満点・問題数 }
(function () {
  var KEY = 'haru-study-records-v1';

  function all() {
    try {
      var list = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function save(unit, score, max) {
    var list = all();
    var rec = { unit: unit, at: new Date().toISOString(), score: score, max: max };
    list.push(rec);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    return rec;
  }
  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }
  function forUnit(unit) {
    return all().filter(function (r) { return r.unit === unit; });
  }
  function latest(unit) {
    var list = forUnit(unit);
    return list.length ? list[list.length - 1] : null;
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return iso;
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  window.StudyRecords = { all: all, save: save, clear: clear, forUnit: forUnit, latest: latest, fmtDate: fmtDate };

  // ---- 単元ページ用: スコア読み取り＋自動記録＋「きろくする」ボタン ----
  var cfg = window.HARU_UNIT;
  if (!cfg) return;

  function readScore() {
    // 戻り値 {score, max, complete} / まだ何もしていないときは null
    var m, el;
    if (cfg.subject === 'rika') {
      el = document.querySelector('#' + cfg.panel + ' .stars');
      if (!el) return null;
      var stars = (el.textContent.match(/★/g) || []).length;
      var empty = (el.textContent.match(/☆/g) || []).length;
      if (!stars && !empty) return null;
      return { score: stars, max: stars + empty, complete: empty === 0 && stars > 0 };
    }
    if (cfg.subject === 'shakai') {
      el = document.querySelector('#quiz-' + cfg.panel.replace('panel-', '') + ' .quiz-score');
      if (!el) return null;
      m = el.textContent.match(/(\d+)問中(\d+)問正解/);
      if (m) return { score: +m[2], max: +m[1], complete: true };
      m = el.textContent.match(/(\d+)\s*\/\s*(\d+)\s*問に答えた/);
      if (m && +m[1] > 0) return { score: null, max: +m[2], complete: false, answered: +m[1] };
      return null;
    }
    if (cfg.subject === 'kokugo') {
      el = document.getElementById('stars' + cfg.index);
      if (!el) return null;
      m = el.textContent.match(/(\d+)\s*\/\s*(\d+)/);
      if (!m || +m[1] === 0) return null;
      return { score: +m[1], max: +m[2], complete: +m[1] >= +m[2] };
    }
    if (cfg.mode === 'battle') {
      var killsEl = document.getElementById('battleKills');
      var ansEl = document.getElementById('battleAnswered');
      var doneEl = document.getElementById('battleDone');
      if (!killsEl || !ansEl || !doneEl) return null;
      var answered = parseInt(ansEl.textContent, 10) || 0;
      if (answered === 0) return null;
      return { score: parseInt(killsEl.textContent, 10) || 0, max: answered,
               complete: doneEl.textContent === '1',
               run: doneEl.dataset ? doneEl.dataset.run : null };
    }
    if (cfg.subject === 'sansu') {
      el = document.getElementById('themeStars');
      var q = document.getElementById('qnum');
      if (!el) return null;
      var s = parseInt(el.textContent, 10) || 0;
      m = q ? q.textContent.match(/第(\d+)問/) : null;
      var total = m ? Math.max(+m[1], s) : s;
      if (s === 0) return null;
      return { score: s, max: total, complete: false };
    }
    return null;
  }

  var lastSavedKey = null;
  function trySave(force) {
    var cur = readScore();
    if (!cur || cur.score == null) return null;
    var key = (cur.run ? cur.run + ':' : '') + cur.score + '/' + cur.max;
    if (!force && key === lastSavedKey) return null;
    lastSavedKey = key;
    return save(cfg.id, cur.score, cur.max);
  }

  function toast(text) {
    var t = document.getElementById('haru-record-toast');
    if (!t) return;
    t.textContent = text;
    t.style.opacity = '1';
    setTimeout(function () { t.style.opacity = '0'; }, 2600);
  }
  function scoreLabel(score, max) {
    return cfg.mode === 'battle'
      ? score + '体げきは（' + max + '問中）'
      : score + '／' + max + '点';
  }
  function showLast() {
    var el = document.getElementById('haru-record-last');
    if (!el) return;
    var rec = latest(cfg.id);
    el.textContent = rec
      ? '前回: ' + scoreLabel(rec.score, rec.max) + '（' + fmtDate(rec.at) + '）'
      : 'まだ記録がないよ';
  }

  function init() {
    var bar = document.createElement('div');
    bar.id = 'haru-record-bar';
    bar.innerHTML =
      '<span id="haru-record-last"></span>' +
      '<button id="haru-record-btn" type="button">📝 きろくする</button>' +
      '<a id="haru-record-link" href="../records.html?v=20261226-jinbutsu1#' + cfg.id + '">きろくを見る</a>' +
      '<span id="haru-record-toast" role="status"></span>';
    document.body.appendChild(bar);
    showLast();

    document.getElementById('haru-record-btn').addEventListener('click', function () {
      var rec = trySave(true);
      if (rec) {
        toast('記録したよ！ ' + scoreLabel(rec.score, rec.max));
        showLast();
      } else {
        toast('まず問題を解いてから押してね');
      }
    });

    // クイズ完了（全問正解・全問回答など）で自動記録
    var observer = new MutationObserver(function () {
      var cur = readScore();
      if (cur && cur.complete && cur.score != null) {
        var rec = trySave(false);
        if (rec) { toast('自動で記録したよ！ ' + scoreLabel(rec.score, rec.max)); showLast(); }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    // ページを離れるとき、途中のスコアも自動記録（同じ点数の二重記録はしない）
    function onLeave() { trySave(false); }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') onLeave();
    });
    window.addEventListener('pagehide', onLeave);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
