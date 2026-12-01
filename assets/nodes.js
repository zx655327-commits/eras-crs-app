/*
 * 大腸直腸重大手術 ERAS 互動影音衛教：節點資料（骨架草案 2026-11-23）
 *
 * ※ 本檔所有衛教內容皆為草案（review: 'pending'），上線前須經大腸直腸外科醫師、麻醉科、
 *    造口護理師（造口支線）、營養師、物理治療師、藥師審閱。
 * ※ 影片尚未拍攝：每個項目標 videoTodo，暫以文字＋語音朗讀（TTS）呈現；拍攝後在 videos 填入檔名。
 * ※ 標示「待院內確認」者為各院做法不同的項目（腸道準備、口服抗生素、鼻胃管、禁食時間、
 *    術後飲食進程、造口用品等），院內未確認前不得當成正式指示。
 * ※ cite：對應「全民健康保險術後加速康復推廣計畫」（115/8/4 修正）附件七 大腸直腸重大手術
 *    ERAS 個案照護執行項目清單（CRS01，公告 PDF 第 26–28 頁）之項目代碼（見 care_items.js）。
 *    衛教內容本身不是公告原文，是依清單項目撰寫給病人看的說明。
 *
 * 欄位：stage 階段；main 主線（列入進度）；branch 分流支線；title 標題；script 朗讀稿；
 *       corePoint 重點；redFlag 警示；checklist 病人自我檢核；question/options 互動分流；
 *       tool 'fasting' 禁食試算器 / 'ankle' 踝幫浦跟練；survey 顯示出院滿意度；end 結尾。
 */
window.ERAS_STAGES = [
  /* 五個衛教階段為骨架草案，依附件七時序（門診→住院當天→手術→術後→出院）歸併，待 ERAS 團隊確認 */
  { id: 'intro', name: '開場', extra: true },
  { id: 's1', name: '門診與術前準備' },        // 附件七 ◎門診 op1–op11
  { id: 's2', name: '入院與手術當天' },        // ◎住院當天 ad1–ad6、◎手術當天 sd1–sd5、◎手術中 io1–io8
  { id: 's3', name: '術後疼痛與噁心嘔吐' },    // ◎手術後 po1–po3
  { id: 's4', name: '術後恢復：進食、活動與管路' }, // ◎手術後 po4–po12
  { id: 's5', name: '出院照護與追蹤' },        // ◎出院當天 dc1–dc6、◎出院追蹤 fu1–fu5；造口支線
  { id: 'end', name: '結語', extra: true }
];
window.ERAS_EDU_STAGES = window.ERAS_STAGES.filter(function (s) { return !s.extra; });

window.ERAS_NODES = {
  /* ───────── 開場 ───────── */
  welcome: {
    stage: 'intro', main: true, review: 'pending', videoTodo: true,
    title: '歡迎觀看大腸直腸手術 ERAS 衛教',
    /* 影片（2026-11-30）：第 1 段 v/c01_1.mp4 ＝使用者提供「第一幕歡迎詞.mp4」（C01 鏡 1，AI 生成；原字幕「大腸直手術 衛教」有錯字，已覆蓋為正確字幕）；
       第 2、3 段 v/c01_2.mp4、v/c01_3.mp4 由圖卡 welcome_2／welcome_3 轉成的靜態影片（無聲，C01 鏡 2–3）。影片無法播放時改用下方圖卡＋朗讀。 */
    videos: ['v/c01_1.mp4', 'v/c01_2.mp4', 'v/c01_3.mp4'], showScript: true,
    /* 2026-12-01 使用者要求刪除大陸腔配音、改臺灣腔：三段影片改為無聲，播放時由手機內建的臺灣國語語音（zh-TW）
       同步朗讀下列旁白（逐字取自分鏡表 C01 鏡 1–3）；朗讀未結束前不會跳下一段。 */
    clipSay: ['歡迎您和家屬一起觀看大腸直腸手術的術後加速康復衛教。', '接下來會依照門診、住院、手術、術後恢復到出院回家的順序，說明您可以怎麼準備、怎麼配合，', '幫助自己更快、更安全地恢復。'],
    /* 圖卡（2026-11-24 使用者提供，對應分鏡表 C01 鏡 1–3）：影片拍好前，以圖卡搭配語音朗讀 */
    slides: [
      { src: 'img/welcome_1.jpg', alt: '個管師在大腸直腸外科候診區迎接病人與家屬', text: '歡迎您和家屬一起觀看大腸直腸手術的術後加速康復衛教。' },
      { src: 'img/welcome_2.jpg', alt: '門診、住院、手術、術後、回家五個階段', text: '接下來會依照門診、住院、手術、術後恢復到出院回家的順序，說明您可以怎麼準備、怎麼配合，' },
      { src: 'img/welcome_3.jpg', alt: '和家屬一起看，了解每個階段的重點', text: '幫助自己更快、更安全地恢復。' }
    ],
    script: '歡迎您和家屬一起觀看大腸直腸手術的術後加速康復衛教。接下來會依照門診、住院、手術、術後恢復到出院回家的順序，說明您可以怎麼準備、怎麼配合，幫助自己更快、更安全地恢復。',
    corePoint: '歡迎您與家屬一起觀看，了解從門診到出院回家的照護重點。',
    next: 'eras_intro'
  },

  /* ───────── 第一階段：門診與術前準備 ───────── */
  eras_intro: {
    stage: 's1', main: true, review: 'pending', videoTodo: true, cite: ['op1', 'op2'],
    title: '什麼是 ERAS 術後加速康復',
    /* 影片（2026-11-24 使用者提供，各 10 秒）：
       第 1 段 v/s1_team.mp4 ＝「第一階段門診與術前準備_2.mp4」：七個職類圍繞病人、ERAS＝團隊一起照顧您（分鏡表 C02 鏡 1）
       第 2 段 v/s1_prepare.mp4 ＝「第一階段門診與術前準備 (1).mp4」：診間醫師說明，字幕「手術前先把身體調整好」（C02 鏡 2）
       （先前的「第一階段門診與術前準備.mp4」同場景、無字幕，視為舊版已替換；原檔保留於素材資料夾，待使用者確認）
       影片較短，未涵蓋全部旁白，故影片下方同時顯示本段文字（showScript）。無法播放時改用下方圖卡與語音朗讀。 */
    videos: ['v/s1_team.mp4', 'v/s1_prepare.mp4'], showScript: true,
    /* 2026-12-01：兩段原配音讀音有誤（外科／手術風險），已改為無聲，由手機臺灣國語語音同步朗讀（分鏡表 C02 鏡 1、2） */
    clipSay: ['術後加速康復，英文簡稱 ERAS，是由外科醫師、麻醉科醫師、個管師、營養師、物理治療師、藥師和護理師一起合作的照護方式。', '醫師會先跟您說明手術風險，並評估您的慢性病，在手術前把身體調整到比較好的狀態。'],
    /* 圖卡（2026-11-24 使用者提供，對應分鏡表 C02 鏡 1）；鏡 2–4 尚無圖卡，沿用同一張 */
    slides: [
      { src: 'img/eras_team.jpg', alt: 'ERAS 跨團隊：外科醫師、麻醉科醫師、個管師、營養師、物理治療師、藥師、護理師圍繞病人', text: '術後加速康復，英文簡稱 ERAS，是由外科醫師、麻醉科醫師、個管師、營養師、物理治療師、藥師和護理師一起合作的照護方式。' },
      { src: 'img/eras_team.jpg', text: '醫師會先跟您說明手術風險，並評估您的慢性病，在手術前把身體調整到比較好的狀態。ERAS 不是趕您出院，而是讓您有計畫、安全地恢復。個管師會說明整個流程，並提供衛教資料，有任何問題都可以問個管師。' }
    ],
    script: '術後加速康復，英文簡稱 ERAS，是由外科醫師、麻醉科醫師、個管師、營養師、物理治療師、藥師和護理師一起合作的照護方式。醫師會先跟您說明手術風險，並評估您的慢性病，在手術前把身體調整到比較好的狀態。ERAS 不是趕您出院，而是讓您有計畫、安全地恢復。個管師會說明整個流程，並提供衛教資料，有任何問題都可以問個管師。',
    corePoint: 'ERAS 是跨團隊合作、有計畫的手術全期照護，目的是安全且順利地恢復。',
    checklist: [
      '了解 ERAS 是團隊合作的照護方式，不是趕出院',
      '知道個管師是誰、有問題可以找個管師'
    ],
    next: 'tests'
  },
  tests: {
    stage: 's1', main: true, review: 'pending', videoTodo: true, cite: ['op3', 'op4', 'op10'],
    title: '術前檢查、檢驗與貧血評估',
    /* 影片（2026-11-27 使用者提供，AI 生成）：C03 第 1 鏡（X 光・心電圖・抽血）；第 2–3 鏡尚未提供，影片下方顯示全文 */
    videos: ['v/c03_1.mp4'], showScript: true,
    script: '手術前，醫療團隊會安排胸部 X 光、心電圖和抽血檢驗，了解您的心肺功能、血糖、凝血功能、營養狀況和是否有貧血。如果有貧血，醫師可能會請您補充鐵劑，或安排其他治療，讓您在手術前有比較好的體力。請依照約好的時間完成檢查。',
    corePoint: '術前檢查是為了手術與麻醉安全；有貧血時，醫師會在手術前先處理。',
    checklist: [
      '依約完成胸部 X 光、心電圖與抽血',
      '若醫師開了鐵劑，依指示服用'
    ],
    next: 'meds'
  },
  meds: {
    stage: 's1', main: true, review: 'pending', videoTodo: true, cite: ['op7'],
    title: '主動告知用藥、保健品與慢性病',
    /* 影片（2026-11-27 使用者提供，AI 生成）：C04 第 1–3 鏡（帶齊藥袋與保健品／藥師幫您核對／不自行停藥，依醫師指示） */
    videos: ['v/c04_1.mp4', 'v/c04_2.mp4', 'v/c04_3.mp4'], showScript: true,
    script: '請把您在各醫院、診所拿的藥袋或藥單帶來，也告訴我們您吃哪些保健品。藥師和醫師會評估哪些藥要在手術前調整。抗凝血藥、糖尿病藥物，請不要自己停藥，也不要自己決定繼續吃，一定要依照醫師的指示。',
    corePoint: '帶齊藥袋與保健品給醫護人員核對；抗凝血藥、糖尿病藥物不可自行停用或續用。',
    checklist: [
      '備妥所有醫院與診所的藥袋或藥單，交給醫護人員核對',
      '告知正在吃的保健品',
      '依醫師指示決定哪些藥要停、哪些照吃，不自行停藥'
    ],
    question: '您平時有吃以下哪一類藥物嗎？（可以每一項都點進去看）',
    options: [
      { label: '抗凝血劑或抗血小板藥（如阿斯匹靈）', target: 'med_anticoag', danger: true },
      { label: '降血糖藥、排糖藥或腸泌素針劑', target: 'med_diabetes', danger: true },
      { label: '以上都沒有，繼續下一步', target: 'smoke_alcohol', primary: true }
    ],
    next: 'smoke_alcohol'
  },
  med_anticoag: {
    stage: 's1', branch: true, review: 'pending', videoTodo: true, cite: ['op7'],
    title: '抗凝血劑與抗血小板藥物：依醫師指示',
    /* 影片（2026-11-27 使用者提供，AI 生成）：C05 第 2 鏡（停藥天數不同，依指示單）；第 1、3 鏡尚未提供 */
    videos: ['v/c05_2.mp4'], showScript: true,
    script: '阿斯匹靈或其他抗凝血藥物，會影響血液凝固。每一種藥需要停藥的天數不一樣，有些甚至不需要停。請不要自己停藥，一定要依照醫師給您的指示。如果您還沒有拿到停藥指示，請聯絡個管師。',
    corePoint: '每種抗凝血藥停藥天數不同，有些不用停；一定依醫師的指示執行。',
    redFlag: '若您還沒拿到停藥指示，或不確定是否該停藥，請立即聯絡個管師。曾放心臟支架的病人，切勿自行停用阿斯匹靈。',
    checklist: [
      '確認已拿到醫師開立的術前停藥指示',
      '記下最後一次服藥的日期與時間，入院時告訴護理師'
    ],
    options: [
      { label: '我也有吃降血糖藥或排糖藥', target: 'med_diabetes' },
      { label: '回到主線，繼續下一步', target: 'smoke_alcohol', primary: true }
    ]
  },
  med_diabetes: {
    stage: 's1', branch: true, review: 'pending', videoTodo: true, cite: ['op7', 'po11'],
    title: '糖尿病藥物、排糖藥與腸泌素針劑',
    /* 影片（2026-11-30）：v/c06_1.mp4 ＝使用者提供「Text to Video_8.mp4」（C06 鏡 1，長者拿出血糖機；AI 生成字幕為亂碼，已覆蓋為「糖尿病用藥需要調整」）；鏡 2–4 尚未提供 */
    videos: ['v/c06_1.mp4'], showScript: true,
    script: '有糖尿病的人，手術前後的用藥需要調整。排糖藥和腸泌素針劑，常需要在手術前提早處理，請一定先告訴醫師和藥師，依照醫師的指示停藥或調整。手術後，護理師會定期幫您量血糖。術前是否可以喝碳水化合物飲品，也請依個管師的指示。',
    corePoint: '排糖藥、腸泌素針劑需提早告知醫師；術前碳水飲品是否可喝，依個管師指示。',
    redFlag: '若您使用排糖藥或腸泌素針劑，卻還沒有收到醫師的停藥或飲食指示，請立即聯絡個管師。',
    checklist: [
      '告訴醫師與藥師所有糖尿病藥物與針劑',
      '依醫師指示停藥或調整劑量',
      '術前碳水飲品是否可喝，依個管師指示'
    ],
    options: [
      { label: '我也有吃抗凝血劑', target: 'med_anticoag' },
      { label: '回到主線，繼續下一步', target: 'smoke_alcohol', primary: true }
    ]
  },
  smoke_alcohol: {
    stage: 's1', main: true, review: 'pending', videoTodo: true, cite: ['op8', 'op9'],
    title: '戒菸與戒酒',
    script: '抽菸和喝酒都會增加手術後傷口癒合不良、肺部併發症的機會。請盡早開始戒菸、戒酒。需要幫忙的話，個管師可以提供戒菸諮詢或轉介。',
    corePoint: '手術前盡早戒菸、戒酒，可降低術後傷口與肺部併發症；需要協助請告訴個管師。',
    checklist: [
      '開始戒菸，並告知個管師目前的抽菸情形',
      '手術前停止喝酒；有困難時主動尋求協助'
    ],
    next: 'prehab'
  },
  prehab: {
    stage: 's1', main: true, review: 'pending', videoTodo: true, cite: ['op5', 'op6'],
    title: '術前營養與體能準備',
    script: '營養師會量您的身高、體重，了解營養狀況，並設定術前的熱量和蛋白質目標，必要時會建議補充營養品。物理治療師會評估您的體能，教您術前運動和深呼吸咳嗽。請每天規律走路或做運動，並練習深呼吸：用鼻子慢慢吸氣，停三到五秒，再用嘴巴慢慢吐氣。這些準備能幫助您手術後更快下床、預防肺炎。',
    corePoint: '依營養師建議吃足熱量與蛋白質；依物理治療師指導運動並練習深呼吸咳嗽。',
    checklist: [
      '依營養師建議的熱量與蛋白質目標進食',
      '每天規律活動，並練習深呼吸咳嗽'
    ],
    next: 'admission'
  },

  /* ───────── 第二階段：入院與手術當天 ───────── */
  admission: {
    stage: 's2', main: true, review: 'pending', videoTodo: true, cite: ['ad1', 'ad5', 'ad4'],
    title: '入院後的準備與術前沐浴',
    script: '住院後，護理師會說明住院環境和手術前的準備，有任何擔心都可以說出來。手術前請依護理師指示，用肥皂或抗菌沐浴乳洗澡，減少皮膚上的細菌。醫療團隊也會評估您發生血栓的風險，可能使用藥物或彈性襪、腿部加壓等方式預防。',
    corePoint: '依指示用肥皂或抗菌沐浴乳沐浴；醫療團隊會評估並預防血栓。',
    checklist: [
      '依護理師指示完成術前沐浴',
      '有擔心或不清楚的地方，主動告訴護理師'
    ],
    next: 'bowel_prep'
  },
  bowel_prep: {
    stage: 's2', main: true, review: 'pending', videoTodo: true, cite: ['ad6'], hospitalConfirm: true,
    title: '腸道準備：依醫師指示（待院內確認）',
    script: '以前大腸手術前，大多要喝清腸藥。依照健保 ERAS 執行項目，目前建議避免常規的機械性清腸，也就是不是每個人都需要喝清腸藥。您是否需要喝清腸藥、是否需要吃口服抗生素，醫師會依照您的手術方式決定。請完全依照醫師和護理師給您的指示，不要自己買清腸藥來喝。',
    corePoint: '不是每個人都要喝清腸藥；是否清腸、是否吃口服抗生素，完全依醫師指示。',
    redFlag: '若醫師有開清腸藥，服用後出現頭暈、心悸、嚴重腹痛或嘔吐，請立即告訴護理師。',
    checklist: [
      '確認醫師是否有開清腸藥或口服抗生素',
      '有開藥時，照指示的時間與方法服用'
    ],
    next: 'fasting'
  },
  fasting: {
    stage: 's2', main: true, review: 'pending', videoTodo: true, cite: ['sd1'], hospitalConfirm: true,
    title: '術前不用整夜禁食：澄清液體喝到術前 2 小時',
    tool: 'fasting',
    script: '以前手術常從半夜就不吃不喝。現在 ERAS 的做法是避免整夜禁食：手術前 2 小時以前，可以喝清澈無渣的液體，或醫院提供的術前碳水化合物飲品。固體食物和奶類要更早停止，實際時間請依醫院的指示。糖尿病人是否喝碳水飲品，請依個管師指示。請在下方輸入手術時間，看看您的截止時間。',
    corePoint: '澄清液體與術前碳水飲品：術前 2 小時前喝完；固體食物停止時間依院內指示。',
    checklist: [
      '用「禁食試算器」輸入手術時間，記下截止時間',
      '術前 2 小時起：完全不吃不喝（含白開水、口香糖、檳榔）'
    ],
    question: '想再確認哪一部分？',
    options: [
      { label: '術前可以喝什麼？', target: 'fasting_clear' },
      { label: '我不小心在禁食時間吃了東西', target: 'fasting_violation', danger: true },
      { label: '我已清楚，繼續下一步', target: 'surgery_day', primary: true }
    ],
    next: 'surgery_day'
  },
  fasting_clear: {
    stage: 's2', branch: true, review: 'pending', videoTodo: true, cite: ['sd1'], hospitalConfirm: true,
    title: '術前可飲用的澄清液體',
    script: '可以喝的是倒在透明杯子裡看得到杯底、沒有渣的液體，例如醫院提供的術前碳水化合物飲品、白開水。牛奶、豆漿、米漿和含果粒的飲料，不算澄清液體。可以喝的量，請依醫院的指示。',
    corePoint: '可喝：術前碳水飲品、白開水等透明無渣液體；牛奶、豆漿、米漿不可。',
    checklist: [
      '確認飲品透明無渣（看得到杯底）',
      '在「手術前滿 2 小時」之前喝完'
    ],
    options: [ { label: '回到主線，繼續下一步', target: 'surgery_day', primary: true } ]
  },
  fasting_violation: {
    stage: 's2', branch: true, review: 'pending', videoTodo: true, cite: ['sd1'],
    title: '禁食期間不小心吃東西怎麼辦',
    script: '如果您在禁食時間內不小心吃了東西，請不要緊張，也不要因為怕手術延期而隱瞞。麻醉時胃裡還有食物，可能逆流嗆進肺部。請立刻告訴護理師您幾點吃了什麼、吃了多少，我們會幫您安全調整。',
    corePoint: '請立即告知護理師或麻醉團隊，切勿因擔心延期而隱瞞。',
    redFlag: '請立即告知護理師「幾點幾分吃了什麼、大約多少量」。在家請聯絡個管師，住院中請按呼叫鈴。',
    checklist: [ '立即停止繼續進食或喝水', '誠實告知進食時間、種類與份量' ],
    options: [ { label: '回到主線，繼續下一步', target: 'surgery_day', primary: true } ]
  },
  surgery_day: {
    stage: 's2', main: true, review: 'pending', videoTodo: true, cite: ['sd2', 'sd3', 'sd5'],
    title: '手術當天：核對身分與預防感染',
    script: '手術當天請換上病人服，取下假牙、飾品和指甲油。醫護人員會多次核對您的姓名和手術資料，這是保障安全的重要步驟。為了預防傷口感染，會在劃刀前 60 分鐘內給您預防性抗生素，並用消毒液清潔皮膚。手術前一般不會常規給您鎮定或抗焦慮的藥，如果您覺得緊張，可以告訴醫護人員。',
    corePoint: '多次核對身分是為了安全；劃刀前會給預防性抗生素並消毒皮膚。',
    checklist: [
      '更換病人服，取下假牙、飾品與指甲油',
      '配合醫護人員核對姓名與手術資料'
    ],
    next: 'anesthesia'
  },
  anesthesia: {
    stage: 's2', main: true, review: 'pending', videoTodo: true, cite: ['op11', 'sd4', 'io1', 'io2', 'io3', 'io4', 'io5'],
    title: '麻醉、止痛計畫與術中保溫',
    script: '麻醉科醫師會在手術前訪視您，評估麻醉風險、手術後噁心嘔吐的風險，並和您討論止痛計畫，例如止痛藥、神經阻斷或硬脊膜外止痛。手術中，麻醉團隊會持續監測您的血壓、心跳、血氧、體溫和麻醉深度，並注意保溫和點滴的量，讓您的身體維持穩定。',
    corePoint: '麻醉科會評估風險、預防噁心嘔吐，並規劃多模式止痛；術中全程監測並保溫。',
    checklist: [
      '告訴麻醉科醫師過去麻醉後是否有噁心嘔吐、暈車體質',
      '了解自己的止痛計畫'
    ],
    next: 'tubes'
  },
  tubes: {
    stage: 's2', main: true, review: 'pending', videoTodo: true, cite: ['io6', 'io7', 'io8', 'po4', 'po5'], hospitalConfirm: true,
    title: '醒來後身上可能有的管路',
    script: 'ERAS 的原則是盡量採用微創手術，並避免常規放置鼻胃管和腹部引流管。依照您的手術情形，醒來時身上可能有點滴、尿管，或少數情況會有引流管。醫師每天都會評估，能拔的管路會盡早拔除。請不要自己拉扯管路，有不舒服請告訴護理師。',
    corePoint: '盡量不放鼻胃管與引流管；有放的管路，醫師每天評估、盡早拔除。',
    checklist: [
      '了解醒來後可能有的管路',
      '不自行拉扯管路，不舒服時告訴護理師'
    ],
    next: 'pain'
  },

  /* ───────── 第三階段：術後疼痛與噁心嘔吐 ───────── */
  pain: {
    stage: 's3', main: true, review: 'pending', videoTodo: true, cite: ['po1', 'po3'],
    title: '止痛是為了能活動：0～10 分疼痛評估',
    script: '手術後把疼痛控制好，是為了讓您能深呼吸、咳嗽、翻身和下床。醫療團隊會合併使用多種止痛方式，例如口服止痛藥、自控式止痛或神經阻斷。護理師會請您用 0 到 10 分說出疼痛程度，0 分是不痛，10 分是想像中最痛。請誠實說出來，不要忍痛。',
    corePoint: '用 0～10 分誠實說出疼痛程度；疼痛控制好才能下床活動。',
    checklist: [
      '會用 0～10 分說出自己的疼痛程度',
      '疼痛影響休息或活動時，主動告訴護理師'
    ],
    question: '請選一個最接近您現在（或想了解）的情形：',
    options: [
      { label: '輕度 0～3 分：可以休息與活動', target: 'pain_mild' },
      { label: '中度 4～6 分：影響睡眠或不敢動', target: 'pain_moderate' },
      { label: '7～10 分劇痛，或腹痛越來越厲害、發燒', target: 'pain_severe', danger: true }
    ],
    next: 'ponv'
  },
  pain_mild: {
    stage: 's3', branch: true, review: 'pending', videoTodo: true, cite: ['po3'],
    title: '輕度疼痛：維持用藥，把握下床時機',
    script: '疼痛在 3 分以下，表示目前止痛效果不錯。請依照醫護人員的指示用藥，把握這個時候下床活動。',
    corePoint: '依指示用藥，把握時機下床活動。',
    options: [ { label: '回到主線，繼續下一步', target: 'ponv', primary: true } ]
  },
  pain_moderate: {
    stage: 's3', branch: true, review: 'pending', videoTodo: true, cite: ['po1', 'po3'],
    title: '中度疼痛：請護理師評估',
    script: '疼痛在 4 到 6 分，已經影響睡眠或讓您不敢動，請告訴護理師。護理師會評估原因，並依醫囑調整止痛方式。',
    corePoint: '請告訴護理師，依醫囑調整止痛，不要忍痛。',
    checklist: [ '主動告訴護理師疼痛分數與位置' ],
    options: [ { label: '回到主線，繼續下一步', target: 'ponv', primary: true } ]
  },
  pain_severe: {
    stage: 's3', branch: true, review: 'pending', videoTodo: true, cite: ['po3'],
    title: '劇痛或異常症狀：立即求助',
    script: '如果疼痛到 7 分以上，或肚子越來越痛、越來越脹、發燒、冒冷汗、心跳很快，請立刻按呼叫鈴告訴護理師。',
    corePoint: '立刻按呼叫鈴，告訴護理師症狀與時間。',
    redFlag: '劇痛（7 分以上）、腹痛或腹脹持續加劇、發燒、冒冷汗或心跳很快，請立即按呼叫鈴。',
    options: [ { label: '了解了，回到主線', target: 'ponv', primary: true } ]
  },
  ponv: {
    stage: 's3', main: true, review: 'pending', videoTodo: true, cite: ['po2', 'io3', 'ad3'],
    title: '術後噁心嘔吐：說出來就能處理',
    script: '麻醉科會在手術前評估您發生噁心嘔吐的風險，手術中也會給預防藥物。手術後如果覺得噁心、想吐，請直接告訴護理師，可以用藥處理。手術當天和隔天，護理師會詢問並記錄您噁心嘔吐的程度。',
    corePoint: '覺得噁心想吐請直接說，護理師會依醫囑處理並記錄。',
    checklist: [
      '覺得噁心、想吐時，主動告訴護理師'
    ],
    next: 'early_eating'
  },

  /* ───────── 第四階段：術後恢復：進食、活動與管路 ───────── */
  early_eating: {
    stage: 's4', main: true, review: 'pending', videoTodo: true, cite: ['po6', 'po7', 'po8', 'po11'], hospitalConfirm: true,
    title: '術後早期進食，幫助腸道恢復',
    script: '過去大腸手術後要等排氣才能吃東西。ERAS 的做法是，在醫師評估安全後，盡早開始由口進食，不一定要等到排氣。能喝水以後，就不再需要常規打點滴。營養師會來訪視，記錄您吃了多少，並依照您的狀況逐步增加飲食。開始吃的時間和食物種類，請依醫療團隊指示。有糖尿病的人，護理師會定期幫您量血糖。',
    corePoint: '依醫療團隊指示盡早由口進食，不一定要等排氣；吃多少請讓營養師知道。',
    redFlag: '進食後出現嚴重腹脹、持續嘔吐，或完全沒有排氣，請告訴護理師。',
    checklist: [
      '依醫療團隊指示開始喝水與進食，少量多餐',
      '記得告訴護理師或營養師吃了多少'
    ],
    next: 'mobility'
  },
  mobility: {
    stage: 's4', main: true, review: 'pending', videoTodo: true, cite: ['po9', 'po10', 'po12'],
    tool: 'ankle',
    title: '手術後 24 小時內下床活動',
    script: '手術後 24 小時內，在醫護人員或物理治療師協助下，先坐起來、站在床邊，再慢慢下床走動。早期下床可以幫助腸道恢復、預防肺炎和血栓。在床上的時候，請勤做踝幫浦運動。下床前，先搖高床頭、坐在床邊讓雙腳垂下，確定不頭暈再站起來。',
    corePoint: '術後 24 小時內在協助下下床；床上勤做踝幫浦運動預防血栓。',
    checklist: [
      '在床上勤做踝幫浦運動（勾腳尖、壓腳背）',
      '下床時有家屬或醫護人員陪同，穿防滑鞋',
      '下床三步驟：搖高床頭 → 坐床邊雙腳下垂 → 站穩不暈再走'
    ],
    question: '坐在床邊一陣子後，身體感覺如何？',
    options: [
      { label: '不頭暈，可以繼續', target: 'tube_removal', primary: true },
      { label: '頭暈、冒冷汗或眼前發黑', target: 'dizzy', danger: true }
    ],
    next: 'tube_removal'
  },
  dizzy: {
    stage: 's4', branch: true, review: 'pending', videoTodo: true, cite: ['po9'],
    title: '術後頭暈：先躺下，防跌倒',
    script: '坐起來覺得頭暈或冒冷汗，是手術後第一次下床時可能遇到的情形。請不要勉強站起來，請家屬扶您慢慢躺回床上，深呼吸休息，並告訴護理師幫您量血壓。等完全不暈了，再請護理師陪您試一次。',
    corePoint: '立即躺回床上休息並告訴護理師量血壓，切勿勉強站立或獨自如廁。',
    redFlag: '坐起時若出現頭暈、冒冷汗、眼前發黑或噁心想吐，請勿勉強下床，立即躺下並通知護理師。',
    checklist: [ '躺回床上休息', '通知護理師測量血壓', '在床上持續做踝幫浦運動' ],
    options: [
      { label: '已經不暈了，繼續下一步', target: 'tube_removal', primary: true },
      { label: '回到下床活動', target: 'mobility' }
    ]
  },
  tube_removal: {
    stage: 's4', main: true, review: 'pending', videoTodo: true, cite: ['po4', 'po5'],
    title: '尿管與引流管盡早拔除',
    script: '手術後，醫師每天都會評估尿管和引流管什麼時候可以拔除。盡早拔管可以減少感染，也方便您下床活動。拔掉尿管後，如果一段時間都解不出小便，或下腹脹痛，請告訴護理師。',
    corePoint: '醫師每天評估拔管時機；拔尿管後解不出小便或下腹脹痛，請告訴護理師。',
    checklist: [
      '拔尿管後留意自己是否能順利解小便'
    ],
    next: 'discharge'
  },

  /* ───────── 第五階段：出院照護與追蹤 ───────── */
  discharge: {
    stage: 's5', main: true, review: 'pending', videoTodo: true, cite: ['dc1', 'dc2', 'dc3', 'dc4'],
    title: '出院準備：傷口照護與返診',
    script: '出院前，護理師會教您傷口照護，並確認您的疼痛控制在 3 分以下。請記下返診日期。出院時，我們也會請您填寫滿意度問卷，您的意見可以幫助我們改善照護。',
    corePoint: '出院前學會傷口照護、記下返診日期；疼痛應控制在 3 分以下。',
    checklist: [
      '學會傷口照護方法',
      '記下返診日期與聯絡電話'
    ],
    survey: true,
    next: 'stoma_check'
  },
  stoma_check: {
    stage: 's5', main: true, review: 'pending', videoTodo: true,
    title: '您這次手術有做造口嗎？',
    script: '有些大腸直腸手術會做造口，也就是俗稱的人工肛門，可能是暫時的，也可能是永久的。如果您有造口，請點選造口照護，看造口護理的說明。',
    corePoint: '有造口的病人，請觀看造口照護說明；不確定請問護理師。',
    question: '請選擇：',
    options: [
      { label: '有造口：看造口照護', target: 'stoma_intro' },
      { label: '沒有造口，繼續下一步', target: 'home_care', primary: true },
      { label: '不確定，我會問護理師', target: 'home_care' }
    ],
    next: 'home_care'
  },
  /* 造口支線：內容須經造口護理師審閱；造口用品、換袋頻率、飲食與飲水量依院內衛教單（待院內確認） */
  stoma_intro: {
    stage: 's5', branch: true, review: 'pending', videoTodo: true, hospitalConfirm: true, reviewer: '造口護理師',
    title: '造口照護①：認識造口',
    script: '造口是把一段腸子拉到肚子表面，讓糞便從這裡排出到造口袋。健康的造口是粉紅色到紅色、濕潤的，摸起來不會痛。手術後初期造口會比較腫，之後會慢慢變小，所以造口袋的開口大小可能需要調整。住院期間，造口護理師或護理師會教您和家屬怎麼照顧。',
    corePoint: '健康造口是粉紅到紅色、濕潤、不痛；住院期間學會照顧方法。',
    checklist: [
      '知道健康造口的顏色與樣子',
      '住院期間由護理師教導並實際練習'
    ],
    options: [
      { label: '下一步：更換造口袋', target: 'stoma_care', primary: true }
    ]
  },
  stoma_care: {
    stage: 's5', branch: true, review: 'pending', videoTodo: true, hospitalConfirm: true, reviewer: '造口護理師',
    title: '造口照護②：更換造口袋與保護皮膚',
    script: '更換造口袋時，先準備好用品，輕輕撕下舊的袋子，用溫水清潔造口周圍皮膚並擦乾，量好造口大小，再把新的袋子貼好。造口袋裝到大約三分之一到一半滿就要倒掉。請觀察造口周圍皮膚有沒有發紅、破皮。更換的頻率和用品，請依造口護理師的指導。',
    corePoint: '溫水清潔、擦乾後貼袋；袋子約 1/3 到 1/2 滿就倒；換袋頻率依造口護理師指導。',
    checklist: [
      '能說出更換造口袋的步驟',
      '知道造口袋多滿要倒掉',
      '會觀察造口周圍皮膚'
    ],
    options: [
      { label: '下一步：飲食與喝水', target: 'stoma_diet', primary: true }
    ]
  },
  stoma_diet: {
    stage: 's5', branch: true, review: 'pending', videoTodo: true, hospitalConfirm: true, reviewer: '造口護理師、營養師',
    title: '造口照護③：飲食與預防脫水',
    script: '有造口的人，飲食原則請依營養師和造口護理師的指導。特別是小腸造口的病人，排出量比較多，容易脫水，要注意喝足夠的水分。如果造口排出量突然變得很多、口很渴、尿量變少或頭暈，可能是脫水，請盡快聯絡醫療團隊。',
    corePoint: '飲食依營養師指導；排出量變多、口渴、尿少或頭暈，可能是脫水，請盡快聯絡醫療團隊。',
    redFlag: '造口排出量突然大增、口渴、尿量變少、頭暈無力，可能是脫水，請盡快就醫。',
    checklist: [
      '知道自己的造口飲食原則（依營養師指導）',
      '知道脫水的徵象'
    ],
    options: [
      { label: '下一步：造口警訊', target: 'stoma_alert', primary: true }
    ]
  },
  stoma_alert: {
    stage: 's5', branch: true, review: 'pending', videoTodo: true, hospitalConfirm: true, reviewer: '造口護理師',
    title: '造口照護④：需要就醫的造口警訊',
    script: '如果造口顏色變成暗紫色或黑色、造口出血不止、造口明顯凹陷或突出，或者造口好幾個小時都沒有排出東西，同時肚子脹痛、嘔吐，請盡快回醫院就醫。',
    corePoint: '造口變暗紫或黑、出血不止、凹陷或突出，或沒有排出且腹脹嘔吐，請盡快就醫。',
    redFlag: '造口變暗紫色或黑色、出血不止，或沒有排出並伴隨腹脹、嘔吐，請盡快就醫。',
    checklist: [
      '知道哪些造口情形需要就醫',
      '知道造口護理師或醫院的聯絡方式'
    ],
    options: [ { label: '回到主線，繼續下一步', target: 'home_care', primary: true } ]
  },
  home_care: {
    stage: 's5', main: true, review: 'pending', videoTodo: true, hospitalConfirm: true, reviewer: '營養師、物理治療師',
    title: '回家後的飲食與活動',
    script: '回家後，請依營養師的指導，均衡飲食、吃足蛋白質，少量多餐。每天持續走路活動，量力而為，逐漸增加活動量。避免提重物和用力的動作，什麼時候可以恢復，請依醫師指示。',
    corePoint: '依營養師指導進食；每天持續活動，避免提重物，恢復時間依醫師指示。',
    checklist: [
      '依營養師指導均衡飲食、吃足蛋白質',
      '每天持續走路活動',
      '提重物等限制依醫師指示'
    ],
    next: 'warning_signs'
  },
  warning_signs: {
    stage: 's5', main: true, review: 'pending', videoTodo: true, cite: ['fu1', 'fu2', 'fu3', 'fu4', 'fu5'],
    title: '出院後的警訊：何時回診或立即求助',
    script: '出院後 30 天內，個管師會和您聯絡，追蹤您的恢復情形，術後也會安排兩次門診追蹤。回家後請注意：發燒、傷口紅腫熱痛或流膿；肚子越來越痛、越來越脹、持續嘔吐，或好幾天沒有排氣排便；單側小腿腫痛。出現這些情形請盡快回診。如果突然胸痛、呼吸喘，請立即撥打 119。如果您在其他醫院看急診或住院，也請告訴個管師。',
    corePoint: '發燒、傷口感染、腹痛腹脹嘔吐、不排氣排便、小腿單側腫痛請盡快回診；突然胸痛或呼吸喘請撥 119。',
    redFlag: '突然胸痛、呼吸困難，請立即撥打 119。',
    checklist: [
      '知道傷口感染與腸阻塞的徵象',
      '知道血栓的徵象：小腿單側腫痛；胸痛、呼吸喘要打 119',
      '知道返診時間與個管師聯絡方式；到其他醫院就醫也告訴個管師'
    ],
    next: 'closing'
  },
  closing: {
    stage: 'end', main: true, review: 'pending', videoTodo: true,
    title: '一起邁向安全的康復',
    script: '恭喜您看完全部衛教內容。醫療團隊會陪伴您安全、有計畫地恢復。有任何問題，請隨時聯絡個管師。',
    corePoint: '恭喜您看完全部衛教內容。醫療團隊會陪伴您安全、有計畫地恢復。',
    survey: true,
    end: true
  }
};

/* 主線順序（供進度、後台統計、目錄使用） */
window.ERAS_ORDER = Object.keys(window.ERAS_NODES);
