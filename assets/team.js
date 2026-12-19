/* ERAS 團隊登入：職類密碼、病歷號查詢、照護項目紀錄與執行時間 */
(function () {
  var ROLES = window.ERAS_ROLES, PHASES = window.ERAS_PHASES;
  var NODES = window.ERAS_NODES, ORDER = window.ERAS_ORDER;
  var Store = window.ERAS_STORE, CFG = window.ERAS_CONFIG;
  var $ = function (id) { return document.getElementById(id); };
  var CARE_KEY = 'eras_crs_care_records_v1', ROLE_KEY = 'eras_crs_team_role';
  var MAINS = ORDER.filter(function (k) { return NODES[k].main; });

  var state = { role: null, mrn: null };

  /* ───────── 儲存 ───────── */
  function loadCare() { try { return JSON.parse(localStorage.getItem(CARE_KEY)) || []; } catch (e) { return []; } }
  function saveCare(list) { try { localStorage.setItem(CARE_KEY, JSON.stringify(list)); } catch (e) {} if (window.ERAS_CLOUD && window.ERAS_CLOUD.enabled) window.ERAS_CLOUD.sync(); }
  function roleById(id) {
    if (id === 'patient') return { id: 'patient', name: '病人／家屬（網頁填寫）' };
    return ROLES.filter(function (r) { return r.id === id; })[0];
  }
  function itemById(id) {
    var L = window.ERAS_CARE_LIST;
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function localNow() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function showLocal(s) { return s ? s.replace('T', ' ').replace(/-/g, '/') : ''; }
  function showIso(iso) { if (!iso) return ''; var d = new Date(iso); return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function td(text, cls) { var c = document.createElement('td'); c.textContent = text; if (cls) c.className = cls; return c; }
  function sid() { try { return sessionStorage; } catch (e) { return null; } }

  /* ───────── 登入 ───────── */
  ROLES.forEach(function (r) {
    var o = document.createElement('option'); o.value = r.id; o.textContent = r.name; $('role').appendChild(o);
  });
  var Cloud = window.ERAS_CLOUD;
  function withAdmin(r, admin) { var o = {}; for (var k in r) o[k] = r[k]; o.admin = !!admin; return o; }
  $('pinForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var r = roleById($('role').value);
    /* 已設定後台網址：密碼由後台比對（程式碼中不存密碼） */
    if (Cloud && Cloud.enabled) {
      var pin = $('pin').value, btn = this.querySelector('button[type=submit]');
      if (!r || !pin) { $('pinErr').textContent = '請選擇職類並輸入密碼。'; return; }
      btn.disabled = true; $('pinErr').textContent = '驗證中…';
      Cloud.auth(r.id, pin).then(function (res) {
        btn.disabled = false;
        if (!res || !res.ok) { $('pinErr').textContent = (res && res.msg) || '密碼與職類不符，請再確認。'; return; }
        $('pinErr').textContent = ''; $('pin').value = '';
        var ss = sid(); if (ss) { ss.setItem(ROLE_KEY, r.id); ss.setItem(ROLE_KEY + '_adm', res.admin ? '1' : ''); }
        enter(withAdmin(r, res.admin));
        Cloud.sync();
        if (res.mustChange) openMyPin(true, pin);
      }).catch(function () { btn.disabled = false; $('pinErr').textContent = '無法連線到後台，請確認網路後再試。'; });
      return;
    }
    $('pinErr').textContent = '尚未設定後台網址（store.js 的 cloudUrl），無法登入。';
  });
  /* 自己修改密碼（任何職類登入後都可改；用初次密碼登入時強制先改） */
  var myPinForced = false;
  function openMyPin(forced, oldPin) {
    myPinForced = !!forced;
    $('pinOld').value = oldPin || ''; $('pinNew').value = ''; $('pinNew2').value = ''; $('myPinErr').textContent = '';
    $('myPinSub').textContent = forced ? '您使用的是初次登入密碼，請先設定自己的新密碼（6～12 位數字）才能繼續使用。' : '請輸入目前密碼，再設定新的密碼（6～12 位數字）';
    $('myPinCancel').classList.toggle('hidden', !!forced);
    $('myPinOverlay').classList.remove('hidden');
    (oldPin ? $('pinNew') : $('pinOld')).focus();
  }
  $('btnMyPin').addEventListener('click', function () {
    if (!(Cloud && Cloud.enabled && Cloud.who())) { alert('請先登入。'); return; }
    openMyPin(false);
  });
  $('myPinCancel').addEventListener('click', function () { if (!myPinForced) $('myPinOverlay').classList.add('hidden'); });
  $('myPinForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var o = $('pinOld').value, n = $('pinNew').value, n2 = $('pinNew2').value, btn = this.querySelector('button[type=submit]');
    if (!o) { $('myPinErr').textContent = '請輸入目前密碼。'; return; }
    if (!/^\d{6,12}$/.test(n)) { $('myPinErr').textContent = '新密碼需為 6～12 位數字。'; return; }
    if (n !== n2) { $('myPinErr').textContent = '兩次輸入的新密碼不一樣。'; return; }
    btn.disabled = true; $('myPinErr').textContent = '處理中…';
    Cloud.changePin(o, n).then(function (res) {
      btn.disabled = false;
      if (!res || !res.ok) { $('myPinErr').textContent = (res && res.msg) || '修改失敗，請再試一次。'; return; }
      myPinForced = false; $('myPinOverlay').classList.add('hidden');
      alert('密碼已修改，下次請用新密碼登入。');
    }).catch(function () { btn.disabled = false; $('myPinErr').textContent = '無法連線到後台，請確認網路後再試。'; });
  });
  $('btnTeamLogout').addEventListener('click', function () {
    $('myPinOverlay').classList.add('hidden'); myPinForced = false;
    var ss = sid(); if (ss) { ss.removeItem(ROLE_KEY); ss.removeItem(ROLE_KEY + '_adm'); }
    if (Cloud) Cloud.signOut();
    state.role = null; state.mrn = null;
    if (window.ERAS_NOTICES) window.ERAS_NOTICES.refresh();
    $('careMrn').value = ''; $('careBody').classList.add('hidden'); $('careEmpty').classList.remove('hidden');
    $('pinOverlay').classList.remove('hidden');
  });

  function enter(r) {
    state.role = r;
    $('pinOverlay').classList.add('hidden');
    $('whoRole').textContent = '目前職類：' + r.name;
    document.querySelectorAll('.tab.adm').forEach(function (t) { t.classList.toggle('hidden', !r.admin || t.classList.contains('off') || (t.classList.contains('cloud') && !(Cloud && Cloud.enabled))); });
    var careTab = document.querySelector('.tab[data-tab=care]');
    if (careTab) careTab.click();
    if (CFG.demo) seedCare();
    if (window.ERAS_NOTICES) { if (CFG.demo) window.ERAS_NOTICES.seed(); window.ERAS_NOTICES.refresh(); }
    if (state.mrn) renderPatient();
    if (r.admin && window.ERAS_ADMIN_REFRESH) window.ERAS_ADMIN_REFRESH();
    if (r.admin && window.ERAS_QADMIN) window.ERAS_QADMIN.refresh();
    if (r.admin && window.ERAS_SADMIN) window.ERAS_SADMIN.refresh();
    if (r.admin && window.ERAS_APADMIN) window.ERAS_APADMIN.refresh();
    if (r.admin && window.ERAS_RESEARCH) window.ERAS_RESEARCH.refresh();
    if (r.admin && window.ERAS_ACCOUNTS) window.ERAS_ACCOUNTS.refresh();
    setTimeout(function () { $('careMrn').focus(); }, 50);
  }

  /* ───────── 病歷號查詢 ───────── */
  $('mrnForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = $('careMrn').value.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,20}$/.test(m)) { $('mrnErr').textContent = '請輸入正確的病歷號（英文字母或數字）。'; return; }
    $('mrnErr').textContent = '';
    state.mrn = m;
    renderPatient();
  });

  function renderPatient() {
    $('careEmpty').classList.add('hidden');
    $('careBody').classList.remove('hidden');
    var visits = Store.listPatients().filter(function (p) { return p.mrn === state.mrn; });
    var card = $('ptCard'); card.innerHTML = '';
    var h = document.createElement('div'); h.className = 'pt-main';
    var name = visits.length ? visits[0].name : '（尚無衛教觀看資料）';
    h.innerHTML = '<span class="pt-mrn"></span><span class="pt-name"></span>';
    h.firstChild.textContent = '病歷號 ' + state.mrn;
    h.lastChild.textContent = name + (visits.some(function (v) { return v.simulated; }) ? '［模擬］' : '');
    card.appendChild(h);
    var info = document.createElement('div'); info.className = 'pt-info';
    if (visits.length) {
      var seen = {}, fin = {}, total = 0;
      visits.forEach(function (v) {
        total += Store.totalSeconds(v);
        MAINS.forEach(function (k) { if (v.nodes[k] && v.nodes[k].views > 0) seen[k] = 1; if (v.nodes[k] && v.nodes[k].done) fin[k] = 1; });
      });
      info.textContent = '門診日期 ' + visits.map(function (v) { return v.clinicDate; }).join('、') +
        '｜衛教主要項目已看 ' + Object.keys(seen).length + '、已完成（影片＋自我檢核）' + Object.keys(fin).length + ' / ' + MAINS.length +
        '｜總觀看時間 ' + Math.round(total / 60) + ' 分鐘';
    } else info.textContent = '這台裝置上沒有此病歷號的衛教觀看紀錄。';
    card.appendChild(info);
    profEditor(card);
    $('careHead').textContent = state.role.name + '｜ERAS 個案照護執行項目';
    var sc = $('careScopeWrap'); if (sc) sc.classList.toggle('hidden', !!state.role.admin);
    renderItems();
    renderTimeline();
    if (window.ERAS_TEACHBACK && window.ERAS_TEACHBACK.render) window.ERAS_TEACHBACK.render(state.mrn, !!state.role.admin);
  }

  /* ───────── 病人表頭資料（主責醫院格式執行項目清單用） ───────── */
  var PROF_KEY = 'eras_crs_pt_profile_v1';
  function loadProf() { try { return JSON.parse(localStorage.getItem(PROF_KEY)) || {}; } catch (e) { return {}; } }
  function op1Of(m) { return latestByItem(loadCare().filter(function (x) { return x.mrn === m && x.item === 'op1'; })).op1; }
  function profOf(m) {
    var p = loadProf()[m] || {}, o = {}; for (var k in p) o[k] = p[k];
    var op1 = op1Of(m), site = op1 && op1.fields && op1.fields.site;
    if (site && !o.nhiCode && !o.procName) { var i = site.indexOf(' '); o.nhiCode = i > 0 ? site.slice(0, i) : site; o.procName = i > 0 ? site.slice(i + 1) : ''; }
    return o;
  }
  function clinicOf(m) { var v = Store.listPatients().filter(function (x) { return x.mrn === m; })[0]; return v ? v.clinicDate : ''; }
  /* 主責醫院總表（Excel）欄位：可收合；空白的時間點匯出時自動帶入對應照護項目的第一次執行時間 */
  function masterFields(f, x) {
    var d = document.createElement('details'); d.className = 'prof-x';
    var sm = document.createElement('summary'); sm.textContent = '主責醫院總表欄位（Excel 匯出用，點開填寫）'; d.appendChild(sm);
    var g = document.createElement('div'); g.className = 'prof-x-grid'; d.appendChild(g);
    var get = {};
    function lab(t, el, hint) {
      var l = document.createElement('label'); l.textContent = t; l.appendChild(el);
      if (hint) { var h = document.createElement('small'); h.className = 'x-hint'; h.textContent = hint; l.appendChild(h); }
      g.appendChild(l); return el;
    }
    function head(t) { var h = document.createElement('div'); h.className = 'prof-sub'; h.textContent = t; g.appendChild(h); }
    function sel(list, val) {
      var e = document.createElement('select'); e.className = 'select';
      list.forEach(function (o) { var op = document.createElement('option'); op.value = o; op.textContent = o === '' ? '—' : o; e.appendChild(op); });
      e.value = val == null ? '' : String(val); return e;
    }
    function txt(type, val, ph, extra) { var e = document.createElement('input'); e.type = type; e.value = val == null ? '' : val; if (ph) e.placeholder = ph; for (var k in extra || {}) e[k] = extra[k]; return e; }
    function F(k, t, el, hint) { get[k] = lab(t, el, hint); }
    var R = function (n) { var a = ['']; for (var i = 0; i <= n; i++) a.push(String(i)); return a; };
    head('病人與手術');
    F('asa', 'ASA 麻醉風險分級', sel(['', 'I', 'II', 'III', 'IV', 'V', 'VI'], x.asa), '空白時用門診第 11 項麻醉訪視填的 ASA');
    F('cci', '查爾森共病指數（CCI）', txt('number', x.cci, '0～99', { min: 0, max: 99, step: 1 }));
    F('opStart', '手術開始時間', txt('datetime-local', x.opStart));
    F('opEnd', '手術結束時間', txt('datetime-local', x.opEnd));
    F('icu', 'ICU 照護天數', txt('number', x.icu, '', { min: 0, max: 365, step: 1 }));
    F('kind', '案件類別', sel(['ERAS案件', '背景案件'], x.kind || 'ERAS案件'));
    var CLS = ['', 'R', 'I', 'C', 'O', 'S', 'RA', 'A', 'U'], GR = ['', 'I', 'II', 'IIIa', 'IIIb', 'IVa', 'IVb', 'V'];
    function cxBlock(key, title) {
      head(title);
      F(key, '有無術後併發症', sel(['', '無', '有'], x[key]), '選「無」會在總表填 N/A；選「有」再填下面兩筆');
      var slots = x[key + 'S'] || [];
      get[key + 'S'] = [0, 1].map(function (i) {
        var s = slots[i] || {}, n = i ? '次嚴重' : '最嚴重';
        return { code: lab(n + '：併發症代碼', txt('text', s.code, '', { maxLength: 20 })),
          cls: lab(n + '：分類（R/I/C/O/S/RA/A/U）', sel(CLS, s.cls)), grade: lab(n + '：嚴重度（Clavien-Dindo）', sel(GR, s.grade)) };
      });
    }
    cxBlock('cxIn', '住院期間併發症');
    cxBlock('cxOut', '出院 30 天內併發症');
    head('結果面指標時間點');
    F('foley', '尿管拔除時間', txt('datetime-local', x.foley));
    F('reop', '住院期間再次手術時間', txt('datetime-local', x.reop), '沒有就留空');
    F('drain', '最後一根引流管拔除時間', txt('datetime-local', x.drain), '未使用請留空');
    F('clear', '術前最後飲用澄清液時間', txt('datetime-local', x.clear));
    F('vas', '術後第一次下床疼痛指數（VAS 0～10）', sel(R(10), x.vas));
    F('ponv', '術後病房噁心嘔吐（0 無／1 有不需治療／2 需治療）', sel(['', '0', '1', '2'], x.ponv));
    F('enrol', '個管師收案時間', txt('datetime-local', x.enrol), '空白時用門診第 2 項（個管師教育與諮詢）第一次執行時間');
    F('lastCall', '出院後最後連絡病人時間', txt('datetime-local', x.lastCall));
    F('diet1', '營養師初次評估時間', txt('datetime-local', x.diet1), '空白時用門診第 6 項（營養諮詢）第一次執行時間');
    F('eat1', '術後第一次經口進食時間', txt('datetime-local', x.eat1));
    F('pt1', '物理治療師初次活動度評估時間', txt('datetime-local', x.pt1), '空白時用門診第 5 項（復健諮詢）第一次執行時間');
    F('amb1', '術後第一次離床時間', txt('datetime-local', x.amb1), '空白時用手術後第 9 項（24 小時內離床）第一次執行時間');
    F('re30op', '出院 30 天內再次手術時間', txt('datetime-local', x.re30op), '空白時用出院追蹤第 4 項填的日期');
    F('re30adm', '出院 30 天內再次住院時間', txt('datetime-local', x.re30adm), '空白時用出院追蹤第 3 項填的日期');
    F('re30er', '出院 30 天內再次入急診時間', txt('datetime-local', x.re30er), '空白時用出院追蹤第 5 項填的日期');
    f.appendChild(d);
    var fn = function () {
      var o = {};
      Object.keys(get).forEach(function (k) {
        if (Array.isArray(get[k])) o[k] = get[k].map(function (s) { return { code: s.code.value.trim(), cls: s.cls.value, grade: s.grade.value }; });
        else o[k] = String(get[k].value || '').trim();
      });
      return o;
    };
    fn.kindEl = get.kind;
    return fn;
  }
  /* 案件號自動編號：背景案件 KCGMH_CRS-0001～0010（取最小未用號），ERAS 正式收案從 KCGMH_CRS-0011 起依序遞增 */
  var CASE_PREFIX = 'KCGMH_CRS-', BG_MAX = 10;
  function caseNumOf(s) { var m = /(\d+)\s*$/.exec(String(s || '')); return m ? parseInt(m[1], 10) : null; }
  function fmtCase(n) { return CASE_PREFIX + ('000' + n).slice(-4); }
  function usedCaseNums(exceptMrn) {
    var all = loadProf(), u = {};
    Object.keys(all).forEach(function (m) { if (m !== exceptMrn) { var n = caseNumOf(all[m] && all[m].caseNo); if (n != null) u[n] = m; } });
    return u;
  }
  function nextCaseNo(kind, exceptMrn) {
    var u = usedCaseNums(exceptMrn), n;
    if (kind === '背景案件') { for (n = 1; n <= BG_MAX; n++) if (!u[n]) return fmtCase(n); return ''; }
    n = BG_MAX; Object.keys(u).forEach(function (k) { if (+k > n) n = +k; });
    return fmtCase(n + 1);
  }
  window.ERAS_CASENO = { next: nextCaseNo, num: caseNumOf, fmt: fmtCase, BG_MAX: BG_MAX };
  function profEditor(card) {
    var p = profOf(state.mrn), saved = loadProf()[state.mrn];
    var f = document.createElement('div'); f.className = 'prof-edit';
    var sub = document.createElement('div'); sub.className = 'prof-sub'; sub.textContent = '主責醫院執行項目清單表頭'; f.appendChild(sub);
    function fld(label, el) { var l = document.createElement('label'); l.textContent = label; l.appendChild(el); f.appendChild(l); return el; }
    function inp(type, val, ph, max) { var e = document.createElement('input'); e.type = type; e.value = val || ''; if (ph) e.placeholder = ph; if (max) e.maxLength = max; return e; }
    var cno = fld('案件號', inp('text', p.caseNo, '自動編號', 30)), dob = fld('出生年月日', inp('date', p.dob));
    var sex = document.createElement('select'); sex.className = 'select';
    ['', '男', '女'].forEach(function (x) { var o = document.createElement('option'); o.value = x; o.textContent = x || '—'; sex.appendChild(o); });
    sex.value = p.sex || ''; fld('性別', sex);
    var adm = fld('入院日期', inp('date', p.admDate)), sd = fld('手術日期', inp('date', p.surgDate)), dcd = fld('出院日期', inp('date', p.dcDate));
    /* 術式名稱：下拉選單＝計畫 陸、二、(四) 大腸直腸重大手術診療項目（care_items.js ERAS_SURGERY_CODES）；選了自動帶入健保碼 */
    var OTHER = '其他（自行輸入）';
    var sel = document.createElement('select'); sel.className = 'select';
    var codeOf = {};
    [''].concat(window.ERAS_SURGERY_CODES || []).forEach(function (x) {
      var o = document.createElement('option'), i = x.indexOf(' ');
      o.value = i > 0 ? x.slice(i + 1) : x; o.textContent = x || '— 請選擇 —'; if (i > 0) codeOf[o.value] = x.slice(0, i);
      sel.appendChild(o);
    });
    var oo = document.createElement('option'); oo.value = OTHER; oo.textContent = OTHER; sel.appendChild(oo);
    var known = !p.procName || codeOf.hasOwnProperty(p.procName);
    sel.value = known ? (p.procName || '') : OTHER;
    fld('術式名稱', sel);
    var procOther = fld('其他術式名稱', inp('text', known ? '' : p.procName, '', 80));
    procOther.parentNode.classList.toggle('hidden', sel.value !== OTHER);
    var nhi = fld('手術健保碼', inp('text', p.nhiCode, '例：73045B', 12));
    sel.addEventListener('change', function () {
      procOther.parentNode.classList.toggle('hidden', sel.value !== OTHER);
      if (codeOf[sel.value]) nhi.value = codeOf[sel.value];
    });
    var proc = { get value() { return sel.value === OTHER ? procOther.value : sel.value; } };
    var xGet = masterFields(f, p.x || {});
    /* 案件號尚未儲存過：自動帶入下一個號碼（按「儲存表頭資料」才正式占用）；改案件類別時重算 */
    var autoNo = !p.caseNo;
    function fillNo() { if (autoNo) cno.value = nextCaseNo(xGet.kindEl.value, state.mrn); }
    fillNo();
    cno.addEventListener('input', function () { autoNo = false; });
    xGet.kindEl.addEventListener('change', fillNo);
    var cnoHint = document.createElement('small'); cnoHint.className = 'x-hint';
    cnoHint.textContent = autoNo ? '已自動帶入（背景個案 0001～0010；正式收案 0011 起），按「儲存表頭資料」後確定' : '';
    cno.parentNode.appendChild(cnoHint);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = '儲存表頭資料';
    var m = document.createElement('span'); m.className = 'cd-st';
    m.textContent = saved && saved.at ? '最後更新：' + ((roleById(saved.by) || { name: saved.by }).name) + ' ' + showIso(saved.at) : '健保碼與術式未填時，自動帶入門診第 1 項選的術式';
    b.addEventListener('click', function () {
      var kind = xGet.kindEl.value, no = cno.value.trim(), n = caseNumOf(no);
      if (!no) { no = nextCaseNo(kind, state.mrn); if (!no) { alert('背景個案編號 0001～0010 已用完，請手動輸入案件號。'); return; } cno.value = no; n = caseNumOf(no); }
      var dup = n != null && usedCaseNums(state.mrn)[n];
      if (dup && !confirm('案件號 ' + fmtCase(n) + ' 已經用在病歷號 ' + dup + '，確定仍要儲存嗎？')) return;
      if (n != null && kind === '背景案件' && n > BG_MAX && !confirm('背景個案的案件號應在 0001～0010，目前是 ' + fmtCase(n) + '，確定仍要儲存嗎？')) return;
      if (n != null && kind !== '背景案件' && n <= BG_MAX && !confirm('0001～0010 保留給背景個案，正式收案應從 0011 起，確定仍要儲存嗎？')) return;
      var all = loadProf();
      all[state.mrn] = { caseNo: no, dob: dob.value, sex: sex.value, admDate: adm.value, surgDate: sd.value, dcDate: dcd.value,
        nhiCode: nhi.value.trim(), procName: proc.value.trim(), x: xGet(), by: state.role.id, at: new Date().toISOString() };
      try { localStorage.setItem(PROF_KEY, JSON.stringify(all)); } catch (e) {}
      if (Cloud && Cloud.enabled) Cloud.sync();
      renderPatient();
    });
    f.appendChild(b); f.appendChild(m);
    card.appendChild(f);
  }

  /* ───────── 匯出：主責醫院格式（列印／PDF、Word）、Excel（CSV） ───────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function allMrns() {
    var s = {};
    Store.listPatients().forEach(function (p) { if (p.mrn) s[p.mrn] = 1; });
    loadCare().forEach(function (r) { if (r.mrn) s[r.mrn] = 1; });
    Object.keys(loadProf()).forEach(function (m) { s[m] = 1; });
    return Object.keys(s).sort();
  }
  function jrsOf(m) {
    var p = profOf(m), last = latestByItem(loadCare().filter(function (x) { return x.mrn === m; }));
    return window.ERAS_JRS.sheet({ caseNo: p.caseNo, dob: p.dob, sex: p.sex, clinicDate: clinicOf(m), nhiCode: p.nhiCode,
      admDate: p.admDate, procName: p.procName, surgDate: p.surgDate, dcDate: p.dcDate }, last, CFG);
  }
  function jrsPrint(ms, title) {
    var w = window.open('', '_blank');
    if (!w) { alert('瀏覽器擋住了新視窗，請允許此網站開啟彈出視窗後再按一次。'); return; }
    w.document.open();
    w.document.write('<!doctype html><html lang="zh-TW"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' + window.ERAS_JRS.CSS +
      '</style></head><body><div class="btns"><button onclick="window.print()">列印／另存 PDF</button></div>' +
      ms.map(function (m) { return jrsOf(m).html; }).join('') + '<script>setTimeout(function(){window.print()},300)<\/script></body></html>');
    w.document.close();
  }
  function download(blob, fname) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function jrsWord(ms, fname) {
    var h = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="utf-8"><title>ERAS 個案照護執行項目清單</title><style>' + window.ERAS_JRS.CSS +
      '@page WordSection1{size:595.3pt 841.9pt;margin:42pt 21pt 42pt 21pt}div.WordSection1{page:WordSection1}.jrs{page-break-after:always}</style></head>' +
      '<body><div class="WordSection1">' + ms.map(function (m) { return jrsOf(m).html; }).join('') + '</div></body></html>';
    download(new Blob(['\ufeff' + h], { type: 'application/msword' }), fname);
  }
  function csvRows(ms) {
    var out = [['病歷號', '案件號', '手術日期', '清單執行率', '是否達 60%', '階段', '照護項目', '狀態', '執行時間', '紀錄職類', '內容', '紀錄筆數']];
    ms.forEach(function (m) {
      var p = profOf(m), R = rateOf(m), recs = loadCare().filter(function (x) { return x.mrn === m; }), last = latestByItem(recs);
      var rate = (Math.round(R.rate * 1000) / 10) + '%', ok = R.rate >= TH ? '已達' : '未達';
      LIST.forEach(function (it) {
        var r = last[it.id], n = recs.filter(function (x) { return x.item === it.id; }).length;
        out.push([m, p.caseNo || '', p.surgDate || '', rate, ok, it.phase, it.label, !r ? '未紀錄' : (isDone(r) ? '已執行' : '未執行／未達成'),
          r ? showLocal(r.execAt) : '', r ? (roleById(r.role) || { name: r.role }).name : '', r ? r.value : '', n]);
      });
    });
    return out;
  }
  function downloadCsv(out, fname) {
    var csv = '\ufeff' + out.map(function (row) { return row.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), fname);
  }
  function fileTag(m) { return (profOf(m).caseNo || m).replace(/[\\/:*?"<>|]/g, '_'); }
  function today() { return localNow().slice(0, 10); }
  function needAll(fn) { return function () { var ms = allMrns(); if (!ms.length) { alert('目前沒有任何病人資料。'); return; } fn(ms); }; }
  function masterXlsx(ms, fname) {
    if (!window.ERAS_MASTER) { alert('Excel 匯出元件未載入，請重新整理頁面。'); return; }
    var rows = ms.map(function (m) {
      var recs = loadCare().filter(function (x) { return x.mrn === m; });
      return { mrn: m, p: profOf(m), recs: recs, last: latestByItem(recs), clinicDate: clinicOf(m) };
    });
    var bt = this; if (bt && bt.disabled !== undefined) { bt.disabled = true; var t0 = bt.textContent; bt.textContent = '產生中…'; }
    window.ERAS_MASTER.build(rows).then(function (r) {
      download(new Blob([r.buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fname);
      var auto = r.rows.filter(function (x) { return x.autoId; }).map(function (x) { return x.mrn + '→KCGMH_CRS-' + ('000' + x.idNum).slice(-4); });
      var msg = [];
      if (auto.length) msg.push('下列病人尚未填「案件號」，這次先自動編號（請到病人表頭補填，之後才不會變動）：\n' + auto.join('\n'));
      if (r.overflow) msg.push('範本的公式只到第 98 列，超過的 ' + r.overflow + ' 位病人沒有自動計算指標，請分批匯出。');
      if (msg.length) alert(msg.join('\n\n'));
    }).catch(function (e) { alert('Excel 匯出失敗：' + (e && e.message || e)); })
      .then(function () { if (bt && bt.disabled !== undefined) { bt.disabled = false; bt.textContent = t0; } });
  }
  $('btnXlsxPt').addEventListener('click', function () { if (state.mrn) masterXlsx.call(this, [state.mrn], '主責醫院總表_' + fileTag(state.mrn) + '_' + today() + '.xlsx'); });
  $('btnXlsxAll').addEventListener('click', function () { var bt = this; needAll(function (ms) { masterXlsx.call(bt, ms, '主責醫院總表_大腸直腸_' + ms.length + '位_' + today() + '.xlsx'); })(); });
  $('btnJrsPt').addEventListener('click', function () { if (state.mrn) jrsPrint([state.mrn], 'ERAS 執行項目清單_' + fileTag(state.mrn)); });
  $('btnJrsDocPt').addEventListener('click', function () { if (state.mrn) jrsWord([state.mrn], 'ERAS執行項目清單_' + fileTag(state.mrn) + '.doc'); });
  $('btnCsvPt').addEventListener('click', function () { if (state.mrn) downloadCsv(csvRows([state.mrn]), 'ERAS執行項目清單_' + state.mrn + '_' + today() + '.csv'); });
  $('btnJrsAll').addEventListener('click', needAll(function (ms) { jrsPrint(ms, 'ERAS 執行項目清單_主責醫院格式_' + ms.length + '位'); }));
  $('btnJrsDocAll').addEventListener('click', needAll(function (ms) { jrsWord(ms, 'ERAS執行項目清單_主責醫院格式_' + ms.length + '位_' + today() + '.doc'); }));
  $('btnCsvAll').addEventListener('click', needAll(function (ms) { downloadCsv(csvRows(ms), 'ERAS執行項目清單_全部' + ms.length + '位_' + today() + '.csv'); }));

  /* ───────── 照護項目（健保 ERAS 執行項目清單） ───────── */
  var LIST = window.ERAS_CARE_LIST, TH = window.ERAS_PAY_THRESHOLD || 0.6;
  function isDone(r) { return r.status ? r.status === 'done' : !/^未/.test(r.value || ''); }
  function latestByItem(recs) {
    var m = {};
    recs.forEach(function (r) {
      var o = m[r.item];
      if (!o || r.execAt > o.execAt || (r.execAt === o.execAt && r.recordedAt > o.recordedAt)) m[r.item] = r;
    });
    return m;
  }
  function rateOf(mrn) {
    var last = latestByItem(loadCare().filter(function (x) { return x.mrn === mrn; }));
    var by = {}, done = 0, rec = 0;
    PHASES.forEach(function (p) { by[p] = { n: 0, d: 0 }; });
    LIST.forEach(function (it) {
      by[it.phase].n++;
      var r = last[it.id];
      if (r) { rec++; if (isDone(r)) { done++; by[it.phase].d++; } }
    });
    return { done: done, recorded: rec, total: LIST.length, rate: done / LIST.length, by: by };
  }
  function roleNames(it) { return it.roles.map(function (id) { return (roleById(id) || { name: id }).name; }).join('、'); }

  function renderRate() {
    var box = $('careRate'); if (!box) return;
    var R = rateOf(state.mrn), pct = Math.round(R.rate * 1000) / 10;
    box.innerHTML = '';
    var h = document.createElement('div'); h.className = 'rate-main';
    var v = document.createElement('span'); v.className = 'rate-v'; v.textContent = pct + '%';
    var l = document.createElement('span'); l.className = 'rate-l';
    l.textContent = 'ERAS 執行項目清單執行率｜已執行 ' + R.done + ' / ' + R.total + ' 項（已紀錄 ' + R.recorded + ' 項）';
    var b = document.createElement('span'); b.className = 'pill ' + (R.rate >= TH ? 'ok' : 'pend');
    b.textContent = R.rate >= TH ? '已達支付規範 60%' : '未達 60%';
    h.appendChild(v); h.appendChild(l); h.appendChild(b); box.appendChild(h);
    var g = document.createElement('div'); g.className = 'rate-phases';
    PHASES.forEach(function (p) {
      var c = document.createElement('div'); c.className = 'rate-ph';
      c.innerHTML = '<b></b><span></span>';
      c.firstChild.textContent = p; c.lastChild.textContent = R.by[p].d + ' / ' + R.by[p].n;
      if (R.by[p].d === R.by[p].n) c.classList.add('full');
      g.appendChild(c);
    });
    box.appendChild(g);
  }

  function renderItems() {
    var box = $('careItems'); box.innerHTML = '';
    var scopeEl = $('careScope'), all = state.role.admin || (scopeEl && scopeEl.checked);
    var records = loadCare().filter(function (x) { return x.mrn === state.mrn; });
    var shown = 0;
    PHASES.forEach(function (ph) {
      var list = LIST.filter(function (it) { return it.phase === ph && (all || it.roles.indexOf(state.role.id) >= 0); });
      if (!list.length) return;
      var g = document.createElement('div'); g.className = 'phase-group';
      var t = document.createElement('div'); t.className = 'phase-title'; t.textContent = '◎' + ph; g.appendChild(t);
      list.forEach(function (it) { shown++; g.appendChild(itemRow(it, records.filter(function (x) { return x.item === it.id; }))); });
      box.appendChild(g);
    });
    if (!shown) { var e = document.createElement('p'); e.className = 'empty'; e.textContent = '此職類沒有暫定負責的項目，可勾選「顯示全部項目」。'; box.appendChild(e); }
    renderRate();
  }

  function fieldInput(f, id) {
    var el;
    if (f.type === 'select') {
      el = document.createElement('select'); el.className = 'select';
      var o0 = document.createElement('option'); o0.value = ''; o0.textContent = '—'; el.appendChild(o0);
      f.options.forEach(function (op) { var o = document.createElement('option'); o.value = op; o.textContent = op; el.appendChild(o); });
    } else {
      el = document.createElement('input');
      el.type = f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text');
      if (f.type === 'number') { el.inputMode = 'decimal'; el.min = f.min; el.max = f.max; el.step = f.step; }
      if (f.type === 'text') el.maxLength = 60;
    }
    el.id = id; return el;
  }

  function summarize(status, opts, fields, it, note) {
    var parts = [];
    if (status === 'done') {
      parts.push('已執行' + (opts.length ? '：' + opts.join('、') : ''));
      it.fields.forEach(function (f) { if (fields[f.k] !== undefined && fields[f.k] !== '') parts.push(f.label + ' ' + fields[f.k] + (f.unit ? ' ' + f.unit : '')); });
    } else parts.push('未執行／未達成');
    if (note) parts.push('說明：' + note);
    return parts.join('；');
  }

  function itemRow(it, recs) {
    var row = document.createElement('div'); row.className = 'care-item';
    var top = document.createElement('div'); top.className = 'ci-top';
    var lab = document.createElement('div'); lab.className = 'ci-label'; lab.textContent = it.label;
    var last = latestByItem(recs)[it.id];
    var st = document.createElement('span');
    st.className = 'pill ' + (!last ? 'pend' : (isDone(last) ? 'ok' : 'warn-pill'));
    st.textContent = !last ? '未紀錄' : (isDone(last) ? '已執行' : '未執行／未達成') + (recs.length > 1 ? '（' + recs.length + ' 筆）' : '');
    lab.appendChild(st);
    var who = document.createElement('span'); who.className = 'ci-role'; who.textContent = '暫定負責：' + roleNames(it);
    top.appendChild(lab); top.appendChild(who);
    row.appendChild(top);

    var form = document.createElement('div'); form.className = 'ci-body';
    var name = 'st_' + it.id;
    var sw = document.createElement('div'); sw.className = 'ci-status';
    [['done', '已執行'], ['not', '未執行／未達成']].forEach(function (x, i) {
      var l = document.createElement('label'); var r = document.createElement('input');
      r.type = 'radio'; r.name = name; r.value = x[0]; if (!i) r.checked = true;
      l.appendChild(r); l.appendChild(document.createTextNode(' ' + x[1])); sw.appendChild(l);
    });
    form.appendChild(sw);
    var optBox = document.createElement('div'); optBox.className = 'ci-opts';
    it.opts.forEach(function (op, i) {
      var l = document.createElement('label'); var c = document.createElement('input');
      c.type = 'checkbox'; c.value = op; c.id = 'co_' + it.id + '_' + i;
      l.appendChild(c); l.appendChild(document.createTextNode(' ' + op)); optBox.appendChild(l);
    });
    form.appendChild(optBox);
    var fBox = document.createElement('div'); fBox.className = 'ci-form';
    var fEls = {};
    it.fields.forEach(function (f) {
      var l = document.createElement('label'); l.className = 'ci-time-label'; l.textContent = f.label;
      var el = fieldInput(f, 'cf_' + it.id + '_' + f.k); l.htmlFor = el.id; fEls[f.k] = el;
      fBox.appendChild(l); fBox.appendChild(el);
      if (f.unit) { var u = document.createElement('span'); u.className = 'ci-unit'; u.textContent = f.unit; fBox.appendChild(u); }
    });
    if (fEls.pname && !fEls.pname.value) {
      var known = Store.listPatients().filter(function (p) { return p.mrn === state.mrn && p.name && p.name !== '測試病人'; })[0];
      if (known) fEls.pname.value = known.name;
    }
    if (it.notify) {
      var nh = document.createElement('p'); nh.className = 'hint'; nh.style.margin = '6px 0 0';
      nh.textContent = '勾選已執行並儲存後，會發出「ERAS 個案收案通知」給各職類（病歷號、姓名、手術部位、手術醫師）。';
      form.appendChild(nh);
    }
    if (fEls.h && fEls.w && fEls.bmi) {
      var calc = function () { var h = Number(fEls.h.value) / 100, w = Number(fEls.w.value); if (h > 0 && w > 0) fEls.bmi.value = (w / (h * h)).toFixed(1); };
      fEls.h.addEventListener('input', calc); fEls.w.addEventListener('input', calc);
    }
    var nl = document.createElement('label'); nl.className = 'ci-time-label'; nl.textContent = '說明';
    var note = document.createElement('input'); note.type = 'text'; note.maxLength = 100; note.id = 'cn_' + it.id; note.placeholder = '未執行時必填';
    nl.htmlFor = note.id;
    var tl = document.createElement('label'); tl.className = 'ci-time-label'; tl.textContent = '執行時間';
    var time = document.createElement('input'); time.type = 'datetime-local'; time.value = localNow(); time.id = 'ct_' + it.id;
    tl.htmlFor = time.id;
    var save = document.createElement('button'); save.type = 'button'; save.className = 'btn'; save.textContent = '儲存';
    var msg = document.createElement('span'); msg.className = 'err';
    fBox.appendChild(nl); fBox.appendChild(note); fBox.appendChild(tl); fBox.appendChild(time); fBox.appendChild(save); fBox.appendChild(msg);
    form.appendChild(fBox);
    var sync = function () {
      var done = form.querySelector('input[name=' + name + ']:checked').value === 'done';
      optBox.classList.toggle('off', !done);
      optBox.querySelectorAll('input').forEach(function (c) { c.disabled = !done; });
      Object.keys(fEls).forEach(function (k) { fEls[k].disabled = !done; });
      note.placeholder = done ? '選填' : '未執行時必填';
    };
    sw.addEventListener('change', sync); sync();

    save.addEventListener('click', function () {
      var status = form.querySelector('input[name=' + name + ']:checked').value;
      var opts = [], fields = {};
      optBox.querySelectorAll('input:checked').forEach(function (c) { opts.push(c.value); });
      var n = note.value.trim();
      if (status === 'done') {
        if (it.opts.length && !opts.length) { msg.textContent = '請勾選已執行的內容'; return; }
        for (var i = 0; i < it.fields.length; i++) {
          var f = it.fields[i], val = String(fEls[f.k].value || '').trim();
          if (val === '') { if (f.req) { msg.textContent = '請填寫' + f.label; return; } continue; }
          if (f.type === 'number') {
            var x = Number(val);
            if (isNaN(x) || x < f.min || x > f.max) { msg.textContent = f.label + '需在 ' + f.min + '～' + f.max + ' 之間'; return; }
          }
          fields[f.k] = val;
        }
      } else if (!n) { msg.textContent = '未執行／未達成時請填寫說明'; return; }
      if (!time.value) { msg.textContent = '請填寫執行時間'; return; }
      var all = loadCare();
      all.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), mrn: state.mrn, role: state.role.id,
        item: it.id, status: status, opts: opts, fields: fields, note: n,
        value: summarize(status, opts, fields, it, n), execAt: time.value, recordedAt: new Date().toISOString(), simulated: !!CFG.demo });
      saveCare(all);
      if (it.notify && status === 'done' && window.ERAS_NOTICES) {
        window.ERAS_NOTICES.add({ mrn: state.mrn, name: fields.pname, site: fields.site, surgeon: fields.surgeon, by: state.role.id, simulated: !!CFG.demo });
      }
      renderItems(); renderTimeline();
    });
    row.appendChild(form);

    if (recs.length) {
      var hist = document.createElement('ul'); hist.className = 'ci-hist';
      recs.slice().sort(function (a, b) { return a.execAt < b.execAt ? 1 : -1; }).forEach(function (r) {
        var li = document.createElement('li');
        var a = document.createElement('span'); a.className = 'ci-exec'; a.textContent = showLocal(r.execAt);
        var b = document.createElement('span'); b.className = 'ci-val'; b.textContent = r.value;
        var c = document.createElement('span'); c.className = 'ci-rec'; c.textContent = (roleById(r.role) || { name: r.role }).name + '｜紀錄於 ' + showIso(r.recordedAt);
        li.appendChild(a); li.appendChild(b); li.appendChild(c);
        if (r.role === state.role.id) {
          var d = document.createElement('button'); d.type = 'button'; d.className = 'link-btn'; d.textContent = '刪除';
          d.addEventListener('click', function () {
            if (d.dataset.armed) { saveCare(loadCare().filter(function (x) { return x.id !== r.id; })); renderItems(); renderTimeline(); return; }
            d.dataset.armed = '1'; d.textContent = '再按一次刪除';
            setTimeout(function () { d.dataset.armed = ''; d.textContent = '刪除'; }, 4000);
          });
          li.appendChild(d);
        }
        hist.appendChild(li);
      });
      row.appendChild(hist);
    }
    return row;
  }
  var scopeBox = $('careScope');
  if (scopeBox) scopeBox.addEventListener('change', function () { if (state.mrn) renderItems(); });

  /* ───────── 時間軸與總表 ───────── */
  function careRow(r, withMrn) {
    var it = itemById(r.item) || { label: r.item, phase: '' }, ro = roleById(r.role) || { name: r.role };
    var tr = document.createElement('tr');
    if (withMrn) tr.appendChild(td(r.mrn + (r.simulated ? '（模擬）' : '')));
    tr.appendChild(td(showLocal(r.execAt)));
    tr.appendChild(td(it.phase));
    tr.appendChild(td(ro.name));
    tr.appendChild(td(it.label));
    tr.appendChild(td(r.value));
    tr.appendChild(td(showIso(r.recordedAt)));
    return tr;
  }
  function renderTimeline() {
    var recs = loadCare().filter(function (x) { return x.mrn === state.mrn; }).sort(function (a, b) { return a.execAt < b.execAt ? -1 : 1; });
    var tb = $('tblTimeline').querySelector('tbody'); tb.innerHTML = '';
    recs.forEach(function (r) { tb.appendChild(careRow(r, false)); });
    $('tlEmpty').classList.toggle('hidden', recs.length > 0);
  }
  function careAllFiltered() {
    var q = $('cq').value.trim().toUpperCase();
    return loadCare().filter(function (r) {
      if (!q) return true;
      var it = itemById(r.item) || {}, ro = roleById(r.role) || {};
      return (r.mrn + ' ' + (it.label || '') + ' ' + (ro.name || '')).toUpperCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.mrn === b.mrn ? (a.execAt < b.execAt ? -1 : 1) : (a.mrn < b.mrn ? -1 : 1); });
  }
  function renderCareAll() {
    var list = careAllFiltered();
    var rb = $('tblRate').querySelector('tbody'); rb.innerHTML = '';
    var mrns = {}; list.forEach(function (r) { mrns[r.mrn] = mrns[r.mrn] || r.simulated; });
    Object.keys(mrns).sort().forEach(function (m) {
      var R = rateOf(m), tr = document.createElement('tr');
      tr.appendChild(td(m + (mrns[m] ? '（模擬）' : '')));
      tr.appendChild(td(R.recorded + ' / ' + R.total, 'num'));
      tr.appendChild(td(R.done + ' / ' + R.total, 'num'));
      tr.appendChild(td((Math.round(R.rate * 1000) / 10) + '%', 'num'));
      tr.appendChild(td(R.rate >= TH ? '已達' : '未達'));
      rb.appendChild(tr);
    });
    var tb = $('tblCareAll').querySelector('tbody'); tb.innerHTML = '';
    list.forEach(function (r) { tb.appendChild(careRow(r, true)); });
    $('careAllEmpty').classList.toggle('hidden', list.length > 0);
  }
  $('cq').addEventListener('input', renderCareAll);
  var tabAll = document.querySelector('.tab[data-tab=careall]');
  if (tabAll) tabAll.addEventListener('click', renderCareAll);
  $('btnCopyCare').addEventListener('click', function () {
    var rows = [['病歷號', '執行時間', '階段', '職類', '照護項目', '內容', '紀錄時間', '模擬資料']];
    careAllFiltered().forEach(function (r) {
      var it = itemById(r.item) || { label: r.item, phase: '' }, ro = roleById(r.role) || { name: r.role };
      rows.push([r.mrn, showLocal(r.execAt), it.phase, ro.name, it.label, r.value, showIso(r.recordedAt), r.simulated ? '是' : '否']);
    });
    var text = rows.map(function (x) { return x.map(function (c) { return String(c).replace(/[\t\n]/g, ' '); }).join('\t'); }).join('\n');
    var btn = this, orig = btn.textContent;
    var done = function (m) { btn.textContent = m; setTimeout(function () { btn.textContent = orig; }, 2500); };
    var fallback = function () { var ta = $('copyBoxCare'); ta.value = text; ta.classList.remove('hidden'); ta.select(); done('請按 Ctrl+C 複製下方內容'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done('已複製，可貼到 Excel'); }, fallback);
    else fallback();
  });

  /* ───────── 展示用模擬照護紀錄 ───────── */
  function seedCare() {
    var all = loadCare();
    var sims = all.filter(function (r) { return r.simulated; });
    if (sims.length && sims.every(function (r) { return itemById(r.item); })) return;
    all = all.filter(function (r) { return !r.simulated; }); // 移除舊版範例項目的模擬紀錄
    function day(off, hm) { var d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + hm; }
    // [病歷號, 項目, 天數偏移, 時間, 已執行內容, 欄位, 未執行說明]
    var seed = [
      ['SIM0001', 'op1', -14, '09:10', ['說明解釋', '手術風險評估', '共病症評估與術前優化'], { pname: '模擬病人甲', site: '73048B 經腹腔鏡乙狀結腸切除術加吻合術 - 惡性', surgeon: '模擬大腸直腸外科醫師' }],
      ['SIM0001', 'op2', -14, '09:40', ['完成說明流程', '提供衛教說明資料']],
      ['SIM0001', 'op3', -14, '10:00', ['CXR、ECG']], ['SIM0001', 'op4', -14, '10:05', ['CBC、BCS、PT、PTT、Albumin、HbA1C']],
      ['SIM0001', 'op5', -14, '10:30', ['術前物理治療諮詢衛教']], ['SIM0001', 'op6', -14, '10:50', ['營養諮詢衛教', '設定術前營養目標(熱量、蛋白質)'], { h: '162', w: '58', bmi: '22.1', alb: '3.8' }],
      ['SIM0001', 'op7', -14, '11:10', ['用藥諮詢衛教', '抗凝血劑用藥指導']], ['SIM0001', 'op8', -14, '09:45', ['無抽菸']],
      ['SIM0001', 'op9', -14, '09:46', ['無酗酒']], ['SIM0001', 'op10', -14, '10:05', ['Hb', '補充鐵劑'], { hb: '11.2' }],
      ['SIM0001', 'op11', -10, '14:00', ['麻醉風險評估', 'PONV 風險評估', '多模止痛計畫'], { asa: 'III' }],
      ['SIM0001', 'ad1', -2, '16:00', ['入院護理衛教', '術前護理衛教']], ['SIM0001', 'ad3', -2, '19:00', ['PONV 風險評估']],
      ['SIM0001', 'ad4', -2, '19:10', ['血栓風險評估', '機械式預防措施']], ['SIM0001', 'ad5', -2, '20:00', ['肥皂或含抗菌劑']],
      ['SIM0001', 'ad6', -2, '20:05', null, null, '模擬：依醫囑進行腸道準備'],
      ['SIM0001', 'sd1', -1, '06:00', ['口服澄清液至術前2小時', '口服碳水化合物至術前2小時']], ['SIM0001', 'sd3', -1, '07:00', ['未給予鎮定、抗焦慮用藥(長期使用者除外)']],
      ['SIM0001', 'sd5', -1, '07:55', ['劃刀前60分鐘內投予抗生素', 'Chlorhexidine 皮膚消毒']],
      ['SIM0001', 'io1', -1, '08:20', ['止痛針劑', 'Nerve Block']], ['SIM0001', 'io3', -1, '08:10', ['至少2類具實證效果止吐藥']],
      ['SIM0001', 'io4', -1, '08:05', ['定時體溫量測', '主動保溫']], ['SIM0001', 'io6', -1, '08:30', ['微創手術 Minimally invasive surgery']],
      ['SIM0001', 'io7', -1, '11:00', ['未放置鼻胃管']],
      ['SIM0001', 'po1', -1, '12:00', ['口服止痛藥', 'PCA']], ['SIM0001', 'po2', -1, '20:00', ['OP Day']],
      ['SIM0001', 'po3', -1, '20:00', ['OP Day']], ['SIM0001', 'po9', -1, '18:30', ['床邊站立']],
      ['SIM0002', 'op1', -3, '14:00', ['說明解釋'], { pname: '模擬病人乙', site: '74221B 腹腔鏡低前位直腸切除術', surgeon: '模擬大腸直腸外科醫師' }],
      ['SIM0002', 'op2', -3, '14:30', ['完成說明流程']], ['SIM0002', 'op8', -3, '14:35', ['戒菸諮詢衛教']]
    ];
    seed.forEach(function (s) { var it = itemById(s[1]); (s[4] || []).forEach(function (o) { if (it.opts.indexOf(o) < 0) console.warn('seed opt mismatch', s[1], o); }); });
    var who = {};
    window.ERAS_CARE_LIST.forEach(function (it) { who[it.id] = it.roles[0]; });
    seed.forEach(function (s, i) {
      var it = itemById(s[1]), status = s[4] ? 'done' : 'not', opts = s[4] || [], fields = s[5] || {}, note = s[6] || '';
      var at = day(s[2], s[3]);
      all.push({ id: 'sim' + i, mrn: s[0], role: who[s[1]], item: s[1], status: status, opts: opts, fields: fields, note: note,
        value: summarize(status, opts, fields, it, note), execAt: at, recordedAt: new Date(at).toISOString(), simulated: true });
    });
    saveCare(all);
  }

  window.ERAS_TEAM = {
    isAdmin: function () { return !!(state.role && state.role.admin); },
    clearSimCare: function () { saveCare(loadCare().filter(function (r) { return !r.simulated; })); }
  };

  /* 其他裝置的資料同步回來後，更新畫面 */
  document.addEventListener('eras-cloud', function (e) {
    if (!state.role || !e.detail || !e.detail.changed) return;
    if (window.ERAS_NOTICES) window.ERAS_NOTICES.refresh();
    if (state.mrn) renderPatient();
    var r = state.role;
    if (r.admin && window.ERAS_ADMIN_REFRESH) window.ERAS_ADMIN_REFRESH();
    if (r.admin && window.ERAS_QADMIN) window.ERAS_QADMIN.refresh();
    if (r.admin && window.ERAS_SADMIN) window.ERAS_SADMIN.refresh();
    if (r.admin && window.ERAS_RESEARCH) window.ERAS_RESEARCH.refresh();
    if (r.admin && window.ERAS_FADMIN && window.ERAS_FADMIN.refresh) window.ERAS_FADMIN.refresh();
  });

  /* 重新整理頁面時保留登入職類（同一分頁） */
  var ss = sid(), saved = ss && ss.getItem(ROLE_KEY);
  if (saved && roleById(saved)) {
    if (Cloud && Cloud.enabled) { if (Cloud.who()) setTimeout(function () { enter(withAdmin(roleById(saved), ss.getItem(ROLE_KEY + '_adm') === '1')); Cloud.sync(); }, 0); }
  }
})();
