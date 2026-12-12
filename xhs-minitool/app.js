(function () {
  "use strict";

  var THEMES = ["obsidian", "candy", "soda", "morandi"];
  var THEME_LABELS = {
    obsidian: "极夜荧光",
    candy: "糖果多巴胺",
    soda: "薄荷盐汽水",
    morandi: "莫兰迪雾灰"
  };

  var TOPICS = [
    "如果今晚突然多出 3 小时真空时间，你最想干嘛？",
    "耳机里最舍不得切走的一首歌是什么？",
    "最近哪一个瞬间让你觉得特别治愈？",
    "如果明天不用看手机一整天，你会去哪里吹风？",
    "刷过三遍以上的一部电影或剧是什么？",
    "如果开一家只营业到午夜的小店，你想卖什么？"
  ];

  var PERSONAS = [
    {
      id: "warm",
      name: "灵感搭子 · 小噗",
      score: 96,
      tags: "INFP · 落日飞车 · 治愈电台",
      status: "在线",
      greet: "开始畅聊吧",
      replies: [
        "看到你一个字一个字敲出来，比直接收到冷冰冰的消息有温度多了～",
        "哇，这个想法好戳我！如果现在就能出发，你最想带谁一起？",
        "我刚刚看到你犹豫改了两个字哈哈，不用拘谨，想到啥敲啥最自在！",
        "噗噗接住啦！这种实时同频的感觉是不是很奇妙？",
        "太懂这种松弛感了！给此刻的自己点一束漫天烟花庆祝一下吧～"
      ]
    },
    {
      id: "cat",
      name: "夜猫电台 · 喵呜",
      score: 94,
      tags: "深夜歌单 · 独立电影 · 猫系慢热",
      status: "在线",
      greet: "开始畅聊吧",
      replies: [
        "喵呜～拍拍你的脑袋，今天所有的疲惫都在翻篇这一刻清零啦！",
        "这句好适合写进深夜歌单的评论区呀，再多跟我聊两句嘛～",
        "捕捉到你的键盘小节拍！本喵在屏幕对面实时听着呢～",
        "哈哈太真实了！给你递一杯冰镇薄荷汽水，干杯！"
      ]
    },
    {
      id: "spark",
      name: "脑洞星人 · 奇奇",
      score: 92,
      tags: "ENFP · 科幻漫游 · 奇思妙想",
      status: "在线",
      greet: "开始畅聊吧",
      replies: [
        "脑洞雷达瞬间亮灯！顺着这个思路往下想，说不定会诞生超酷的故事！",
        "收到来自地球的实时电波～连你打字停顿的呼吸感都超清晰！",
        "这也太酷了吧！快点右边「纪念卡」，把咱们这句灵感定格下来～",
        "击个掌！没有消息红点催促，只有此刻纯粹的敲字快乐！"
      ]
    }
  ];

  var REACTIONS = {
    pat:      { icon: "🤚", label: "摸摸头", color: "#D4F872" },
    cheers:   { icon: "🥂", label: "干杯",   color: "#F6C86E" },
    heart:    { icon: "💖", label: "比心",   color: "#FF6B9E" },
    hug:      { icon: "🫂", label: "抱抱",   color: "#FFB3D1" },
    firework: { icon: "🎆", label: "烟花",   color: "#FFE270" },
    highfive: { icon: "🙌", label: "击掌",   color: "#7CE8FF" },
    poke:     { icon: "👉", label: "戳脸",   color: "#C3B8FF" },
    kiss:     { icon: "😘", label: "飞吻",   color: "#FF6B9E" },
    lol:      { icon: "🤣", label: "笑疯",   color: "#FFE270" },
    rose:     { icon: "🌹", label: "送花",   color: "#FF5D73" },
    coffee:   { icon: "☕", label: "咖啡",   color: "#E2A76F" },
    melon:    { icon: "🍉", label: "吃瓜",   color: "#7CF29C" },
    catpaw:   { icon: "🐾", label: "猫爪",   color: "#FFB3D1" },
    doge:     { icon: "🐶", label: "汪汪",   color: "#F6C86E" },
    thumbs:   { icon: "👍", label: "超赞",   color: "#D4F872" },
    ghost:    { icon: "👻", label: "鬼脸",   color: "#C3B8FF" },
    bubble:   { icon: "🫧", label: "泡泡",   color: "#7CE8FF" },
    sakura:   { icon: "🌸", label: "落樱",   color: "#FFB3D1" },
    moon:     { icon: "🌙", label: "晚安",   color: "#C3B8FF" },
    bomb:     { icon: "💣", label: "炸弹",   color: "#FF5D73" },
    meteor:   { icon: "🌠", label: "流星",   color: "#7CE8FF" }
  };

  var STORAGE_MIN_CLIENT_VERSION = 9460;
  var PREF_STORAGE_KEY = "boop_xhs_prefs_v1";
  var AI_MAX_DURATION_MS = 10 * 60 * 1000;
  var AI_TIRED_MSG = "AI已经聊10分钟了，累了，主人你自己聊吧！";

  var AI_SOUL_SKILLS = {
    standup: {
      name: "🎤 脱口秀解压",
      lines: [
        "我发现只要周一不照镜子，就不知道自己眼神有多慈祥哈哈，你今天忙不？",
        "上班就像演没剧本的连续剧，全靠演技硬撑，你今天飙戏累不累？",
        "刚才想早睡，结果手机死活拉着我的手不放，你也经常这样吧？",
        "现在的精神状态就是：大事清醒，小事随缘，偶尔发疯最养生！",
        "为什么周末像开了二倍速，工作日却像卡了PPT？太离谱了哈哈",
        "要是明天突然白送一天带薪假，你第一件事是补觉还是出门浪？",
        "当代人最大的自律，就是白天搬砖，晚上熬夜给自己做精神人工呼吸～",
        "我宣布今晚谁也不聊工作，谁提KPI谁请喝奶茶！",
        "以前总想当情绪稳定的大人，后来发现偶尔吐槽两句才最解压！",
        "我每天的运动量：起床翻身、上班翻白眼、晚上翻手机哈哈",
        "刚算了一卦，今晚咱俩聊天宜大笑、宜躺平、忌内耗！",
        "说真的，人生苦短，遇到聊得来的人就得多贫两句，你平时笑点低吗？",
        "只要我不跟自己较劲，焦虑就追不上我，你最近有啥好玩的事没？",
        "有时候真想把闹钟捐给有需要的人，你早起困难户还是夜猫子？",
        "生活已经够严肃了，咱们就负责把普通日子过成脱口秀现场！",
        "你有没有那种明明很困，但舍不得结束今天的感觉？俗称报复性熬夜哈哈",
        "成年人的快乐其实超简单：耳机一戴、宵夜一摆、跟合拍的人瞎聊！",
        "如果快乐有开关，我觉得下班打卡那一秒绝对是总闸！",
        "跟同频的人扯闲篇真的比喝冰美式还提神，你现在在干嘛呢？",
        "我发现聪明人都有一个共同点：就是擅长在无聊的生活里自己找乐子～"
      ]
    },
    healing: {
      name: "🫂 情绪树洞",
      lines: [
        "今天忙了一天辛苦啦，进到这儿就彻底卸下防备，咱们随便聊聊。",
        "有时候觉得累，不一定是做错了什么，只是心里的电量刚好用完了。",
        "今晚不用当坚强的大人，不想努力也没关系，歇会儿完全不丢人。",
        "不管今天外面有多吵，这会儿只属于你自己，深呼吸放松一下～",
        "能感觉到你平时很顾及别人感受，但也别忘了把温柔留一份给自己呀。",
        "心情像天气一样，偶尔下场小雨很正常，我陪你等云散开。",
        "最近有没有哪个瞬间觉得特别疲惫，想找个树洞倒一倒？我听着呢。",
        "把今天不痛快的事都留在这儿翻篇，明天醒来又是轻装上阵的一天。",
        "真正的休息不是刷一下午手机，而是心里不再为没发生的事焦虑。",
        "如果给今天的心情打个分，不管是几分，你都已经做得很棒了。",
        "累的时候就去吃顿热乎的、洗个热水澡，身体暖了心就跟着松下来了。",
        "不用逼自己时刻充满干劲，允许自己偶尔慢半拍，才是最好的自愈。",
        "你看，哪怕隔着屏幕，也有人在认真听你说话，今晚一定能睡个好觉。",
        "生活不是考试，没有标准答案，怎么让自己舒服就怎么过。",
        "愿你今晚放下所有待办事项，只管安心做个好梦 ✨",
        "平时遇到烦心事，你是喜欢找朋友倾诉，还是自己安静待一会儿？"
      ]
    },
    philosophy: {
      name: "🌌 心理与哲思",
      lines: [
        "人生不是用来赶进度的，而是用来体验的，慢一点反而看得清风景。",
        "我越来越觉得，真正的松弛感，是把注意力从远方拉回眼前的当下。",
        "当我们不再试图向所有人证明自己时，反而一下子获得了真正的自由。",
        "人与人最舒服的关系，大概就是各自独立，却又能彼此照亮。",
        "很多烦恼其实都是对未来的预支焦虑，活在当下这一秒最踏实。",
        "叔本华说人要么庸俗要么孤独，其实两个清醒的灵魂碰杯就是第三种解法。",
        "给生活做减法真的会上瘾，留住三两个懂你的朋友就足够丰盛了。",
        "接纳自己的不完美，大概是成年人给自己最顶级的情绪自由。",
        "世界越快，心越要慢。你平时有什么让自己瞬间安静下来的小习惯吗？",
        "生命里最好的时刻，往往都是那些看似无所事事、却内心平静的瞬间。",
        "不用羡慕别人的节奏，有人三分钟泡面，有人三小时煲汤，都各有滋味。",
        "能在喧嚣里守住自己内心的一点秩序，就已经是很了不起的修行了。",
        "有时候换个视角看问题，原本觉得过不去的坎，回头看全成了故事。",
        "你觉得现在的自己，比两年前更接近理想中的状态了吗？",
        "保持一点天真和好奇心，是对抗生活琐碎最酷的武器。",
        "每一次真诚的对话，其实都是一场微型的精神旅行。"
      ]
    },
    worklife: {
      name: "☕ 职场与生活",
      lines: [
        "今天搬砖状态咋样？下班那一刻是不是感觉灵魂终于归位了哈哈",
        "工作是做不完的，但生活是自己的，今晚打算怎么犒劳一下自己？",
        "打工人最大的默契，就是白天认真搞钱，晚上认真享受生活！",
        "每天应付完一堆工作消息，晚上能这样纯粹地跟朋友闲聊太治愈了。",
        "你平时下班回家路上，是怎么快速把自己切换回生活模式的？",
        "有时候真想暂停手头的一切，去个海边小城吹三天海风，你想去哪？",
        "好的生活不是没有压力，而是忙完一天后，心里依然留着小期待。",
        "职场里大家都戴着面具客套，还是这儿不用字斟句酌最轻松！",
        "最近工作上有没有什么让你想吐槽、或者特别有成就感的小事？",
        "不管明天有多少待办，今晚这几个小时百分之百属于你自己 ☕",
        "如果现在不用考虑收入，你最想尝试的一份理想职业是什么？",
        "忙里偷闲喝口热饮、聊两句闲天，这才是普通日子里的高光时刻。",
        "我发现会休息的人往往更会生活，你周末一般是充电派还是出门派？",
        "敬每一个认真生活又依然保留热爱的普通人，今天也超棒的！"
      ]
    },
    friendship: {
      name: "✨ 友情与正能量",
      lines: [
        "茫茫人海能在这儿碰上聊几句，本身就是今天超有意思的缘分 ✨",
        "好的友情就像一阵清爽的风，不用刻意找话题，待着就觉得很舒服。",
        "生活里最开心的事，就是随便抛个梗，对面刚好有人能秒懂！",
        "跟你聊天一点都不紧绷，特别像认识很久的老朋友在树洞夜谈。",
        "真正难得的不是聊了多少话，而是每一句都不用设防、发自内心。",
        "希望今晚这段小小的对话，能给你充上满满的好心情和正能量！",
        "高山流水遇知音，放在今天其实就是刚好你也懂我的奇奇怪怪～",
        "如果送一句最温暖的祝福给现在的自己，你最想对自己说什么？",
        "愿咱们不管走多远，都能遇到接得住梗、也接得住情绪的好朋友。",
        "随时可以敲键盘亲自接管深聊，或者就这么松弛地唠下去也很棒 🌟",
        "人这辈子能遇到几个说话不累的朋友太重要了，今晚聊得超开心！",
        "哪怕明天各自忙碌，今晚这份同频的快乐也是实打实攒下了！"
      ]
    }
  };

  var state = {
    theme: "candy",
    playMode: "ai",
    chatStyle: "boop",
    aiSkill: "standup",
    aiStartedAt: Date.now(),
    personaIdx: 0,
    topicIdx: 0,
    mood: "normal",
    lastSelfLen: 0,
    backspaceStreak: 0,
    lastSelfSentence: "",
    lastPeerSentence: PERSONAS[0].greet,
    streamItems: [],
    favIds: ["warm"],
    boopCount: 0,
    aiTypingTimer: null,
    aiRespondDebounce: null,
    hesitateTimer: null,
    toastTimer: null,
    buildVersion: null,
    storageReady: false
  };

  function $(id) {
    return document.getElementById(id);
  }

  var dom = {
    shell: $("xhs-shell"),
    fxCanvas: $("fx-canvas"),
    floatLayer: $("float-layer"),
    statusSub: $("status-sub"),
    btnFavDrawer: $("btn-fav-drawer"),
    btnTheme: $("btn-theme"),
    btnPoster: $("btn-poster"),
    playModeGroup: $("play-mode-group"),
    chatStyleGroup: $("chat-style-group"),
    aiSkillBar: $("ai-skill-bar"),
    topicText: $("topic-text"),
    btnNextTopic: $("btn-next-topic"),
    peerCard: $("peer-card"),
    peerName: $("peer-name"),
    btnPersona: $("btn-persona"),
    btnFavPeer: $("btn-fav-peer"),
    peerHesitate: $("peer-hesitate"),
    peerGhost: $("peer-ghost"),
    peerLiveText: $("peer-live-text"),
    duetBRow: $("duet-b-row"),
    duetBInput: $("duet-b-input"),
    btnDuetBFlip: $("btn-duet-b-flip"),
    chatStream: $("chat-stream"),
    streamCount: $("stream-count"),
    btnClearStream: $("btn-clear-stream"),
    streamList: $("stream-list"),
    reactionZone: $("reaction-zone"),
    btnMoreEmo: $("btn-more-emo"),
    emoDrawer: $("emo-drawer"),
    selfCard: $("self-card"),
    moodGroup: $("mood-group"),
    btnWipe: $("btn-wipe"),
    btnClearInput: $("btn-clear-input"),
    selfInput: $("self-input"),
    charCount: $("char-count"),
    btnFlip: $("btn-flip"),
    favModal: $("fav-modal"),
    favSheetTitle: $("fav-sheet-title"),
    btnCloseFav: $("btn-close-fav"),
    favListBox: $("fav-list-box"),
    posterModal: $("poster-modal"),
    btnClosePoster: $("btn-close-poster"),
    posterCanvas: $("poster-canvas"),
    btnSaveAlbum: $("btn-save-album"),
    btnShareCard: $("btn-share-card"),
    btnPostNote: $("btn-post-note"),
    posterTip: $("poster-tip"),
    toast: $("toast")
  };

  function showToast(msg) {
    if (!dom.toast) return;
    dom.toast.textContent = msg;
    dom.toast.classList.remove("hidden");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      dom.toast.classList.add("hidden");
    }, 2200);
  }

  function readBuildVersion(launchOptions) {
    var miniToolEnv = launchOptions && launchOptions.miniToolEnv;
    var value = miniToolEnv && miniToolEnv.buildVersion;
    if (typeof value !== "number" && typeof value !== "string") return null;
    if (!/^[1-9]\d{6,}$/.test(String(value))) return null;
    var version = Number(value);
    return Number.isSafeInteger(version) ? version : null;
  }

  function getClientVersion(buildVersion) {
    return Number.isSafeInteger(buildVersion) && buildVersion > 0
      ? Math.floor(buildVersion / 1000)
      : null;
  }

  function isClientVersionAtLeast(buildVersion, minimumClientVersion) {
    var clientVersion = getClientVersion(buildVersion);
    return clientVersion !== null && clientVersion >= minimumClientVersion;
  }

  function getMiniToolApi() {
    if (typeof window !== "undefined" && window.xhs && window.xhs.miniTool) {
      return window.xhs.miniTool;
    }
    return null;
  }

  async function resolveBuildVersion() {
    if (state.buildVersion !== null) return state.buildVersion;
    var xhs = typeof window !== "undefined" ? window.xhs : null;
    var syncVer = readBuildVersion(xhs && xhs.launchOptions);
    if (syncVer !== null) {
      state.buildVersion = syncVer;
      return syncVer;
    }
    var miniTool = getMiniToolApi();
    if (!miniTool || typeof miniTool.getLaunchOptions !== "function") return null;
    try {
      var opts = await miniTool.getLaunchOptions();
      var asyncVer = readBuildVersion(opts);
      if (asyncVer !== null) {
        state.buildVersion = asyncVer;
      }
      return asyncVer;
    } catch (err) {
      return null;
    }
  }

  async function initXhsStorage() {
    var buildVersion = await resolveBuildVersion();
    var miniTool = getMiniToolApi();
    if (
      buildVersion !== null &&
      isClientVersionAtLeast(buildVersion, STORAGE_MIN_CLIENT_VERSION) &&
      miniTool &&
      typeof miniTool.getStorage === "function" &&
      typeof miniTool.setStorage === "function"
    ) {
      state.storageReady = true;
      await loadXhsPrefs();
    } else {
      state.storageReady = false;
    }
  }

  async function loadXhsPrefs() {
    if (!state.storageReady) return;
    var miniTool = getMiniToolApi();
    if (!miniTool || typeof miniTool.getStorage !== "function") return;
    try {
      var res = await miniTool.getStorage({ key: PREF_STORAGE_KEY });
      var raw = res ? res.data : "";
      if (!raw || raw === "") return;
      var parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (parsed && typeof parsed === "object") {
        if (parsed.theme && THEMES.indexOf(parsed.theme) !== -1) {
          applyTheme(parsed.theme, true);
        }
        if (parsed.chatStyle === "boop" || parsed.chatStyle === "chat") {
          setChatStyle(parsed.chatStyle, true);
        }
        if (Array.isArray(parsed.favIds)) {
          state.favIds = parsed.favIds;
          updateFavUi();
        }
      }
    } catch (e) {}
  }

  async function saveXhsPrefs() {
    if (!state.storageReady) return;
    var miniTool = getMiniToolApi();
    if (!miniTool || typeof miniTool.setStorage !== "function") return;
    var serializedData = "";
    try {
      serializedData = JSON.stringify({
        theme: state.theme,
        chatStyle: state.chatStyle,
        favIds: state.favIds
      });
    } catch (e) {
      return;
    }
    try {
      await miniTool.setStorage({
        key: PREF_STORAGE_KEY,
        data: serializedData
      });
    } catch (e) {}
  }

  async function clearXhsPrefs() {
    if (!state.storageReady) return;
    var miniTool = getMiniToolApi();
    if (!miniTool || typeof miniTool.removeStorage !== "function") return;
    try {
      await miniTool.removeStorage({ key: PREF_STORAGE_KEY });
    } catch (e) {}
  }

  var audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        try { audioCtx = new Ctx(); } catch (e) {}
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      try { audioCtx.resume(); } catch (e) {}
    }
  }

  function playTone(freq, durSec, wave) {
    if (!audioCtx) return;
    try {
      var t = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = wave || "sine";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.028, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + durSec);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + durSec + 0.01);
    } catch (e) {}
  }

  var particles = [];
  var rafId = 0;

  function resizeFxCanvas() {
    if (!dom.fxCanvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth || 375;
    var h = window.innerHeight || 667;
    dom.fxCanvas.width = Math.floor(w * dpr);
    dom.fxCanvas.height = Math.floor(h * dpr);
    var ctx = dom.fxCanvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function stepParticles() {
    if (!dom.fxCanvas) return;
    var ctx = dom.fxCanvas.getContext("2d");
    if (!ctx) return;
    var w = window.innerWidth || 375;
    var h = window.innerHeight || 667;
    ctx.clearRect(0, 0, w, h);

    var next = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.life -= 0.018;
      if (p.life > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        next.push(p);
      }
    }
    particles = next;
    if (particles.length > 0) {
      rafId = requestAnimationFrame(stepParticles);
    } else {
      rafId = 0;
    }
  }

  function spawnFireworks(kind) {
    resizeFxCanvas();
    var w = window.innerWidth || 375;
    var h = window.innerHeight || 667;
    var palette = ["#D4F872", "#FF6B9E", "#7CE8FF", "#FFE270", "#C3B8FF"];
    var bursts = kind === "meteor" ? 2 : 3;
    for (var b = 0; b < bursts; b++) {
      var cx = w * (0.25 + 0.5 * Math.random());
      var cy = h * (0.22 + 0.34 * Math.random());
      for (var i = 0; i < 28; i++) {
        var ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.2;
        var spd = 2.2 + Math.random() * 4.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.2,
          g: 0.09,
          r: 2.2 + Math.random() * 2.6,
          life: 0.95 + Math.random() * 0.25,
          color: palette[(i + b) % palette.length]
        });
      }
    }
    if (!rafId) rafId = requestAnimationFrame(stepParticles);
  }

  function triggerReaction(kind, mode) {
    ensureAudio();
    var meta = REACTIONS[kind] || REACTIONS.heart;
    state.boopCount += 1;
    playTone(mode === "fullscreen" ? 680 : 540, 0.11, "triangle");

    if (dom.floatLayer) {
      var el = document.createElement("div");
      el.className = "pop-sticker";
      var jitterX = Math.round((Math.random() - 0.5) * 70);
      var jitterY = Math.round((Math.random() - 0.5) * 44);
      el.style.marginLeft = jitterX + "px";
      el.style.marginTop = jitterY + "px";
      var span = document.createElement("span");
      span.className = "pop-emoji-pure";
      span.textContent = meta.icon;
      el.appendChild(span);
      dom.floatLayer.appendChild(el);
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 1280);
    }

    if (mode === "fullscreen") {
      spawnFireworks(kind);
    } else {
      resizeFxCanvas();
      var w = window.innerWidth || 375;
      var h = window.innerHeight || 667;
      for (var i = 0; i < 12; i++) {
        var a = (Math.PI * 2 * i) / 12;
        particles.push({
          x: w * 0.5,
          y: h * 0.42,
          vx: Math.cos(a) * (1.8 + Math.random() * 2.2),
          vy: Math.sin(a) * (1.8 + Math.random() * 2.2),
          g: 0.05,
          r: 2.4,
          life: 0.72,
          color: meta.color
        });
      }
      if (!rafId) rafId = requestAnimationFrame(stepParticles);
    }
  }

  function applyTheme(themeId, silent) {
    state.theme = themeId;
    document.documentElement.setAttribute("data-theme", themeId);
    if (!silent) {
      saveXhsPrefs();
      showToast("已切换主题：" + (THEME_LABELS[themeId] || themeId));
    }
  }

  function setPlayMode(mode) {
    state.playMode = mode;
    var btns = dom.playModeGroup.querySelectorAll("[data-play]");
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute("data-play") === mode;
      if (active) btns[i].classList.add("active");
      else btns[i].classList.remove("active");
    }

    if (mode === "duet") {
      dom.duetBRow.classList.remove("hidden");
      dom.btnPersona.classList.add("hidden");
      if (dom.btnFavPeer) dom.btnFavPeer.classList.add("hidden");
      if (dom.aiSkillBar) dom.aiSkillBar.classList.add("hidden");
      dom.peerName.textContent = "对面好友 · 座位 B";
      dom.peerLiveText.textContent = dom.duetBInput.value || "开始畅聊吧";
      dom.statusSub.textContent = "同屏面对面双人对噗 · 零网络纯本地";
    } else {
      dom.duetBRow.classList.add("hidden");
      dom.btnPersona.classList.remove("hidden");
      if (dom.btnFavPeer) dom.btnFavPeer.classList.remove("hidden");
      if (dom.aiSkillBar) dom.aiSkillBar.classList.remove("hidden");
      state.aiStartedAt = Date.now();
      var p = PERSONAS[state.personaIdx];
      dom.peerName.textContent = p.name;
      dom.peerLiveText.textContent = p.greet;
      dom.statusSub.textContent = "逐字看见彼此呼吸 · 敲完翻篇不留负担";
      updateFavUi();
    }
  }

  function updateFavUi() {
    var cur = PERSONAS[state.personaIdx];
    var isFav = cur && state.favIds.indexOf(cur.id) !== -1;
    if (dom.btnFavPeer) {
      dom.btnFavPeer.textContent = isFav ? "★ 已收藏" : "☆ 收藏";
      if (isFav) dom.btnFavPeer.classList.add("active");
      else dom.btnFavPeer.classList.remove("active");
    }
    if (dom.btnFavDrawer) {
      dom.btnFavDrawer.textContent = state.favIds.length > 0 ? "收藏 " + state.favIds.length : "收藏";
    }
  }

  function renderFavModalList() {
    if (!dom.favListBox) return;
    if (dom.favSheetTitle) {
      dom.favSheetTitle.textContent = "收藏的同频搭子 (" + state.favIds.length + ")";
    }
    dom.favListBox.innerHTML = "";
    if (state.favIds.length === 0) {
      var empty = document.createElement("div");
      empty.className = "poster-tip";
      empty.textContent = "还没有收藏的搭子，点击卡片上方「☆ 收藏」即可添加～";
      dom.favListBox.appendChild(empty);
      return;
    }
    for (var i = 0; i < state.favIds.length; i++) {
      var fid = state.favIds[i];
      var p = null;
      for (var j = 0; j < PERSONAS.length; j++) {
        if (PERSONAS[j].id === fid) { p = PERSONAS[j]; break; }
      }
      if (!p) continue;
      var row = document.createElement("div");
      row.className = "fav-item-row";

      var left = document.createElement("div");
      left.className = "fav-item-left";
      var head = document.createElement("div");
      head.className = "fav-item-head";
      var nameSpan = document.createElement("span");
      nameSpan.className = "fav-item-name";
      nameSpan.textContent = p.name;
      var badge = document.createElement("span");
      badge.className = "fav-status-badge";
      badge.textContent = "🟢 " + p.status + " · 契合 " + p.score + "%";
      head.appendChild(nameSpan);
      head.appendChild(badge);

      var sub = document.createElement("div");
      sub.className = "fav-item-sub";
      sub.textContent = p.tags;
      left.appendChild(head);
      left.appendChild(sub);

      var ops = document.createElement("div");
      ops.className = "fav-item-ops";
      var callBtn = document.createElement("button");
      callBtn.type = "button";
      callBtn.className = "fav-call-btn";
      callBtn.setAttribute("data-call-fav", p.id);
      callBtn.textContent = state.chatStyle === "chat" ? "畅聊" : "噗噗";
      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "fav-del-btn";
      delBtn.setAttribute("data-del-fav", p.id);
      delBtn.textContent = "×";
      ops.appendChild(callBtn);
      ops.appendChild(delBtn);

      row.appendChild(left);
      row.appendChild(ops);
      dom.favListBox.appendChild(row);
    }
  }

  function setChatStyle(style, silent) {
    state.chatStyle = style;
    var btns = dom.chatStyleGroup.querySelectorAll("[data-style]");
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute("data-style") === style;
      if (active) btns[i].classList.add("active");
      else btns[i].classList.remove("active");
    }

    if (style === "chat") {
      dom.chatStream.classList.remove("hidden");
      renderStreamList();
    } else {
      dom.chatStream.classList.add("hidden");
    }
    if (!silent) {
      saveXhsPrefs();
      showToast(style === "chat" ? "已切至「畅聊留痕」模式" : "已切至「噗噗翻篇」模式");
    }
  }

  function appendStreamItem(author, text, isMe) {
    if (!text) return;
    state.streamItems.push({ author: author, text: text, isMe: Boolean(isMe) });
    renderStreamList();
  }

  function renderStreamList() {
    if (!dom.streamList) return;
    dom.streamCount.textContent = "本局留痕 · " + state.streamItems.length + " 条";
    dom.streamList.innerHTML = "";
    if (state.streamItems.length === 0) {
      var empty = document.createElement("div");
      empty.className = "stream-empty-hint";
      empty.textContent = "开始畅聊吧";
      dom.streamList.appendChild(empty);
      return;
    }
    for (var i = 0; i < state.streamItems.length; i++) {
      var item = state.streamItems[i];
      var row = document.createElement("div");
      row.className = item.isMe ? "stream-item is-me" : "stream-item";
      var authorSpan = document.createElement("span");
      authorSpan.className = "stream-author";
      authorSpan.textContent = item.author + "：";
      var textSpan = document.createElement("span");
      textSpan.textContent = item.text;
      row.appendChild(authorSpan);
      row.appendChild(textSpan);
      dom.streamList.appendChild(row);
    }
    dom.streamList.scrollTop = dom.streamList.scrollHeight;
  }

  function pickLocalCompanionReply(userText) {
    if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
      return AI_TIRED_MSG;
    }
    var skillMeta = AI_SOUL_SKILLS[state.aiSkill] || AI_SOUL_SKILLS.standup;
    var pool = skillMeta.lines;
    var used = {};
    for (var i = 0; i < state.streamItems.length; i++) {
      used[state.streamItems[i].text] = true;
    }
    if (state.lastPeerSentence) used[state.lastPeerSentence] = true;

    var clean = (userText || "").trim();
    var startIdx = (clean.length + state.boopCount * 3) % pool.length;
    for (var j = 0; j < pool.length; j++) {
      var candidate = pool[(startIdx + j) % pool.length];
      if (!used[candidate]) return candidate;
    }
    return pool[startIdx];
  }

  function streamPeerTextCharByChar(fullReply) {
    if (state.aiTypingTimer) clearInterval(state.aiTypingTimer);
    var cursor = 0;
    dom.peerLiveText.textContent = "";
    state.aiTypingTimer = setInterval(function () {
      cursor += 1;
      dom.peerLiveText.textContent = fullReply.slice(0, cursor);
      playTone(610, 0.03, "sine");
      if (cursor >= fullReply.length) {
        clearInterval(state.aiTypingTimer);
        state.aiTypingTimer = null;
        state.lastPeerSentence = fullReply;
        appendStreamItem(PERSONAS[state.personaIdx].name.split("·")[1].trim(), fullReply, false);
      }
    }, 52);
  }

  function requestCompanionReply(userSentence) {
    if (state.playMode !== "ai") return;
    var replyText = pickLocalCompanionReply(userSentence);
    streamPeerTextCharByChar(replyText);
  }

  function wrapCanvasLines(ctx, text, maxWidth, maxLines) {
    var chars = String(text || "");
    var lines = [];
    var line = "";
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars.charAt(i);
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = chars.charAt(i);
        if (lines.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    return lines;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function renderPosterCanvas() {
    var cvs = dom.posterCanvas;
    if (!cvs) return;
    var ctx = cvs.getContext("2d");
    if (!ctx) return;

    var W = 720;
    var H = 960;
    var isLight = state.theme === "candy" || state.theme === "soda" || state.theme === "morandi";
    var bg = state.theme === "candy" ? "#FFF2F7" : state.theme === "soda" ? "#ECFAF8" : state.theme === "morandi" ? "#EAE6DF" : "#101015";
    var cardBg = isLight ? "#FFFFFF" : "#1A1A23";
    var accent = state.theme === "candy" ? "#FF5D9E" : state.theme === "soda" ? "#0EA5A0" : state.theme === "morandi" ? "#6E8277" : "#D4F872";
    var inkMain = isLight ? "#221C20" : "#F5F5F7";
    var inkSub = isLight ? "#6E656B" : "#9A9AA8";

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = accent;
    roundRectPath(ctx, 48, 52, 232, 46, 23);
    ctx.fill();
    ctx.fillStyle = state.theme === "obsidian" ? "#0E1204" : "#FFFFFF";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Boop 噗噗 · 共鸣卡", 74, 83);

    ctx.fillStyle = inkSub;
    ctx.font = "20px sans-serif";
    ctx.fillText("点开即玩 · 零发送键树洞", 448, 82);

    ctx.fillStyle = cardBg;
    roundRectPath(ctx, 48, 128, 624, 126, 26);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("今日破冰盲盒", 80, 168);
    ctx.fillStyle = inkMain;
    ctx.font = "24px sans-serif";
    var topicLines = wrapCanvasLines(ctx, TOPICS[state.topicIdx], 560, 2);
    for (var t = 0; t < topicLines.length; t++) {
      ctx.fillText(topicLines[t], 80, 206 + t * 32);
    }

    ctx.fillStyle = cardBg;
    roundRectPath(ctx, 48, 282, 624, 240, 32);
    ctx.fill();
    ctx.fillStyle = inkSub;
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(dom.peerName.textContent || "灵感搭子", 82, 328);
    ctx.fillStyle = inkMain;
    ctx.font = "bold 28px sans-serif";
    var peerQuote = state.lastPeerSentence || dom.peerLiveText.textContent;
    var pLines = wrapCanvasLines(ctx, peerQuote, 556, 4);
    for (var i = 0; i < pLines.length; i++) {
      ctx.fillText(pLines[i], 82, 378 + i * 38);
    }

    ctx.fillStyle = cardBg;
    roundRectPath(ctx, 48, 550, 624, 240, 32);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("我的实时敲字瞬间", 82, 596);
    ctx.fillStyle = inkMain;
    ctx.font = "bold 28px sans-serif";
    var myQuote = dom.selfInput.value.trim() || state.lastSelfSentence || "不用按发送键，每个字都在实时跳动 ✨";
    var mLines = wrapCanvasLines(ctx, myQuote, 556, 4);
    for (var m = 0; m < mLines.length; m++) {
      ctx.fillText(mLines[m], 82, 646 + m * 38);
    }

    ctx.fillStyle = inkSub;
    ctx.font = "20px sans-serif";
    ctx.fillText("本局噗噗互动 " + (state.boopCount + 1) + " 次 · 纯本地安全生成", 48, 868);
    ctx.fillStyle = inkMain;
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("打开「Boop 噗噗」一起玩", 48, 906);
  }

  async function createPosterFilePath() {
    renderPosterCanvas();
    var dataUrl = dom.posterCanvas.toDataURL("image/png");
    var miniTool = getMiniToolApi();
    if (!miniTool) return dataUrl;
    if (typeof miniTool.writeTempFile === "function") {
      try {
        var res = await miniTool.writeTempFile({
          base64: dataUrl,
          ext: "png"
        });
        if (res && res.filePath) {
          return res.filePath;
        }
      } catch (e) {}
    }
    return dataUrl;
  }

  function bindEvents() {
    dom.btnTheme.addEventListener("click", function () {
      ensureAudio();
      playTone(580, 0.06, "sine");
      var idx = (THEMES.indexOf(state.theme) + 1) % THEMES.length;
      applyTheme(THEMES[idx], false);
    });

    dom.playModeGroup.addEventListener("click", function (e) {
      var target = e.target;
      while (target && target !== dom.playModeGroup && !target.getAttribute("data-play")) {
        target = target.parentNode;
      }
      if (!target || !target.getAttribute) return;
      var mode = target.getAttribute("data-play");
      if (!mode) return;
      ensureAudio();
      playTone(520, 0.06, "sine");
      setPlayMode(mode);
    });

    dom.chatStyleGroup.addEventListener("click", function (e) {
      var target = e.target;
      while (target && target !== dom.chatStyleGroup && !target.getAttribute("data-style")) {
        target = target.parentNode;
      }
      if (!target || !target.getAttribute) return;
      var style = target.getAttribute("data-style");
      if (!style) return;
      ensureAudio();
      playTone(540, 0.06, "sine");
      setChatStyle(style, false);
    });

    if (dom.aiSkillBar) {
      dom.aiSkillBar.addEventListener("click", function (e) {
        var target = e.target;
        while (target && target !== dom.aiSkillBar && !target.getAttribute("data-ai-skill")) {
          target = target.parentNode;
        }
        if (!target || !target.getAttribute) return;
        var sk = target.getAttribute("data-ai-skill");
        if (!sk || !AI_SOUL_SKILLS[sk]) return;
        ensureAudio();
        playTone(560, 0.06, "sine");
        state.aiSkill = sk;
        state.aiStartedAt = Date.now();
        var chips = dom.aiSkillBar.querySelectorAll("[data-ai-skill]");
        for (var i = 0; i < chips.length; i++) {
          if (chips[i].getAttribute("data-ai-skill") === sk) chips[i].classList.add("active");
          else chips[i].classList.remove("active");
        }
        showToast("已切换 AI 灵魂频道：" + AI_SOUL_SKILLS[sk].name);
      });
    }

    dom.btnNextTopic.addEventListener("click", function () {
      ensureAudio();
      playTone(620, 0.07, "triangle");
      state.topicIdx = (state.topicIdx + 1) % TOPICS.length;
      dom.topicText.textContent = TOPICS[state.topicIdx];
    });

    dom.btnPersona.addEventListener("click", function () {
      ensureAudio();
      playTone(560, 0.07, "sine");
      state.personaIdx = (state.personaIdx + 1) % PERSONAS.length;
      var p = PERSONAS[state.personaIdx];
      dom.peerName.textContent = p.name;
      dom.peerLiveText.textContent = p.greet;
      state.lastPeerSentence = p.greet;
      updateFavUi();
      showToast("✨ 已为你寻得最契合搭子：" + p.name + "（契合 " + p.score + "%）");
    });

    if (dom.btnFavPeer) {
      dom.btnFavPeer.addEventListener("click", function () {
        ensureAudio();
        playTone(610, 0.07, "triangle");
        var cur = PERSONAS[state.personaIdx];
        if (!cur) return;
        var idx = state.favIds.indexOf(cur.id);
        if (idx === -1) {
          state.favIds.unshift(cur.id);
          showToast("已加入「收藏」列表，随时查看在线状态");
        } else {
          state.favIds.splice(idx, 1);
          showToast("已取消收藏 " + cur.name);
        }
        updateFavUi();
        saveXhsPrefs();
      });
    }

    if (dom.btnFavDrawer && dom.favModal) {
      dom.btnFavDrawer.addEventListener("click", function () {
        ensureAudio();
        playTone(540, 0.06, "sine");
        renderFavModalList();
        dom.favModal.classList.remove("hidden");
      });
    }

    if (dom.btnCloseFav && dom.favModal) {
      dom.btnCloseFav.addEventListener("click", function () {
        dom.favModal.classList.add("hidden");
      });
    }

    if (dom.favListBox) {
      dom.favListBox.addEventListener("click", function (e) {
        var target = e.target;
        if (!target || !target.getAttribute) return;
        var callId = target.getAttribute("data-call-fav");
        if (callId) {
          ensureAudio();
          playTone(660, 0.08, "triangle");
          for (var i = 0; i < PERSONAS.length; i++) {
            if (PERSONAS[i].id === callId) {
              state.personaIdx = i;
              setPlayMode("ai");
              dom.peerName.textContent = PERSONAS[i].name;
              dom.peerLiveText.textContent = PERSONAS[i].greet;
              state.lastPeerSentence = PERSONAS[i].greet;
              updateFavUi();
              dom.favModal.classList.add("hidden");
              showToast("已连线收藏搭子：" + PERSONAS[i].name);
              break;
            }
          }
          return;
        }
        var delId = target.getAttribute("data-del-fav");
        if (delId) {
          var pos = state.favIds.indexOf(delId);
          if (pos !== -1) state.favIds.splice(pos, 1);
          updateFavUi();
          renderFavModalList();
          saveXhsPrefs();
          showToast("已移出收藏列表");
        }
      });
    }

    dom.moodGroup.addEventListener("click", function (e) {
      var btn = e.target;
      if (!btn || !btn.getAttribute) return;
      var m = btn.getAttribute("data-mood");
      if (!m) return;
      state.mood = m;
      dom.selfCard.setAttribute("data-mood", m);
      dom.peerCard.setAttribute("data-mood", m);
      var pills = dom.moodGroup.querySelectorAll("[data-mood]");
      for (var i = 0; i < pills.length; i++) {
        if (pills[i].getAttribute("data-mood") === m) pills[i].classList.add("active");
        else pills[i].classList.remove("active");
      }
    });

    dom.selfInput.addEventListener("input", function () {
      ensureAudio();
      var val = dom.selfInput.value;
      var isBack = val.length < state.lastSelfLen;
      state.lastSelfLen = val.length;
      dom.charCount.textContent = val.length + " / 200 · 纯粹本地空间";

      if (isBack) {
        state.backspaceStreak += 1;
        playTone(360, 0.04, "sine");
        if (state.backspaceStreak >= 2 && state.playMode === "ai") {
          dom.peerHesitate.textContent = "搭子看到你在斟酌改字啦～";
          dom.peerHesitate.classList.remove("hidden");
          if (state.hesitateTimer) clearTimeout(state.hesitateTimer);
          state.hesitateTimer = setTimeout(function () {
            dom.peerHesitate.classList.add("hidden");
          }, 1200);
        }
      } else {
        state.backspaceStreak = 0;
        playTone(520, 0.03, "sine");
      }

      if (state.playMode === "ai" && val.trim().length >= 4) {
        if (state.aiRespondDebounce) clearTimeout(state.aiRespondDebounce);
        state.aiRespondDebounce = setTimeout(function () {
          if (dom.selfInput.value.trim().length >= 6 && !state.aiTypingTimer) {
            dom.peerHesitate.textContent = "实时同步中 · 点「翻篇」听搭子回应";
            dom.peerHesitate.classList.remove("hidden");
          }
        }, 700);
      }
    });

    dom.btnFlip.addEventListener("click", function () {
      ensureAudio();
      var text = dom.selfInput.value.trim();
      if (!text) {
        showToast("先敲几个字再翻篇吧～");
        return;
      }
      playTone(680, 0.1, "triangle");
      state.lastSelfSentence = text;
      state.boopCount += 1;
      appendStreamItem("我", text, true);

      dom.peerGhost.textContent = "刚刚我说：" + text;
      dom.peerGhost.classList.remove("hidden");
      dom.peerHesitate.classList.add("hidden");
      dom.selfInput.value = "";
      state.lastSelfLen = 0;
      dom.charCount.textContent = "0 / 200 · 纯粹本地空间";

      if (state.playMode === "ai") {
        requestCompanionReply(text);
      } else {
        showToast("已翻篇！轮到对面好友敲字啦");
      }
    });

    dom.duetBInput.addEventListener("input", function () {
      ensureAudio();
      var v = dom.duetBInput.value;
      dom.peerLiveText.textContent = v || "对面座位 B 正在思考...";
      playTone(590, 0.03, "sine");
    });

    dom.btnDuetBFlip.addEventListener("click", function () {
      ensureAudio();
      var v = dom.duetBInput.value.trim();
      if (!v) return;
      playTone(720, 0.1, "triangle");
      state.lastPeerSentence = v;
      appendStreamItem("好友 B", v, false);
      dom.peerGhost.textContent = "好友上一句：" + v;
      dom.peerGhost.classList.remove("hidden");
      dom.duetBInput.value = "";
      dom.peerLiveText.textContent = "已翻篇～继续敲下一句吧！";
    });

    dom.btnClearInput.addEventListener("click", function () {
      dom.selfInput.value = "";
      state.lastSelfLen = 0;
      dom.charCount.textContent = "0 / 200 · 纯粹本地空间";
    });

    dom.btnClearStream.addEventListener("click", function () {
      state.streamItems = [];
      renderStreamList();
      showToast("已清空本局留痕");
    });

    dom.btnWipe.addEventListener("click", function () {
      state.streamItems = [];
      state.lastSelfSentence = "";
      state.boopCount = 0;
      dom.selfInput.value = "";
      dom.duetBInput.value = "";
      dom.peerGhost.classList.add("hidden");
      dom.peerHesitate.classList.add("hidden");
      dom.charCount.textContent = "0 / 200 · 纯粹本地空间";
      renderStreamList();
      clearXhsPrefs();
      playTone(440, 0.12, "sine");
      showToast("已重置本局全部内容");
    });

    dom.btnMoreEmo.addEventListener("click", function (e) {
      e.stopPropagation();
      var isHidden = dom.emoDrawer.classList.contains("hidden");
      if (isHidden) {
        dom.emoDrawer.classList.remove("hidden");
        dom.btnMoreEmo.classList.add("open");
        dom.btnMoreEmo.setAttribute("aria-expanded", "true");
      } else {
        dom.emoDrawer.classList.add("hidden");
        dom.btnMoreEmo.classList.remove("open");
        dom.btnMoreEmo.setAttribute("aria-expanded", "false");
      }
    });

    dom.reactionZone.addEventListener("click", function (e) {
      var node = e.target;
      while (node && node !== dom.reactionZone && !(node.getAttribute && node.getAttribute("data-kind"))) {
        node = node.parentNode;
      }
      if (!node || !node.getAttribute) return;
      var kind = node.getAttribute("data-kind");
      if (!kind) return;
      var mode = node.getAttribute("data-mode") || "pop";
      triggerReaction(kind, mode);
      if (mode === "fullscreen" && !dom.emoDrawer.classList.contains("hidden")) {
        dom.emoDrawer.classList.add("hidden");
        dom.btnMoreEmo.classList.remove("open");
        dom.btnMoreEmo.setAttribute("aria-expanded", "false");
      }
    });

    dom.btnPoster.addEventListener("click", function () {
      ensureAudio();
      playTone(640, 0.08, "triangle");
      renderPosterCanvas();
      dom.posterModal.classList.remove("hidden");
    });

    dom.btnClosePoster.addEventListener("click", function () {
      dom.posterModal.classList.add("hidden");
    });

    dom.btnSaveAlbum.addEventListener("click", async function () {
      var miniTool = getMiniToolApi();
      if (!miniTool || typeof miniTool.saveImageToPhotosAlbum !== "function") {
        showToast("当前环境暂不支持直接保存到系统相册");
        return;
      }
      var filePath = await createPosterFilePath();
      try {
        await miniTool.saveImageToPhotosAlbum({ filePath: filePath });
        showToast("纪念卡已保存到系统相册！");
      } catch (err) {
        showToast("保存未完成，请检查相册权限");
      }
    });

    dom.btnShareCard.addEventListener("click", async function () {
      var miniTool = getMiniToolApi();
      if (!miniTool || typeof miniTool.interactionOpenApi !== "function") {
        showToast("当前环境暂不支持直接晒到评论区");
        return;
      }
      var filePath = await createPosterFilePath();
      var quote = dom.selfInput.value.trim() || state.lastSelfSentence || TOPICS[state.topicIdx];
      try {
        await miniTool.interactionOpenApi({
          method: "editComment",
          content: "在 Boop 噗噗抽到的今日共鸣：" + quote,
          imageUrl: filePath
        });
        showToast("已打开评论区草稿");
      } catch (err) {
        showToast("当前场景暂不支持直接打开评论区");
      }
    });

    dom.btnPostNote.addEventListener("click", async function () {
      var miniTool = getMiniToolApi();
      if (!miniTool || typeof miniTool.postNote !== "function") {
        showToast("当前环境暂不支持一键发笔记");
        return;
      }
      var filePath = await createPosterFilePath();
      try {
        await miniTool.postNote({
          title: "没有发送键的糖果粉树洞小玩具",
          content: "敲下的每个字都能实时跳动，聊完一句点翻篇就像把小纸条吹进晚风里～ #治愈系小工具 #树洞 #灵感笔记",
          pageType: "photo_publish",
          mediaInfo: {
            image_resources: [{ url: filePath }]
          }
        });
        showToast("已打开笔记发布页");
      } catch (err) {
        showToast("拉起发布页未完成，请稍后重试");
      }
    });

    window.addEventListener("resize", resizeFxCanvas);
  }

  updateFavUi();
  bindEvents();
  initXhsStorage();
})();
