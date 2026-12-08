/**
 * Boop 6.1 · Weighted Interest Capsules + Mutual AI Bot Handover + Clear Room Exit
 */

(() => {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  const qs = new URLSearchParams(location.search);
  const storePrefix = qs.get("slot") ? `boop6_${qs.get("slot")}_` : "boop6_";

  // 100% Pure Interest & Hobby Categories (Zero vague work/slacking filler words!)
  const INTEREST_CATEGORIES = [
    { id: "music", name: "音乐", tags: ["落日飞车", "坂本龙一", "周杰伦", "摇滚现场", "黑胶爵士"] },
    { id: "screen", name: "影视", tags: ["绝命毒师", "王家卫", "吉卜力", "科幻迷", "悬疑推理"] },
    { id: "game", name: "游戏", tags: ["塞尔达", "博德之门", "艾尔登法环", "小丑牌", "Steam独立"] },
    { id: "life", name: "运动生活", tags: ["羽毛球", "徒步露营", "手冲咖啡", "摄影扫街", "撸猫派"] }
  ];
  const ALL_PRESET_TAGS = INTEREST_CATEGORIES.flatMap((c) => c.tags);
  const LEGACY_STATUS_WORDS = new Set(["摸鱼", "冰美式", "刚散会", "拼奶茶", "白噪音", "夜猫子", "日常吹水"]);

  const TOPICS = [
    "刷过三遍以上的一部剧或电影？",
    "明天突然放假七天，第一站去哪？",
    "耳机里最舍不得切走的一首歌？",
    "最近哪一瞬间让你觉得很治愈？"
  ];

  // Priority-Weighted Capsule Percentage Calculator (Sums strictly to 100%)
  function getCapsuleWeights(tags = []) {
    const n = tags.length;
    if (!n) return [];
    const raw = tags.map((_, i) => Math.max(1, n - i + 0.6));
    const sum = raw.reduce((a, b) => a + b, 0);
    const pcts = raw.map((w) => Math.round((w / sum) * 100));
    const diff = 100 - pcts.reduce((a, b) => a + b, 0);
    pcts[0] += diff;
    return pcts;
  }

  // Weighted Resonance Match Score (0-99) between two real humans
  function calcWeightedMatch(tagsA = [], tagsB = []) {
    if (!tagsA.length || !tagsB.length) return { score: 20, sharedTags: [] };
    const wA = getCapsuleWeights(tagsA);
    const wB = getCapsuleWeights(tagsB);
    const mapA = new Map(tagsA.map((t, i) => [t, wA[i]]));
    const mapB = new Map(tagsB.map((t, i) => [t, wB[i]]));
    const sharedTags = tagsA.filter((t) => mapB.has(t));
    if (!sharedTags.length) return { score: 25, sharedTags: [] };

    let hitA = 0;
    let hitB = 0;
    for (const t of sharedTags) {
      hitA += mapA.get(t) || 0;
      hitB += mapB.get(t) || 0;
    }
    const avgWeight = Math.round((hitA + hitB) / 2);
    const score = Math.min(99, Math.max(45, 34 + Math.round(avgWeight * 0.72)));
    return { score, sharedTags };
  }

  // Clean Tactile WebAudio
  class Sound {
    constructor() { this.ctx = null; this.ringTimer = null; }
    ensure() {
      if (!this.ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (C) this.ctx = new C();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    tick(hz = 480) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(hz + (Math.random() - 0.5) * 30, t);
      o.frequency.exponentialRampToValueAtTime(hz * 1.18, t + 0.028);
      g.gain.setValueAtTime(0.026, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.035);
    }
    rub() { this.tick(210); }
    chime() {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t + i * 0.045);
        g.gain.setValueAtTime(0.042, t + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.14);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i * 0.045); o.stop(t + i * 0.045 + 0.15);
      });
    }
    startRing() {
      this.stopRing();
      this.chime();
      this.ringTimer = setInterval(() => this.chime(), 2200);
    }
    stopRing() {
      if (this.ringTimer) { clearInterval(this.ringTimer); this.ringTimer = null; }
    }
  }
  const sound = new Sound();

  class FxCanvas {
    constructor(el) {
      this.el = el;
      this.ctx = el.getContext("2d");
      this.items = [];
      this.running = false;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.el.width = this.w * dpr;
      this.el.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    burst(kind = "heart") {
      const color = kind === "heart" ? "#FF6B8B" : "#D4F872";
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
        const s = 5 + Math.random() * 6;
        this.items.push({
          color,
          x: this.w * 0.5 + (Math.random() - 0.5) * 40,
          y: this.h * 0.52,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 2,
          r: 6 + Math.random() * 4,
          born: performance.now()
        });
      }
      if (!this.running) {
        this.running = true;
        requestAnimationFrame((t) => this.frame(t));
      }
    }
    frame(now) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      for (let i = this.items.length - 1; i >= 0; i--) {
        const p = this.items[i];
        const age = now - p.born;
        if (age > 1400) { this.items.splice(i, 1); continue; }
        p.vy += 0.32; p.x += p.vx; p.y += p.vy;
        ctx.globalAlpha = Math.max(0, 1 - age / 1400);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (this.items.length) requestAnimationFrame((t) => this.frame(t));
      else this.running = false;
    }
  }
  const fx = new FxCanvas(document.getElementById("fx-canvas"));

  const $ = (id) => document.getElementById(id);
  const dom = {
    shell: $("app-shell"),
    vOnboard: $("view-onboard"),
    vLobby: $("view-lobby"),
    vLive: $("view-live"),

    obForm: $("onboard-form"),
    obAlias: $("ob-alias"),
    obPills: $("ob-pills"),

    onlineLabel: $("online-count-label"),
    btnEditMe: $("btn-edit-me"),
    myNamePill: $("my-name-pill"),
    filterPills: $("filter-pills"),
    peopleList: $("people-list"),
    savedSection: $("saved-section"),
    savedList: $("saved-list"),
    btnQuickMatch: $("btn-quick-match"),
    matchLabel: $("match-label"),
    btnOpenRoomSheet: $("btn-open-room-sheet"),

    btnLeave: $("btn-leave"),
    peerDot: $("peer-dot"),
    peerName: $("peer-name"),
    roomBadge: $("room-code-badge"),
    btnKeep: $("btn-keep"),

    peerBubble: $("peer-bubble"),
    topicPill: $("topic-pill"),
    aiPeerBadge: $("ai-peer-badge"),
    ghostLine: $("ghost-line"),
    peerWordsWrap: $("peer-words-wrap"),
    peerWords: $("peer-words"),
    peerIme: $("peer-ime"),
    peerCaret: $("peer-caret"),
    peerStateTag: $("peer-state-tag"),

    btnTopic: $("btn-topic"),
    btnAi: $("btn-ai"),
    btnNudge: $("btn-nudge"),

    selfBubble: $("self-bubble"),
    btnClear: $("btn-clear"),
    textarea: $("live-textarea"),
    selfHint: $("self-hint"),
    btnFlip: $("btn-flip"),

    meModal: $("me-modal"),
    editAlias: $("edit-alias"),
    editPills: $("edit-pills"),
    btnSaveMe: $("btn-save-me"),

    roomModal: $("room-modal"),
    btnCloseRoomModal: $("btn-close-room-modal"),
    btnNewRoom: $("btn-new-room"),
    joinRoomForm: $("join-room-form"),
    roomCodeInput: $("room-code-input"),

    callModal: $("call-modal"),
    callTitle: $("call-title"),
    callTags: $("call-tags"),
    callInBtns: $("call-in-btns"),
    callOutBtns: $("call-out-btns"),
    btnDecline: $("btn-decline"),
    btnAccept: $("btn-accept"),
    btnCancelCall: $("btn-cancel-call"),

    aiInviteModal: $("ai-invite-modal"),
    aiInviteTitle: $("ai-invite-title"),
    btnAiDecline: $("btn-ai-decline"),
    btnAiAccept: $("btn-ai-accept"),

    toast: $("toast")
  };

  if (qs.get("invite")) {
    const parts = qs.get("invite").split(":");
    if (parts.length >= 2) {
      localStorage.setItem(storePrefix + "uid", parts[0]);
      localStorage.setItem(storePrefix + "token", parts[1]);
      if (parts[2]) localStorage.setItem(storePrefix + "alias", decodeURIComponent(parts[2]));
    }
  }

  // Clean out old slacking status tags from localStorage automatically
  let savedTags = [];
  try {
    savedTags = JSON.parse(localStorage.getItem(storePrefix + "tags") || "[]")
      .filter((t) => t && !LEGACY_STATUS_WORDS.has(t));
  } catch (_) {}
  if (!savedTags.length) savedTags = ["落日飞车", "绝命毒师", "塞尔达"];

  const state = {
    mode: location.hostname.endsWith("github.io") ? "cloud" : "ws",
    shareUrl: location.origin + location.pathname.replace(/index\.html$/, ""),
    uid: localStorage.getItem(storePrefix + "uid") || "",
    authToken: localStorage.getItem(storePrefix + "token") || "",
    alias: localStorage.getItem(storePrefix + "alias") || "",
    tags: savedTags,
    filterTag: "",
    onlineTotal: 1,
    peers: [],
    bonds: JSON.parse(localStorage.getItem(storePrefix + "bonds") || "[]"),
    matching: false,
    pendingRoomUrl: qs.get("room") || "",
    activeCallId: null,
    activeCallPeer: null,
    roomCode: "",
    seat: "A",
    peerUid: "",
    peerAlias: "",
    peerTags: [],
    peerOnline: false,
    aiMyConsent: false,
    aiMutualActive: false,
    aiSessionId: 0,
    mood: "normal",
    composing: false,
    imeText: "",
    lastVal: "",
    hesitateTimer: null,
    toastTimer: null,
    ws: null,
    cloudLobbyEs: null,
    cloudRoomEs: null,
    cloudPeersMap: new Map(),
    cloudKeepPeer: false,
    cloudKeystrokeTimer: null,
    cloudPendingFrame: null
  };

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function toast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.remove("hidden");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => dom.toast.classList.add("hidden"), 2400);
  }

  function showView(el) {
    [dom.vOnboard, dom.vLobby, dom.vLive].forEach((v) => v.classList.toggle("active", v === el));
  }

  // Render Categorized Interest Capsules + Live Weight Percentage Badges
  function renderCapsulePicker(container, selectedList) {
    const weights = getCapsuleWeights(selectedList);
    const weightMap = new Map(selectedList.map((t, i) => [t, weights[i]]));
    const customTags = selectedList.filter((t) => !ALL_PRESET_TAGS.includes(t));

    const groupsHtml = INTEREST_CATEGORIES.map((cat) => {
      const pills = cat.tags.map((t) => {
        const on = weightMap.has(t);
        const pct = on ? `<span class="pill-pct">${weightMap.get(t)}%</span>` : "";
        return `<button type="button" class="pill ${on ? "selected" : ""}" data-pick-tag="${esc(t)}">${esc(t)}${pct}</button>`;
      }).join("");
      return `
        <div class="cat-group">
          <span class="cat-label">${esc(cat.name)}</span>
          <div class="cat-pills">${pills}</div>
        </div>
      `;
    }).join("");

    const customPills = customTags.map((t) => {
      const pct = `<span class="pill-pct">${weightMap.get(t)}%</span>`;
      return `<button type="button" class="pill selected" data-pick-tag="${esc(t)}">${esc(t)}${pct}</button>`;
    }).join("");

    const customSection = `
      <div class="cat-group">
        <span class="cat-label">自定义爱好</span>
        <div class="cat-pills">
          ${customPills}
          <span class="custom-pill-form"><input type="text" maxlength="8" placeholder="添加兴趣" data-custom-input /><button type="button" data-custom-add>+</button></span>
        </div>
      </div>
    `;

    container.innerHTML = groupsHtml + customSection;
  }

  function bindCapsulePicker(container) {
    container.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-pick-tag]");
      if (pill) {
        const t = pill.dataset.pickTag;
        if (state.tags.includes(t)) {
          if (state.tags.length <= 1) {
            toast("至少保留 1 个兴趣胶囊用于匹配");
            return;
          }
          state.tags = state.tags.filter((x) => x !== t);
        } else {
          if (state.tags.length >= 5) {
            toast("最多选 5 个核心兴趣（已替换最早一项）");
            state.tags.shift();
          }
          state.tags.push(t);
        }
        renderCapsulePicker(container, state.tags);
        return;
      }
      const addBtn = e.target.closest("[data-custom-add]");
      if (addBtn) {
        const inp = container.querySelector("[data-custom-input]");
        const val = (inp?.value || "").trim().replace(/^#/, "");
        if (!val) return;
        if (!state.tags.includes(val)) {
          if (state.tags.length >= 5) state.tags.shift();
          state.tags.push(val);
        }
        renderCapsulePicker(container, state.tags);
      }
    });
    container.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches("[data-custom-input]")) {
        e.preventDefault();
        container.querySelector("[data-custom-add]")?.click();
      }
    });
  }

  renderCapsulePicker(dom.obPills, state.tags);
  bindCapsulePicker(dom.obPills);
  bindCapsulePicker(dom.editPills);

  // =========================================================================
  // CLOUD AI BOT MULTI-TURN ENGINE (For GitHub Pages Serverless Mode)
  // =========================================================================
  function buildCloudBotScript(turnIdx, myAlias, peerAlias, myTags, peerTags) {
    const shared = myTags.filter((t) => (peerTags || []).includes(t));
    const focus = shared[0] || myTags[0] || "音乐";
    const second = myTags[1] || peerTags?.[0] || "电影";
    const scripts = [
      `[AI代聊] 嗨 ${peerAlias}！看胶囊咱俩「${focus}」权重都很高，我先替 ${myAlias} 打个招呼～`,
      `[AI代聊] 哈哈真的巧！${myAlias}，你平时是下班窝家里刷「${focus}」，还是周末出门玩？`,
      `[AI代聊] 我家主人除了「${focus}」，平时还把不少比重放在「${second}」上，你最近有新入坑的作品吗？`,
      `[AI代聊] 太对味了！话题已经帮你们热好啦，两位真人敲任意键就能随时接管自己聊～`
    ];
    return scripts[turnIdx % scripts.length];
  }

  async function startCloudAiBotTurn(turnIdx, sessionId) {
    if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;
    // Turn 0, 2 -> Seat A speaks; Turn 1, 3 -> Seat B speaks
    const activeSeat = turnIdx % 2 === 0 ? "A" : "B";
    if (state.seat !== activeSeat) return;

    const line = buildCloudBotScript(turnIdx, state.alias, state.peerAlias || "朋友", state.tags, state.peerTags);
    for (let i = 2; i <= line.length + 1; i += 2) {
      if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;
      const slice = line.slice(0, i);
      dom.textarea.value = slice;
      dom.selfHint.textContent = "AI 机器人托管中 · 按任意键亲自接管";
      sound.tick(620);
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
        t: "key",
        source: "ai_twin",
        text: slice,
        composing: "",
        mood: "normal"
      });
      await new Promise((r) => setTimeout(r, 145));
    }

    await new Promise((r) => setTimeout(r, 950));
    if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;

    // Flip finished sentence & pass baton to peer's AI Bot!
    dom.textarea.value = "";
    dom.selfHint.textContent = "AI 机器人托管中 · 等待对方 AI 回复";
    cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
      t: "flip",
      source: "ai_twin",
      text: line,
      nextAiTurn: turnIdx + 1,
      sessionId
    });

    if (turnIdx + 1 >= 4) {
      stopCloudAiMode("AI 机器人已完成 4 轮破冰暖场，麦克风交还真人");
    }
  }

  function setAiUiActive(active) {
    state.aiMutualActive = active;
    dom.btnAi.classList.toggle("active", active || state.aiMyConsent);
    dom.btnAi.textContent = active ? "停止托管" : state.aiMyConsent ? "等待接受..." : "AI 托管";
    dom.aiPeerBadge.classList.toggle("hidden", !active);
    if (!active) {
      dom.selfHint.textContent = `${dom.textarea.value.length} / 160`;
    }
  }

  function stopCloudAiMode(reasonText = "") {
    state.aiSessionId++;
    state.aiMyConsent = false;
    setAiUiActive(false);
    dom.aiInviteModal.classList.add("hidden");
    if (reasonText) toast(reasonText);
  }

  // =========================================================================
  // TRANSPORT LAYER: Local WebSocket OR GitHub Pages Cloud HTTPS Relay
  // =========================================================================
  const CLOUD_LOBBY_TOPIC = "boop_v6_lobby_qingyumin_global";
  const CLOUD_ROOM_PREFIX = "boop_v6_room_qingyumin_";

  function cloudPub(topic, obj) {
    return fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      body: JSON.stringify({ ...obj, _from: state.uid, _ts: Date.now() })
    }).catch(() => {});
  }

  function startCloudMode() {
    state.mode = "cloud";
    if (!state.uid) {
      state.uid = "u_" + Math.random().toString(36).slice(2, 10);
      state.authToken = "cloud_" + Math.random().toString(36).slice(2, 12);
    }
    if (!state.alias) {
      showView(dom.vOnboard);
      return;
    }
    completeCloudLogin();
  }

  function completeCloudLogin() {
    localStorage.setItem(storePrefix + "uid", state.uid);
    localStorage.setItem(storePrefix + "token", state.authToken);
    localStorage.setItem(storePrefix + "alias", state.alias);
    localStorage.setItem(storePrefix + "tags", JSON.stringify(state.tags));
    if (!state.roomCode) showView(dom.vLobby);
    renderLobby();

    if (state.cloudLobbyEs) state.cloudLobbyEs.close();
    const es = new EventSource(`https://ntfy.sh/${CLOUD_LOBBY_TOPIC}/sse?since=20s`);
    state.cloudLobbyEs = es;

    es.onmessage = (ev) => {
      try {
        const outer = JSON.parse(ev.data);
        if (!outer.message) return;
        const msg = JSON.parse(outer.message);
        handleCloudLobbyPacket(msg);
      } catch (_) {}
    };

    const announce = () => {
      if (!state.alias) return;
      cloudPub(CLOUD_LOBBY_TOPIC, {
        t: "presence",
        alias: state.alias,
        tags: state.tags,
        presence: state.roomCode ? "in_room" : state.matching ? "matching" : "idle"
      });
    };
    announce();
    clearInterval(state.cloudHeartbeat);
    state.cloudHeartbeat = setInterval(() => {
      announce();
      pruneCloudPeers();
    }, 8000);
    window.addEventListener("beforeunload", () => {
      navigator.sendBeacon?.(`https://ntfy.sh/${CLOUD_LOBBY_TOPIC}`, JSON.stringify({ t: "bye", _from: state.uid }));
    });

    if (state.pendingRoomUrl) {
      const c = state.pendingRoomUrl;
      state.pendingRoomUrl = "";
      joinCloudRoom(c, "A");
    }
  }

  function pruneCloudPeers() {
    const now = Date.now();
    for (const [uid, p] of state.cloudPeersMap.entries()) {
      if (now - p.ts > 24000) state.cloudPeersMap.delete(uid);
    }
    syncCloudPeersToState();
  }

  function syncCloudPeersToState() {
    const list = [];
    for (const [uid, p] of state.cloudPeersMap.entries()) {
      if (uid === state.uid) continue;
      const cleanPeerTags = (p.tags || []).filter((t) => !LEGACY_STATUS_WORDS.has(t));
      const res = calcWeightedMatch(state.tags, cleanPeerTags);
      list.push({
        uid,
        alias: p.alias,
        tags: cleanPeerTags,
        presence: p.presence || "idle",
        resonanceScore: res.score,
        sharedTags: res.sharedTags
      });
    }
    list.sort((a, b) => (b.resonanceScore || 0) - (a.resonanceScore || 0));
    state.peers = list;
    state.onlineTotal = 1 + list.length;
    renderLobby();
  }

  function handleCloudLobbyPacket(msg) {
    if (!msg || !msg._from || msg._from === state.uid) return;
    if (msg.t === "bye") {
      state.cloudPeersMap.delete(msg._from);
      syncCloudPeersToState();
      return;
    }
    if (msg.t === "presence") {
      const isNew = !state.cloudPeersMap.has(msg._from);
      state.cloudPeersMap.set(msg._from, {
        uid: msg._from,
        alias: msg.alias,
        tags: msg.tags || [],
        presence: msg.presence || "idle",
        ts: Date.now()
      });
      syncCloudPeersToState();

      if (isNew && !msg.reply) {
        cloudPub(CLOUD_LOBBY_TOPIC, {
          t: "presence",
          reply: true,
          alias: state.alias,
          tags: state.tags,
          presence: state.roomCode ? "in_room" : state.matching ? "matching" : "idle"
        });
      }

      // Weighted match auto-pair when both humans click Match
      if (state.matching && msg.presence === "matching" && state.uid < msg._from) {
        state.matching = false;
        dom.matchLabel.textContent = "按兴趣匹配";
        const rCode = String(Math.floor(1000 + Math.random() * 9000));
        cloudPub(CLOUD_LOBBY_TOPIC, { t: "match_pair", target: msg._from, roomCode: rCode, fromAlias: state.alias, fromTags: state.tags });
        joinCloudRoom(rCode, "A", msg.alias, msg.tags || []);
      }
      return;
    }

    if (msg.t === "match_pair" && msg.target === state.uid && state.matching) {
      state.matching = false;
      dom.matchLabel.textContent = "按兴趣匹配";
      joinCloudRoom(msg.roomCode, "B", msg.fromAlias, msg.fromTags || []);
      return;
    }

    if (msg.t === "ring" && msg.target === state.uid && !state.roomCode) {
      state.activeCallId = msg.callId;
      state.activeCallPeer = { uid: msg._from, alias: msg.fromAlias, tags: msg.fromTags || [], roomCode: msg.roomCode };
      sound.startRing();
      const res = calcWeightedMatch(state.tags, msg.fromTags || []);
      showIncomingCallModal(msg.fromAlias, res.sharedTags.length ? res.sharedTags : (msg.fromTags || []), res.score);
      return;
    }

    if (msg.t === "ring_cancel" && msg.callId === state.activeCallId) {
      sound.stopRing();
      state.activeCallId = null;
      dom.callModal.classList.add("hidden");
      return;
    }

    if (msg.t === "ring_resp" && msg.callId === state.activeCallId) {
      sound.stopRing();
      dom.callModal.classList.add("hidden");
      if (msg.accept) {
        joinCloudRoom(msg.roomCode, "A", msg.fromAlias, msg.fromTags || []);
      } else {
        toast("对方稍后回复");
      }
      state.activeCallId = null;
    }
  }

  function joinCloudRoom(code, seat = "A", initialPeerAlias = "", initialPeerTags = []) {
    if (state.cloudRoomEs) state.cloudRoomEs.close();
    state.roomCode = code;
    state.seat = seat;
    state.peerAlias = initialPeerAlias;
    state.peerTags = initialPeerTags;
    state.peerOnline = Boolean(initialPeerAlias);
    state.cloudKeepPeer = false;
    stopCloudAiMode();
    enterRoomUi();

    const es = new EventSource(`https://ntfy.sh/${CLOUD_ROOM_PREFIX}${code}/sse?since=8s`);
    state.cloudRoomEs = es;
    es.onopen = () => {
      cloudPub(`${CLOUD_ROOM_PREFIX}${code}`, { t: "join", alias: state.alias, tags: state.tags, seatPref: state.seat });
    };
    es.onmessage = (ev) => {
      try {
        const outer = JSON.parse(ev.data);
        if (!outer.message) return;
        const m = JSON.parse(outer.message);
        if (!m || m._from === state.uid) return;

        if (m.t === "join") {
          const first = !state.peerOnline;
          state.peerOnline = true;
          state.peerAlias = m.alias;
          state.peerTags = m.tags || [];
          // Deterministic seat negotiation so two PIN-room joiners never share the same seat ("A" vs "B")!
          if (state.seat === m.seatPref) {
            state.seat = state.uid < m._from ? "A" : "B";
          }
          updatePeerHeader();
          if (first) {
            sound.chime();
            setPeerPlaceholder(`已接通 ${state.peerAlias}，直接打字`);
            cloudPub(`${CLOUD_ROOM_PREFIX}${code}`, { t: "join", alias: state.alias, tags: state.tags, seatPref: state.seat });
          }
        } else if (m.t === "leave") {
          state.peerOnline = false;
          stopCloudAiMode();
          updatePeerHeader();
          setPeerPlaceholder(`${m.alias || "对方"} 已退出房间`);
          toast(`${m.alias || "对方"} 已退出房间`);
        } else if (m.t === "key") {
          renderPeerLiveFrame(m);
        } else if (m.t === "flip") {
          onPeerFlipped(m.text);
          if (typeof m.nextAiTurn === "number" && state.aiMutualActive) {
            if (m.nextAiTurn >= 4) {
              stopCloudAiMode("AI 机器人已完成破冰，请真人继续畅聊");
            } else {
              setTimeout(() => startCloudAiBotTurn(m.nextAiTurn, state.aiSessionId), 650);
            }
          }
        } else if (m.t === "topic") {
          sound.chime();
          dom.topicPill.textContent = m.q;
          dom.topicPill.classList.remove("hidden");
        } else if (m.t === "nudge") {
          sound.chime();
          dom.shell.classList.remove("shake");
          void dom.shell.offsetWidth;
          dom.shell.classList.add("shake");
        } else if (m.t === "react") {
          fx.burst(m.kind);
          sound.tick(620);
        } else if (m.t === "ai_invite") {
          sound.chime();
          dom.aiInviteTitle.textContent = `${m.fromAlias || "对方"} 申请开启 AI 机器人托管`;
          dom.aiInviteModal.classList.remove("hidden");
        } else if (m.t === "ai_accept") {
          sound.chime();
          state.aiSessionId = m.sessionId || Date.now();
          state.aiMyConsent = true;
          setAiUiActive(true);
          toast("对方已接受！AI 机器人开始托管对聊");
          startCloudAiBotTurn(0, state.aiSessionId);
        } else if (m.t === "ai_stop") {
          stopCloudAiMode(m.reason || "已停止 AI 机器人托管");
        } else if (m.t === "keep") {
          state.cloudKeepPeer = true;
          if (dom.btnKeep.classList.contains("active")) finalizeCloudBond();
          else toast(`${m.alias} 点亮了收藏`);
        }
      } catch (_) {}
    };
  }

  function finalizeCloudBond() {
    sound.chime();
    fx.burst("heart");
    const exists = state.bonds.some((b) => b.channelPin === state.roomCode);
    if (!exists) {
      state.bonds.unshift({ channelPin: state.roomCode, peerAlias: state.peerAlias || "好友", peerOnline: true });
      localStorage.setItem(storePrefix + "bonds", JSON.stringify(state.bonds.slice(0, 20)));
    }
    toast(`已互存常聊 #${state.roomCode}`);
  }

  // =========================================================================
  // LOCAL / LAN NATIVE WEBSOCKET MODE (`server.js`)
  // =========================================================================
  function connectLocalWs() {
    fetch("./api/info", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("static");
        return r.json();
      })
      .then((info) => {
        state.mode = "ws";
        if (info.lanUrls && info.lanUrls.length && (location.hostname === "127.0.0.1" || location.hostname === "localhost")) {
          const wlan = info.lanUrls.find((u) => /wlan|wi-fi/i.test(u.name)) || info.lanUrls[0];
          state.shareUrl = wlan.url;
        }
        openWsSocket();
      })
      .catch(() => {
        startCloudMode();
      });
  }

  function openWsSocket() {
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${location.host}/ws`);
    state.ws = ws;

    ws.onopen = () => {
      if (state.uid && state.authToken) {
        ws.send(JSON.stringify({ type: "auth_resume", uid: state.uid, authToken: state.authToken }));
      } else {
        showView(dom.vOnboard);
      }
    };

    ws.onmessage = (ev) => {
      try { handleWsMessage(JSON.parse(ev.data)); } catch (_) {}
    };

    ws.onclose = () => {
      setTimeout(() => { if (state.mode === "ws") openWsSocket(); }, 1800);
    };
  }

  function wsSend(pkt) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(pkt));
    }
  }

  function handleWsMessage(msg) {
    switch (msg.type) {
      case "auth_required":
        showView(dom.vOnboard);
        break;

      case "auth_ready": {
        const u = msg.user;
        state.uid = u.uid;
        state.authToken = u.authToken;
        state.alias = u.alias;
        const cleaned = (u.tags || []).filter((t) => !LEGACY_STATUS_WORDS.has(t));
        if (cleaned.length) state.tags = cleaned;
        localStorage.setItem(storePrefix + "uid", u.uid);
        localStorage.setItem(storePrefix + "token", u.authToken);
        localStorage.setItem(storePrefix + "alias", u.alias);
        localStorage.setItem(storePrefix + "tags", JSON.stringify(state.tags));
        if (!state.roomCode) showView(dom.vLobby);
        renderLobby();
        if (state.pendingRoomUrl) {
          const c = state.pendingRoomUrl;
          state.pendingRoomUrl = "";
          wsSend({ type: "join_room", code: c });
        }
        break;
      }

      case "lobby_snapshot":
        state.onlineTotal = msg.onlineTotal || 1;
        state.peers = msg.peers || [];
        state.bonds = msg.bonds || [];
        renderLobby();
        break;

      case "outgoing_call":
        state.activeCallId = msg.callId;
        dom.callTitle.textContent = `正在呼叫 ${msg.targetAlias}`;
        dom.callTags.innerHTML = "";
        dom.callInBtns.classList.add("hidden");
        dom.callOutBtns.classList.remove("hidden");
        dom.callModal.classList.remove("hidden");
        break;

      case "incoming_call":
        state.activeCallId = msg.callId;
        sound.startRing();
        showIncomingCallModal(msg.fromAlias, msg.sharedTags || [], msg.resonanceScore);
        break;

      case "call_cancelled":
      case "call_ended":
        sound.stopRing();
        state.activeCallId = null;
        dom.callModal.classList.add("hidden");
        if (msg.reason) toast(msg.reason);
        break;

      case "matching_radar":
        state.matching = true;
        dom.matchLabel.textContent = "匹配等待中 · 点击取消";
        break;

      case "match_cancelled":
        state.matching = false;
        dom.matchLabel.textContent = "按兴趣匹配";
        break;

      case "room_joined": {
        sound.stopRing();
        dom.callModal.classList.add("hidden");
        dom.aiInviteModal.classList.add("hidden");
        state.matching = false;
        dom.matchLabel.textContent = "按兴趣匹配";

        state.roomCode = msg.roomCode;
        state.seat = msg.seat;
        const pSeat = msg.seat === "A" ? "B" : "A";
        const peer = msg.roster && msg.roster[pSeat];
        state.peerOnline = Boolean(peer && peer.online);
        state.peerAlias = peer?.alias || "";
        state.peerTags = peer?.tags || [];
        state.aiMyConsent = false;
        setAiUiActive(false);
        enterRoomUi();
        if (msg.icebreaker) {
          dom.topicPill.textContent = msg.icebreaker;
          dom.topicPill.classList.remove("hidden");
        }
        sound.chime();
        break;
      }

      case "roster_update": {
        const pSeat = state.seat === "A" ? "B" : "A";
        const peer = msg.roster && msg.roster[pSeat];
        state.peerOnline = Boolean(peer && peer.online);
        state.peerAlias = peer?.alias || "";
        state.peerTags = peer?.tags || [];
        updatePeerHeader();
        if (state.peerOnline && msg.event === "joined") {
          sound.chime();
          setPeerPlaceholder(`${state.peerAlias} 已进来，直接打字`);
        } else if (!state.peerOnline) {
          setAiUiActive(false);
          setPeerPlaceholder("对方已退出房间");
        }
        break;
      }

      case "ai_invite":
        sound.chime();
        dom.aiInviteTitle.textContent = `${msg.fromAlias || "对方"} 申请开启 AI 机器人托管`;
        dom.aiInviteModal.classList.remove("hidden");
        break;

      case "ai_copilot_state": {
        const myOn = state.seat === "A" ? msg.consentA : msg.consentB;
        state.aiMyConsent = Boolean(myOn);
        setAiUiActive(Boolean(msg.mutualActive));
        if (msg.mutualActive) dom.aiInviteModal.classList.add("hidden");
        if (msg.notice) toast(msg.notice);
        break;
      }

      case "live_stream_frame":
        if (msg.seat === state.seat) {
          if (msg.source === "ai_twin") {
            dom.textarea.value = msg.text;
            dom.selfHint.textContent = "AI 机器人托管中 · 按任意键亲自接管";
            sound.tick(640);
          }
        } else {
          renderPeerLiveFrame(msg);
        }
        break;

      case "bubble_flipped":
        if (msg.seat === state.seat && msg.source === "ai_twin") {
          dom.textarea.value = "";
          dom.selfHint.textContent = state.aiMutualActive ? "AI 机器人托管中" : "0 / 160";
        } else if (msg.seat !== state.seat) {
          onPeerFlipped(msg.spark?.text);
        }
        break;

      case "icebreaker_card":
        sound.chime();
        dom.topicPill.textContent = msg.question;
        dom.topicPill.classList.remove("hidden");
        break;

      case "reaction_wave":
        fx.burst(msg.kind);
        sound.tick(620);
        break;

      case "pulse_knock":
        sound.chime();
        dom.shell.classList.remove("shake");
        void dom.shell.offsetWidth;
        dom.shell.classList.add("shake");
        break;

      case "keep_status":
        if (msg.unlocked) {
          sound.chime();
          fx.burst("heart");
          dom.btnKeep.classList.add("active");
          toast(`已互存常聊 #${msg.permanentPin}`);
        } else if (msg.fromSeat === state.seat) {
          dom.btnKeep.classList.add("active");
          toast("已点亮，等对方点亮即互存");
        } else {
          toast(`${msg.fromAlias} 点亮了收藏`);
        }
        break;

      case "error":
        toast(msg.message);
        break;
    }
  }

  // =========================================================================
  // UI RENDERING
  // =========================================================================
  function showIncomingCallModal(fromAlias, tags, score) {
    dom.callTitle.textContent = score ? `${fromAlias} 拍了拍你 · 契合 ${score}%` : `${fromAlias} 拍了拍你`;
    dom.callTags.innerHTML = (tags || []).slice(0, 3).map((t) => `<span class="mini-cap match">${esc(t)}</span>`).join("");
    dom.callOutBtns.classList.add("hidden");
    dom.callInBtns.classList.remove("hidden");
    dom.callModal.classList.remove("hidden");
  }

  function renderLobby() {
    dom.onlineLabel.textContent = `${state.onlineTotal} 在线`;
    dom.myNamePill.textContent = state.alias || "我";

    const myWeights = getCapsuleWeights(state.tags);
    const myWeightMap = new Map(state.tags.map((t, i) => [t, myWeights[i]]));

    // Filter Capsule Bar (All + user's weighted tags + popular hobbies)
    const filterTags = [...new Set([...state.tags, ...ALL_PRESET_TAGS.slice(0, 8)])];
    dom.filterPills.innerHTML = [
      `<button type="button" class="pill pill-sm ${!state.filterTag ? "selected" : ""}" data-filter="">全部</button>`,
      ...filterTags.map((t) => {
        const w = myWeightMap.has(t) ? ` ${myWeightMap.get(t)}%` : "";
        return `<button type="button" class="pill pill-sm ${state.filterTag === t ? "selected" : ""}" data-filter="${esc(t)}">${esc(t)}${w}</button>`;
      })
    ].join("");

    const visiblePeers = state.filterTag
      ? state.peers.filter((p) => (p.tags || []).includes(state.filterTag))
      : state.peers;

    if (visiblePeers.length === 0) {
      dom.peopleList.innerHTML = `
        <div class="solo-card">
          <h2>还没有其他人在大厅</h2>
          <p>把链接发给同事，选好兴趣胶囊自动算契合度</p>
          <button type="button" class="btn-ghost" id="btn-copy-lobby-link">复制链接发给同事</button>
        </div>
      `;
    } else {
      dom.peopleList.innerHTML = visiblePeers.map((p) => {
        const busy = p.presence === "in_room";
        const peerWeights = getCapsuleWeights(p.tags || []);
        const res = p.resonanceScore ? { score: p.resonanceScore } : calcWeightedMatch(state.tags, p.tags || []);
        const caps = (p.tags || []).slice(0, 4).map((t, idx) => {
          const hit = state.tags.includes(t);
          return `<span class="mini-cap ${hit ? "match" : ""}">${esc(t)} ${peerWeights[idx] || ""}%</span>`;
        }).join("");
        return `
          <div class="person-row">
            <div class="person-info">
              <div class="person-head">
                <span class="dot ${busy ? "off" : ""}"></span>
                <span class="person-name">${esc(p.alias)}</span>
                <span class="match-score-pill">契合 ${res.score}%</span>
              </div>
              <div class="person-pills">${caps}</div>
            </div>
            <button type="button" class="btn-boop ${busy ? "busy" : ""}" data-call-uid="${esc(p.uid)}" ${busy ? "disabled" : ""}>
              ${busy ? "在聊" : "拍一拍"}
            </button>
          </div>
        `;
      }).join("");
    }

    if (state.bonds && state.bonds.length > 0) {
      dom.savedSection.classList.remove("hidden");
      dom.savedList.innerHTML = state.bonds.map((b) => `
        <div class="person-row">
          <div class="person-head">
            <span class="dot ${b.peerOnline ? "" : "off"}"></span>
            <span class="person-name">${esc(b.peerAlias)}</span>
            <span class="mini-cap">#${esc(b.channelPin)}</span>
          </div>
          <button type="button" class="btn-ghost" style="height:36px;" data-rejoin-pin="${esc(b.channelPin)}">进入</button>
        </div>
      `).join("");
    } else {
      dom.savedSection.classList.add("hidden");
    }
  }

  function enterRoomUi() {
    showView(dom.vLive);
    dom.topicPill.classList.add("hidden");
    dom.ghostLine.classList.add("hidden");
    dom.peerStateTag.classList.add("hidden");
    dom.btnKeep.classList.remove("active");
    dom.textarea.value = "";
    dom.selfHint.textContent = "0 / 160";
    updatePeerHeader();
    if (state.peerOnline) {
      setPeerPlaceholder(`已接通 ${state.peerAlias}，直接打字`);
    } else {
      setPeerPlaceholder(`点上方 #${state.roomCode} 复制链接邀朋友进来`);
    }
    setTimeout(() => dom.textarea.focus(), 80);
  }

  function updatePeerHeader() {
    dom.peerDot.classList.toggle("off", !state.peerOnline);
    dom.peerName.textContent = state.peerOnline ? state.peerAlias : "等待加入";
    dom.roomBadge.textContent = `#${state.roomCode}`;
  }

  function setPeerPlaceholder(txt) {
    dom.peerWordsWrap.classList.add("muted");
    dom.peerWords.textContent = txt;
    dom.peerIme.classList.add("hidden");
    dom.peerCaret.classList.add("hidden");
  }

  function renderPeerLiveFrame({ text, composing, isBackspace, backspaceBurst, mood, source }) {
    if (mood) dom.peerBubble.dataset.mood = mood;
    if (source === "ai_twin") dom.aiPeerBadge.classList.remove("hidden");
    const has = Boolean((text && text.length) || (composing && composing.length));
    if (!has) {
      setPeerPlaceholder("对方清空了气泡");
    } else {
      dom.peerWordsWrap.classList.remove("muted");
      dom.peerWords.textContent = text || "";
      if (composing) {
        dom.peerIme.textContent = composing;
        dom.peerIme.classList.remove("hidden");
      } else {
        dom.peerIme.classList.add("hidden");
      }
      dom.peerCaret.classList.remove("hidden");
    }

    if (isBackspace) {
      sound.rub();
      if ((backspaceBurst || 2) >= 2) {
        dom.peerStateTag.classList.remove("hidden");
        clearTimeout(state.hesitateTimer);
        state.hesitateTimer = setTimeout(() => dom.peerStateTag.classList.add("hidden"), 1100);
      }
    } else {
      sound.tick(540);
    }
  }

  function onPeerFlipped(sentence) {
    sound.chime();
    if (sentence) {
      dom.ghostLine.textContent = sentence;
      dom.ghostLine.classList.remove("hidden");
    }
    setPeerPlaceholder(state.aiMutualActive ? "AI 正在组织下一句..." : "等待下一句");
  }

  // =========================================================================
  // INTERACTIONS
  // =========================================================================
  dom.obForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const alias = dom.obAlias.value.trim();
    if (!alias) return;
    sound.ensure();
    state.alias = alias;
    if (state.mode === "ws") {
      wsSend({ type: "register_profile", uid: state.uid || undefined, authToken: state.authToken || undefined, alias, tags: state.tags });
    } else {
      completeCloudLogin();
    }
  });

  dom.filterPills.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    state.filterTag = b.dataset.filter;
    renderLobby();
  });

  dom.peopleList.addEventListener("click", (e) => {
    if (e.target.closest("#btn-copy-lobby-link")) {
      navigator.clipboard?.writeText(state.shareUrl).catch(() => {});
      toast("链接已复制，发给朋友即可");
      return;
    }
    const callBtn = e.target.closest("[data-call-uid]");
    if (callBtn && !callBtn.disabled) {
      sound.ensure();
      const targetUid = callBtn.dataset.callUid;
      if (state.mode === "ws") {
        wsSend({ type: "call_user", targetUid });
      } else {
        const peer = state.peers.find((p) => p.uid === targetUid);
        const callId = "c_" + Math.random().toString(36).slice(2, 9);
        const roomCode = String(Math.floor(1000 + Math.random() * 9000));
        state.activeCallId = callId;
        state.activeCallPeer = { uid: targetUid, alias: peer?.alias || "", tags: peer?.tags || [], roomCode };
        cloudPub(CLOUD_LOBBY_TOPIC, { t: "ring", target: targetUid, callId, roomCode, fromAlias: state.alias, fromTags: state.tags });
        dom.callTitle.textContent = `正在呼叫 ${peer?.alias || ""}`;
        dom.callTags.innerHTML = "";
        dom.callInBtns.classList.add("hidden");
        dom.callOutBtns.classList.remove("hidden");
        dom.callModal.classList.remove("hidden");
      }
    }
  });

  dom.savedList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-rejoin-pin]");
    if (!btn) return;
    sound.ensure();
    if (state.mode === "ws") wsSend({ type: "join_room", code: btn.dataset.rejoinPin });
    else joinCloudRoom(btn.dataset.rejoinPin, "A");
  });

  dom.btnAccept.addEventListener("click", () => {
    sound.stopRing();
    dom.callModal.classList.add("hidden");
    if (state.mode === "ws") {
      if (state.activeCallId) wsSend({ type: "respond_call", callId: state.activeCallId, accept: true });
    } else if (state.activeCallPeer) {
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "ring_resp", callId: state.activeCallId, accept: true, roomCode: state.activeCallPeer.roomCode, fromAlias: state.alias, fromTags: state.tags });
      joinCloudRoom(state.activeCallPeer.roomCode, "B", state.activeCallPeer.alias, state.activeCallPeer.tags);
    }
    state.activeCallId = null;
  });

  dom.btnDecline.addEventListener("click", () => {
    sound.stopRing();
    dom.callModal.classList.add("hidden");
    if (state.mode === "ws") {
      if (state.activeCallId) wsSend({ type: "respond_call", callId: state.activeCallId, accept: false });
    } else if (state.activeCallId) {
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "ring_resp", callId: state.activeCallId, accept: false });
    }
    state.activeCallId = null;
  });

  dom.btnCancelCall.addEventListener("click", () => {
    dom.callModal.classList.add("hidden");
    if (state.mode === "ws") {
      if (state.activeCallId) wsSend({ type: "cancel_call", callId: state.activeCallId });
    } else if (state.activeCallId) {
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "ring_cancel", callId: state.activeCallId });
    }
    state.activeCallId = null;
  });

  dom.btnQuickMatch.addEventListener("click", () => {
    sound.ensure();
    if (state.mode === "ws") {
      wsSend({ type: state.matching ? "cancel_match" : "match_stranger", focusTag: state.filterTag || null });
    } else {
      state.matching = !state.matching;
      dom.matchLabel.textContent = state.matching ? "匹配等待中 · 点击取消" : "按兴趣匹配";
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "presence", alias: state.alias, tags: state.tags, presence: state.matching ? "matching" : "idle" });
    }
  });

  // Edit My Weighted Capsules Sheet
  dom.btnEditMe.addEventListener("click", () => {
    dom.editAlias.value = state.alias;
    renderCapsulePicker(dom.editPills, state.tags);
    dom.meModal.classList.remove("hidden");
  });
  dom.meModal.addEventListener("click", (e) => { if (e.target === dom.meModal) dom.meModal.classList.add("hidden"); });
  dom.btnSaveMe.addEventListener("click", () => {
    const a = dom.editAlias.value.trim();
    if (!a) return;
    state.alias = a;
    localStorage.setItem(storePrefix + "tags", JSON.stringify(state.tags));
    dom.meModal.classList.add("hidden");
    if (state.mode === "ws") {
      wsSend({ type: "register_profile", uid: state.uid, authToken: state.authToken, alias: a, tags: state.tags });
    } else {
      completeCloudLogin();
    }
  });

  // Private Room Sheet
  dom.btnOpenRoomSheet.addEventListener("click", () => dom.roomModal.classList.remove("hidden"));
  dom.btnCloseRoomModal.addEventListener("click", () => dom.roomModal.classList.add("hidden"));
  dom.roomModal.addEventListener("click", (e) => { if (e.target === dom.roomModal) dom.roomModal.classList.add("hidden"); });

  dom.btnNewRoom.addEventListener("click", () => {
    dom.roomModal.classList.add("hidden");
    sound.ensure();
    if (state.mode === "ws") wsSend({ type: "create_room" });
    else joinCloudRoom(String(Math.floor(1000 + Math.random() * 9000)), "A");
  });

  dom.joinRoomForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = dom.roomCodeInput.value.trim().toUpperCase();
    if (!code) return;
    dom.roomModal.classList.add("hidden");
    sound.ensure();
    if (state.mode === "ws") wsSend({ type: "join_room", code });
    else joinCloudRoom(code, "B");
  });

  dom.roomBadge.addEventListener("click", () => {
    const link = `${state.shareUrl}?room=${encodeURIComponent(state.roomCode)}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    toast(`已复制房间链接 #${state.roomCode}`);
  });

  // Human Keystroke Streaming (Typing immediately takes back control from AI Bot!)
  function pushLiveFrame(isBack = false) {
    if (state.mode === "cloud" && state.aiMutualActive) {
      stopCloudAiMode("你已亲自接管键盘");
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_stop", reason: `${state.alias} 已亲自敲键盘接管聊天` });
    }
    const raw = dom.textarea.value;
    let text = raw;
    let composing = "";
    if (state.composing && state.imeText) {
      composing = state.imeText;
      if (text.endsWith(composing)) text = text.slice(0, text.length - composing.length);
    }
    dom.selfHint.textContent = `${raw.length} / 160`;

    if (state.mode === "ws") {
      wsSend({ type: "live_keystroke", source: "human", text, composing, isBackspace: isBack, mood: state.mood });
    } else if (state.roomCode) {
      state.cloudPendingFrame = { t: "key", source: "human", text, composing, isBackspace: isBack, mood: state.mood };
      if (!state.cloudKeystrokeTimer) {
        state.cloudKeystrokeTimer = setTimeout(() => {
          const f = state.cloudPendingFrame;
          state.cloudKeystrokeTimer = null;
          if (f) cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, f);
        }, 110);
      }
    }
    state.lastVal = raw;
  }

  dom.textarea.addEventListener("compositionstart", () => { state.composing = true; state.imeText = ""; });
  dom.textarea.addEventListener("compositionupdate", (e) => { state.composing = true; state.imeText = e.data || ""; sound.tick(460); pushLiveFrame(false); });
  dom.textarea.addEventListener("compositionend", () => { state.composing = false; state.imeText = ""; pushLiveFrame(false); });
  dom.textarea.addEventListener("input", (e) => {
    if (state.composing) return;
    const cur = dom.textarea.value;
    const back = (e.inputType && e.inputType.startsWith("delete")) || cur.length < state.lastVal.length;
    if (back) sound.rub(); else sound.tick(460);
    pushLiveFrame(back);
  });
  dom.textarea.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !state.composing) {
      e.preventDefault();
      flipBubble();
    }
  });

  function flipBubble() {
    const line = dom.textarea.value.trim();
    if (!line) { dom.textarea.focus(); return; }
    sound.chime();
    if (state.mode === "ws") wsSend({ type: "flip_bubble", text: line });
    else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "flip", source: "human", text: line });
    dom.textarea.value = "";
    state.lastVal = "";
    dom.selfHint.textContent = "0 / 160";
    dom.textarea.focus();
  }

  dom.btnFlip.addEventListener("click", flipBubble);
  dom.btnClear.addEventListener("click", () => {
    if (!dom.textarea.value) return;
    dom.textarea.value = "";
    sound.rub();
    pushLiveFrame(true);
    dom.textarea.focus();
  });

  document.querySelectorAll(".mood-btn[data-mood]").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".mood-btn[data-mood]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      state.mood = b.dataset.mood;
      pushLiveFrame(false);
      dom.textarea.focus();
    });
  });

  dom.btnTopic.addEventListener("click", () => {
    if (state.mode === "ws") wsSend({ type: "draw_icebreaker" });
    else {
      const q = TOPICS[Math.floor(Math.random() * TOPICS.length)];
      sound.chime();
      dom.topicPill.textContent = q;
      dom.topicPill.classList.remove("hidden");
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "topic", q });
    }
  });

  // Mutual AI Bot Handover Request / Accept / Stop
  dom.btnAi.addEventListener("click", () => {
    sound.ensure();
    if (!state.peerOnline) {
      toast("等对方进入房间后即可开启双方 AI 托管");
      return;
    }
    if (state.mode === "ws") {
      const wantEnable = !(state.aiMutualActive || state.aiMyConsent);
      wsSend({ type: "toggle_ai_copilot", enable: wantEnable });
    } else {
      if (state.aiMutualActive || state.aiMyConsent) {
        stopCloudAiMode("已停止 AI 机器人托管");
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_stop", reason: `${state.alias} 关闭了 AI 机器人托管` });
      } else {
        state.aiMyConsent = true;
        setAiUiActive(false);
        toast("已发送托管邀请，等待对方点击「接受托管」");
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_invite", fromAlias: state.alias });
      }
    }
  });

  dom.btnAiAccept.addEventListener("click", () => {
    sound.ensure();
    dom.aiInviteModal.classList.add("hidden");
    if (state.mode === "ws") {
      wsSend({ type: "respond_ai_copilot", accept: true });
    } else {
      const sid = Date.now();
      state.aiSessionId = sid;
      state.aiMyConsent = true;
      setAiUiActive(true);
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_accept", sessionId: sid });
      toast("已开启！双方 AI 机器人开始自动托管对聊");
      startCloudAiBotTurn(0, sid);
    }
  });

  dom.btnAiDecline.addEventListener("click", () => {
    dom.aiInviteModal.classList.add("hidden");
    if (state.mode === "ws") {
      wsSend({ type: "respond_ai_copilot", accept: false });
    } else {
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_stop", reason: `${state.alias} 选择亲自打字交流` });
    }
  });

  dom.btnNudge.addEventListener("click", () => {
    sound.chime();
    if (state.mode === "ws") wsSend({ type: "pulse_knock" });
    else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "nudge" });
  });

  document.querySelectorAll(".react-trigger").forEach((b) => {
    b.addEventListener("click", () => {
      const kind = b.dataset.kind;
      fx.burst(kind);
      if (state.mode === "ws") wsSend({ type: "reaction_wave", kind, xRatio: 0.5 });
      else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "react", kind });
    });
  });

  dom.btnKeep.addEventListener("click", () => {
    if (state.mode === "ws") wsSend({ type: "keep_stranger" });
    else {
      dom.btnKeep.classList.add("active");
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "keep", alias: state.alias });
      if (state.cloudKeepPeer) finalizeCloudBond();
      else toast("已点亮，等对方点亮即互存");
    }
  });

  // Explicit Exit Room Action
  dom.btnLeave.addEventListener("click", () => {
    stopCloudAiMode();
    if (state.mode === "ws") {
      wsSend({ type: "leave_room" });
    } else {
      if (state.roomCode) cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "leave", alias: state.alias });
      if (state.cloudRoomEs) { state.cloudRoomEs.close(); state.cloudRoomEs = null; }
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "presence", alias: state.alias, tags: state.tags, presence: "idle" });
    }
    state.roomCode = "";
    state.peerOnline = false;
    showView(dom.vLobby);
    renderLobby();
    toast("已退出房间");
  });

  // Boot
  if (state.alias && state.uid) showView(dom.vLobby);
  else showView(dom.vOnboard);
  connectLocalWs();
})();
