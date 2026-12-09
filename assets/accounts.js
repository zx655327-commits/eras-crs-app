/* 帳號管理（僅管理者，需設定後台網址）：查看各職類狀態、鎖定、解鎖、重設密碼、操作紀錄。畫面不顯示現有密碼。 */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var Cloud = window.ERAS_CLOUD;
  if (!$('tblAcc')) return;
  function authed() { return window.ERAS_TEAM && window.ERAS_TEAM.isAdmin() && Cloud && Cloud.enabled; }
  function msg(t, bad) { var m = $('accMsg'); m.textContent = t; m.style.color = bad ? '#c00000' : ''; }
  function btn(text, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = text; b.addEventListener('click', fn); return b; }

  function act(op, id, name, pin) {
    msg('處理中…');
    Cloud.admin(op, id, pin).then(function (res) {
      if (!res || !res.ok) { msg((res && (res.msg || res.err)) || '操作失敗', true); return; }
      msg(name + '：' + { lock: '已鎖定', unlock: '已解鎖（錯誤次數歸零）', setpin: '密碼已重設並解鎖' }[op]);
      render();
    }).catch(function () { msg('無法連線到後台', true); });
  }

  function render() {
    if (!authed()) return;
    var tb = $('tblAcc').querySelector('tbody');
    Cloud.admin('list').then(function (res) {
      if (!res || !res.ok) { msg((res && (res.msg || res.err)) || '讀取失敗', true); return; }
      tb.innerHTML = '';
      res.roles.forEach(function (r) {
        var tr = document.createElement('tr');
        function td(t, cls) { var c = document.createElement('td'); c.textContent = t; if (cls) c.className = cls; tr.appendChild(c); return c; }
        td(r.name); td(r.admin ? '管理者' : '一般'); td(r.locked ? '已鎖定' : '正常', r.locked ? 'lock-on' : '');
        td(String(r.fails || 0)); td(r.changed || '');
        var ops = td('');
        if (r.locked) ops.appendChild(btn('解鎖', function () { act('unlock', r.id, r.name); }));
        else ops.appendChild(btn('鎖定', function () { act('lock', r.id, r.name); }));
        var inp = document.createElement('input'); inp.type = 'password'; inp.inputMode = 'numeric'; inp.placeholder = '新密碼 6～12 位數字'; inp.style.width = '150px'; inp.style.marginLeft = '8px';
        ops.appendChild(inp);
        ops.appendChild(btn('重設密碼', function () {
          if (!/^\d{6,12}$/.test(inp.value)) { msg('新密碼需為 6～12 位數字', true); return; }
          act('setpin', r.id, r.name, inp.value); inp.value = '';
        }));
        tb.appendChild(tr);
      });
      msg('');
    }).catch(function () { msg('無法連線到後台', true); });
  }
  $('btnAccReload').addEventListener('click', render);

  function pad(n) { return String(n).padStart(2, '0'); }
  $('btnLogLoad').addEventListener('click', function () {
    if (!authed()) return;
    var m = $('logMsg'); m.textContent = '讀取中…';
    Cloud.admin('log').then(function (res) {
      if (!res || !res.ok || !res.log) { m.textContent = (res && (res.msg || res.err)) || '讀取失敗'; return; }
      var tb = $('tblLog').querySelector('tbody'); tb.innerHTML = '';
      res.log.forEach(function (r) {
        var tr = document.createElement('tr'), d = new Date(r.at), t = isNaN(d) ? r.at :
          d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
        [t, r.role, r.action, r.detail].forEach(function (x) { var c = document.createElement('td'); c.textContent = x; tr.appendChild(c); });
        tb.appendChild(tr);
      });
      m.textContent = '共 ' + res.log.length + ' 筆';
    }).catch(function () { m.textContent = '無法連線到後台'; });
  });
  window.ERAS_ACCOUNTS = { refresh: render };
})();
