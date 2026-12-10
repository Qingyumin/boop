/**
 * Boop 噗噗 · 小红书小工具离线版 (v8.6.0-xhs)
 * Strict Compliance:
 *   - Syntax: ES2017 / Chrome 61 baseline (zero `?.`, `??`, `||=`, object spread, `replaceAll`)
 *   - Offline Container: Zero fetch / XHR / WebSocket / Geolocation / Clipboard / ServiceWorker / window.open
 *   - Storage (§3.7): Uses `window.xhs.miniTool.setStorage` / `getStorage` ONLY on client >= 9460;
 *     handles iOS `data === ""` on missing key; ZERO fallback to localStorage / sessionStorage / IndexedDB!
 *   - Platform Enhancements:
 *     - `getWindowInfo` (9490+ / 9550+ capsule safe-area avoidance -> `--content-top`)
 *     - `vibrateShort` (9500+ tactile pop feedback)
 *     - `writeTempFile` + `saveImageToPhotosAlbum` / `postNote` / `share` (9530+)
 *     - Optional `window.xhs.AI.createModel("DeepSeek-V4.1-Flash-1017")` progressive enhancement
 */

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
      greet: "嗨！不用手机号，也不收集任何信息～在下方随便敲几个字，体验「零发送键」实时共鸣吧！",
      replies: [
        "看到你一个字一个字敲出来，比直接收到冷冰冰的消息有温度多了～",
        "哇，这个想法好戳我！如果现在就能出发，你最想带谁一起？",
        "我刚刚看到你犹豫删了两个字哈哈，不用拘谨，想到啥敲啥最自在！",
        "噗噗接住啦！这种不用等「对方正在输入...」的感觉是不是很奇妙？",
        "太懂这种松弛感了！给此刻的自己点一束漫天烟花庆祝一下吧～"
      ]
    },
    {
      id: "cat",
      name: "夜猫电台 · 喵呜",
      greet: "喵～这里是零隐私收集的树洞电台，敲完点「翻篇」就像把心事吹进晚风里！",
      replies: [
        "喵呜～拍拍你的脑袋，今天所有的疲惫都在翻篇这一刻清零啦！",
        "这句好适合写进深夜歌单的评论区呀，再多跟我聊两句嘛～",
        "捕捉到你的键盘小节拍！不用按发送键，本喵在屏幕对面实时听着呢～",
        "哈哈太真实了！给你递一杯冰镇薄荷汽水，干杯！"
      ]
    },
    {
      id: "spark",
      name: "脑洞星人 · 奇奇",
      greet: "叮！宇宙信号已接通～也可以点上方「同屏双人对噗」，和身边的朋友面对面玩！",
      replies: [
        "脑洞雷达瞬间亮灯！顺着这个思路往下想，说不定会诞生超酷的故事！",
        "收到来自地球的实时电波～连你打字停顿的呼吸感都超清晰！",
        "这也太酷了吧！快点右边「纪念卡」，把咱们这句灵感定格下来～",
        "击个掌！没有算法推荐、没有已读不回，只有此刻纯粹的敲字快乐！"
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

  // Pure in-memory runtime state (synced to XHS miniTool storage ONLY when client >= 9460)
  var state = {
    theme: "obsidian",
    playMode: "ai",       // "ai" | "duet"
    chatStyle: "boop",    // "boop" | "chat"
    personaIdx: 0,
    topicIdx: 0,
    mood: "normal",
    lastSelfLen: 0,
    backspaceStreak: 0,
    lastSelfSentence: "",
    lastPeerSentence: PERSONAS[0].greet,
    streamItems: [],
    boopCount: 0,
    aiTypingTimer: null,
    aiRespondDebounce: null,
    hesitateTimer: null,
    toastTimer: null,
    clientVerNum: 0,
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
    btnTheme: $("btn-theme"),
    btnPoster: $("btn-poster"),
    playModeGroup: $("play-mode-group"),
    chatStyleGroup: $("chat-style-group"),
    topicText: $("topic-text"),
    btnNextTopic: $("btn-next-topic"),
    peerCard: $("peer-card"),
    peerName: $("peer-name"),
    btnPersona: $("btn-persona"),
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

  // =========================================================================
  // XHS PLATFORM VERSION & SAFE STORAGE / HAPTICS / WINDOW INFO (§3.6, §3.7)
  // =========================================================================
  function parseXhsVersion(verStr) {
    if (!verStr || typeof verStr !== "string") return 0;
    var parts = verStr.split(".");
    var major = parseInt(parts[0], 10) || 0;
    var minor = parseInt(parts[1], 10) || 0;
    var patch = parseInt(parts[2], 10) || 0;
    return major * 1000 + minor * 10 + patch;
  }

  function getMiniToolApi() {
    if (typeof window !== "undefined" && window.xhs && window.xhs.miniTool) {
      return window.xhs.miniTool;
    }
    return null;
  }

  function initXhsCapabilities() {
    var miniTool = getMiniToolApi();
    if (!miniTool) return;

    // 1. Check client version via getSystemInfo (§3.6)
    if (typeof miniTool.getSystemInfo === "function") {
      try {
        miniTool.getSystemInfo({
          success: function (res) {
            var v = res && (res.appVersion || res.version || "");
            state.clientVerNum = parseXhsVersion(v);
            if (state.clientVerNum >= 9460 &&
                typeof miniTool.getStorage === "function" &&
                typeof miniTool.setStorage === "function") {
              state.storageReady = true;
              loadXhsPrefs();
            }
            if (state.clientVerNum >= 9490 && typeof miniTool.getWindowInfo === "function") {
              applyXhsWindowAvoidance();
            }
          },
          fail: function () {
            state.storageReady = false;
          }
        });
      } catch (e) {
        state.storageReady = false;
      }
    }
  }

  function applyXhsWindowAvoidance() {
    var miniTool = getMiniToolApi();
    if (!miniTool || typeof miniTool.getWindowInfo !== "function") return;
    try {
      miniTool.getWindowInfo({
        success: function (info) {
          if (!info) return;
          var topInset = 0;
          if (info.menuButtons && info.menuButtons.capsule && typeof info.menuButtons.capsule.bottom === "number") {
            topInset = Math.max(0, Math.ceil(info.menuButtons.capsule.bottom + 4));
          } else if (info.safeArea && typeof info.safeArea.top === "number") {
            topInset = Math.max(0, Math.ceil(info.safeArea.top));
          }
          if (topInset > 0) {
            document.documentElement.style.setProperty("--content-top", topInset + "px");
          }
        },
        fail: function () {}
      });
    } catch (e) {}
  }

  // Strict §3.7 compliance: ONLY use window.xhs.miniTool.getStorage/setStorage on 9460+;
  // handle iOS `data === ""` on missing key; NEVER touch localStorage / sessionStorage / IndexedDB.
  function loadXhsPrefs() {
    if (!state.storageReady) return;
    var miniTool = getMiniToolApi();
    if (!miniTool) return;
    try {
      miniTool.getStorage({
        key: "boop_xhs_prefs_v1",
        success: function (res) {
          var raw = res ? res.data : "";
          if (!raw || raw === "") return;
          try {
            var parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
            if (parsed && typeof parsed === "object") {
              if (parsed.theme && THEMES.indexOf(parsed.theme) !== -1) {
                applyTheme(parsed.theme, true);
              }
              if (parsed.chatStyle === "boop" || parsed.chatStyle === "chat") {
                setChatStyle(parsed.chatStyle, true);
              }
            }
          } catch (err) {}
        },
        fail: function () {}
      });
    } catch (e) {}
  }

  function saveXhsPrefs() {
    if (!state.storageReady) return;
    var miniTool = getMiniToolApi();
    if (!miniTool) return;
    var payload = JSON.stringify({
      theme: state.theme,
      chatStyle: state.chatStyle
    });
    try {
      miniTool.setStorage({
        key: "boop_xhs_prefs_v1",
        data: payload,
        fail: function () {}
      });
    } catch (e) {}
  }

  function clearXhsPrefs() {
    if (!state.storageReady) return;
    var miniTool = getMiniToolApi();
    if (!miniTool || typeof miniTool.removeStorage !== "function") return;
    try {
      miniTool.removeStorage({ key: "boop_xhs_prefs_v1", fail: function () {} });
    } catch (e) {}
  }

  function triggerHaptic(level) {
    var miniTool = getMiniToolApi();
    if (!miniTool || state.clientVerNum < 9500 || typeof miniTool.vibrateShort !== "function") return;
    try {
      miniTool.vibrateShort({ type: level || "light", fail: function () {} });
    } catch (e) {}
  }

  // =========================================================================
  // WEB AUDIO TACTILE SOUND SYNTH (100% Local Oscillator, Zero External MP3)
  // =========================================================================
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

  // =========================================================================
  // CANVAS 2D PARTICLE & POP-ZOOM STICKER ENGINE
  // =========================================================================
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
    triggerHaptic(mode === "fullscreen" ? "medium" : "light");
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
      // Subtle celebratory burst around center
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

  // =========================================================================
  // THEME, PLAY MODE, AND CHAT STYLE SWITCHING
  // =========================================================================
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
      dom.peerName.textContent = "对面好友 · 座位 B";
      dom.peerLiveText.textContent = dom.duetBInput.value || "把手机平放在桌面，两个人上下分屏实时敲字对噗吧～";
      dom.statusSub.textContent = "同屏面对面双人对噗 · 零网络纯本地";
    } else {
      dom.duetBRow.classList.add("hidden");
      dom.btnPersona.classList.remove("hidden");
      var p = PERSONAS[state.personaIdx];
      dom.peerName.textContent = p.name;
      dom.peerLiveText.textContent = p.greet;
      dom.statusSub.textContent = "逐字看见彼此呼吸 · 敲完翻篇不留负担";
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
    if (state.streamItems.length > 40) {
      state.streamItems.shift();
    }
    renderStreamList();
  }

  function renderStreamList() {
    if (!dom.streamList) return;
    dom.streamCount.textContent = "本局留痕 · " + state.streamItems.length + " 条（仅存当前会话）";
    dom.streamList.innerHTML = "";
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

  // =========================================================================
  // AI COMPANION LIVE STREAMING + OPTIONAL window.xhs.AI ENHANCEMENT
  // =========================================================================
  function pickLocalCompanionReply(userText) {
    var p = PERSONAS[state.personaIdx];
    var clean = (userText || "").trim();
    if (clean.indexOf("累") !== -1 || clean.indexOf("困") !== -1 || clean.indexOf("烦") !== -1) {
      return "抱抱你～把烦心事敲出来翻篇吹散，今晚只管好好放松充电！";
    }
    if (clean.indexOf("歌") !== -1 || clean.indexOf("音乐") !== -1) {
      return "耳机一戴世界退散！这种能循环几百遍的旋律最藏着当时的心情了～";
    }
    if (clean.indexOf("吃") !== -1 || clean.indexOf("奶茶") !== -1 || clean.indexOf("咖啡") !== -1) {
      return "噗哈哈说到好吃的瞬间精神了！快乐就是这么简单纯粹，干杯！";
    }
    var idx = (clean.length + state.boopCount) % p.replies.length;
    return p.replies[idx];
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
    var fallbackReply = pickLocalCompanionReply(userSentence);

    // Optional Xiaohongshu Platform AI (`DeepSeek-V4.1-Flash-1017` per online doc §3.10)
    if (typeof window !== "undefined" && window.xhs && window.xhs.AI && typeof window.xhs.AI.createModel === "function") {
      try {
        var model = window.xhs.AI.createModel("DeepSeek-V4.1-Flash-1017");
        if (model && typeof model.generateText === "function") {
          dom.peerLiveText.textContent = "搭子正在实时敲字回应...";
          model.generateText({
            system: "你是Boop噗噗小工具里的温暖治愈搭子，回复控制在38字以内，轻松俏皮有松弛感，不索取任何隐私信息。",
            messages: [{ role: "user", content: userSentence || TOPICS[state.topicIdx] }]
          }).then(function (res) {
            var txt = res && res.text ? String(res.text).trim() : "";
            streamPeerTextCharByChar(txt || fallbackReply);
          }).catch(function () {
            streamPeerTextCharByChar(fallbackReply);
          });
          return;
        }
      } catch (e) {}
    }

    streamPeerTextCharByChar(fallbackReply);
  }

  // =========================================================================
  // CANVAS 2D POSTER GENERATOR + XHS SAVE / SHARE / POST NOTE (§3.3, §3.4, §3.5, §3.17)
  // =========================================================================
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

    // Header Pill
    ctx.fillStyle = accent;
    roundRectPath(ctx, 48, 52, 232, 46, 23);
    ctx.fill();
    ctx.fillStyle = state.theme === "obsidian" ? "#0E1204" : "#FFFFFF";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Boop 噗噗 · 共鸣卡", 74, 83);

    ctx.fillStyle = inkSub;
    ctx.font = "20px sans-serif";
    ctx.fillText("免手机注册 · 零隐私收集", 448, 82);

    // Topic Box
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

    // Peer Bubble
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

    // Self Bubble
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

    // Footer Stamp
    ctx.fillStyle = inkSub;
    ctx.font = "20px sans-serif";
    ctx.fillText("本局噗噗互动 " + (state.boopCount + 1) + " 次 · 纯本地安全生成", 48, 868);
    ctx.fillStyle = inkMain;
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("在小红书打开「Boop 噗噗」一起玩", 48, 906);
  }

  function withPosterFilePath(callback) {
    renderPosterCanvas();
    var dataUrl = dom.posterCanvas.toDataURL("image/png");
    var miniTool = getMiniToolApi();
    if (!miniTool) {
      showToast("请在小红书 App 内打开以调用系统相册/笔记能力");
      return;
    }
    if (typeof miniTool.writeTempFile === "function") {
      var rawBase64 = dataUrl.replace(/^data:image\/\w+;base64,/, "");
      try {
        miniTool.writeTempFile({
          fileName: "boop-card-" + Date.now() + ".png",
          data: rawBase64,
          encoding: "base64",
          success: function (res) {
            callback(miniTool, (res && res.filePath) ? res.filePath : dataUrl, dataUrl);
          },
          fail: function () {
            callback(miniTool, dataUrl, dataUrl);
          }
        });
        return;
      } catch (e) {}
    }
    callback(miniTool, dataUrl, dataUrl);
  }

  // =========================================================================
  // EVENT BINDINGS (Zero Inline Handlers, Strict CSP Compliance)
  // =========================================================================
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

    dom.btnNextTopic.addEventListener("click", function () {
      ensureAudio();
      playTone(620, 0.07, "triangle");
      state.topicIdx = (state.topicIdx + 1) % TOPICS.length;
      dom.topicText.textContent = TOPICS[state.topicIdx];
      triggerHaptic("light");
    });

    dom.btnPersona.addEventListener("click", function () {
      ensureAudio();
      playTone(560, 0.07, "sine");
      state.personaIdx = (state.personaIdx + 1) % PERSONAS.length;
      var p = PERSONAS[state.personaIdx];
      dom.peerName.textContent = p.name;
      dom.peerLiveText.textContent = p.greet;
      state.lastPeerSentence = p.greet;
      showToast("已切换：" + p.name);
    });

    // Mood pills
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

    // Self live typing
    dom.selfInput.addEventListener("input", function () {
      ensureAudio();
      var val = dom.selfInput.value;
      var isBack = val.length < state.lastSelfLen;
      state.lastSelfLen = val.length;
      dom.charCount.textContent = val.length + " / 200 · 零隐私收集";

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
          // Subtle live echo reaction when user pauses mid-thought
          if (dom.selfInput.value.trim().length >= 6 && !state.aiTypingTimer) {
            dom.peerHesitate.textContent = "实时同步中 · 点「翻篇」听搭子回应";
            dom.peerHesitate.classList.remove("hidden");
          }
        }, 700);
      }
    });

    // Flip current thought
    dom.btnFlip.addEventListener("click", function () {
      ensureAudio();
      var text = dom.selfInput.value.trim();
      if (!text) {
        showToast("先敲几个字再翻篇吧～");
        return;
      }
      playTone(680, 0.1, "triangle");
      triggerHaptic("light");
      state.lastSelfSentence = text;
      state.boopCount += 1;
      appendStreamItem("我", text, true);

      dom.peerGhost.textContent = "刚刚我说：" + text;
      dom.peerGhost.classList.remove("hidden");
      dom.peerHesitate.classList.add("hidden");
      dom.selfInput.value = "";
      state.lastSelfLen = 0;
      dom.charCount.textContent = "0 / 200 · 零隐私收集";

      if (state.playMode === "ai") {
        requestCompanionReply(text);
      } else {
        showToast("已翻篇！轮到对面好友敲字啦");
      }
    });

    // Duet Seat B live typing + flip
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
      triggerHaptic("light");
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
      dom.charCount.textContent = "0 / 200 · 零隐私收集";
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
      dom.peerLiveText.textContent = PERSONAS[state.personaIdx].greet;
      renderStreamList();
      clearXhsPrefs();
      triggerHaptic("medium");
      showToast("已无痕擦除全部当前记录与偏好");
    });

    // Collapsible emoji drawer & pop reactions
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

    // Poster Modal & XHS Media/Note/Share APIs
    dom.btnPoster.addEventListener("click", function () {
      ensureAudio();
      playTone(640, 0.08, "triangle");
      renderPosterCanvas();
      dom.posterModal.classList.remove("hidden");
    });

    dom.btnClosePoster.addEventListener("click", function () {
      dom.posterModal.classList.add("hidden");
    });

    dom.btnSaveAlbum.addEventListener("click", function () {
      withPosterFilePath(function (miniTool, filePath) {
        if (state.clientVerNum >= 9560 && typeof miniTool.saveMediaToPhotosAlbum === "function") {
          miniTool.saveMediaToPhotosAlbum({
            items: [{ type: "image", filePath: filePath }],
            success: function (res) {
              var ok = res && res.results && res.results[0] && res.results[0].errCode === 0;
              showToast(ok ? "纪念卡已保存到系统相册！" : "保存完成，请前往相册查看");
            },
            fail: function (err) {
              showToast("保存未完成：" + ((err && err.errMsg) || "请授权相册权限"));
            }
          });
          return;
        }
        if (typeof miniTool.saveImageToPhotosAlbum === "function") {
          miniTool.saveImageToPhotosAlbum({
            filePath: filePath,
            success: function () { showToast("纪念卡已保存到系统相册！"); },
            fail: function () { showToast("保存失败，请检查相册权限"); }
          });
        } else {
          showToast("当前环境暂不支持直接写入相册，可在小红书 App 内使用");
        }
      });
    });

    dom.btnShareCard.addEventListener("click", function () {
      var miniTool = getMiniToolApi();
      if (!miniTool || state.clientVerNum < 9530 || typeof miniTool.share !== "function") {
        showToast("请在小红书 9.53+ 全屏容器内发起分享");
        return;
      }
      miniTool.share({
        type: "card",
        success: function () { showToast("已拉起分享面板"); },
        fail: function () { showToast("当前容器暂不支持拉起分享面板"); }
      });
    });

    dom.btnPostNote.addEventListener("click", function () {
      withPosterFilePath(function (miniTool, filePath) {
        if (typeof miniTool.postNote !== "function") {
          showToast("请在小红书 App 内打开以一键发笔记");
          return;
        }
        miniTool.postNote({
          title: "发现一个不用手机号、零发送键的宝藏树洞小工具！",
          content: "不用注册手机号，也不收集任何隐私信息，敲下的每个字都能实时跳动，聊完点翻篇就清空负担～ #趣味小工具 #树洞 #宝藏应用 #小红书互动小工具",
          images: [filePath],
          success: function () { showToast("已打开小红书笔记发布页"); },
          fail: function () { showToast("拉起发布页未完成，请稍后重试"); }
        });
      });
    });

    window.addEventListener("resize", resizeFxCanvas);
  }

  bindEvents();
  initXhsCapabilities();
})();
