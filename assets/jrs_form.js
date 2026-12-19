/*
 * 主責醫院繳交格式：大腸直腸重大手術 ERAS 個案照護執行項目清單
 *
 * 版面沿用主責醫院（KCGMH）關節置換範本 KCGMH-JRS11：三欄（項目／已執行／未執行或未達成），
 * ■有勾 □未勾，每階段末列「可完成項目數」，最後為 ERAS 執行率。
 * 項目與勾選文字照健保署附件七 大腸直腸重大手術（CRS01，53 項）；主責醫院若另有大腸直腸範本，需再對照調整。
 * 計分方式照範本：該項至少勾一格才算已完成；執行率＝已完成項目數 ÷ 53。
 */
(function () {
  function v(x) { return x == null ? '' : String(x); }
  function blank(x, w) { x = v(x); return x ? x : new Array((w || 8) + 1).join('\u00a0'); }
  function md(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v(d)); return m ? (+m[2]) + '/' + (+m[3]) : v(d); }
  function B(t, from, fmt) { return { t: t, from: from || [], fmt: fmt }; }

  /* 有填寫欄位的勾選項：把數值帶入文字（項目 id → 勾選文字 → 格式） */
  var FMT = {
    op6:  { '營養諮詢衛教': function (f) { return '營養諮詢衛教(身高:' + blank(f.h, 4) + '體重:' + blank(f.w, 4) + 'BMI:' + blank(f.bmi, 4) + 'Albumin:' + blank(f.alb, 4) + ')'; } },
    op10: { 'Hb': function (f) { return 'Hb:' + blank(f.hb, 4) + 'g/dL'; } },
    op11: { '麻醉風險評估': function (f) { return '麻醉風險評估(ASA:' + blank(f.asa, 4) + ')'; } },
    ad2:  { 'Hb': function (f) { return 'Hb:' + blank(f.hb, 4) + 'g/dL'; }, '處置（血品）': function (f) { return '處置:' + blank(f.tx, 10) + '(血品)'; } },
    dc3:  { '返診時間': function (f) { return '返診時間(日期:' + blank(md(f.date), 6) + ')'; } },
    dc5:  { '住院天數': function (f) { return '住院天數：' + blank(f.los, 3); } },
    dc6:  { '術後併發症': function (f) { return '術後併發症：' + v(f.cx); } },
    fu1:  { '門診追蹤2次': function (f) { return '門診追蹤2次(日期:' + blank(md(f.d1), 5) + '、日期:' + blank(md(f.d2), 5) + ')'; } },
    fu2:  { '術後併發症': function (f) { return '術後併發症：' + v(f.cx); } },
    fu3:  { '30天再次入院': function (f) { return '30天再次入院(日期:' + blank(md(f.date), 6) + '；診斷:' + blank(f.dx, 8) + ')'; } },
    fu4:  { '30天再次手術': function (f) { return '30天再次手術(日期:' + blank(md(f.date), 6) + '；術式:' + blank(f.op, 8) + ')'; } },
    fu5:  { '30天再次入急診': function (f) { return '30天再次入急診(日期:' + blank(md(f.date), 6) + '；診斷:' + blank(f.dx, 8) + ')'; } }
  };
  var COLOR = { '門診': '#D9E1F3', '住院當天': '#ECECEC', '手術當天': '#FFFFCC', '手術中': '#FFE499', '手術後': '#A8D08D', '出院當天': '#ECECEC', '出院追蹤': '#FFFF99' };
  var COUNT = { '門診': '住院前已完成項目數(寫於右欄)' };
  var PHASES = window.ERAS_PHASES.map(function (ph) {
    return { name: ph, color: COLOR[ph] || '#ECECEC', notHead: ph === '出院當天' ? '未執行' : '', count: COUNT[ph] || ph + '可完成項目數(寫於右欄)',
      rows: window.ERAS_CARE_LIST.filter(function (it) { return it.phase === ph; }).map(function (it) {
        var fm = FMT[it.id] || {};
        return { id: it.id, label: it.label, exempt: {}, extra: [], boxes: it.opts.map(function (o) { return B(o, [o], fm[o]); }) };
      }) };
  });
  var TOTAL = 0; PHASES.forEach(function (p) { TOTAL += p.rows.length; });

  function esc(s) { return v(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ymd(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v(d)); return m ? m[1] + '/' + m[2] + '/' + m[3] : v(d); }

  /* Word 匯入不一定吃 class 樣式 → 儲存格一律寫 inline style */
  var FONT = "font-family:'標楷體','DFKai-SB','BiauKai','Noto Serif TC',serif;";
  var TDS = 'border:1px solid #000;padding:2pt 3pt;vertical-align:top;font-size:10pt;' + FONT;
  function td(html, st, attr) { return '<td' + (attr ? ' ' + attr : '') + ' style="' + TDS + (st || '') + '">' + html + '</td>'; }
  var GRAY = 'background:#D9D9D9;';

  /* 單一列：回傳 { done, html已執行, 說明 } */
  function rowOut(row, rec) {
    var opts = rec && rec.status === 'done' ? (rec.opts || []) : [], f = (rec && rec.fields) || {};
    var any = false, parts = [], notes = [];
    row.boxes.forEach(function (b) {
      var on = b.from.some(function (o) { return opts.indexOf(o) >= 0; });
      if (on) any = true;
      var t = b.fmt ? b.fmt(on ? f : {}) : b.t;
      parts.push((on ? '■' : '□') + esc(t));
    });
    row.extra.forEach(function (o) { if (opts.indexOf(o) >= 0) { any = true; parts.push('■' + esc(o)); } });
    Object.keys(row.exempt).forEach(function (o) { if (opts.indexOf(o) >= 0) notes.push(row.exempt[o]); });
    if (rec && rec.note) notes.push(rec.note);
    return { done: any, box: parts.join(''), note: notes.join('；') };
  }

  /* info：{ caseNo, dob, sex, clinicDate, nhiCode, admDate, procName, surgDate, dcDate }；last：項目 id → 最新紀錄 */
  function sheet(info, last, cfg) {
    cfg = cfg || {};
    var hosp = cfg.hospName || '', code = cfg.hospCode || '';
    var H1 = 'vertical-align:middle;height:58pt;';
    var head =
      '<tr>' + td('全民健保<br>術後加速康復推廣計畫', H1 + 'text-align:center;') +
      td('大腸直腸重大手術<br>ERAS 個案照護執行項目清單', H1 + 'text-align:center;font-size:16pt;font-weight:bold;') +
      td(esc(hosp) + '<br>醫院簡碼：' + esc(code), H1) + '</tr>' +
      '<tr>' + td('案件號:' + esc(info.caseNo) + '<br>出生年月日(西元):' + esc(ymd(info.dob)) + '<br>性別:' + esc(info.sex), GRAY) +
      td('門診日期(西元):' + esc(ymd(info.clinicDate)) + ' 手術健保碼:' + esc(info.nhiCode) +
        '<br>入院日期(西元):' + esc(ymd(info.admDate)) + ' 術式名稱:<span style="font-size:7pt">' + esc(info.procName) + '</span>', GRAY) +
      td('手術日期(西元):' + esc(ymd(info.surgDate)) + '<br>出院日期(西元):' + esc(ymd(info.dcDate)), GRAY) + '</tr>';
    var body = '', done = 0;
    PHASES.forEach(function (p) {
      var n = 0;
      body += '<tr>' + td('◎' + esc(p.name), 'text-align:center;text-decoration:underline;background:' + p.color + ';', 'colspan="3"') + '</tr>' +
        '<tr>' + td('項目', GRAY) + td('已執行', GRAY) + td(esc(p.notHead || '未執行/未達成'), GRAY) + '</tr>';
      p.rows.forEach(function (row) {
        var o = rowOut(row, last[row.id]); if (o.done) n++;
        body += '<tr>' + td(esc(row.label)) + td(o.box) + td('說明:' + esc(o.note)) + '</tr>';
      });
      done += n;
      body += '<tr>' + td(esc(p.count), GRAY) + td(String(n), GRAY) + td('') + '</tr>';
    });
    var rate = Math.round(done / TOTAL * 1000) / 10;
    body += '<tr>' + td('◎ERAS 執行率', 'text-align:center;text-decoration:underline;background:#6FAC46;color:#fff;', 'colspan="3"') + '</tr>' +
      '<tr>' + td(rate + '%（' + done + '/' + TOTAL + '）', 'padding-left:30%;', 'colspan="3"') + '</tr>';
    return { done: done, total: TOTAL, rate: rate,
      html: '<div class="jrs"><p style="font-size:14pt;font-weight:bold;margin:0 0 6pt;' + FONT + '">' + esc(cfg.jrsTitle || '全民健保術後加速康復推廣計畫 ERAS個案照護執行項目清單') + '</p>' +
        '<table border="1" cellspacing="0" cellpadding="3" width="100%" style="width:100%;border-collapse:collapse;table-layout:fixed">' +
        '<colgroup><col width="27%"><col width="49%"><col width="24%"></colgroup><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' };
  }

  var CSS = '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:"標楷體","DFKai-SB","BiauKai","Noto Serif TC",serif;font-size:10pt;color:#000;margin:0}' +
    '.jrs{page-break-after:always}.jrs:last-child{page-break-after:auto}' +
    '.ttl{font-size:14pt;font-weight:bold;margin:0 0 6pt}' +
    'table{width:100%;border-collapse:collapse;table-layout:fixed}td{border:1px solid #000;padding:2pt 3pt;vertical-align:top;font-size:10pt;word-break:break-word}' +
    'thead{display:table-header-group}tr{page-break-inside:avoid}' +
    'tr.h1 td{vertical-align:middle;height:58pt}td.c{text-align:center}td.big{font-size:16pt;font-weight:bold}' +
    '.g,tr.g td{background:#D9D9D9}.sm{font-size:7pt}' +
    'td.ph{text-align:center;text-decoration:underline}td.rate{background:#6FAC46;color:#fff}td.rv{padding-left:30%}' +
    '.btns{margin:10px}@media print{.btns{display:none}@page{size:A4;margin:12mm 8mm}}';

  /* 主責醫院總表（Excel）用：各階段已完成項數（計分方式同上） */
  function counts(last) {
    return PHASES.map(function (p) {
      var n = 0; p.rows.forEach(function (row) { if (rowOut(row, last[row.id]).done) n++; });
      return { name: p.name, done: n, total: p.rows.length };
    });
  }

  window.ERAS_JRS = { PHASES: PHASES, TOTAL: TOTAL, sheet: sheet, counts: counts, CSS: CSS };
})();
