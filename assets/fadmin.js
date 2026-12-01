/* ERAS 團隊端：出院後 30 天自我回報（個管師）。回報內容供個管師追蹤，附件七 fu2–fu5 仍由個管師於照護紀錄登錄。 */
(function () {
  var F = window.ERAS_FOLLOWUP, CFG = window.ERAS_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  if (!F || !$('pane-followup')) return;
  if (CFG.demo) F.seedSim();
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  var COLS = ['回報日期', '病歷號', '姓名', '出院後天數', '疼痛', '噁心嘔吐', '進食', '排氣排便', '活動', '傷口', '發燒', '再次就醫', '病人留言', '警訊', '處理狀態'];

  function rows() {
    var q = $('fuq').value.trim().toUpperCase(), only = $('fuOnly').checked;
    return F.list().filter(function (r) {
      if (only && !(r.alerts && r.alerts.length) && r.status !== '未處理') return false;
      return !q || (r.mrn + ' ' + r.name).toUpperCase().indexOf(q) >= 0;
    }).sort(function (a, b) {
      var sa = a.status === '未處理' ? 0 : 1, sb = b.status === '未處理' ? 0 : 1;
      return sa !== sb ? sa - sb : (a.reportDate < b.reportDate ? 1 : -1);
    });
  }
  function cells(r) {
    var a = r.answers || {}, d = F.dayDiff(r.dischargeDate, r.reportDate);
    return [r.reportDate, r.mrn, r.name + (r.simulated ? '［模擬］' : ''), d == null ? '—' : '第 ' + d + ' 天', a.pain, a.ponv, a.eat, a.bowel, a.act, a.wound, a.fever,
      (a.visit || []).join('、'), r.note || '', (r.alerts || []).join('、') || '—'];
  }
  function badge() {
    var n = F.list().filter(function (r) { return r.status === '未處理'; }).length;
    var b = $('fuBadge'); b.textContent = n; b.classList.toggle('hidden', !n);
  }
  function render() {
    var tb = $('tblFu').querySelector('tbody'); tb.innerHTML = '';
    var list = rows();
    list.forEach(function (r) {
      var tr = el('tr'); if (r.alerts && r.alerts.length) tr.className = 'fu-alert';
      cells(r).forEach(function (c, i) { var td = el('td', i === 13 && r.alerts && r.alerts.length ? 'fu-flag' : '', c == null ? '' : String(c)); if (i === 12) { td.style.whiteSpace = 'normal'; td.style.minWidth = '240px'; } tr.appendChild(td); });
      var td = el('td'); var sel = el('select', 'select'); sel.style.width = 'auto';
      F.STATUS.forEach(function (s) { var o = el('option', '', s); if (s === r.status) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function () { F.update(r.id, function (x) { x.status = sel.value; x.handledAt = new Date().toISOString(); }); badge(); });
      td.appendChild(sel); tr.appendChild(td); tb.appendChild(tr);
    });
    $('fuEmpty').classList.toggle('hidden', !!list.length);
    badge();
  }
  var thr = $('tblFu').querySelector('thead tr');
  COLS.forEach(function (c) { thr.appendChild(el('th', '', c)); });
  $('fuq').addEventListener('input', render);
  $('fuOnly').addEventListener('change', render);
  var tab = document.querySelector('.tab[data-tab=followup]');
  if (tab) tab.addEventListener('click', render);
  $('btnCopyFu').addEventListener('click', function () {
    var data = [COLS.concat(['模擬資料'])].concat(rows().map(function (r) { return cells(r).concat([r.status, r.simulated ? '是' : '否']); }));
    var text = data.map(function (x) { return x.map(function (c) { return String(c == null ? '' : c).replace(/[\t\n\r]/g, ' '); }).join('\t'); }).join('\n');
    var btn = this, orig = btn.textContent;
    var done = function (m) { btn.textContent = m; setTimeout(function () { btn.textContent = orig; }, 2500); };
    var fallback = function () { var ta = $('copyBoxFu'); ta.value = text; ta.classList.remove('hidden'); ta.select(); done('請按 Ctrl+C 複製下方內容'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done('已複製，可貼到 Excel'); }, fallback);
    else fallback();
  });
  render();
})();
