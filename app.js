/**
 * Boop 6.0 · Honk-Inspired Minimal Real-Human App
 * Dual-Engine Realtime Transport:
 *   1. Self-Hosted / LAN Mode (`server.js`): Native sub-millisecond WebSocket (`/ws`) + SQLite persistence.
 *   2. GitHub Pages Cloud Mode (`*.github.io` or static host): Zero-server HTTPS EventStream Pub/Sub Mesh
 *      over `ntfy.sh` (port 443, proxy-friendly, CORS `*`), delivering 100% genuine real-human online lobby,
 *      direct ringing, character-by-character live streaming, and mutual keep-bonds across the public internet!
 */

(() => {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  const qs = new URLSearchParams(location.search);
  const storePrefix = qs.get("slot") ? `boop6_${qs.get("slot")}_` : "boop6_";

  const CAPSULE_TAGS = [
    "摸鱼", "冰美式", "刚散会", "拼奶茶", "白噪音", "夜猫子",
    "落日飞车", "绝命毒师", "王家卫", "坂本龙一", "黑镜", "吉卜力",
    "塞尔达", "博德之门", "小丑牌", "羽毛球", "徒步", "猫派"
  ];

  const TOPICS = [
    "刷过三遍以上的一部剧或电影？",
    "明天突然放假七天，第一站去哪？",
    "耳机里最舍不得切走的一首歌？",
    "最近哪一瞬间让你觉得很治愈？"
  ];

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

  // Subtle Particle Burst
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

    toast: $("toast")
  };

  // Pre-registered URL invite support (`?invite=uid:token:alias`) from `/admin.html`
  if (qs.get("invite")) {
    const parts = qs.get("invite").split(":");
    if (parts.length >= 2) {
      localStorage.setItem(storePrefix + "uid", parts[0]);
      localStorage.setItem(storePrefix + "token", parts[1]);
      if (parts[2]) localStorage.setItem(storePrefix + "alias", decodeURIComponent(parts[2]));
    }
  }

  const state = {
    mode: location.hostname.endsWith("github.io") ? "cloud" : "ws",
    shareUrl: location.origin + location.pathname.replace(/index\.html$/, ""),
    uid: localStorage.getItem(storePrefix + "uid") || "",
    authToken: localStorage.getItem(storePrefix + "token") || "",
    alias: localStorage.getItem(storePrefix + "alias") || "",
    tags: JSON.parse(localStorage.getItem(storePrefix + "tags") || '["摸鱼","冰美式"]'),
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
    peerAlias: "",
    peerOnline: false,
    aiMyConsent: false,
    aiPeerConsent: false,
    aiLoopTimer: null,
    mood: "normal",
    composing: false,
    imeText: "",
    lastVal: "",
    hesitateTimer: null,
    toastTimer: null,
    // Transport handles
    ws: null,
    cloudLobbyEs: null,
    cloudRoomEs: null,
    cloudPeersMap: new Map(), // uid -> { uid, alias, tags, presence, ts }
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
    state.toastTimer = setTimeout(() => dom.toast.classList.add("hidden"), 2200);
  }

  function showView(el) {
    [dom.vOnboard, dom.vLobby, dom.vLive].forEach((v) => v.classList.toggle("active", v === el));
  }

  // Render Capsule Selector (Onboarding or Edit Sheet)
  function renderCapsulePicker(container, selectedList, withCustomInput = true) {
    const all = [...new Set([...selectedList, ...CAPSULE_TAGS])];
    const pillsHtml = all.map((t) => {
      const on = selectedList.includes(t);
      return `<button type="button" class="pill ${on ? "selected" : ""}" data-pick-tag="${esc(t)}">${esc(t)}</button>`;
    }).join("");
    const customHtml = withCustomInput
      ? `<span class="custom-pill-form"><input type="text" maxlength="8" placeholder="自定义" data-custom-input /><button type="button" data-custom-add>+</button></span>`
      : "";
    container.innerHTML = pillsHtml + customHtml;
  }

  function bindCapsulePicker(container) {
    container.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-pick-tag]");
      if (pill) {
        const t = pill.dataset.pickTag;
        if (state.tags.includes(t)) {
          if (state.tags.length <= 1) return;
          state.tags = state.tags.filter((x) => x !== t);
        } else {
          if (state.tags.length >= 5) state.tags.shift();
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
  // TRANSPORT LAYER: Local WebSocket OR GitHub Pages Cloud HTTPS Relay
  // =========================================================================
  const CLOUD_LOBBY_TOPIC = "boop_v6_lobby_qingyumin_global";
  const CLOUD_ROOM_PREFIX = "boop_v6_room_qingyumin_";

  function cloudPub(topic, obj) {
    fetch(`https://ntfy.sh/${topic}`, {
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
    showView(dom.vLobby);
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
      const shared = (p.tags || []).filter((t) => state.tags.includes(t));
      list.push({
        uid,
        alias: p.alias,
        tags: p.tags || [],
        presence: p.presence || "idle",
        sharedTags: shared
      });
    }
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

      // Reply immediately so newly arrived colleague sees us right away
      if (isNew && !msg.reply) {
        cloudPub(CLOUD_LOBBY_TOPIC, {
          t: "presence",
          reply: true,
          alias: state.alias,
          tags: state.tags,
          presence: state.roomCode ? "in_room" : state.matching ? "matching" : "idle"
        });
      }

      // Auto-pair if both humans clicked Quick Match!
      if (state.matching && msg.presence === "matching" && state.uid < msg._from) {
        state.matching = false;
        const rCode = String(Math.floor(1000 + Math.random() * 9000));
        cloudPub(CLOUD_LOBBY_TOPIC, { t: "match_pair", target: msg._from, roomCode: rCode, fromAlias: state.alias });
        joinCloudRoom(rCode, "A", msg.alias);
      }
      return;
    }

    if (msg.t === "match_pair" && msg.target === state.uid && state.matching) {
      state.matching = false;
      joinCloudRoom(msg.roomCode, "B", msg.fromAlias);
      return;
    }

    if (msg.t === "ring" && msg.target === state.uid && !state.roomCode) {
      state.activeCallId = msg.callId;
      state.activeCallPeer = { uid: msg._from, alias: msg.fromAlias, roomCode: msg.roomCode };
      sound.startRing();
      showIncomingCallModal(msg.fromAlias, msg.fromTags || []);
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
        joinCloudRoom(msg.roomCode, "A", msg.fromAlias);
      } else {
        toast("对方稍后回复");
      }
      state.activeCallId = null;
    }
  }

  function joinCloudRoom(code, seat = "A", initialPeerAlias = "") {
    if (state.cloudRoomEs) state.cloudRoomEs.close();
    state.roomCode = code;
    state.seat = seat;
    state.peerAlias = initialPeerAlias;
    state.peerOnline = Boolean(initialPeerAlias);
    state.cloudKeepPeer = false;
    enterRoomUi();

    const es = new EventSource(`https://ntfy.sh/${CLOUD_ROOM_PREFIX}${code}/sse?since=10s`);
    state.cloudRoomEs = es;
    es.onopen = () => {
      cloudPub(`${CLOUD_ROOM_PREFIX}${code}`, { t: "join", alias: state.alias });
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
          updatePeerHeader();
          if (first) {
            sound.chime();
            cloudPub(`${CLOUD_ROOM_PREFIX}${code}`, { t: "join", alias: state.alias });
          }
        } else if (m.t === "leave") {
          state.peerOnline = false;
          updatePeerHeader();
          setPeerPlaceholder("对方已离开");
        } else if (m.t === "key") {
          renderPeerLiveFrame(m);
        } else if (m.t === "flip") {
          onPeerFlipped(m.text);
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
        } else if (m.t === "ai_req") {
          state.aiPeerConsent = m.on;
          syncCloudAiLoop();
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

  function syncCloudAiLoop() {
    clearInterval(state.aiLoopTimer);
    if (!state.aiMyConsent && state.aiPeerConsent) {
      toast("对方邀请开启 AI 破冰，点「AI 破冰」同意");
    }
    dom.btnAi.classList.toggle("active", state.aiMyConsent);
    if (state.aiMyConsent && state.aiPeerConsent) {
      const line = `我也选了「${state.tags[0] || "摸鱼"}」，你平时最常听哪首歌？`;
      let idx = 0;
      state.aiLoopTimer = setInterval(() => {
        idx += 2;
        const slice = line.slice(0, idx);
        dom.textarea.value = slice;
        dom.selfHint.textContent = "AI 破冰中 · 按任意键接管";
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "key", text: slice, composing: "", mood: state.mood });
        if (idx >= line.length) {
          clearInterval(state.aiLoopTimer);
          state.aiMyConsent = false;
          state.aiPeerConsent = false;
          dom.btnAi.classList.remove("active");
        }
      }, 180);
    }
  }

  // Local / LAN Native WebSocket Mode (`server.js`)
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
        // Running on GitHub Pages or static web host -> seamlessly activate Cloud Realtime Relay!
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
        state.tags = u.tags || state.tags;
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
        showIncomingCallModal(msg.fromAlias, msg.sharedTags || []);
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
        dom.matchLabel.textContent = "等待真人中 · 点击取消";
        break;

      case "match_cancelled":
        state.matching = false;
        dom.matchLabel.textContent = "随机偶遇";
        break;

      case "room_joined": {
        sound.stopRing();
        dom.callModal.classList.add("hidden");
        state.matching = false;
        dom.matchLabel.textContent = "随机偶遇";

        state.roomCode = msg.roomCode;
        state.seat = msg.seat;
        const pSeat = msg.seat === "A" ? "B" : "A";
        const peer = msg.roster && msg.roster[pSeat];
        state.peerOnline = Boolean(peer && peer.online);
        state.peerAlias = peer?.alias || "";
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
        updatePeerHeader();
        if (state.peerOnline && msg.event === "joined") {
          sound.chime();
          setPeerPlaceholder(`${state.peerAlias} 已进来，直接打字`);
        } else if (!state.peerOnline) {
          setPeerPlaceholder("对方已离开");
        }
        break;
      }

      case "live_stream_frame":
        if (msg.seat === state.seat) {
          if (msg.source === "ai_twin") {
            dom.textarea.value = msg.text;
            dom.selfHint.textContent = "AI 破冰中 · 按任意键接管";
            sound.tick(640);
          }
        } else {
          renderPeerLiveFrame(msg);
        }
        break;

      case "bubble_flipped":
        if (msg.seat === state.seat && msg.source === "ai_twin") {
          dom.textarea.value = "";
          dom.selfHint.textContent = "0 / 160";
        } else if (msg.seat !== state.seat) {
          onPeerFlipped(msg.spark?.text);
        }
        break;

      case "ai_copilot_state": {
        const myOn = state.seat === "A" ? msg.consentA : msg.consentB;
        state.aiMyConsent = Boolean(myOn || msg.mutualActive);
        dom.btnAi.classList.toggle("active", state.aiMyConsent);
        if (msg.notice) toast(msg.notice);
        break;
      }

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
          dom.btnKeep.style.color = "#D4F872";
          toast(`已存常聊 #${msg.permanentPin}`);
        } else if (msg.fromSeat === state.seat) {
          dom.btnKeep.style.color = "#D4F872";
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
  // UI RENDERING (Minimal, Zero Clutter)
  // =========================================================================
  function showIncomingCallModal(fromAlias, tags) {
    dom.callTitle.textContent = `${fromAlias} 拍了拍你`;
    dom.callTags.innerHTML = (tags || []).slice(0, 3).map((t) => `<span class="mini-cap match">${esc(t)}</span>`).join("");
    dom.callOutBtns.classList.add("hidden");
    dom.callInBtns.classList.remove("hidden");
    dom.callModal.classList.remove("hidden");
  }

  function renderLobby() {
    dom.onlineLabel.textContent = `${state.onlineTotal} 在线`;
    dom.myNamePill.textContent = state.alias || "我";

    // Filter Capsule Bar (All + user's tags + hot tags)
    const filterTags = [...new Set([...state.tags, ...CAPSULE_TAGS.slice(0, 8)])];
    dom.filterPills.innerHTML = [
      `<button type="button" class="pill pill-sm ${!state.filterTag ? "selected" : ""}" data-filter="">全部</button>`,
      ...filterTags.map((t) => `<button type="button" class="pill pill-sm ${state.filterTag === t ? "selected" : ""}" data-filter="${esc(t)}">${esc(t)}</button>`)
    ].join("");

    const visiblePeers = state.filterTag
      ? state.peers.filter((p) => (p.tags || []).includes(state.filterTag))
      : state.peers;

    if (visiblePeers.length === 0) {
      dom.peopleList.innerHTML = `
        <div class="solo-card">
          <h2>还没有其他人在大厅</h2>
          <p>把链接发给同事，打开就能直接看到彼此</p>
          <button type="button" class="btn-ghost" id="btn-copy-lobby-link">复制链接发给同事</button>
        </div>
      `;
    } else {
      dom.peopleList.innerHTML = visiblePeers.map((p) => {
        const busy = p.presence === "in_room";
        const caps = (p.tags || []).slice(0, 4).map((t) => {
          const hit = state.tags.includes(t);
          return `<span class="mini-cap ${hit ? "match" : ""}">${esc(t)}</span>`;
        }).join("");
        return `
          <div class="person-row">
            <div class="person-info">
              <div class="person-head">
                <span class="dot ${busy ? "off" : ""}"></span>
                <span class="person-name">${esc(p.alias)}</span>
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
    dom.btnKeep.style.color = "";
    dom.btnKeep.classList.remove("active");
    dom.btnAi.classList.remove("active");
    dom.textarea.value = "";
    dom.selfHint.textContent = "0 / 160";
    updatePeerHeader();
    if (state.peerOnline) {
      setPeerPlaceholder(`已接通 ${state.peerAlias}，直接打字`);
    } else {
      setPeerPlaceholder(`点上方 #${state.roomCode} 复制链接邀同事进来`);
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

  function renderPeerLiveFrame({ text, composing, isBackspace, backspaceBurst, mood }) {
    if (mood) dom.peerBubble.dataset.mood = mood;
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
    setPeerPlaceholder("等待下一句");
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
      toast("链接已复制，发给同事即可");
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
        state.activeCallPeer = { uid: targetUid, roomCode };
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
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "ring_resp", callId: state.activeCallId, accept: true, roomCode: state.activeCallPeer.roomCode, fromAlias: state.alias });
      joinCloudRoom(state.activeCallPeer.roomCode, "B", state.activeCallPeer.alias);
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
      dom.matchLabel.textContent = state.matching ? "等待真人中 · 点击取消" : "随机偶遇";
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "presence", alias: state.alias, tags: state.tags, presence: state.matching ? "matching" : "idle" });
    }
  });

  // Edit My Capsules Sheet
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

  // Live Zero-Send Keystroke Streaming
  function pushLiveFrame(isBack = false) {
    clearInterval(state.aiLoopTimer);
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
      state.cloudPendingFrame = { t: "key", text, composing, isBackspace: isBack, mood: state.mood };
      if (!state.cloudKeystrokeTimer) {
        state.cloudKeystrokeTimer = setTimeout(() => {
          const f = state.cloudPendingFrame;
          state.cloudKeystrokeTimer = null;
          if (f) cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, f);
        }, 120);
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
    else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "flip", text: line });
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

  dom.btnAi.addEventListener("click", () => {
    if (state.mode === "ws") {
      wsSend({ type: "toggle_ai_copilot", enable: !state.aiMyConsent });
    } else {
      state.aiMyConsent = !state.aiMyConsent;
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_req", on: state.aiMyConsent });
      syncCloudAiLoop();
      if (state.aiMyConsent && !state.aiPeerConsent) toast("已发出请求，等对方同点「AI 破冰」");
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
      dom.btnKeep.style.color = "#D4F872";
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "keep", alias: state.alias });
      if (state.cloudKeepPeer) finalizeCloudBond();
      else toast("已点亮，等对方点亮即互存");
    }
  });

  dom.btnLeave.addEventListener("click", () => {
    clearInterval(state.aiLoopTimer);
    if (state.mode === "ws") {
      wsSend({ type: "leave_room" });
    } else {
      if (state.roomCode) cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "leave" });
      if (state.cloudRoomEs) { state.cloudRoomEs.close(); state.cloudRoomEs = null; }
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "presence", alias: state.alias, tags: state.tags, presence: "idle" });
    }
    state.roomCode = "";
    showView(dom.vLobby);
    renderLobby();
  });

  // Boot
  if (state.alias && state.uid) showView(dom.vLobby);
  else showView(dom.vOnboard);
  connectLocalWs();
})();
