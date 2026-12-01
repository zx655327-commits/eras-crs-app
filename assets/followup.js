/*
 * 出院後 30 天自我回報（病人端填寫、ERAS 團隊端檢視；骨架草案 2026-11-24）
 *
 * 依專案需求「術後 30 天追蹤與結果面指標回報模組」：病人於出院後 30 天內回報疼痛、噁心嘔吐、
 * 活動、進食與再次就醫情形；個管師據此追蹤並自行登錄附件七「出院追蹤」fu2–fu5（App 不自動勾選）。
 * ※ 題目、選項與警訊條件為草案，待大腸直腸外科、個管師確認；建議回報時間（出院後第 1、3、7、14、30 天）亦待確認。
 * ※ 警訊只提醒病人聯絡醫療團隊，不取代醫療判斷；測試版資料只存在這台裝置。
 */
(function () {
  var KEY = 'eras_crs_followup_v1';
  var CFG = window.ERAS_CONFIG || {};
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

  var Q = [
    { id: 'pain', text: '今天傷口或肚子最痛的時候，大約幾分？（0 分不痛，10 分想像中最痛）', type: 'scale' },
    { id: 'ponv', text: '今天有沒有噁心或嘔吐？', options: ['沒有', '有點噁心，還吃得下', '噁心到影響進食', '有嘔吐'] },
    { id: 'eat', text: '今天吃東西的情形？', options: ['和平常差不多', '比平常少', '幾乎吃不下'] },
    { id: 'bowel', text: '今天排氣、排便（或造口排出）的情形？', options: ['正常', '比平常少，但有排氣或排出', '完全沒有排氣、排便或造口排出'] },
    { id: 'act', text: '今天的活動情形？', options: ['大部分時間躺在床上', '可以在家裡走動', '可以出門散步', '已恢復平常的活動'] },
    { id: 'wound', text: '傷口（或造口周圍）的情形？', options: ['沒有異常', '紅、腫、熱、痛越來越嚴重', '有分泌物或流膿'] },
    { id: 'fever', text: '有沒有發燒（體溫 38°C 以上）？', options: ['沒有', '有'] },
    { id: 'visit', text: '上次回報到現在，有沒有因為這次手術再去醫院？（可複選）', options: ['沒有', '看急診', '再住院', '再開刀'], multi: true }
  ];
  /* 警訊（草案）：與衛教「出院後的警訊」一致 */
  function alerts(a) {
    var out = [];
    if (a.pain >= 7) out.push('疼痛 7 分以上');
    if (a.ponv === '有嘔吐' || a.ponv === '噁心到影響進食') out.push('噁心嘔吐影響進食');
    if (a.eat === '幾乎吃不下') out.push('幾乎吃不下');
    if (a.bowel === '完全沒有排氣、排便或造口排出') out.push('沒有排氣排便');
    if (a.wound && a.wound !== '沒有異常') out.push('傷口異常');
    if (a.fever === '有') out.push('發燒');
    return out;
  }
  function dayDiff(from, to) {
    if (!from || !to) return null;
    return Math.round((new Date(to + 'T00:00:00') - new Date(from + 'T00:00:00')) / 864e5);
  }

  var F = window.ERAS_FOLLOWUP = {
    Q: Q, alerts: alerts, dayDiff: dayDiff, STATUS: ['未處理', '已聯絡', '已結案'],
    list: function () { return load(); },
    forPatient: function (key) { return load().filter(function (r) { return r.patientKey === key; }); },
    add: function (p, rec) {
      var list = load();
      rec.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      rec.patientKey = p.key; rec.mrn = p.mrn; rec.name = p.name; rec.clinicDate = p.clinicDate;
      rec.createdAt = new Date().toISOString(); rec.simulated = !!CFG.demo || !!p.simulated;
      rec.alerts = alerts(rec.answers); rec.status = rec.alerts.length || (rec.answers.visit || []).some(function (v) { return v !== '沒有'; }) ? '未處理' : '已結案';
      list.push(rec); return save(list) ? rec : null;
    },
    update: function (id, fn) { var list = load(); list.forEach(function (r) { if (r.id === id) fn(r); }); return save(list); },
    removeSimulated: function () { save(load().filter(function (r) { return !r.simulated; })); },
    seedSim: function () {
      var list = load(); if (list.some(function (r) { return r.seed; })) return;
      function d(off) { var x = new Date(); x.setDate(x.getDate() + off); return x.toISOString().slice(0, 10); }
      var dc = d(-8);
      [
        { off: -7, a: { pain: 4, ponv: '沒有', eat: '比平常少', bowel: '比平常少，但有排氣或排出', act: '可以在家裡走動', wound: '沒有異常', fever: '沒有', visit: ['沒有'] } },
        { off: -5, a: { pain: 3, ponv: '沒有', eat: '和平常差不多', bowel: '正常', act: '可以在家裡走動', wound: '沒有異常', fever: '沒有', visit: ['沒有'] } },
        { off: -1, a: { pain: 7, ponv: '有嘔吐', eat: '幾乎吃不下', bowel: '完全沒有排氣、排便或造口排出', act: '大部分時間躺在床上', wound: '沒有異常', fever: '沒有', visit: ['看急診'] }, note: '模擬：昨晚肚子脹痛，到住家附近醫院急診' }
      ].forEach(function (s, i) {
        var a = s.a;
        list.push({ id: 'simf' + i, patientKey: 'SIM0001|sim', mrn: 'SIM0001', name: '模擬病人甲', clinicDate: '', simulated: true, seed: true,
          dischargeDate: dc, reportDate: d(s.off), answers: a, note: s.note || '', alerts: alerts(a),
          status: i === 2 ? '未處理' : '已結案', createdAt: new Date(d(s.off) + 'T20:00:00').toISOString() });
      });
      save(list);
    }
  };

  /* ───────── 病人端 ───────── */
  var $ = function (id) { return document.getElementById(id); };
  if (!$('fuCard')) return;
  var Store = window.ERAS_STORE;
  function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function today() { var x = new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function lastDischarge(p) { var r = F.forPatient(p.key).filter(function (x) { return x.dischargeDate; }).pop(); return r ? r.dischargeDate : ''; }

  function renderCard() {
    var p = Store.current(); if (!p) return;
    var rs = F.forPatient(p.key), last = rs[rs.length - 1];
    $('fuStatus').textContent = last ? '已回報 ' + rs.length + ' 次，最近一次：' + last.reportDate + (last.dischargeDate ? '（出院後第 ' + dayDiff(last.dischargeDate, last.reportDate) + ' 天）' : '') + '。'
      : '出院回家後，請依個管師指示回報恢復情形（約 1 分鐘）。';
  }
  function build() {
    var f = $('fuForm'); f.innerHTML = '';
    var p = Store.current();
    var row = mk('div', 'ask-row');
    [['fuDc', '出院日期', lastDischarge(p)], ['fuDate', '回報日期', today()]].forEach(function (x) {
      var w = mk('div', 'field'); var l = mk('label', '', x[1]); l.htmlFor = x[0]; var i = mk('input'); i.type = 'date'; i.id = x[0]; i.value = x[2];
      w.appendChild(l); w.appendChild(i); row.appendChild(w);
    });
    f.appendChild(row);
    Q.forEach(function (q, n) {
      var fs = mk('fieldset', 'sv-q'); fs.id = 'fuq_' + q.id;
      fs.appendChild(mk('legend', '', (n + 1) + '. ' + q.text));
      if (q.type === 'scale') {
        var sc = mk('div', 'sv-scale fu-scale');
        for (var v = 0; v <= 10; v++) {
          var l = mk('label'); var r = mk('input'); r.type = 'radio'; r.name = 'fu_' + q.id; r.value = v;
          l.appendChild(r); l.appendChild(mk('b', '', String(v))); sc.appendChild(l);
        }
        fs.appendChild(sc);
      } else {
        var box = mk('div', 'sv-who fu-opts');
        q.options.forEach(function (o) {
          var l = mk('label'); var r = mk('input'); r.type = q.multi ? 'checkbox' : 'radio'; r.name = 'fu_' + q.id; r.value = o;
          l.appendChild(r); l.appendChild(document.createTextNode(' ' + o)); box.appendChild(l);
        });
        fs.appendChild(box);
      }
      f.appendChild(fs);
    });
    var cm = mk('div', 'field'); var cl = mk('label', '', '其他想告訴醫療團隊的事（就醫的醫院、日期也可以寫在這裡）'); cl.htmlFor = 'fuNote';
    var ta = mk('textarea'); ta.id = 'fuNote'; ta.rows = 2; ta.maxLength = 300; cm.appendChild(cl); cm.appendChild(ta); f.appendChild(cm);
  }
  function open() {
    if (window.ERAS_APP && window.ERAS_APP.stopMedia) window.ERAS_APP.stopMedia();
    build(); $('fuErr').textContent = '';
    $('fuFormWrap').classList.remove('hidden'); $('fuDone').classList.add('hidden');
    $('fuOverlay').classList.remove('hidden'); $('fuOverlay').querySelector('.ask-box').scrollTop = 0;
  }
  function close() { $('fuOverlay').classList.add('hidden'); renderCard(); }
  $('fuForm') && $('fuForm').addEventListener('change', function (e) {
    var fs = e.target.closest('.sv-q'); if (fs) fs.classList.remove('sv-miss');
    if (e.target.name === 'fu_visit' && e.target.checked) {   // 「沒有」與其他選項互斥
      document.querySelectorAll('input[name=fu_visit]').forEach(function (c) { if (c !== e.target && (e.target.value === '沒有' || c.value === '沒有')) c.checked = false; });
    }
  });
  $('btnFollowup').addEventListener('click', open);
  $('fuClose').addEventListener('click', close);
  $('fuDoneClose').addEventListener('click', close);
  $('fuSubmit').addEventListener('click', function () {
    var p = Store.current(); if (!p) return;
    var a = {}, bad = [];
    Q.forEach(function (q) {
      var cs = document.querySelectorAll('input[name=fu_' + q.id + ']:checked');
      var ok = cs.length > 0; document.getElementById('fuq_' + q.id).classList.toggle('sv-miss', !ok);
      if (!ok) { bad.push(q.id); return; }
      a[q.id] = q.multi ? Array.prototype.map.call(cs, function (c) { return c.value; }) : (q.type === 'scale' ? Number(cs[0].value) : cs[0].value);
    });
    var dc = $('fuDc').value, rd = $('fuDate').value;
    if (!rd) bad.push('date');
    if (dc && rd && dayDiff(dc, rd) < 0) { $('fuErr').textContent = '回報日期不能早於出院日期。'; return; }
    if (bad.length) { $('fuErr').textContent = '還有 ' + bad.length + ' 題沒有回答，請看紅框。'; var m = document.querySelector('#fuForm .sv-miss'); if (m) m.scrollIntoView({ block: 'center' }); return; }
    var rec = F.add(p, { dischargeDate: dc, reportDate: rd, answers: a, note: $('fuNote').value.trim() });
    if (!rec) { $('fuErr').textContent = '儲存失敗，請稍後再試。'; return; }
    var box = $('fuAlert');
    if (rec.alerts.length) {
      box.className = 'ask-urgent';
      box.textContent = '您回報的情形（' + rec.alerts.join('、') + '）需要注意，請盡快聯絡個管師或回診。若突然胸痛、呼吸喘，請立即撥打 119。';
    } else { box.className = 'ask-ok'; box.textContent = '謝謝您的回報，請繼續依醫療團隊的指示照顧自己。'; }
    $('fuFormWrap').classList.add('hidden'); $('fuDone').classList.remove('hidden');
  });
  window.ERAS_FOLLOWUP.renderCard = renderCard;
  renderCard();
})();
