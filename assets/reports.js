/*
 * 團隊端報表寫入後台試算表（App 內不再顯示研究資料、內容審核狀態、指標定義分頁）
 * 管理者登入後、以及每次同步完成後（有變動才寫），自動把下列工作表更新到 Google 試算表：
 *   研究資料_去識別化、研究資料_含病歷號、Teachback逐項明細、內容審核狀態、指標定義
 */
(function () {
  var Cloud = window.ERAS_CLOUD;
  if (!Cloud || !Cloud.enabled) return;
  var NODES = window.ERAS_NODES, ORDER = window.ERAS_ORDER, STAGES = window.ERAS_STAGES || [];
  var DEFS = [
[
"指標",
"定義",
"資料來源"
],
[
"觀看次數",
"病人進入該項目畫面的次數。離開後再次進入，次數加 1。",
"病人端每次切換項目時記錄"
],
[
"觀看時間",
"該項目畫面在前景顯示的累計秒數。畫面切到背景，或超過 3 分鐘沒有任何操作且影片／語音未播放時，不計時。",
"病人端每秒判斷，每 5 秒寫入"
],
[
"影片播放時間",
"該項目影片實際播放的累計秒數（快轉跳過的部分不計）。",
"影片播放進度"
],
[
"總觀看時間",
"同一位病人所有項目「觀看時間」的加總。",
"由上述欄位計算"
],
[
"主要項目已看",
"主線項目中觀看次數 ≥ 1 的項目數，除以主線項目總數。補充說明（分流）項目不列入分母。",
"由上述欄位計算"
],
[
"主要項目已完成",
"主線項目中「完成」的項目數 ÷ 主線項目總數。完成＝影片播放到最後（多段影片須播完最後一段；影片無法播放時，聽完文字朗讀視同看完；無影片項目進入即算）且該項目「理解自我檢核」全部打勾（病人自評，非醫護人員評核，不列入衛教理解達成率）。檢核表要等影片看完才能勾選；取消任一勾選即恢復為未完成。",
"病人端影片播放結束事件、理解自我檢核勾選"
],
[
"衛教理解達成率",
"沿用膝關節 App 架構（原依 11/19 論文計畫書）；大腸直腸版 15 題皆為草案，待團隊審定：ERAS 個管師以 teach-back 理解查核表評估五個衛教階段各 3 項、共 15 項核心確認項目，各項評為已理解、部分理解、尚未理解或未評估（須記錄原因）。首次通過率＝首次評為「已理解」項目數 ÷ 15 × 100%；再次衛教後達成率＝最後一次評為「已理解」項目數 ÷ 15 × 100%。未評估項目不視為已理解，也不自分母排除，另列數量與原因。病人在 App 內的勾選式自我檢核不列入。",
"團隊端「Teach-back 理解查核表」分頁（個管師）"
],
[
"App 使用情形",
"T0 至 T1 期間：五個衛教階段（不含開場、結語）各自的影片播放次數（影片從頭開始播放即計 1 次）、觀看日期數、首次與最後觀看時間、完成之主要項目數與完成之衛教階段數（該階段主要項目全部完成；開場、結語不列入）。再次衛教（自主複習）次數：教導病人或家屬於任何時間、不限次數回 App 複習；T0 至 T1 期間各衛教項目第 2 次以後的觀看各計 1 次（有影片的項目以影片從頭播放次數計，無影片的項目以進入次數計），另列複習日數（首次觀看日以外的觀看日數）。teach-back 的「再次評估項目數」另列，不與自主複習混用。",
"病人端播放紀錄、teach-back 查核表"
],
[
"ERAS 清單執行率",
"每個項目取最新一筆紀錄，狀態為「已執行」的項目數 ÷ 清單項目總數（大腸直腸重大手術 53 項）。尚未紀錄的項目視為未執行。健保支付規範要求達 60% 以上；官方是否排除「不適用」項目，待確認。",
"ERAS 團隊照護紀錄"
],
[
"滿意度平均分數",
"院內現行 ERAS 病人滿意度調查表，非常滿意 5 分～非常不滿意 1 分（網頁設定）。各題平均＝分數加總 ÷ 該題填答人數；「滿意＋非常滿意」比率＝選這兩項的人數 ÷ 該題填答人數。第 16 題僅曾有手術經驗者作答。每位病人（病歷號＋門診日期）保留最後一次填寫的答案。",
"病人端出院滿意度問卷"
],
[
"同一位病人",
"病歷號＋門診日期相同，視為同一位病人，多次登入的紀錄會累加。",
"登入資料"
]
];
  function stageName(id) { var s = STAGES.filter(function (x) { return x.id === id; })[0]; return s ? s.name : id; }
  function review() {
    var t = [['階段', '項目', '類型', '影片', '審核狀態']];
    ORDER.forEach(function (k) {
      var n = NODES[k];
      t.push([stageName(n.stage), n.title, n.branch ? '補充說明' : '主線', n.videos ? n.videos.length + ' 段' : '語音朗讀', n.review === 'pending' ? '待確認' : '沿用原內容']);
    });
    return t;
  }
  function isAdmin() { return window.ERAS_TEAM && window.ERAS_TEAM.isAdmin && window.ERAS_TEAM.isAdmin(); }
  var last = '', timer = null, busy = false;
  function build() {
    var R = window.ERAS_RESEARCH, sh = {};
    if (R && R.table) { sh['研究資料_去識別化'] = R.table(false); sh['研究資料_含病歷號'] = R.table(true); sh['Teachback逐項明細'] = R.tbTable(); }
    sh['內容審核狀態'] = review();
    sh['指標定義'] = DEFS;
    return sh;
  }
  function push() {
    timer = null;
    if (busy || !isAdmin() || !Cloud.who()) return;
    var sh = build(), key = JSON.stringify(sh);
    if (key === last) return;
    busy = true;
    Cloud.report(sh).then(function (res) { busy = false; if (res && res.ok) last = key; })
      .catch(function () { busy = false; });
  }
  function later(ms) { if (timer) clearTimeout(timer); timer = setTimeout(push, ms || 4000); }
  Cloud.onChange(function () { later(4000); });
  window.ERAS_REPORTS = { push: function () { later(500); } };
  later(6000);
  setInterval(function () { if (!timer) push(); }, 20000);   // 有變動才寫入（內容相同不送出）
})();
