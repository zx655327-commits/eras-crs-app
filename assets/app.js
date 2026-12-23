(function () {
  var NODES = window.ERAS_NODES, STAGES = window.ERAS_STAGES, ORDER = window.ERAS_ORDER;
  var Store = window.ERAS_STORE, CFG = window.ERAS_CONFIG;
  var $ = function (id) { return document.getElementById(id); };

  var state = { id: null, history: [], clip: 0, speaking: false, rate: 0.85 };
  var track = { node: null, sec: 0, vsec: 0, lastActivity: Date.now(), lastTick: Date.now(), lastVideoTime: null };

  /* ───────── 登入 ───────── */
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  $('inDate').value = todayStr();

  /* 外部試用版：只需輸入病歷號，不需姓名與日期。trialMrn = '*' 表示任何病歷號都可登入（2026-11-15 使用者要求不限制），
     其他值表示只接受該測試病歷號。 */
  var anyMrn = CFG.trialMrn === '*';
  if (CFG.trialMrn) {
    ['inName', 'inDate'].forEach(function (id) { $(id).closest('.field').classList.add('hidden'); });
    $('inMrn').placeholder = anyMrn ? '請輸入病歷號（試用請用自編號碼）' : '請輸入試用病歷號';
    $('privacyNote').innerHTML = anyMrn
      ? '<strong>試用版：</strong>可輸入任何病歷號（英文字母或數字 4～20 碼），例如 12345。紀錄只存在您這台裝置的瀏覽器；請勿輸入真實病人的病歷號。'
      : '<strong>試用版：</strong>請輸入 ERAS 團隊提供的測試病歷號。紀錄只存在您這台裝置的瀏覽器，請勿輸入真實病人資料。';
  }
  if (CFG.demo) $('lnkAdmin').classList.remove('hidden');
  if (CFG.demo && !CFG.trialMrn) {
    $('btnDemo').classList.remove('hidden');
    if (CFG.adminHref) $('lnkAdmin').setAttribute('href', CFG.adminHref);
    $('privacyNote').innerHTML = '<strong>展示版：請勿輸入真實病人資料。</strong>可直接按「以模擬身分直接試用」。紀錄只存在您這台裝置的瀏覽器。';
    $('btnDemo').addEventListener('click', function () {
      $('inName').value = '模擬試用者';
      $('inMrn').value = 'DEMO0001';
      $('loginForm').requestSubmit ? $('loginForm').requestSubmit() : $('loginForm').dispatchEvent(new Event('submit', { cancelable: true }));
    });
  }

  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (CFG.trialMrn) {
      if (!anyMrn && $('inMrn').value.trim() !== CFG.trialMrn) { $('loginErr').textContent = '病歷號不正確，試用版請輸入 ERAS 團隊提供的測試病歷號。'; return; }
      $('inName').value = '測試病人'; $('inDate').value = todayStr();
    }
    var name = $('inName').value.trim(), mrn = $('inMrn').value.trim(), date = $('inDate').value;
    if (!name || !mrn || !date) { $('loginErr').textContent = '請完整填寫姓名、病歷號與門診日期。'; return; }
    if (!/^[A-Za-z0-9-]{4,20}$/.test(mrn)) { $('loginErr').textContent = '病歷號格式不正確，請輸入 4～20 碼英文字母或數字。'; return; }
    Store.login(name, mrn, date);
    start();
  });

  $('btnLogout').addEventListener('click', function () {
    flushTime();
    Store.flush();
    stopMedia();
    Store.logout();
    location.reload();
  });

  function start() {
    var p = Store.current();
    if (!p) { $('loginOverlay').classList.remove('hidden'); return; }
    $('loginOverlay').classList.add('hidden');
    $('whoami').textContent = p.name + '｜門診日期 ' + p.clinicDate;
    var last = p.path.length ? p.path[p.path.length - 1].node : null;
    var first = last && NODES[last] ? last : ORDER[0];
    // APAIS 前測須在衛教介入前完成：未完成前不進入任何衛教項目（不播放、不計觀看）
    if (window.ERAS_APAIS && window.ERAS_APAIS.gate && window.ERAS_APAIS.needBaseline()) {
      window.ERAS_APAIS.gate(function () { goTo(first, false); });
      return;
    }
    if (window.ERAS_FOLLOWUP && window.ERAS_FOLLOWUP.renderCard) window.ERAS_FOLLOWUP.renderCard();
    goTo(first, false);
  }

  /* ───────── 觀看時間計算 ─────────
     觀看時間：項目畫面顯示在前景，且（3 分鐘內有操作，或影片／語音正在播放）的秒數。
     影片秒數：影片實際播放的秒數。 */
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { track.lastActivity = Date.now(); }, { passive: true });
  });
  function isActive() {
    if (document.visibilityState !== 'visible') return false;
    var video = $('video');
    var playing = !video.paused && !video.ended && !video.classList.contains('hidden');
    var idle = (Date.now() - track.lastActivity) / 1000 > CFG.idleSeconds;
    return !idle || playing || state.speaking;
  }
  /* 依實際經過時間累計（不足 1 秒也計入），兩次判斷間隔過長（例如手機休眠）則不計 */
  function accrue() {
    var now = Date.now(), dt = (now - track.lastTick) / 1000;
    track.lastTick = now;
    if (track.node && dt > 0 && dt < 5 && isActive()) track.sec += dt;
  }
  setInterval(function () {
    accrue();
    if (track.sec >= 5) flushTime();
  }, 1000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { flushTime(); Store.flush(); }
  });
  window.addEventListener('pagehide', function () { flushTime(); Store.flush(); });

  function flushTime() {
    if (!track.node) return;
    accrue();
    Store.addTime(track.node, track.sec, track.vsec);
    track.sec = 0; track.vsec = 0;
  }

  /* ───────── 導覽 ───────── */
  function goTo(id, push) {
    if (!NODES[id]) return;
    flushTime();
    stopMedia();
    if (push !== false && state.id) state.history.push(state.id);
    state.id = id; state.clip = 0; state.mediaFinished = null;
    track.node = id; track.lastActivity = Date.now(); track.lastTick = Date.now(); track.lastVideoTime = null;
    Store.enterNode(id);
    render();
    // 自動導覽時直接把「導覽提示＋影片」捲到畫面上方（模擬測試發現：平滑捲動常被中斷，畫面停在學習進度清單，長者看不到影片）
    if (state.auto) focusPlayer(); else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('btnBack').addEventListener('click', function () {
    var prev = state.history.pop();
    if (prev) goTo(prev, false);
  });
  $('btnNext').addEventListener('click', function () {
    var n = NODES[state.id];
    if (n.next) goTo(n.next);
  });

  /* ───────── 畫面 ───────── */
  function render() {
    var n = NODES[state.id];
    var stage = STAGES.filter(function (s) { return s.id === n.stage; })[0];
    $('nodeTag').textContent = (stage ? stage.name : '') + (n.branch ? '｜補充說明' : '');
    $('nodeTag').className = 'tag' + (n.branch ? ' branch' : '');
    $('nodeTitle').textContent = n.title;
    $('nodeCore').textContent = n.corePoint || '';

    var flag = $('nodeFlag');
    if (n.redFlag) { flag.classList.remove('hidden'); flag.querySelector('span').textContent = n.redFlag; }
    else flag.classList.add('hidden');

    // 媒體
    var hasVideo = n.videos && n.videos.length;
    $('video').classList.toggle('hidden', !hasVideo);
    $('voiceCard').classList.toggle('hidden', !!hasVideo);
    $('voiceCard').querySelector('.label').textContent = n.videoTodo ? '影片待拍攝｜先以文字與語音朗讀說明（可按下方按鈕朗讀）' : '語音解說（可按下方按鈕朗讀）';
    $('btnRate').classList.toggle('hidden', !!hasVideo);
    var hasSlides = !hasVideo && n.slides && n.slides.length;
    $('slideWrap').classList.toggle('hidden', !hasSlides);
    $('voiceCard').classList.toggle('with-slide', !!hasSlides);
    if (hasSlides) {
      $('voiceCard').querySelector('.label').textContent = '圖卡與語音解說（影片待拍攝，可按下方按鈕朗讀）';
      showSlide(0);
      var sd = $('slideDots'); sd.innerHTML = '';
      if (n.slides.length > 1) n.slides.forEach(function (_, k) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', '第 ' + (k + 1) + ' 張圖');
        b.addEventListener('click', function () { if (state.speaking) speakSlides(k); else showSlide(k); });
        sd.appendChild(b);
      });
      markSlideDots();
    }
    if (hasVideo && n.showScript) {   // 影片較短時，影片下方同時顯示本段文字
      $('voiceCard').classList.remove('hidden'); $('voiceCard').classList.add('with-slide');
      $('voiceCard').querySelector('.label').textContent = '本段文字說明';
      setReadText(n.script || n.corePoint || '');
    }
    $('btnReadText').classList.toggle('hidden', !(hasVideo && n.showScript));
    $('btnReadText').textContent = '🔊 朗讀文字';
    if (hasVideo) loadClip(0, false);
    else {
      setReadText(n.script || n.corePoint || '');
      $('clipLabel').textContent = '';
      $('clipDots').innerHTML = '';
      $('btnPlay').textContent = '▶ 朗讀';
    }

    // 問題與選項
    var q = $('nodeQuestion'), box = $('nodeOptions');
    box.innerHTML = '';
    if (n.question) { q.textContent = n.question; q.classList.remove('hidden'); } else q.classList.add('hidden');
    (n.options || []).forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt' + (o.primary ? ' primary' : '') + (o.danger ? ' danger' : '');
      b.textContent = o.label;
      // 分流項目已看過時加註（模擬測試發現：家屬會在兩個分流間來回點，不知道哪個已經看過）
      var cur = Store.current();
      if (!o.primary && cur && NODES[o.target] && NODES[o.target].branch && Store.isDone(cur, o.target)) { var sn = document.createElement('span'); sn.className = 'seen'; sn.textContent = '✓ 已看過'; b.appendChild(sn); }
      b.addEventListener('click', function () { goTo(o.target); });
      box.appendChild(b);
    });
    if (n.end) box.appendChild(doneBox());

    // 下一步按鈕：有 next 且沒有「主要選項」時顯示
    var hasPrimaryOpt = (n.options || []).some(function (o) { return o.primary; });
    $('btnNext').classList.toggle('hidden', !n.next || hasPrimaryOpt);
    $('btnBack').classList.toggle('hidden', !state.history.length);

    // 檢核表
    renderChecklist(n);
    // 工具
    $('toolFasting').classList.toggle('hidden', n.tool !== 'fasting');
    $('toolAnkle').classList.toggle('hidden', n.tool !== 'ankle');
    if (n.tool === 'fasting') calcFasting();
    $('surveyCard').classList.toggle('hidden', !n.survey);
    if (n.survey && window.ERAS_SURVEY && window.ERAS_SURVEY.renderCard) window.ERAS_SURVEY.renderCard();
    if (window.ERAS_APAIS && window.ERAS_APAIS.renderCard) window.ERAS_APAIS.renderCard();

    renderStages();
    renderToc();
    hideTap();
    if (state.auto) autoMedia();
    else guide('');
  }

  function doneBox() {
    var p = Store.current();
    var watched = ORDER.filter(function (k) { return NODES[k].main && Store.isDone(p, k); }).length;
    var mains = ORDER.filter(function (k) { return NODES[k].main; }).length;
    var d = document.createElement('div');
    d.className = 'done-box card';
    d.innerHTML = '<div class="big">恭喜完成衛教</div><div>主要項目已完成 <b></b> / ' + mains + ' 項，累計觀看約 <b></b> 分鐘</div>' +
      '<div style="font-size:.8em;color:var(--muted);margin-top:6px">可從右側目錄重看任何一段；有問題請聯絡個管師。</div>';
    var bs = d.querySelectorAll('b');
    bs[0].textContent = watched;
    bs[1].textContent = Math.max(1, Math.round(Store.totalSeconds(p) / 60));
    return d;
  }

  function renderStages() {
    var p = Store.current() || { nodes: {} };
    var cur = NODES[state.id].stage;
    $('stages').innerHTML = '';
    STAGES.forEach(function (s) {
      if (s.extra) return; // 開場、結語不屬五個衛教階段
      var mains = ORDER.filter(function (k) { return NODES[k].stage === s.id && NODES[k].main; });
      var seen = mains.filter(function (k) { return Store.isDone(p, k); }).length;
      var el = document.createElement('div');
      el.className = 'stage' + (s.id === cur ? ' active' : '');
      el.innerHTML = '<div class="bar"><i></i></div><span></span>';
      el.querySelector('i').style.width = (mains.length ? seen / mains.length * 100 : 0) + '%';
      el.querySelector('span').textContent = (mains.length && seen === mains.length ? '✓ ' : '') + s.name;
      $('stages').appendChild(el);
    });
    renderProgress(p);
  }

  /* 我的學習進度：各階段完成數與尚待完成之項目（11/19 計畫書：病人端可查看已完成之階段及尚待確認之項目） */
  function renderProgress(p) {
    var box = $('progList'); if (!box) return;
    box.innerHTML = '';
    window.ERAS_EDU_STAGES.forEach(function (s, i) {
      var mains = ORDER.filter(function (k) { return NODES[k].stage === s.id && NODES[k].main; });
      var fin = mains.filter(function (k) { return Store.isDone(p, k); });
      var row = document.createElement('div'); row.className = 'prog-row' + (fin.length === mains.length ? ' done' : '');
      var h = document.createElement('div'); h.className = 'prog-h';
      h.innerHTML = '<b></b><span></span>';
      h.firstChild.textContent = '第' + '一二三四五'[i] + '階段　' + s.name;
      h.lastChild.textContent = fin.length === mains.length ? '✓ 已完成' : fin.length + ' / ' + mains.length;
      row.appendChild(h);
      var left = mains.filter(function (k) { return !Store.isDone(p, k); });
      if (left.length) {
        var ul = document.createElement('ul'); ul.className = 'prog-left';
        left.forEach(function (k) {
          var li = document.createElement('li'); li.textContent = NODES[k].title;
          li.addEventListener('click', function () { if (k !== state.id) goTo(k); });
          ul.appendChild(li);
        });
        row.appendChild(ul);
      }
      box.appendChild(row);
    });
  }

  function renderToc() {
    var p = Store.current() || { nodes: {} };
    var ul = $('toc'); ul.innerHTML = '';
    STAGES.forEach(function (s) {
      var h = document.createElement('li'); h.className = 'stg'; h.textContent = s.name; ul.appendChild(h);
      ORDER.filter(function (k) { return NODES[k].stage === s.id; }).forEach(function (k) {
        var li = document.createElement('li');
        li.className = (NODES[k].branch ? 'sub' : '') + (k === state.id ? ' cur' : '');
        var seen = p.nodes[k] && p.nodes[k].views > 0, fin = Store.isDone(p, k);
        li.innerHTML = '<span class="mk"></span><span></span>';
        li.firstChild.textContent = fin ? '✓' : (seen ? '…' : '');
        if (seen && !fin) { li.firstChild.classList.add('part'); li.title = '已觀看，尚未完成影片或自我檢核'; }
        li.lastChild.textContent = NODES[k].title;
        li.addEventListener('click', function () { if (k !== state.id) goTo(k); });
        ul.appendChild(li);
      });
    });
  }

  /* 影片看完（或沒有影片的項目進入即可）→ 才能勾選行動檢核表 → 全部勾選才算完成 */
  function hasVideo(n) { return !!(n.videos && n.videos.length); }
  function markVideoDone(id) {
    var p = Store.current(); if (!p) return;
    if (p.nodes[id] && p.nodes[id].videoDone) return;
    Store.setProgress(id, function (r) { r.videoDone = true; });
    if (id === state.id) { renderChecklist(NODES[id]); renderStages(); renderToc(); }
  }
  function renderChecklist(n) {
    var card = $('checkCard'), box = $('checklist'), st = $('checkStatus');
    var p = Store.current(), id = state.id;
    if (p && !hasVideo(n) && !(p.nodes[id] && p.nodes[id].videoDone)) {
      Store.setProgress(id, function (r) { r.videoDone = true; }); p = Store.current();
    }
    var r = (p && p.nodes[id]) || {};
    if (!n.checklist || !n.checklist.length) { card.classList.add('hidden'); return; }
    card.classList.remove('hidden');
    // 舊版勾選紀錄（另存的 key）併入
    if (!r.checks && p) {
      var old = null; try { old = JSON.parse(localStorage.getItem('eras_crs_check_' + p.key + '_' + id)); } catch (e) {}
      if (old && old.length) { Store.setProgress(id, function (x) { x.checks = old; }); p = Store.current(); r = p.nodes[id]; }
    }
    var saved = (r.checks || []).slice();
    var open = !!r.videoDone;
    box.innerHTML = '';
    var tip = document.createElement('p'); tip.className = 'check-tip';
    tip.textContent = open ? '請想一想自己是否了解下列每一項（可以試著用自己的話說給家人聽），了解了再打勾。' : '請先看完上方影片，再完成下列自我檢核。';
    box.appendChild(tip);
    n.checklist.forEach(function (text, i) {
      var row = document.createElement('label'); row.className = 'check' + (open ? '' : ' locked');
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!saved[i]; cb.disabled = !open;
      cb.addEventListener('change', function () {
        saved[i] = cb.checked;
        Store.setProgress(id, function (x) { x.checks = saved.slice(); });
        renderChecklist(n); renderStages(); renderToc();
        afterChecks(n);
      });
      var sp = document.createElement('span'); sp.textContent = text;
      row.appendChild(cb); row.appendChild(sp); box.appendChild(row);
    });
    var left = n.checklist.filter(function (_, i) { return !saved[i]; }).length;
    if (r.done) { st.textContent = '✓ 本項衛教已完成'; st.className = 'check-st ok'; }
    else if (!open) { st.textContent = '未完成：請先看完影片'; st.className = 'check-st'; }
    else { st.textContent = '還有 ' + left + ' 項未打勾，全部打勾才算完成本項'; st.className = 'check-st'; }
    // 本頁自我檢核屬病人自評；teach-back 由 ERAS 個管師另行確認（團隊端理解查核表）
  }

  /* ───────── 影片 ───────── */
  var video = $('video');
  function loadClip(i, autoplay) {
    var n = NODES[state.id];
    state.clip = i;
    clipNarr = null;
    video.muted = !!(n.clipSay && n.clipSay[i]);   // 旁白片段的影片音軌是空白的；靜音播放才不會搶走手機朗讀的聲音（iPhone）
    setClipCap('');
    video.src = encodeURI(n.videos[i]) + (window.ERAS_VER ? '?v=' + window.ERAS_VER : '');   // 版本參數：更新後一定抓新影片
    track.lastVideoTime = null;
    $('clipLabel').textContent = n.videos.length > 1 ? '第 ' + (i + 1) + ' / ' + n.videos.length + ' 段' : '';
    var dots = $('clipDots'); dots.innerHTML = '';
    if (n.videos.length > 1) n.videos.forEach(function (_, k) {
      var s = document.createElement('span'); if (k <= i) s.className = 'on'; dots.appendChild(s);
    });
    $('btnPlay').textContent = '▶ 播放';
    if (autoplay) video.play().catch(function () {});
  }
  video.addEventListener('timeupdate', function () {
    if (video.paused) { track.lastVideoTime = null; return; }
    var t = video.currentTime;
    if (track.lastVideoTime !== null) {
      var d = t - track.lastVideoTime;
      if (d > 0 && d < 2) track.vsec += d;
    }
    track.lastVideoTime = t;
    track.lastActivity = Date.now();
  });
  /* 無聲片段的旁白（2026-11-30 檢查發音：c01_2、c01_3 為圖卡轉成的無聲影片）：
   * 節點設定 clipSay[第幾段] ＝ 該段要朗讀的文字；影片播放時同步朗讀，朗讀沒結束前不跳下一段。 */
  var clipNarr = null;
  var speechReady = false;   // 本次開啟頁面後，使用者點過畫面才算（手機規定朗讀必須由使用者動作開始）
  function hasClipSay() { var n = NODES[state.id]; return !!(n && n.clipSay && n.clipSay[state.clip] && ('speechSynthesis' in window)); }
  var zhVoice = null;
  function pickVoice() {
    try { zhVoice = speechSynthesis.getVoices().filter(function (x) { return /zh[-_]TW/i.test(x.lang); })[0] || null; } catch (e) {}
  }
  if ('speechSynthesis' in window) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  /* 手機朗讀沒有出聲時，在影片下方顯示該段旁白文字與檢查提示 */
  function setClipCap(text, warn) {
    var c = $('clipCap'); if (!c) return;
    if (!text) { c.classList.add('hidden'); c.innerHTML = ''; return; }
    c.innerHTML = '';
    var t = document.createElement('div'); t.className = 'cap-text'; t.textContent = text; c.appendChild(t);
    if (warn) { var w = document.createElement('div'); w.className = 'cap-warn'; w.textContent = warn; c.appendChild(w); }
    c.classList.remove('hidden');
  }
  var NO_SOUND = '🔇 沒有聽到旁白聲音嗎？請確認：手機沒有開「靜音」（iPhone 側邊的靜音開關）、媒體音量已調大，然後按影片重新播放。';
  function narrateClip(auto) {
    var n = NODES[state.id], s = n.clipSay && n.clipSay[state.clip];
    if (!s || !('speechSynthesis' in window)) return;
    // 同一段已經在念，就不重複（點按鈕時已先開始朗讀，影片 play 事件不再重來）
    if (clipNarr && clipNarr.id === state.id && clipNarr.clip === state.clip && !clipNarr.done) return;
    var busy = speechSynthesis.speaking || speechSynthesis.pending;
    stopRead();
    var me = clipNarr = { done: false, then: null, id: state.id, clip: state.clip, started: false, auto: !!auto };
    setClipCap('');
    var u = new SpeechSynthesisUtterance(sayText(s));
    if (!zhVoice) pickVoice();
    u.lang = 'zh-TW'; u.rate = state.rate; if (zhVoice) u.voice = zhVoice;
    u.onstart = function () { me.started = true; };
    u.onend = function () { me.done = true; if (me.then) { var f = me.then; me.then = null; f(); } };
    u.onerror = function (e) {
      /* 手機擋下朗讀（未經點擊）：停住影片、回到開頭，請病人點一下再播放，避免看到沒有聲音的影片 */
      if (e && e.error === 'not-allowed' && me.auto && clipNarr === me) {   // 自動播放時手機擋下朗讀：影片照播，下方顯示旁白文字
        setClipCap(s, NO_SOUND); u.onend(); return;
      }
      if (e && e.error === 'not-allowed' && clipNarr === me && state.id === me.id && state.clip === me.clip) {
        speechReady = false; me.done = true; me.then = null;
        try { video.pause(); video.currentTime = 0; } catch (x) {}
        showTap('🔊 點這裡開始播放（有旁白聲音）');
        return;
      }
      if (e && (e.error === 'interrupted' || e.error === 'canceled') && clipNarr !== me) return;
      u.onend();
    };
    // Chrome／Android：cancel 之後立刻 speak 常會被吞掉，先等一下再念；沒有在念時直接念（保留點擊的使用者動作，iPhone 才會出聲）
    if (busy) setTimeout(function () { if (clipNarr === me) speechSynthesis.speak(u); }, 120);
    else speechSynthesis.speak(u);
    // 3 秒內朗讀沒有開始：再試一次；仍沒有就在字幕下方提示檢查靜音／音量，影片照常播放
    setTimeout(function () {
      if (clipNarr !== me || me.started || me.done) return;
      try { speechSynthesis.cancel(); } catch (x) {}
      setTimeout(function () {
        if (clipNarr !== me || me.done) return;
        var u2 = new SpeechSynthesisUtterance(sayText(s));
        u2.lang = 'zh-TW'; u2.rate = state.rate; if (zhVoice) u2.voice = zhVoice;
        u2.onstart = u.onstart; u2.onend = u.onend; u2.onerror = u.onerror;
        speechSynthesis.speak(u2);
        setTimeout(function () {
          if (clipNarr !== me || me.started || me.done) return;
          setClipCap(s, NO_SOUND);
          try { speechSynthesis.cancel(); } catch (x) {}
          me.done = true; if (me.then) { var f = me.then; me.then = null; f(); }
        }, 3000);
      }, 150);
    }, 3000);
  }
  video.addEventListener('pause', function () {
    track.lastVideoTime = null; $('btnPlay').textContent = '▶ 播放';
    if (clipNarr && !clipNarr.done && !video.ended) { try { speechSynthesis.cancel(); } catch (e) {} }
  });
  video.addEventListener('play', function () {
    if (state.speaking) stopRead();
    if (video.currentTime < 0.5) narrateClip();
    $('btnPlay').textContent = '❚❚ 暫停';
    // 影片觀看次數：從第一段開頭開始播放算一次，並記錄觀看日期（App 使用紀錄）
    if (state.clip === 0 && video.currentTime < 1) {
      var d = new Date(), day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      Store.setProgress(state.id, function (r) { r.plays = (r.plays || 0) + 1; r.playDates = r.playDates || []; if (r.playDates.indexOf(day) < 0) r.playDates.push(day); });
    }
  });
  video.addEventListener('ended', function () {
    var n = NODES[state.id], id = state.id, clip = state.clip;
    var go = function () {
      if (state.id !== id || state.clip !== clip) return;
      if (n.videos && state.clip < n.videos.length - 1) {
        var nx = state.clip + 1, needTap = !!(n.clipSay && n.clipSay[nx] && ('speechSynthesis' in window));
        // 下一段要靠手機朗讀：請病人點一下再播，讓朗讀在點擊當下開始（手機自動接續時常不出聲，2026-12-23 使用者回報）
        loadClip(nx, !needTap);
        if (needTap) tapOrAuto('🔊 點這裡播放下一段（有旁白聲音）');
      }
      else { markVideoDone(state.id); afterMedia(); }
    };
    if (clipNarr && !clipNarr.done && clipNarr.id === id && clipNarr.clip === clip) clipNarr.then = go; else go();
  });
  video.addEventListener('error', function () {
    // 影片載入失敗時改顯示文字與語音
    var n = NODES[state.id];
    video.classList.add('hidden');
    $('voiceCard').classList.remove('hidden');
    $('btnRate').classList.remove('hidden');
    setReadText('（影片暫時無法播放）' + (n.script || n.corePoint || ''));
    $('btnReadText').classList.add('hidden');
    if (n.slides && n.slides.length) { $('slideWrap').classList.remove('hidden'); $('voiceCard').classList.add('with-slide'); showSlide(0); }
    $('btnPlay').textContent = '▶ 朗讀';
  });

  /* ───────── 圖卡 ───────── */
  function showSlide(i) {
    var n = NODES[state.id]; if (!n.slides || !n.slides[i]) return;
    state.slide = i;
    var img = $('slideImg'), sl = n.slides[i];
    var src = sl.src + (window.ERAS_VER ? '?v=' + window.ERAS_VER : '');
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    img.alt = sl.alt || n.slides[0].alt || n.title;
    markSlideDots();
  }
  function markSlideDots() {
    Array.prototype.forEach.call($('slideDots').children, function (b, k) { b.classList.toggle('on', k === state.slide); });
  }
  /* ───────── 朗讀＋逐字變色 ─────────
   * 旁白文字拆成一個字一個 span；朗讀時「已讀」變青綠色、「正在讀」的字黃底標示，幫助長者跟著讀。
   * 同步方式：(1) 依標點分句朗讀，每句開始時對齊到該句第一個字；
   *           (2) 瀏覽器有 boundary 事件時（Chrome、Android、新版 iOS）以事件位置校正；
   *           (3) 沒有事件時（部分 iOS Safari）依語速估算每秒字數推進，最多停在該句最後一字。 */
  function setReadText(text) {
    var p = $('voiceText'); p.innerHTML = ''; p.scrollTop = 0;
    state.readText = text; state.readChars = []; state.hlAt = -1;
    text.split('').forEach(function (ch) { var sp = document.createElement('span'); sp.textContent = ch; p.appendChild(sp); state.readChars.push(sp); });
  }
  function hl(i) {
    var cs = state.readChars || [];
    if (i === state.hlAt) return; state.hlAt = i;
    for (var k = 0; k < cs.length; k++) cs[k].className = k < i ? 'rd' : (k === i ? 'cur' : '');
    var c = cs[i], p = $('voiceText');
    if (c && p.scrollHeight > p.clientHeight + 4) {
      var top = c.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop;
      if (top < p.scrollTop || top > p.scrollTop + p.clientHeight - 30) p.scrollTop = Math.max(0, top - p.clientHeight / 3);
    }
  }
  function clearHl() { state.hlAt = -2; (state.readChars || []).forEach(function (sp) { sp.className = ''; }); }
  function slideBounds() {   // 每張圖卡文字在全文中的起點
    var n = NODES[state.id], t = state.readText || '', at = 0;
    return (n.slides || []).map(function (sl) { var i = t.indexOf(sl.text, at); if (i < 0) i = at; at = i + sl.text.length; return i; });
  }
  function readBtn() { return $('btnReadText').classList.contains('hidden') ? $('btnPlay') : $('btnReadText'); }
  function setReadBtn(on) {
    var b = readBtn();
    b.textContent = b.id === 'btnReadText' ? (on ? '■ 停止朗讀' : '🔊 朗讀文字') : (on ? '■ 停止' : '▶ 朗讀');
  }
  function stopRead() {
    state.speakToken = (state.speakToken || 0) + 1;
    if (state.hlTimer) { clearInterval(state.hlTimer); state.hlTimer = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (state.speaking) { state.speaking = false; setReadBtn(false); }
    clearHl();
  }
  /* 朗讀用讀音修正（2026-11-30 使用者需求：檢查發音）：只改「念出來的字」，畫面文字不變。
   * 瀏覽器中文語音常把 ERAS 念成英文單字、盡早念成 jìn、量血糖念成 liàng、119 念成一百一十九。 */
  var SAY_FIX = [
    [/ERAS/g, 'E R A S'],
    [/盡(早|快|量)/g, '儘$1'],
    [/量(血糖|血壓|體溫|您的身高|好造口)/g, '測量$1'],
    [/119/g, '一一九'],
    [/(^|[^0-9])2 ?小時/g, '$1兩小時']
  ];
  function sayText(t) { SAY_FIX.forEach(function (f) { t = t.replace(f[0], f[1]); }); return t; }
  function readAloud(from, onDone) {
    if (!('speechSynthesis' in window)) return;
    stopRead();
    var text = state.readText || '', nodeAt = state.id, token = state.speakToken;
    var slideMode = !$('slideWrap').classList.contains('hidden') && NODES[state.id].slides;
    var bounds = slideMode ? slideBounds() : [];
    // 分句：句號、問號、驚嘆號、分號、逗號後切開；圖卡交界也切開
    var cuts = [from], re = /[。！？；，!?;,]/g, m;
    while ((m = re.exec(text))) if (m.index + 1 > from && m.index + 1 < text.length) cuts.push(m.index + 1);
    bounds.forEach(function (b) { if (b > from) cuts.push(b); });
    cuts.push(text.length);
    cuts = cuts.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
    var chunks = [];
    for (var i = 0; i < cuts.length - 1; i++) if (text.slice(cuts[i], cuts[i + 1]).trim()) chunks.push([cuts[i], cuts[i + 1]]);
    var v = speechSynthesis.getVoices().filter(function (x) { return /zh[-_]TW/i.test(x.lang); })[0];
    var ci = 0, base = 0, baseT = 0, end = 0;
    var cps = 4.8 * state.rate;   // 估算：中文朗讀每秒約 4～5 字
    state.hlTimer = setInterval(function () {
      if (token !== state.speakToken) return;
      var est = base + Math.floor((Date.now() - baseT) / 1000 * cps);
      hl(Math.min(est, end - 1));
    }, 100);
    function finish(ok) {
      if (token !== state.speakToken) return;
      clearInterval(state.hlTimer); state.hlTimer = null;
      state.speaking = false; setReadBtn(false);
      if (ok) { hl((state.readChars || []).length); if (onDone && nodeAt === state.id) onDone(nodeAt); }
    }
    function next() {
      if (token !== state.speakToken || nodeAt !== state.id) return;
      if (ci >= chunks.length) return finish(true);
      var c = chunks[ci]; base = c[0]; end = c[1]; baseT = Date.now(); hl(base);
      if (slideMode) { var k = 0; bounds.forEach(function (b, j) { if (c[0] >= b) k = j; }); if (k !== state.slide) showSlide(k); }
      var shown = text.slice(c[0], c[1]), said = sayText(shown), ratio = shown.length / Math.max(1, said.length);
      var u = new SpeechSynthesisUtterance(said);
      u.lang = 'zh-TW'; u.rate = state.rate; if (v) u.voice = v;
      u.onstart = function () { baseT = Date.now(); started = true; hideTap(); };
      u.onboundary = function (e) { if (typeof e.charIndex === 'number' && token === state.speakToken) { base = c[0] + Math.round(e.charIndex * ratio); baseT = Date.now(); hl(Math.min(base, end - 1)); } };
      u.onend = function () { ci++; next(); };
      u.onerror = function (e) { if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; finish(false); };
      speechSynthesis.speak(u);
    }
    var started = false;
    state.speaking = true; setReadBtn(true);
    next();
    if (state.autoStarting) setTimeout(function () {   // 自動導覽時語音沒有開始（手機需要先點一下）→ 顯示「點這裡開始」
      if (!started && token === state.speakToken && nodeAt === state.id) { stopRead(); showTap('▶ 點這裡開始朗讀'); }
    }, 3000);
  }
  function speakSlides(k) {   // 從第 k 張圖卡開始朗讀；全部讀完視同看完
    var b = slideBounds(); readAloud(b[k] || 0, function (id) { markVideoDone(id); afterMedia(); });
  }
  function speak() {   // 無影片（或影片無法播放）時朗讀全文；讀完視同看完
    readAloud(0, function (id) { if (video.classList.contains('hidden')) markVideoDone(id); afterMedia(); });
  }
  function stopMedia() {
    try { video.pause(); } catch (e) {}
    stopRead();
    stopAnkle();
    clearAutoNext();
  }
  $('btnPlay').addEventListener('click', function () {
    track.lastActivity = Date.now();
    if (!video.classList.contains('hidden')) {
      if (video.paused) video.play().catch(function () {}); else video.pause();
      return;
    }
    if (state.speaking) stopRead();
    else if (NODES[state.id].slides && NODES[state.id].slides.length && !$('slideWrap').classList.contains('hidden')) speakSlides(0);
    else speak();
  });
  /* 影片下方文字的朗讀按鈕（影片較短、或影片沒有旁白時使用） */
  $('btnReadText').addEventListener('click', function () {
    track.lastActivity = Date.now();
    if (state.speaking) { stopRead(); return; }
    try { video.pause(); } catch (e) {}
    readAloud(0, null);
  });
  $('btnRate').addEventListener('click', function () {
    state.rate = state.rate < 1 ? 1.0 : 0.85;
    this.textContent = '語速：' + (state.rate < 1 ? '慢' : '標準');
  });

  /* ───────── 大字體 ───────── */
  $('btnFont').addEventListener('click', function () {
    document.documentElement.classList.toggle('large');
    try { localStorage.setItem('eras_large', document.documentElement.classList.contains('large') ? '1' : ''); } catch (e) {}
  });
  try { if (localStorage.getItem('eras_large')) document.documentElement.classList.add('large'); } catch (e) {}

  /* ───────── 禁食試算 ───────── */
  function fmt(mins) {
    var prefix = '當日 ';
    if (mins < 0) { mins += 1440; prefix = '前一日 '; }
    return prefix + String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
  }
  function calcFasting() {
    var v = ($('surgTime').value || '08:00').split(':').map(Number);
    var t = v[0] * 60 + v[1];
    $('cutSolid').textContent = fmt(t - 480);
    $('cutLiquid').textContent = fmt(t - 120);
  }
  $('surgTime').addEventListener('change', calcFasting);

  /* ───────── 踝幫浦跟練 ───────── */
  var ankle = { timer: null, step: 0, count: 0 };
  function stopAnkle() {
    clearInterval(ankle.timer); ankle.timer = null;
    $('btnAnkle').textContent = '開始跟練';
    $('ankleCue').textContent = '按下開始，跟著節拍一起做';
  }
  $('btnAnkle').addEventListener('click', function () {
    if (ankle.timer) { stopAnkle(); return; }
    ankle.step = 0;
    this.textContent = '停止';
    var tick = function () {
      var phase = Math.floor(ankle.step / 5) % 2, sec = 5 - (ankle.step % 5);
      $('ankleCue').textContent = (phase === 0 ? '腳尖用力往身體勾' : '腳背往下壓') + '　' + sec;
      track.lastActivity = Date.now();
      ankle.step += 1;
      if (ankle.step % 10 === 0) { ankle.count += 1; $('ankleCount').textContent = ankle.count; }
    };
    tick();
    ankle.timer = setInterval(tick, 1000);
  });

  /* ───────── 自動導覽（2026-11-30 使用者需求：影片自動播放、不用病人按，引導完成整個衛教流程） ─────────
   * 每進入一個項目就自動播放影片（或自動朗讀圖卡／文字）；播完後：
   *   有自我檢核 → 語音與畫面提示勾選，全部勾選後 3 秒自動進入下一項；
   *   有選項（分流題） → 提示選擇；有工具或問卷 → 提示完成後再按下一步；
   *   其他 → 5 秒倒數後自動進入下一項。
   * 手機瀏覽器規定「有聲音的播放」第一次必須由使用者點擊觸發：登入時按「開始觀看」就算第一次點擊；
   * 若仍被擋（例如重新打開 App 直接回到上次的項目），畫面會出現大的「點這裡開始播放」按鈕。 */
  state.auto = (function () { try { return localStorage.getItem('eras_crs_auto') !== 'off'; } catch (e) { return true; } })();
  var bar = document.createElement('div'); bar.className = 'guide-bar'; bar.id = 'guideBar';
  bar.innerHTML = '<span id="guideMsg"></span><button type="button" id="btnAuto"></button>';
  $('player').parentNode.insertBefore(bar, $('player'));
  var tap = document.createElement('button'); tap.type = 'button'; tap.className = 'tap-start hidden'; tap.id = 'tapStart';
  $('player').appendChild(tap);
  function guide(msg) { $('guideMsg').textContent = msg || (state.auto ? '自動導覽：影片會自動播放，請跟著畫面提示完成。' : '自動導覽已暫停，請自行按播放與下一步。'); }
  function setAutoBtn() { $('btnAuto').textContent = state.auto ? '⏸ 暫停自動導覽' : '▶ 開啟自動導覽'; $('guideBar').classList.toggle('off', !state.auto); }
  /* 旁白片段：先顯示「點這裡開始播放」，1 秒內沒點就自動播放並朗讀（2026-12-23 使用者要求） */
  var autoTapTimer = null;
  function tapOrAuto(label) {
    showTap(label);
    clearTimeout(autoTapTimer);
    var id = state.id, clip = state.clip;
    autoTapTimer = setTimeout(function () {
      if (state.id !== id || state.clip !== clip || tap.classList.contains('hidden') || !video.paused) return;
      hideTap(); guide(mediaMsg(NODES[state.id]));
      narrateClip(true);
      video.play().catch(function () { showTap('▶ 點這裡開始播放'); });
    }, 1000);
  }
  function showTap(label) { tap.textContent = label; tap.classList.remove('hidden'); guide('請點一下畫面上的「開始」按鈕，之後會自動播放。'); }
  function hideTap() { tap.classList.add('hidden'); }
  function clearAutoNext() { if (state.autoTimer) { clearInterval(state.autoTimer); state.autoTimer = null; } }
  function sayPrompt(text) {   // 簡短語音提示（不影響逐字變色）
    if (!state.auto || !('speechSynthesis' in window)) return;
    try { var u = new SpeechSynthesisUtterance(sayText(text)); u.lang = 'zh-TW'; u.rate = state.rate; speechSynthesis.speak(u); } catch (e) {}
  }
  function focusPlayer() {   // 把「導覽提示＋影片」放到畫面上方（扣掉固定在頂端的標題列）
    var g = $('guideBar'); if (!g) return;
    var topbar = document.querySelector('.topbar');
    var abs = g.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo(0, Math.max(0, abs - 120));
    var stickyBottom = topbar && getComputedStyle(topbar).position === 'sticky' ? Math.max(0, topbar.getBoundingClientRect().bottom) : 0;
    window.scrollBy(0, g.getBoundingClientRect().top - stickyBottom - 8);
  }
  function mediaMsg(n) {
    if (n.videos && n.videos.length && !video.classList.contains('hidden')) return '▶ 影片會自動播放，看完後請依畫面提示完成。';
    if (n.slides && n.slides.length && !$('slideWrap').classList.contains('hidden')) return '🔊 正在為您朗讀，圖片會跟著換，請看著文字一起聽。';
    return '🔊 這段還沒有影片，正在為您朗讀說明；黃色標示的字就是現在念到的地方。';
  }
  function autoMedia() {
    var n = NODES[state.id];
    guide(mediaMsg(n));
    if (n.videos && n.videos.length && !video.classList.contains('hidden')) {
      if (hasClipSay() && video.currentTime < 0.5) { tapOrAuto('🔊 點這裡開始播放（有旁白聲音）'); return; }   // 旁白片段一律由點擊開始，朗讀才會出聲
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () { showTap('▶ 點這裡開始播放'); });
      return;
    }
    if (!('speechSynthesis' in window) || !(state.readText || '').trim()) { afterMedia(); return; }
    state.autoStarting = true;
    if (n.slides && n.slides.length && !$('slideWrap').classList.contains('hidden')) speakSlides(0); else speak();
    state.autoStarting = false;
  }
  function countdown(sec, msg) {
    var n = NODES[state.id], id = state.id, left = sec;
    clearAutoNext();
    var show = function () { guide(msg + left + ' 秒後自動進入下一項。'); };
    show();
    state.autoTimer = setInterval(function () {
      left -= 1;
      if (!state.auto || state.id !== id) { clearAutoNext(); return; }
      if (left <= 0) { clearAutoNext(); if (n.next) goTo(n.next); return; }
      show();
    }, 1000);
  }
  function scrollTo(el) { if (el && !el.classList.contains('hidden')) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  function allChecked(n) {
    var p = Store.current(), r = (p && p.nodes[state.id]) || {}, c = r.checks || [];
    return !n.checklist || !n.checklist.length || n.checklist.every(function (_, i) { return !!c[i]; });
  }
  function afterMedia() {
    state.mediaFinished = state.id;
    if (!state.auto) return;
    var n = NODES[state.id];
    if (n.end) { guide('恭喜您完成全部衛教！有問題請聯絡個管師。'); return; }
    if (n.checklist && n.checklist.length && !allChecked(n)) {
      guide('請看下方「自我檢核」，了解了就打勾；全部勾完會自動進入下一項。');
      scrollTo($('checkCard')); sayPrompt('請在下方，了解了就打勾。'); return;
    }
    afterChecks(n, true);
  }
  function afterChecks(n, fromMedia) {
    if (!state.auto || !allChecked(n)) return;
    var p = Store.current(), r = (p && p.nodes[state.id]) || {};
    if (!r.videoDone) return;   // 影片還沒看完
    if (state.speaking || (!video.classList.contains('hidden') && !video.paused && !video.ended)) return;   // 還在播放／朗讀，播完再處理
    // 只有「下一步」一個選項（例如造口照護①→②→③→④）：視同下一步，倒數後自動前往
    if (n.options && n.options.length === 1 && !n.question) {
      var only = n.options[0], id0 = state.id, left0 = fromMedia ? 5 : 3;
      clearAutoNext();
      var show0 = function () { guide((fromMedia ? '本段播放完畢，' : '已全部勾選，') + left0 + ' 秒後自動前往「' + only.label.replace(/^下一步：/, '') + '」。'); };
      show0();
      state.autoTimer = setInterval(function () {
        left0 -= 1;
        if (!state.auto || state.id !== id0) { clearAutoNext(); return; }
        if (left0 <= 0) { clearAutoNext(); goTo(only.target); return; }
        show0();
      }, 1000);
      return;
    }
    if (n.options && n.options.length) {
      guide('請在下方選擇符合您情形的選項。'); scrollTo($('nodeQuestion').classList.contains('hidden') ? $('nodeOptions') : $('nodeQuestion'));
      sayPrompt('請在下方選擇符合您情形的選項。'); return;
    }
    if (n.tool || n.survey) { guide('請完成下方的練習或填寫，完成後按「下一步」。'); scrollTo($(n.tool === 'fasting' ? 'toolFasting' : n.tool === 'ankle' ? 'toolAnkle' : 'surveyCard')); return; }
    if (!n.next) return;
    countdown(fromMedia ? 5 : 3, fromMedia ? '本段播放完畢，' : '已全部勾選，');
  }
  tap.addEventListener('click', function () {
    clearTimeout(autoTapTimer); hideTap(); track.lastActivity = Date.now();
    speechReady = true;
    // 在點擊當下就開始朗讀（iPhone 規定：朗讀要在使用者點擊時開始），再播放影片
    if (!video.classList.contains('hidden') && hasClipSay() && video.currentTime < 0.5) narrateClip();
    if (!video.classList.contains('hidden')) video.play().catch(function () { showTap('▶ 點這裡開始播放'); });
    else { var n = NODES[state.id]; if (n.slides && n.slides.length && !$('slideWrap').classList.contains('hidden')) speakSlides(0); else speak(); }
    guide(mediaMsg(NODES[state.id]));
  });
  $('btnAuto').addEventListener('click', function () {
    state.auto = !state.auto;
    try { localStorage.setItem('eras_crs_auto', state.auto ? 'on' : 'off'); } catch (e) {}
    setAutoBtn();
    if (!state.auto) { clearAutoNext(); hideTap(); guide(); return; }
    var p = Store.current(), r = (p && p.nodes[state.id]) || {};
    if (r.videoDone && (video.classList.contains('hidden') || video.ended)) afterMedia(); else autoMedia();
  });
  // 第一次點擊時順便解鎖手機語音（iOS 需要使用者動作後才能朗讀）
  function unlockSpeech() {
    if (speechReady) return;
    speechReady = true;
    try { if ('speechSynthesis' in window && !state.speaking) var z = new SpeechSynthesisUtterance(' '); z.volume = 0; speechSynthesis.speak(z); } catch (e) {}
  }
  document.addEventListener('pointerdown', unlockSpeech, true);
  document.addEventListener('keydown', unlockSpeech, true);
  setAutoBtn(); guide();

  /* 關閉「我有疑問」或問卷後，自動導覽接著播放（模擬測試發現：關閉後影片停住、畫面沒有任何提示） */
  function resumeAuto() {
    if (!state.auto || !state.id) return;
    var openOverlay = Array.prototype.some.call(document.querySelectorAll('.overlay'), function (o) { return !o.classList.contains('hidden'); });
    if (openOverlay) return;
    if (state.speaking || (!video.classList.contains('hidden') && !video.paused)) return;
    if (state.mediaFinished === state.id) afterMedia(); else autoMedia();
  }
  // 離開 App（接電話、切到別的程式）再回來時，手機會把影片停住 → 回來後接著播
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && state.auto && !state.autoTimer && state.mediaFinished !== state.id) setTimeout(resumeAuto, 600);
  });

  window.ERAS_APP = { currentNode: function () { return state.id; }, stopMedia: stopMedia, resume: resumeAuto };
  start();
})();
