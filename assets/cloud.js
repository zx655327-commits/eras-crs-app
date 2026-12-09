/*
 * 團隊登入後台（Google Apps Script）：各職類密碼由後台比對，網頁程式碼中不存密碼。
 * 設定方式：store.js 的 ERAS_CONFIG.cloudUrl 填入 Apps Script 網頁應用程式網址（…/exec）。
 * 後台程式與設定步驟：「後台_GoogleAppsScript/Code.gs」「後台設定步驟.md」。
 * 本模組只處理登入與帳號管理，不上傳任何病人資料。
 */
(function () {
  var CFG = window.ERAS_CONFIG || {};
  var URL = CFG.cloudUrl || '';
  var WHO_KEY = 'eras_crs_team_who';

  function post(body) {
    return fetch(URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' })
      .then(function (r) { return r.json(); });
  }
  function who() { try { return JSON.parse(sessionStorage.getItem(WHO_KEY)); } catch (e) { return null; } }

  window.ERAS_CLOUD = {
    enabled: !!URL,
    auth: function (role, pin) {
      return post({ action: 'auth', role: role, pin: pin }).then(function (res) {
        if (res && res.ok) { try { sessionStorage.setItem(WHO_KEY, JSON.stringify({ role: role, pin: pin })); } catch (e) {} }
        return res;
      });
    },
    /* 管理者帳號管理：op = list／lock／unlock／setpin／log */
    admin: function (op, target, pin) {
      var w = who();
      if (!URL || !w) return Promise.reject(new Error('尚未登入'));
      return post({ action: 'admin', who: w, op: op, target: target, pin: pin });
    },
    signOut: function () { try { sessionStorage.removeItem(WHO_KEY); } catch (e) {} },
    who: who
  };
})();
