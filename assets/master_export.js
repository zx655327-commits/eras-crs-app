/*
 * 主責醫院總表（Excel）：依 KCGMH「總表指標文件」的「審核總表」工作表格式匯出（每位病人一列，第 6 列起）
 *
 * 範本：lib/master_crs.xlsx（由主責醫院 總表指標文件_KCGMH-to高醫.xlsm 轉存；已清空範例資料，
 *       病人ID 格式改為 KCGMH_CRS-0001、過程面指標各階段下拉與完成率分母改為大腸直腸 CRS01 的 11/6/5/8/12/6/5＝53 項；
 *       原檔的 VBA 巨集與表單按鈕不保留）。
 * 函式庫：lib/exceljs.min.js（MIT 授權），按下匯出時才下載。
 * 資料來源：
 *   - 表頭資料（案件號、出生日期、性別、入院／手術／出院日期、健保碼、術式）＝「主責醫院執行項目清單表頭」
 *   - 總表欄位（CCI、手術起訖時間、ICU 天數、併發症、各項時間點、VAS、PONV、案件類別）＝「主責醫院總表欄位」
 *   - 過程面指標 U～AA＝照護執行清單各階段已完成項數（計分同主責醫院格式：該項至少勾一格才算完成）
 *   - 費用欄（O～T、AN～AU、BK～BR）App 沒有資料，留白由申報人員填寫。
 */
(function () {
  var COLS = {
    id: 'A', dob: 'B', sex: 'C', asa: 'D', cci: 'E', clinic: 'F', adm: 'G', surg: 'H', opStart: 'I', opEnd: 'J', dc: 'K',
    nhi: 'L', proc: 'M', icu: 'N',
    ph: ['U', 'V', 'W', 'X', 'Y', 'Z', 'AA'],
    cxIn: [['AB', 'AC', 'AD'], ['AE', 'AF', 'AG']], cxOut: [['AH', 'AI', 'AJ'], ['AK', 'AL', 'AM']],
    foley: 'AV', reop: 'AW', drain: 'AX', clear: 'AY', vas: 'AZ', ponv: 'BA', enrol: 'BB', lastCall: 'BC',
    diet1: 'BD', eat1: 'BE', pt1: 'BF', amb1: 'BG', re30op: 'BH', re30adm: 'BI', re30er: 'BJ', kind: 'BS'
  };
  var FIRST_ROW = 6, LAST_FORMULA_ROW = 98;
  var ID_FMT = '"KCGMH_CRS-"\\ 0###';
  var ASA = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6 };

  function ver() { return window.ERAS_VER ? '?v=' + window.ERAS_VER : ''; }
  var libP = null;
  function loadLib() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    if (libP) return libP;
    libP = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = 'lib/exceljs.min.js' + ver();
      s.onload = function () { window.ExcelJS ? ok(window.ExcelJS) : bad(new Error('ExcelJS 未載入')); };
      s.onerror = function () { libP = null; bad(new Error('無法下載 Excel 元件，請確認網路連線後再試一次。')); };
      document.head.appendChild(s);
    });
    return libP;
  }

  /* 'YYYY-MM-DD' 或 'YYYY-MM-DDTHH:MM' → Excel 日期（以 UTC 建立，避免時區位移） */
  function xd(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(s || ''));
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0))) : null;
  }
  function num(s) { var n = parseFloat(s); return isFinite(n) ? n : null; }
  function caseNum(s) { var m = /(\d+)\s*$/.exec(String(s || '')); return m ? parseInt(m[1], 10) : null; }

  /* rows：[{ mrn, p（表頭＋x 總表欄位）, last（項目 id→最新紀录）, recs（全部紀錄）, clinicDate }] */
  function rowValues(r) {
    var p = r.p || {}, x = p.x || {}, last = r.last || {}, v = {};
    function firstExec(id) {
      var t = (r.recs || []).filter(function (c) { return c.item === id && c.status === 'done' && c.execAt; })
        .map(function (c) { return c.execAt; }).sort()[0];
      return t || '';
    }
    function opt(id, o) { var c = last[id]; return !!(c && c.status === 'done' && (c.opts || []).indexOf(o) >= 0); }
    function fld(id, k) { var c = last[id]; return c && c.fields ? c.fields[k] : ''; }

    v.dob = xd(p.dob); v.sex = p.sex || null;
    var asa = x.asa || fld('op11', 'asa'); v.asa = asa ? (ASA[asa] || num(asa)) : null;
    v.cci = num(x.cci);
    v.clinic = xd(r.clinicDate); v.adm = xd(p.admDate); v.surg = xd(p.surgDate);
    v.opStart = xd(x.opStart); v.opEnd = xd(x.opEnd); v.dc = xd(p.dcDate);
    v.nhi = p.nhiCode || null; v.proc = p.procName || null; v.icu = num(x.icu);
    v.ph = window.ERAS_JRS.counts(last).map(function (c) { return c.done; });
    function cx(flag, slots) {
      if (flag === '無') return [['N/A', 'N/A', 'N/A'], ['N/A', 'N/A', 'N/A']];
      if (flag !== '有') return [[null, null, null], [null, null, null]];
      return [0, 1].map(function (i) {
        var s = (slots || [])[i] || {};
        if (!s.code && !s.cls && !s.grade) return i ? ['N/A', 'N/A', 'N/A'] : [null, null, null];
        return [s.code || null, s.cls || null, s.grade || null];
      });
    }
    v.cxIn = cx(x.cxIn, x.cxInS); v.cxOut = cx(x.cxOut, x.cxOutS);
    v.foley = xd(x.foley); v.reop = xd(x.reop); v.drain = xd(x.drain); v.clear = xd(x.clear);
    v.vas = num(x.vas); v.ponv = num(x.ponv);
    v.enrol = xd(x.enrol || firstExec('op2'));
    v.lastCall = xd(x.lastCall);
    v.diet1 = xd(x.diet1 || firstExec('op6'));
    v.eat1 = xd(x.eat1);
    v.pt1 = xd(x.pt1 || firstExec('op5'));
    v.amb1 = xd(x.amb1 || firstExec('po9'));
    v.re30op = xd(x.re30op || (opt('fu4', '30天再次手術') ? fld('fu4', 'date') : ''));
    v.re30adm = xd(x.re30adm || (opt('fu3', '30天再次入院') ? fld('fu3', 'date') : ''));
    v.re30er = xd(x.re30er || (opt('fu5', '30天再次入急診') ? fld('fu5', 'date') : ''));
    v.kind = x.kind || 'ERAS案件';
    return v;
  }

  /* 案件號：取最後一段數字（KCGMH_CRS-0012 → 12）；沒填的照收案規則臨時補號：背景個案 1～10，ERAS 正式收案 11 起 */
  function assignIds(rows) {
    var used = {}, maxN = 10;
    rows.forEach(function (r) { r.idNum = caseNum(r.p && r.p.caseNo); if (r.idNum != null) { used[r.idNum] = 1; if (r.idNum > maxN) maxN = r.idNum; } });
    (window.ERAS_CASENO ? Object.keys((function () { var u = {}; try { var a = JSON.parse(localStorage.getItem('eras_crs_pt_profile_v1')) || {}; Object.keys(a).forEach(function (m) { var n = caseNum(a[m] && a[m].caseNo); if (n != null) u[n] = 1; }); } catch (e) {} return u; })()) : [])
      .forEach(function (k) { used[k] = 1; if (+k > maxN) maxN = +k; });
    rows.forEach(function (r) {
      if (r.idNum != null) return;
      var bg = ((r.p && r.p.x) || {}).kind === '背景案件', n = null;
      if (bg) { for (var i = 1; i <= 10; i++) if (!used[i]) { n = i; break; } }
      if (n == null) n = ++maxN;
      r.idNum = n; r.autoId = true; used[n] = 1;
    });
  }

  function build(rows) {
    return loadLib().then(function (ExcelJS) {
      return fetch('lib/master_crs.xlsx' + ver()).then(function (res) {
        if (!res.ok) throw new Error('無法下載主責醫院總表範本（' + res.status + '）');
        return res.arrayBuffer();
      }).then(function (buf) {
        var wb = new ExcelJS.Workbook();
        return wb.xlsx.load(buf).then(function () { return wb; });
      });
    }).then(function (wb) {
      var ws = wb.getWorksheet('審核總表');
      rows.sort(function (a, b) {
        var ka = (a.p.surgDate || '9') + (a.clinicDate || '') + a.mrn, kb = (b.p.surgDate || '9') + (b.clinicDate || '') + b.mrn;
        return ka < kb ? -1 : ka > kb ? 1 : 0;
      });
      assignIds(rows);
      rows.forEach(function (r, i) {
        var R = FIRST_ROW + i, v = rowValues(r);
        function put(col, val) { if (val === null || val === undefined || val === '') return; ws.getCell(col + R).value = val; }
        var a = ws.getCell('A' + R); a.value = r.idNum; a.numFmt = ID_FMT;
        ['dob', 'sex', 'asa', 'cci', 'clinic', 'adm', 'surg', 'opStart', 'opEnd', 'dc', 'nhi', 'proc', 'icu',
          'foley', 'reop', 'drain', 'clear', 'vas', 'ponv', 'enrol', 'lastCall', 'diet1', 'eat1', 'pt1', 'amb1',
          're30op', 're30adm', 're30er', 'kind'].forEach(function (k) { put(COLS[k], v[k]); });
        COLS.ph.forEach(function (c, j) { put(c, v.ph[j]); });
        [['cxIn', v.cxIn], ['cxOut', v.cxOut]].forEach(function (g) {
          COLS[g[0]].forEach(function (slot, si) { slot.forEach(function (c, ci) { put(c, g[1][si][ci]); }); });
        });
      });
      return wb.xlsx.writeBuffer().then(function (out) {
        return { buffer: out, rows: rows, overflow: Math.max(0, FIRST_ROW + rows.length - 1 - LAST_FORMULA_ROW) };
      });
    });
  }

  window.ERAS_MASTER = { build: build, rowValues: rowValues, COLS: COLS };
})();
