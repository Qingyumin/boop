/**
 * Boop 7.0 · Core Social Gravity Engine + Force-Directed Distance Network +
 * Passwordless Profile (Avatar/Gender/City/168 Capsules) + Theme Palettes +
 * Gentle Floating vs Full-Screen Burst Shared Reactions
 */

(() => {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  const Engine = window.BoopDistanceEngine;
  const qs = new URLSearchParams(location.search);
  const storePrefix = qs.get("slot") ? `boop7_${qs.get("slot")}_` : "boop7_";

  const TOPICS = [
    "刷过三遍以上的一部剧或电影？",
    "明天突然放假七天，第一站去哪？",
    "耳机里最舍不得切走的一首歌？",
    "最近哪一瞬间让你觉得很治愈？",
    "周末你更喜欢窝在家里充电，还是出门追风？"
  ];

  const REACTION_CATALOG = {
    heart:    { icon: "♥", label: "比心", mode: "float", color: "#FF6B9E" },
    bubble:   { icon: "◌", label: "轻泡泡", mode: "float", color: "#7CE8FF" },
    sakura:   { icon: "✿", label: "落樱", mode: "float", color: "#FFB3D1" },
    coffee:   { icon: "✦", label: "干杯", mode: "float", color: "#F3C69F" },
    pat:      { icon: "◡̈", label: "摸摸头", mode: "float", color: "#D4F872" },
    moon:     { icon: "☾", label: "吹晚风", mode: "float", color: "#C3B8FF" },
    firework: { icon: "✺", label: "漫天烟花", mode: "fullscreen", color: "#FFE270" },
    bomb:     { icon: "✸", label: "超新星炸弹", mode: "fullscreen", color: "#FF5D73" }
  };

  // =========================================================================
  // TACTILE WEB AUDIO (Keystrokes, Gentle Breeze Chimes & Full-Screen Booms)
  // =========================================================================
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
      g.gain.setValueAtTime(0.024, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.035);
    }
    rub() { this.tick(210); }
    breeze() {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      [587.33, 783.99].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t + i * 0.06);
        g.gain.setValueAtTime(0.025, t + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.22);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i * 0.06); o.stop(t + i * 0.06 + 0.24);
      });
    }
    chime() {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t + i * 0.045);
        g.gain.setValueAtTime(0.04, t + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.14);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i * 0.045); o.stop(t + i * 0.045 + 0.15);
      });
    }
    boom() {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(170, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.36);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.4);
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

  // =========================================================================
  // FULL-SCREEN SPECTACLE ENGINE (Fireworks Multi-Burst & Supernova Bomb!)
  // =========================================================================
  class FullScreenFx {
    constructor(canvas, floatLayer, shell) {
      this.el = canvas;
      this.ctx = canvas.getContext("2d");
      this.floatLayer = floatLayer;
      this.shell = shell;
      this.laneCursor = 0;
      this.particles = [];
      this.rings = [];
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
    // Gentle floating drift across screen (non-explosive, poetic & light!)
    spawnGentleFloat(kind = "heart", xRatio = 0.5) {
      const meta = REACTION_CATALOG[kind] || REACTION_CATALOG.heart;
      sound.breeze();
      const lanes = [14, 58, 34, 66, 22, 48];
      const lanePct = lanes[this.laneCursor % lanes.length] + (Math.random() - 0.5) * 4;
      this.laneCursor += 1;
      const chip = document.createElement("div");
      chip.className = "gentle-float-item";
      chip.style.left = `${lanePct}%`;
      chip.innerHTML = `<span style="color:${meta.color};font-size:17px;">${meta.icon}</span><span>${meta.label}</span>`;
      this.floatLayer.appendChild(chip);
      setTimeout(() => chip.remove(), 4200);
    }
    // Fullscreen Firework Salvo or Supernova Bomb!
    triggerFullScreen(kind = "firework") {
      if (kind === "bomb") {
        sound.boom();
        this.shell.classList.remove("shake");
        void this.shell.offsetWidth;
        this.shell.classList.add("shake");

        const cx = this.w * 0.5;
        const cy = this.h * 0.44;
        this.rings.push({ x: cx, y: cy, r: 10, maxR: Math.max(this.w, this.h) * 0.72, alpha: 0.9, color: "#FF5D73" });
        const colors = ["#FF5D73", "#FFB86B", "#FFE270", "#FFFFFF", "#FF7EB6"];
        for (let i = 0; i < 95; i++) {
          const a = (Math.PI * 2 * i) / 95 + (Math.random() - 0.5) * 0.15;
          const sp = 3 + Math.random() * 11;
          this.particles.push({
            x: cx, y: cy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            g: 0.12,
            drag: 0.97,
            size: 3 + Math.random() * 4.5,
            alpha: 1,
            decay: 0.014 + Math.random() * 0.01,
            color: colors[i % colors.length]
          });
        }
        this.startLoop();
      } else {
        // Multi-salvo full-screen fireworks across top, middle, and bottom!
        const palette = [
          ["#FFE270", "#FF9A5A", "#FFF6CC"],
          ["#FF7EB6", "#7CE8FF", "#E4C7FF"],
          ["#D4F872", "#7CF29C", "#7CE8FF"],
          ["#FF9A5A", "#FF5D9E", "#FFE270"],
          ["#7CE8FF", "#C3B8FF", "#FFFFFF"]
        ];
        const coords = [
          [0.24, 0.20],
          [0.74, 0.28],
          [0.48, 0.48],
          [0.26, 0.68],
          [0.72, 0.62]
        ];
        [0, 140, 280, 440, 600].forEach((delay, idx) => {
          setTimeout(() => {
            sound.chime();
            const [rx, ry] = coords[idx % coords.length];
            const cx = this.w * rx;
            const cy = this.h * ry;
            const cols = palette[idx % palette.length];
            this.rings.push({ x: cx, y: cy, r: 8, maxR: 210, alpha: 0.72, color: cols[0] });
            for (let i = 0; i < 64; i++) {
              const a = (Math.PI * 2 * i) / 64;
              const sp = 3.0 + Math.random() * 8.6;
              this.particles.push({
                x: cx, y: cy,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                g: 0.08,
                drag: 0.975,
                size: 2.6 + Math.random() * 3.2,
                alpha: 1,
                decay: 0.014 + Math.random() * 0.009,
                color: cols[i % cols.length]
              });
            }
            this.startLoop();
          }, delay);
        });
      }
    }
    play(kind, mode) {
      const m = mode || REACTION_CATALOG[kind]?.mode || "float";
      if (m === "fullscreen" || kind === "firework" || kind === "bomb") {
        this.triggerFullScreen(kind);
      } else {
        this.spawnGentleFloat(kind, 0.35 + Math.random() * 0.3);
      }
    }
    startLoop() {
      if (!this.running) {
        this.running = true;
        requestAnimationFrame(() => this.loop());
      }
    }
    loop() {
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.rings = this.rings.filter((r) => r.alpha > 0.02);
      for (const r of this.rings) {
        r.r += (r.maxR - r.r) * 0.12;
        r.alpha *= 0.90;
        this.ctx.save();
        this.ctx.globalAlpha = r.alpha;
        this.ctx.strokeStyle = r.color;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.restore();
      }

      this.particles = this.particles.filter((p) => p.alpha > 0.03);
      for (const p of this.particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }

      if (this.particles.length || this.rings.length) {
        requestAnimationFrame(() => this.loop());
      } else {
        this.running = false;
      }
    }
  }

  // =========================================================================
  // DYNAMIC SOCIAL DISTANCE NETWORK GRAPH (Spring-Coulomb Physics Engine)
  // =========================================================================
  class SocialForceGraph {
    constructor(canvas, onSelectPeer) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onSelectPeer = onSelectPeer;
      this.nodes = new Map(); // uid -> physics node
      this.imgCache = new Map();
      this.selectedUid = null;
      this.draggingNode = null;
      this.phase = 0;
      this.active = false;
      this.bindEvents();
      window.addEventListener("resize", () => this.resize());
    }
    getImg(avatarVal) {
      const url = Engine.resolveAvatarUrl(avatarVal);
      if (this.imgCache.has(url)) return this.imgCache.get(url);
      const img = new Image();
      img.src = url;
      this.imgCache.set(url, img);
      return img;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = rect.width;
      this.h = rect.height;
      this.canvas.width = this.w * dpr;
      this.canvas.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    syncPeers(me, peers) {
      this.me = me;
      this.resize();
      const cx = (this.w || 360) / 2;
      const cy = (this.h || 380) * 0.46;
      const maxOrbit = Math.min(cx, cy) * 0.82;

      const validIds = new Set(peers.map((p) => p.uid));
      for (const id of this.nodes.keys()) {
        if (!validIds.has(id)) this.nodes.delete(id);
      }

      peers.forEach((p, idx) => {
        const dist = typeof p.distance === "number" ? p.distance : 0.45;
        const targetR = Math.max(88, Math.min(maxOrbit, 78 + dist * (maxOrbit - 68)));
        let node = this.nodes.get(p.uid);
        if (!node) {
          const angle = (idx / Math.max(1, peers.length)) * Math.PI * 2 - Math.PI / 3;
          node = {
            uid: p.uid,
            x: cx + Math.cos(angle) * (targetR + 18),
            y: cy + Math.sin(angle) * (targetR + 18),
            vx: 0,
            vy: 0,
            r: 23
          };
          this.nodes.set(p.uid, node);
        }
        node.peer = p;
        node.targetR = targetR;
      });

      // Auto-select closest peer if none selected or old selection left
      if (peers.length > 0) {
        if (!this.selectedUid || !this.nodes.has(this.selectedUid)) {
          this.selectedUid = peers[0].uid;
          this.onSelectPeer(peers[0]);
        } else {
          this.onSelectPeer(this.nodes.get(this.selectedUid).peer);
        }
      } else {
        this.selectedUid = null;
        this.onSelectPeer(null);
      }

      if (!this.active) {
        this.active = true;
        requestAnimationFrame(() => this.tick());
      }
    }
    bindEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const pt = e.touches ? e.touches[0] : e;
        return { x: pt.clientX - rect.left, y: pt.clientY - rect.top };
      };
      const onDown = (e) => {
        const { x, y } = getPos(e);
        for (const node of this.nodes.values()) {
          if (Math.hypot(x - node.x, y - node.y) <= node.r + 10) {
            this.selectedUid = node.uid;
            this.draggingNode = node;
            sound.tick(540);
            this.onSelectPeer(node.peer);
            return;
          }
        }
      };
      const onMove = (e) => {
        if (!this.draggingNode) return;
        const { x, y } = getPos(e);
        this.draggingNode.x = Math.max(30, Math.min(this.w - 30, x));
        this.draggingNode.y = Math.max(30, Math.min(this.h - 70, y));
        this.draggingNode.vx = 0;
        this.draggingNode.vy = 0;
      };
      const onUp = () => { this.draggingNode = null; };

      this.canvas.addEventListener("mousedown", onDown);
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
      this.canvas.addEventListener("touchstart", onDown, { passive: true });
      window.addEventListener("touchmove", onMove, { passive: true });
      window.addEventListener("touchend", onUp);
    }
    tick() {
      if (!this.active) return;
      if (!this.w || !this.h) this.resize();
      const w = this.w || 360;
      const h = this.h || 380;
      const cx = w / 2;
      const cy = this.nodes.size > 0 ? h * 0.43 : h * 0.5;
      this.phase += 0.025;

      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue("--accent").trim() || "#D4F872";
      const text1 = styles.getPropertyValue("--text-1").trim() || "#F5F5F7";
      const text2 = styles.getPropertyValue("--text-2").trim() || "#9898A4";
      const graphLine = styles.getPropertyValue("--graph-line").trim() || "rgba(212,248,114,0.34)";
      const graphRing = styles.getPropertyValue("--graph-ring").trim() || "rgba(255,255,255,0.06)";
      const surf2 = styles.getPropertyValue("--surface-2").trim() || "#22222C";

      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);

      // 1. Draw Gravitational Distance Orbits (0.25 AU, 0.55 AU, 0.85 AU)
      const maxR = Math.min(cx, cy) * 0.86;
      [0.34, 0.64, 0.94].forEach((ratio, idx) => {
        ctx.save();
        ctx.strokeStyle = graphRing;
        ctx.lineWidth = 1;
        ctx.setLineDash(idx === 1 ? [4, 5] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * ratio, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 2. Step Spring-Coulomb Physics for Peer Nodes
      const arr = Array.from(this.nodes.values());
      for (let i = 0; i < arr.length; i++) {
        const n = arr[i];
        if (n === this.draggingNode) continue;

        // Radial Hooke spring toward exact metric distance targetR!
        const dx = n.x - cx;
        const dy = n.y - cy;
        const distPx = Math.hypot(dx, dy) || 1;
        const radialErr = n.targetR - distPx;
        const kSpring = 0.045;
        n.vx += (dx / distPx) * radialErr * kSpring;
        n.vy += (dy / distPx) * radialErr * kSpring;

        // Gentle orbital tangential drift so the star-map feels alive
        n.vx += (-dy / distPx) * 0.035;
        n.vy += (dx / distPx) * 0.035;

        // Pairwise Coulomb repulsion so avatars never overlap
        for (let j = i + 1; j < arr.length; j++) {
          const m = arr[j];
          const rx = n.x - m.x;
          const ry = n.y - m.y;
          const d2 = rx * rx + ry * ry;
          const minSep = 62;
          if (d2 < minSep * minSep && d2 > 0.1) {
            const d = Math.sqrt(d2);
            const push = (minSep - d) * 0.08;
            const ux = rx / d;
            const uy = ry / d;
            n.vx += ux * push;
            n.vy += uy * push;
            if (m !== this.draggingNode) {
              m.vx -= ux * push;
              m.vy -= uy * push;
            }
          }
        }

        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x = Math.max(32, Math.min(w - 32, n.x + n.vx));
        n.y = Math.max(36, Math.min(h - 78, n.y + n.vy));
      }

      // 3. Draw Weighted Edges (Thickness & Pulse proportional to Coupling!)
      for (const n of arr) {
        const p = n.peer;
        const strength = Math.max(0.18, 1 - (p.distance || 0.5));
        const isSel = n.uid === this.selectedUid;

        ctx.save();
        ctx.strokeStyle = isSel ? accent : graphLine;
        ctx.lineWidth = isSel ? 2.6 : 1 + strength * 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();

        // Flowing signal pulse along edge
        const tPulse = (this.phase * (0.35 + strength * 0.4)) % 1;
        const px = cx + (n.x - cx) * tPulse;
        const py = cy + (n.y - cy) * tPulse;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px, py, isSel ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Midpoint Distance Label (offset perpendicular to line so it never collides with text)
        const mx = cx + (n.x - cx) * 0.44;
        const my = cy + (n.y - cy) * 0.44;
        const edx = n.x - cx;
        const edy = n.y - cy;
        const elen = Math.hypot(edx, edy) || 1;
        const nx = -edy / elen;
        const ny = edx / elen;
        ctx.font = "600 10px -apple-system, PingFang SC, sans-serif";
        ctx.fillStyle = text2;
        ctx.textAlign = "center";
        ctx.fillText(`${p.resonanceScore || 80}%`, mx + nx * 13, my + ny * 13);
        ctx.restore();
      }

      // 4. Draw Center Self Node ("我")
      const pulseR = 28 + Math.sin(this.phase * 1.4) * 3;
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this.drawAvatarCircle(cx, cy, 26, this.me?.avatar, accent, 2.8);
      ctx.save();
      ctx.font = "600 12px -apple-system, PingFang SC, sans-serif";
      ctx.fillStyle = text1;
      ctx.textAlign = "center";
      ctx.fillText(this.me?.alias || "我", cx, cy + 41);
      ctx.restore();

      // 5. Empty State Hint on Graph if Solo
      if (arr.length === 0) {
        ctx.save();
        ctx.font = "500 13px -apple-system, PingFang SC, sans-serif";
        ctx.fillStyle = text2;
        ctx.textAlign = "center";
        ctx.fillText("引力场已开启 · 分享链接邀朋友进入星图", cx, cy + 76);
        ctx.restore();
      }

      // 6. Draw Peer Avatar Nodes
      for (const n of arr) {
        const p = n.peer;
        const isSel = n.uid === this.selectedUid;
        if (isSel) {
          ctx.save();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 6, this.phase * 0.5, this.phase * 0.5 + Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        this.drawAvatarCircle(n.x, n.y, n.r, p.avatar, isSel ? accent : surf2, isSel ? 2.6 : 1.8);

        ctx.save();
        ctx.font = "600 12px -apple-system, PingFang SC, sans-serif";
        ctx.fillStyle = text1;
        ctx.textAlign = "center";
        const loc = p.city ? ` · ${p.city}` : "";
        const labelY = n.y < cy - 8 ? n.y - n.r - 10 : n.y + n.r + 15;
        ctx.fillText(`${p.alias}${loc}`, n.x, labelY);
        ctx.restore();
      }

      requestAnimationFrame(() => this.tick());
    }
    drawAvatarCircle(x, y, r, avatarVal, borderColor, borderW) {
      const ctx = this.ctx;
      const img = this.getImg(avatarVal);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
      } else {
        ctx.fillStyle = "#22222C";
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderW;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // =========================================================================
  // STATE & PERSISTENCE (Passwordless Local Card + Theme)
  // =========================================================================
  function loadSavedTags() {
    try {
      const t = JSON.parse(localStorage.getItem(storePrefix + "tags") || "null");
      if (Array.isArray(t) && t.length) return t.slice(0, 10);
    } catch (_) {}
    return ["INFP", "落日飞车", "绝命毒师", "塞尔达", "羽毛球"];
  }

  const state = {
    mode: "detecting",
    ws: null,
    theme: localStorage.getItem(storePrefix + "theme") || "obsidian",
    lobbyMode: localStorage.getItem(storePrefix + "lobby_mode") || "graph",
    uid: localStorage.getItem(storePrefix + "uid") || "",
    authToken: localStorage.getItem(storePrefix + "token") || "",
    alias: localStorage.getItem(storePrefix + "alias") || "",
    gender: localStorage.getItem(storePrefix + "gender") || "男生",
    province: localStorage.getItem(storePrefix + "province") || "上海",
    city: localStorage.getItem(storePrefix + "city") || "静安",
    avatar: localStorage.getItem(storePrefix + "avatar") || "av_cat",
    tags: loadSavedTags(),
    activeObDim: "persona",
    activeEditDim: "persona",
    filterTag: "",
    matching: false,
    onlineTotal: 1,
    peers: [],
    bonds: [],
    activeCallId: null,
    activeCallPeer: null,
    roomCode: "",
    seat: "A",
    peerOnline: false,
    peerAlias: "",
    peerAvatar: "av_astro",
    peerTags: [],
    aiMyConsent: false,
    aiMutualActive: false,
    aiSessionId: 0,
    mood: "normal",
    composing: false,
    imeText: "",
    lastVal: "",
    hesitateTimer: null,
    pendingRoomUrl: (qs.get("room") || "").trim().toUpperCase(),
    shareUrl: location.origin + location.pathname,
    cloudLobbyEs: null,
    cloudRoomEs: null,
    cloudPeersMap: new Map(),
    cloudHeartbeat: null,
    cloudKeystrokeTimer: null,
    cloudPendingFrame: null,
    cloudKeepPeer: false
  };

  // Invite URL Auto-Fill
  const inviteParam = qs.get("invite");
  if (inviteParam) {
    const parts = inviteParam.split(":");
    if (parts.length >= 2) {
      state.uid = parts[0];
      state.authToken = parts[1];
      if (parts[2]) state.alias = decodeURIComponent(parts.slice(2).join(":"));
      localStorage.setItem(storePrefix + "uid", state.uid);
      localStorage.setItem(storePrefix + "token", state.authToken);
      if (state.alias) localStorage.setItem(storePrefix + "alias", state.alias);
    }
    history.replaceState({}, "", location.pathname);
  }

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const $ = (id) => document.getElementById(id);
  const dom = {
    shell: $("app-shell"),
    floatLayer: $("float-layer"),
    themePop: $("theme-pop"),
    vOnboard: $("view-onboard"),
    vLobby: $("view-lobby"),
    vLive: $("view-live"),
    // Onboard Card
    obForm: $("onboard-form"),
    obAvatarPreview: $("ob-avatar-preview"),
    obAvatarFile: $("ob-avatar-file"),
    obAvatarStrip: $("ob-avatar-strip"),
    obAlias: $("ob-alias"),
    obGenderGroup: $("ob-gender-group"),
    obProv: $("ob-prov"),
    obCity: $("ob-city"),
    obSelCount: $("ob-sel-count"),
    obSelectedPills: $("ob-selected-pills"),
    obDimTabs: $("ob-dim-tabs"),
    obDimPool: $("ob-dim-pool"),
    // Lobby
    onlineLabel: $("online-count-label"),
    lobbyMyAvatar: $("lobby-my-avatar"),
    myNamePill: $("my-name-pill"),
    myLocBadge: $("my-loc-badge"),
    btnEditMe: $("btn-edit-me"),
    filterPills: $("filter-pills"),
    lobbyGraphWrap: $("lobby-graph-wrap"),
    networkCanvas: $("network-canvas"),
    graphSelectedCard: $("graph-selected-card"),
    lobbyListWrap: $("lobby-list-wrap"),
    peopleList: $("people-list"),
    savedSection: $("saved-section"),
    savedList: $("saved-list"),
    btnQuickMatch: $("btn-quick-match"),
    matchLabel: $("match-label"),
    btnOpenRoomSheet: $("btn-open-room-sheet"),
    // Room
    btnLeave: $("btn-leave"),
    peerAvatarHead: $("peer-avatar-head"),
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
    reactionTray: $("reaction-tray"),
    textarea: $("live-textarea"),
    btnClear: $("btn-clear"),
    btnFlip: $("btn-flip"),
    selfHint: $("self-hint"),
    // Edit Sheet
    meModal: $("me-modal"),
    editAvatarPreview: $("edit-avatar-preview"),
    editAvatarFile: $("edit-avatar-file"),
    editAvatarStrip: $("edit-avatar-strip"),
    editAlias: $("edit-alias"),
    editGenderGroup: $("edit-gender-group"),
    editProv: $("edit-prov"),
    editCity: $("edit-city"),
    editSelCount: $("edit-sel-count"),
    editSelectedPills: $("edit-selected-pills"),
    editDimTabs: $("edit-dim-tabs"),
    editDimPool: $("edit-dim-pool"),
    btnSaveMe: $("btn-save-me"),
    // Room & Call & AI Modals
    roomModal: $("room-modal"),
    btnCloseRoomModal: $("btn-close-room-modal"),
    btnNewRoom: $("btn-new-room"),
    joinRoomForm: $("join-room-form"),
    roomCodeInput: $("room-code-input"),
    callModal: $("call-modal"),
    callAvatar: $("call-avatar"),
    callTitle: $("call-title"),
    callSub: $("call-sub"),
    callTags: $("call-tags"),
    callInBtns: $("call-in-btns"),
    callOutBtns: $("call-out-btns"),
    btnAccept: $("btn-accept"),
    btnDecline: $("btn-decline"),
    btnCancelCall: $("btn-cancel-call"),
    aiInviteModal: $("ai-invite-modal"),
    aiInviteTitle: $("ai-invite-title"),
    btnAiAccept: $("btn-ai-accept"),
    btnAiDecline: $("btn-ai-decline"),
    toast: $("toast")
  };

  const fx = new FullScreenFx($("fx-canvas"), dom.floatLayer, dom.shell);

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function toast(text) {
    dom.toast.textContent = text;
    dom.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.add("hidden"), 2500);
  }

  function showView(v) {
    [dom.vOnboard, dom.vLobby, dom.vLive].forEach((x) => x.classList.remove("active"));
    v.classList.add("active");
    if (v === dom.vLobby && state.lobbyMode === "graph") {
      setTimeout(() => forceGraph.resize(), 40);
    }
  }

  // =========================================================================
  // THEME ENGINE (Obsidian / Morandi / Candy / Soda / Sunset)
  // =========================================================================
  function applyTheme(themeId) {
    state.theme = themeId;
    document.documentElement.setAttribute("data-theme", themeId);
    localStorage.setItem(storePrefix + "theme", themeId);
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.setTheme === themeId);
    });
  }
  applyTheme(state.theme);

  document.querySelectorAll(".js-toggle-theme").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      dom.themePop.classList.toggle("hidden");
    });
  });
  dom.themePop.addEventListener("click", (e) => {
    const b = e.target.closest("[data-set-theme]");
    if (!b) return;
    sound.tick(580);
    applyTheme(b.dataset.setTheme);
    dom.themePop.classList.add("hidden");
  });
  document.addEventListener("click", (e) => {
    if (!dom.themePop.classList.contains("hidden") && !e.target.closest("#theme-pop") && !e.target.closest(".js-toggle-theme")) {
      dom.themePop.classList.add("hidden");
    }
  });

  // =========================================================================
  // AVATAR PICKER + CUSTOM IMAGE UPLOAD (Auto-crop 128x128 WebP/JPEG DataURL)
  // =========================================================================
  function renderAvatarStrip(stripEl, previewEl) {
    previewEl.src = Engine.resolveAvatarUrl(state.avatar);
    stripEl.innerHTML = Engine.PRESET_AVATARS.map((a) => `
      <button type="button" class="avatar-preset-item ${state.avatar === a.id ? "active" : ""}" data-avatar-id="${a.id}" title="${a.label}">
        <img src="${a.dataUrl}" alt="${a.label}" />
      </button>
    `).join("");
  }

  function compressUploadedAvatar(file, cb) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        cb(c.toDataURL("image/jpeg", 0.84));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function bindAvatarControls(stripEl, fileInput, previewEl) {
    stripEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-avatar-id]");
      if (!b) return;
      sound.tick(520);
      state.avatar = b.dataset.avatarId;
      renderAvatarStrip(stripEl, previewEl);
    });
    fileInput.addEventListener("change", () => {
      const f = fileInput.files && fileInput.files[0];
      compressUploadedAvatar(f, (dataUrl) => {
        state.avatar = dataUrl;
        renderAvatarStrip(stripEl, previewEl);
        toast("头像已裁剪上传");
      });
    });
  }

  // =========================================================================
  // PROVINCE & CITY CASCADE + 8-DIMENSION CAPSULE DRAWER
  // =========================================================================
  function initLocationSelects(provEl, cityEl, initProv, initCity) {
    provEl.innerHTML = Engine.CHINA_LOCATIONS.map((p) => `<option value="${esc(p.prov)}">${esc(p.prov)}</option>`).join("");
    provEl.value = Engine.CHINA_LOCATIONS.some((p) => p.prov === initProv) ? initProv : "上海";

    const fillCities = (wantedCity) => {
      const found = Engine.CHINA_LOCATIONS.find((p) => p.prov === provEl.value) || Engine.CHINA_LOCATIONS[0];
      cityEl.innerHTML = found.cities.map(([c]) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
      if (wantedCity && found.cities.some(([c]) => c === wantedCity)) cityEl.value = wantedCity;
    };
    fillCities(initCity);
    provEl.onchange = () => fillCities("");
  }

  function renderDimensionBuilder({ countEl, selectedEl, tabsEl, poolEl, activeDimKey }) {
    const activeDim = state[activeDimKey];
    const weights = Engine.getCapsuleWeights(state.tags);
    countEl.textContent = `${state.tags.length} / 10`;

    selectedEl.innerHTML = state.tags.map((t, idx) => `
      <button type="button" class="pill selected" style="height:30px;padding:0 10px;font-size:12px;" data-remove-tag="${esc(t)}">
        <span>${esc(t)}</span>
        <span class="pill-pct">${weights[idx]}%</span>
        <span style="opacity:0.65;margin-left:2px;">×</span>
      </button>
    `).join("");

    tabsEl.innerHTML = [
      ...Engine.CAPSULE_CATEGORIES.map((c) => `
        <button type="button" class="dim-tab ${activeDim === c.id ? "active" : ""}" data-dim-id="${c.id}">${esc(c.name)}</button>
      `),
      `<button type="button" class="dim-tab ${activeDim === "custom" ? "active" : ""}" data-dim-id="custom">+ 自定义</button>`
    ].join("");

    if (activeDim === "custom") {
      poolEl.innerHTML = `
        <div class="custom-pill-form" style="width:100%;height:38px;justify-content:space-between;">
          <input type="text" maxlength="10" placeholder="输入任何小众爱好、歌手、游戏或性格词..." style="width:100%;" data-custom-tag-inp />
          <button type="button" data-custom-tag-btn>+</button>
        </div>
      `;
    } else {
      const cat = Engine.CAPSULE_CATEGORIES.find((c) => c.id === activeDim) || Engine.CAPSULE_CATEGORIES[0];
      poolEl.innerHTML = cat.tags.map((t) => {
        const idx = state.tags.indexOf(t);
        const on = idx !== -1;
        return `
          <button type="button" class="pill ${on ? "selected" : ""}" style="height:32px;padding:0 12px;font-size:13px;" data-toggle-tag="${esc(t)}">
            <span>${esc(t)}</span>
            ${on ? `<span class="pill-pct">${weights[idx]}%</span>` : ""}
          </button>
        `;
      }).join("");
    }
  }

  function bindDimensionBuilder(cfg) {
    cfg.selectedEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-remove-tag]");
      if (!b) return;
      if (state.tags.length <= 2) { toast("至少保留 2 个胶囊用于计算引力距离"); return; }
      sound.tick(420);
      state.tags = state.tags.filter((x) => x !== b.dataset.removeTag);
      renderDimensionBuilder(cfg);
    });
    cfg.tabsEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-dim-id]");
      if (!b) return;
      sound.tick(500);
      state[cfg.activeDimKey] = b.dataset.dimId;
      renderDimensionBuilder(cfg);
    });
    cfg.poolEl.addEventListener("click", (e) => {
      const tBtn = e.target.closest("[data-toggle-tag]");
      if (tBtn) {
        sound.tick(520);
        const t = tBtn.dataset.toggleTag;
        if (state.tags.includes(t)) {
          if (state.tags.length > 2) state.tags = state.tags.filter((x) => x !== t);
        } else {
          if (state.tags.length >= 10) { toast("最多选择 10 个核心胶囊"); return; }
          state.tags.push(t);
        }
        renderDimensionBuilder(cfg);
        return;
      }
      const addBtn = e.target.closest("[data-custom-tag-btn]");
      if (addBtn) {
        const inp = cfg.poolEl.querySelector("[data-custom-tag-inp]");
        const val = (inp?.value || "").trim().replace(/^#/, "");
        if (!val) return;
        if (!state.tags.includes(val)) {
          if (state.tags.length >= 10) state.tags.pop();
          state.tags.push(val);
        }
        renderDimensionBuilder(cfg);
      }
    });
    cfg.poolEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches("[data-custom-tag-inp]")) {
        e.preventDefault();
        cfg.poolEl.querySelector("[data-custom-tag-btn]")?.click();
      }
    });
  }

  const obBuilderCfg = {
    countEl: dom.obSelCount,
    selectedEl: dom.obSelectedPills,
    tabsEl: dom.obDimTabs,
    poolEl: dom.obDimPool,
    activeDimKey: "activeObDim"
  };
  const editBuilderCfg = {
    countEl: dom.editSelCount,
    selectedEl: dom.editSelectedPills,
    tabsEl: dom.editDimTabs,
    poolEl: dom.editDimPool,
    activeDimKey: "activeEditDim"
  };

  renderAvatarStrip(dom.obAvatarStrip, dom.obAvatarPreview);
  bindAvatarControls(dom.obAvatarStrip, dom.obAvatarFile, dom.obAvatarPreview);
  bindAvatarControls(dom.editAvatarStrip, dom.editAvatarFile, dom.editAvatarPreview);
  initLocationSelects(dom.obProv, dom.obCity, state.province, state.city);
  dom.obAlias.value = state.alias;
  renderDimensionBuilder(obBuilderCfg);
  bindDimensionBuilder(obBuilderCfg);
  bindDimensionBuilder(editBuilderCfg);

  dom.obGenderGroup.addEventListener("click", (e) => {
    const b = e.target.closest("[data-gender]");
    if (!b) return;
    state.gender = b.dataset.gender;
    dom.obGenderGroup.querySelectorAll(".gender-btn").forEach((x) => x.classList.toggle("active", x === b));
  });
  dom.editGenderGroup.addEventListener("click", (e) => {
    const b = e.target.closest("[data-edit-gender]");
    if (!b) return;
    state.gender = b.dataset.editGender;
    dom.editGenderGroup.querySelectorAll(".gender-btn").forEach((x) => x.classList.toggle("active", x === b));
  });

  // =========================================================================
  // FORCE-DIRECTED GRAPH SELECTION CARD & LOBBY VIEW SWITCHER
  // =========================================================================
  const forceGraph = new SocialForceGraph(dom.networkCanvas, (peer) => {
    if (!peer) {
      dom.graphSelectedCard.classList.add("hidden");
      return;
    }
    const busy = peer.presence === "in_room";
    const locText = peer.city ? `${peer.province || ""}·${peer.city}` : "";
    const kmText = typeof peer.geoKm === "number" ? (peer.geoKm <= 35 ? "同城" : `${peer.geoKm}km`) : "";
    const shared = (peer.sharedTags && peer.sharedTags.length ? peer.sharedTags : (peer.tags || [])).slice(0, 3);

    dom.graphSelectedCard.classList.remove("hidden");
    dom.graphSelectedCard.innerHTML = `
      <div class="person-left">
        <img class="avatar-sm" src="${Engine.resolveAvatarUrl(peer.avatar)}" alt="" />
        <div style="min-width:0;">
          <div class="person-head" style="flex-wrap:wrap;gap:6px;">
            <span class="person-name">${esc(peer.alias)}</span>
            ${peer.gender && peer.gender !== "保密" ? `<span class="person-loc">${esc(peer.gender)}</span>` : ""}
            <span class="match-score-pill">契合 ${peer.resonanceScore || 85}% · ${peer.distance || 0.25}AU</span>
          </div>
          <div style="font-size:11px;color:var(--text-2);margin-top:3px;">
            ${[locText, kmText, shared.map((t) => "#" + t).join(" ")].filter(Boolean).join(" · ")}
          </div>
        </div>
      </div>
      <button type="button" class="btn-boop ${busy ? "busy" : ""}" data-call-uid="${esc(peer.uid)}" ${busy ? "disabled" : ""}>
        ${busy ? "在聊" : "噗噗"}
      </button>
    `;
  });

  function setLobbyMode(mode) {
    state.lobbyMode = mode;
    localStorage.setItem(storePrefix + "lobby_mode", mode);
    document.querySelectorAll("[data-lobby-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.lobbyMode === mode);
    });
    dom.lobbyGraphWrap.classList.toggle("hidden", mode !== "graph");
    dom.lobbyListWrap.classList.toggle("hidden", mode !== "list");
    if (mode === "graph") {
      setTimeout(() => {
        forceGraph.resize();
        renderLobby();
      }, 20);
    }
  }
  setLobbyMode(state.lobbyMode);

  document.querySelectorAll("[data-lobby-mode]").forEach((b) => {
    b.addEventListener("click", () => {
      sound.tick(520);
      setLobbyMode(b.dataset.lobbyMode);
    });
  });

  // =========================================================================
  // CLOUD AI BOT MULTI-TURN ENGINE (GitHub Pages Serverless Mode)
  // =========================================================================
  function buildCloudBotScript(turnIdx, myAlias, peerAlias, myTags, peerTags) {
    const shared = myTags.filter((t) => (peerTags || []).includes(t));
    const focus = shared[0] || myTags[0] || "音乐";
    const second = myTags[1] || peerTags?.[0] || "电影";
    const scripts = [
      `[AI代聊·${myAlias}] 嗨 ${peerAlias}！引力算法算出咱俩「${focus}」超合拍，先替主人打个招呼～`,
      `[AI代聊·${myAlias}] 真的巧！${peerAlias}，平时你是周末宅家沉浸「${focus}」，还是随时出门玩？`,
      `[AI代聊·${myAlias}] 我家主人除了「${focus}」，权重第二高的就是「${second}」，你最近有新入坑的宝藏吗？`,
      `[AI代聊·${myAlias}] 场子已经帮两位热好啦，真人随时敲任意键就能一秒接管自己聊～`
    ];
    return scripts[turnIdx % scripts.length];
  }

  async function startCloudAiBotTurn(turnIdx, sessionId) {
    if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;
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
        t: "key", source: "ai_twin", text: slice, composing: "", mood: "normal"
      });
      await new Promise((r) => setTimeout(r, 140));
    }

    await new Promise((r) => setTimeout(r, 920));
    if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;

    dom.textarea.value = "";
    dom.selfHint.textContent = "AI 机器人托管中 · 等待对方 AI 回复";
    cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
      t: "flip", source: "ai_twin", text: line, nextAiTurn: turnIdx + 1, sessionId
    });

    if (turnIdx + 1 >= 4) {
      stopCloudAiMode("AI 机器人已完成 4 轮暖场，麦克风交还真人");
    }
  }

  function setAiUiActive(active) {
    state.aiMutualActive = active;
    dom.btnAi.classList.toggle("active", active || state.aiMyConsent);
    dom.btnAi.textContent = active ? "停止托管" : state.aiMyConsent ? "等待接受..." : "AI 托管";
    dom.aiPeerBadge.classList.toggle("hidden", !active);
    if (!active) dom.selfHint.textContent = `${dom.textarea.value.length} / 160`;
  }

  function stopCloudAiMode(reasonText = "") {
    state.aiSessionId++;
    state.aiMyConsent = false;
    setAiUiActive(false);
    dom.aiInviteModal.classList.add("hidden");
    if (reasonText) toast(reasonText);
  }

  // =========================================================================
  // DUAL TRANSPORT: Local WebSocket OR GitHub Pages Cloud Relay
  // =========================================================================
  const CLOUD_LOBBY_TOPIC = "boop_v7_lobby_qingyumin_global";
  const CLOUD_ROOM_PREFIX = "boop_v7_room_qingyumin_";

  function saveLocalProfile() {
    localStorage.setItem(storePrefix + "uid", state.uid);
    localStorage.setItem(storePrefix + "token", state.authToken);
    localStorage.setItem(storePrefix + "alias", state.alias);
    localStorage.setItem(storePrefix + "gender", state.gender);
    localStorage.setItem(storePrefix + "province", state.province);
    localStorage.setItem(storePrefix + "city", state.city);
    localStorage.setItem(storePrefix + "avatar", state.avatar);
    localStorage.setItem(storePrefix + "tags", JSON.stringify(state.tags));
  }

  function myProfilePacket() {
    // On ntfy public relay, keep avatar compact (if custom Base64 > 8KB, send preset fallback on lobby broadcast)
    const safeCloudAvatar = state.avatar.length > 8000 ? "av_cat" : state.avatar;
    return {
      alias: state.alias,
      gender: state.gender,
      province: state.province,
      city: state.city,
      avatar: safeCloudAvatar,
      tags: state.tags
    };
  }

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
    saveLocalProfile();
    if (!state.roomCode) showView(dom.vLobby);
    renderLobby();

    if (state.cloudLobbyEs) state.cloudLobbyEs.close();
    const es = new EventSource(`https://ntfy.sh/${CLOUD_LOBBY_TOPIC}/sse?since=25s`);
    state.cloudLobbyEs = es;

    es.onmessage = (ev) => {
      try {
        const outer = JSON.parse(ev.data);
        if (outer.event !== "message" || !outer.message) return;
        const msg = JSON.parse(outer.message);
        if (!msg || msg._from === state.uid) return;
        handleCloudLobbyMsg(msg);
      } catch (_) {}
    };

    const announce = () => {
      cloudPub(CLOUD_LOBBY_TOPIC, {
        t: "presence",
        ...myProfilePacket(),
        presence: state.roomCode ? "in_room" : state.matching ? "matching" : "idle"
      });
    };
    announce();
    clearInterval(state.cloudHeartbeat);
    state.cloudHeartbeat = setInterval(() => {
      const now = Date.now();
      for (const [id, p] of state.cloudPeersMap.entries()) {
        if (now - p.seenAt > 42000) state.cloudPeersMap.delete(id);
      }
      refreshCloudLobbySnapshot();
      announce();
    }, 14000);

    if (state.pendingRoomUrl) {
      const code = state.pendingRoomUrl;
      state.pendingRoomUrl = "";
      joinCloudRoom(code, "B");
    }
  }

  function handleCloudLobbyMsg(msg) {
    if (msg.t === "presence") {
      const prev = state.cloudPeersMap.get(msg._from);
      state.cloudPeersMap.set(msg._from, {
        uid: msg._from,
        alias: msg.alias || "朋友",
        gender: msg.gender || "",
        province: msg.province || "",
        city: msg.city || "",
        avatar: msg.avatar || "av_astro",
        tags: Array.isArray(msg.tags) ? msg.tags : [],
        presence: msg.presence || "idle",
        seenAt: Date.now()
      });
      refreshCloudLobbySnapshot();
      if (!prev) {
        cloudPub(CLOUD_LOBBY_TOPIC, {
          t: "presence_ack", to: msg._from,
          ...myProfilePacket(),
          presence: state.roomCode ? "in_room" : state.matching ? "matching" : "idle"
        });
      }
      if (state.matching && msg.presence === "matching" && !state.roomCode && state.uid < msg._from) {
        const code = "R" + Math.floor(1000 + Math.random() * 9000);
        state.matching = false;
        dom.matchLabel.textContent = "按引力匹配";
        cloudPub(CLOUD_LOBBY_TOPIC, { t: "match_pair", to: msg._from, roomCode: code, peerAlias: state.alias, peerAvatar: state.avatar, peerTags: state.tags });
        joinCloudRoom(code, "A", msg.alias, msg.tags, msg.avatar);
      }
      return;
    }

    if (msg.t === "presence_ack" && msg.to === state.uid) {
      state.cloudPeersMap.set(msg._from, {
        uid: msg._from,
        alias: msg.alias || "朋友",
        gender: msg.gender || "",
        province: msg.province || "",
        city: msg.city || "",
        avatar: msg.avatar || "av_astro",
        tags: Array.isArray(msg.tags) ? msg.tags : [],
        presence: msg.presence || "idle",
        seenAt: Date.now()
      });
      refreshCloudLobbySnapshot();
      return;
    }

    if (msg.t === "match_pair" && msg.to === state.uid && !state.roomCode) {
      state.matching = false;
      dom.matchLabel.textContent = "按引力匹配";
      joinCloudRoom(msg.roomCode, "B", msg.peerAlias, msg.peerTags, msg.peerAvatar);
      return;
    }

    if (msg.t === "ring" && msg.to === state.uid && !state.roomCode) {
      state.activeCallId = msg.callId;
      state.activeCallPeer = { uid: msg._from, alias: msg.fromAlias, avatar: msg.fromAvatar, roomCode: msg.roomCode, tags: msg.fromTags || [] };
      const res = Engine.computeSocialDistance(state, { province: msg.fromProvince, city: msg.fromCity, tags: msg.fromTags || [] });
      sound.startRing();
      showIncomingCallModal({
        alias: msg.fromAlias,
        avatar: msg.fromAvatar,
        city: msg.fromCity ? `${msg.fromProvince || ""}·${msg.fromCity}` : "",
        sharedTags: res.sharedTags,
        score: res.score,
        distance: res.distance
      });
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
      state.activeCallId = null;
      if (msg.accept) joinCloudRoom(msg.roomCode, "A", msg.fromAlias, msg.fromTags, msg.fromAvatar);
      else toast("对方暂时不方便接听");
    }
  }

  function refreshCloudLobbySnapshot() {
    const arr = Array.from(state.cloudPeersMap.values()).map((p) => {
      const res = Engine.computeSocialDistance(state, p);
      return {
        ...p,
        distance: res.distance,
        distanceLabel: res.distanceLabel,
        geoKm: res.geoKm,
        resonanceScore: res.score,
        sharedTags: res.sharedTags
      };
    }).sort((a, b) => a.distance - b.distance);
    state.onlineTotal = 1 + arr.length;
    state.peers = arr;
    renderLobby();
  }

  function joinCloudRoom(code, seat, knownPeerAlias = "", knownPeerTags = [], knownPeerAvatar = "av_astro") {
    if (state.cloudRoomEs) state.cloudRoomEs.close();
    stopCloudAiMode();
    state.roomCode = code;
    state.seat = seat || "A";
    state.peerOnline = Boolean(knownPeerAlias);
    state.peerAlias = knownPeerAlias || "";
    state.peerAvatar = knownPeerAvatar || "av_astro";
    state.peerTags = knownPeerTags || [];
    state.cloudKeepPeer = false;

    enterRoomUi();
    sound.chime();

    const topic = `${CLOUD_ROOM_PREFIX}${code}`;
    const es = new EventSource(`https://ntfy.sh/${topic}/sse?since=10s`);
    state.cloudRoomEs = es;

    es.onopen = () => {
      cloudPub(topic, { t: "join", alias: state.alias, avatar: state.avatar.length > 8000 ? "av_cat" : state.avatar, tags: state.tags, seatPref: state.seat });
    };

    es.onmessage = (ev) => {
      try {
        const outer = JSON.parse(ev.data);
        if (outer.event !== "message" || !outer.message) return;
        const m = JSON.parse(outer.message);
        if (!m || m._from === state.uid) return;

        if (m.t === "join") {
          if (state.seat === m.seatPref) state.seat = state.uid < m._from ? "A" : "B";
          const first = !state.peerOnline;
          state.peerOnline = true;
          state.peerAlias = m.alias || "朋友";
          state.peerAvatar = m.avatar || "av_astro";
          state.peerTags = m.tags || [];
          updatePeerHeader();
          if (first) {
            sound.chime();
            setPeerPlaceholder(`${state.peerAlias} 已进来，直接打字`);
            cloudPub(topic, { t: "join_ack", alias: state.alias, avatar: state.avatar.length > 8000 ? "av_cat" : state.avatar, tags: state.tags, peerSeat: state.seat });
          }
        } else if (m.t === "join_ack") {
          if (m.peerSeat) state.seat = m.peerSeat === "A" ? "B" : "A";
          state.peerOnline = true;
          state.peerAlias = m.alias || "朋友";
          state.peerAvatar = m.avatar || "av_astro";
          state.peerTags = m.tags || [];
          updatePeerHeader();
          setPeerPlaceholder(`已接通 ${state.peerAlias}，直接打字`);
        } else if (m.t === "key") {
          renderPeerLiveFrame(m);
        } else if (m.t === "flip") {
          onPeerFlipped(m.text);
          if (typeof m.nextAiTurn === "number" && state.aiMutualActive && m.sessionId === state.aiSessionId) {
            if (m.nextAiTurn >= 4) stopCloudAiMode("AI 机器人已完成 4 轮暖场，麦克风交还真人");
            else startCloudAiBotTurn(m.nextAiTurn, m.sessionId);
          }
        } else if (m.t === "topic") {
          sound.chime();
          dom.topicPill.textContent = m.q;
          dom.topicPill.classList.remove("hidden");
        } else if (m.t === "ai_invite") {
          sound.chime();
          dom.aiInviteTitle.textContent = `${m.fromAlias || state.peerAlias || "对方"} 申请开启 AI 机器人托管`;
          dom.aiInviteModal.classList.remove("hidden");
        } else if (m.t === "ai_accept") {
          sound.chime();
          state.aiSessionId = m.sessionId;
          setAiUiActive(true);
          toast("对方已接受！双方 AI 机器人开始自动敲字对聊");
          startCloudAiBotTurn(0, m.sessionId);
        } else if (m.t === "ai_stop") {
          stopCloudAiMode(m.reason || "已退出 AI 托管，恢复真人打字");
        } else if (m.t === "react") {
          fx.play(m.kind, m.mode);
        } else if (m.t === "nudge") {
          sound.chime();
          dom.shell.classList.remove("shake");
          void dom.shell.offsetWidth;
          dom.shell.classList.add("shake");
        } else if (m.t === "keep") {
          state.cloudKeepPeer = true;
          if (dom.btnKeep.classList.contains("active")) finalizeCloudBond();
          else toast(`${state.peerAlias} 点亮了收藏`);
        } else if (m.t === "leave") {
          stopCloudAiMode();
          state.peerOnline = false;
          updatePeerHeader();
          setPeerPlaceholder(`${state.peerAlias || "对方"} 已退出房间`);
          toast(`${state.peerAlias || "对方"} 已退出房间`);
        }
      } catch (_) {}
    };
  }

  function finalizeCloudBond() {
    sound.chime();
    fx.play("firework", "fullscreen");
    const saved = JSON.parse(localStorage.getItem(storePrefix + "bonds") || "[]");
    if (!saved.some((b) => b.channelPin === state.roomCode)) {
      saved.unshift({ channelPin: state.roomCode, peerAlias: state.peerAlias || "常聊好友", peerAvatar: state.peerAvatar, peerOnline: true });
      localStorage.setItem(storePrefix + "bonds", JSON.stringify(saved.slice(0, 20)));
    }
    state.bonds = saved;
    toast(`已互存常聊 #${state.roomCode}`);
  }

  // =========================================================================
  // LOCAL / LAN WEBSOCKET ENGINE
  // =========================================================================
  function bootTransport() {
    try { state.bonds = JSON.parse(localStorage.getItem(storePrefix + "bonds") || "[]"); } catch (_) {}

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1400);
    fetch("./api/info", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => {
        clearTimeout(timer);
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
        clearTimeout(timer);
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
        if (u.gender) state.gender = u.gender;
        if (u.province) state.province = u.province;
        if (u.city) state.city = u.city;
        if (u.avatar) state.avatar = u.avatar;
        if (Array.isArray(u.tags) && u.tags.length) state.tags = u.tags;
        saveLocalProfile();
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
        dom.callAvatar.src = Engine.resolveAvatarUrl(state.avatar);
        dom.callTitle.textContent = `正在噗噗呼叫 ${msg.targetAlias}`;
        dom.callSub.textContent = "等待对方接通实时气泡...";
        dom.callTags.innerHTML = "";
        dom.callInBtns.classList.add("hidden");
        dom.callOutBtns.classList.remove("hidden");
        dom.callModal.classList.remove("hidden");
        break;

      case "incoming_call":
        state.activeCallId = msg.callId;
        sound.startRing();
        showIncomingCallModal({
          alias: msg.fromAlias,
          avatar: msg.fromAvatar,
          city: msg.fromCity,
          sharedTags: msg.sharedTags || [],
          score: msg.resonanceScore,
          distance: msg.distance
        });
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
        dom.matchLabel.textContent = "引力雷达搜索中 · 点击取消";
        break;

      case "match_cancelled":
        state.matching = false;
        dom.matchLabel.textContent = "按引力匹配";
        break;

      case "room_joined": {
        sound.stopRing();
        dom.callModal.classList.add("hidden");
        dom.aiInviteModal.classList.add("hidden");
        state.matching = false;
        dom.matchLabel.textContent = "按引力匹配";

        state.roomCode = msg.roomCode;
        state.seat = msg.seat;
        const pSeat = msg.seat === "A" ? "B" : "A";
        const peer = msg.roster && msg.roster[pSeat];
        state.peerOnline = Boolean(peer && peer.online);
        state.peerAlias = peer?.alias || "";
        state.peerAvatar = peer?.avatar || "av_astro";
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
        if (peer?.avatar) state.peerAvatar = peer.avatar;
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
        fx.play(msg.kind, msg.mode);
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
          fx.play("firework", "fullscreen");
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
  // UI RENDERING (Lobby Network + List + Room)
  // =========================================================================
  function showIncomingCallModal({ alias, avatar, city, sharedTags, score, distance }) {
    dom.callAvatar.src = Engine.resolveAvatarUrl(avatar || "av_astro");
    dom.callTitle.textContent = `${alias} 噗噗了你`;
    const meta = [city, score ? `契合 ${score}%` : "", distance ? `距离 ${distance} AU` : ""].filter(Boolean).join(" · ");
    dom.callSub.textContent = meta;
    dom.callTags.innerHTML = (sharedTags || []).slice(0, 4).map((t) => `<span class="mini-cap match">#${esc(t)}</span>`).join("");
    dom.callOutBtns.classList.add("hidden");
    dom.callInBtns.classList.remove("hidden");
    dom.callModal.classList.remove("hidden");
  }

  function renderLobby() {
    dom.onlineLabel.textContent = `${state.onlineTotal} 在线`;
    dom.lobbyMyAvatar.src = Engine.resolveAvatarUrl(state.avatar);
    dom.myNamePill.textContent = state.alias || "我";
    dom.myLocBadge.textContent = state.city ? `${state.province} · ${state.city}` : "";

    const myWeights = Engine.getCapsuleWeights(state.tags);
    const myWeightMap = new Map(state.tags.map((t, i) => [t, myWeights[i]]));

    dom.filterPills.innerHTML = [
      `<button type="button" class="pill pill-sm ${!state.filterTag ? "selected" : ""}" data-filter="">全部</button>`,
      ...state.tags.map((t) => `
        <button type="button" class="pill pill-sm ${state.filterTag === t ? "selected" : ""}" data-filter="${esc(t)}">
          <span>${esc(t)}</span>
          <span class="pill-pct">${myWeightMap.get(t)}%</span>
        </button>
      `)
    ].join("");

    // Enrich peers with local distance fallback if needed
    const enrichedPeers = state.peers.map((p) => {
      if (typeof p.distance === "number") return p;
      const res = Engine.computeSocialDistance(state, p);
      return { ...p, distance: res.distance, distanceLabel: res.distanceLabel, geoKm: res.geoKm, resonanceScore: res.score, sharedTags: res.sharedTags };
    });

    const visiblePeers = state.filterTag
      ? enrichedPeers.filter((p) => (p.tags || []).includes(state.filterTag))
      : enrichedPeers;

    // 1. Update Dynamic Force-Directed Network Graph
    forceGraph.syncPeers(state, visiblePeers);

    // 2. Update Clean Card List
    if (visiblePeers.length === 0) {
      dom.peopleList.innerHTML = `
        <div class="solo-card">
          <h2>还没有其他人在当前筛选</h2>
          <p>把链接发给朋友，选好胶囊即可在引力星图看到彼此距离</p>
          <button type="button" class="btn-ghost" id="btn-copy-lobby-link">复制链接发给朋友</button>
        </div>
      `;
    } else {
      dom.peopleList.innerHTML = visiblePeers.map((p) => {
        const busy = p.presence === "in_room";
        const peerWeights = Engine.getCapsuleWeights(p.tags || []);
        const locStr = [p.gender && p.gender !== "保密" ? p.gender : "", p.city ? `${p.province || ""}·${p.city}` : "", typeof p.geoKm === "number" ? (p.geoKm <= 35 ? "同城" : `${p.geoKm}km`) : ""].filter(Boolean).join(" · ");
        const caps = (p.tags || []).slice(0, 5).map((t, idx) => {
          const hit = state.tags.includes(t);
          return `<span class="mini-cap ${hit ? "match" : ""}">${esc(t)} ${peerWeights[idx] || ""}%</span>`;
        }).join("");
        return `
          <div class="person-row">
            <div class="person-left">
              <img class="avatar-sm" src="${Engine.resolveAvatarUrl(p.avatar)}" alt="" />
              <div class="person-info">
                <div class="person-head" style="flex-wrap:wrap;">
                  <span class="dot ${busy ? "off" : ""}"></span>
                  <span class="person-name">${esc(p.alias)}</span>
                  <span class="match-score-pill">契合 ${p.resonanceScore}% · ${p.distance}AU</span>
                </div>
                ${locStr ? `<div class="person-loc">${esc(locStr)}</div>` : ""}
                <div class="person-pills">${caps}</div>
              </div>
            </div>
            <button type="button" class="btn-boop ${busy ? "busy" : ""}" data-call-uid="${esc(p.uid)}" ${busy ? "disabled" : ""}>
              ${busy ? "在聊" : "噗噗"}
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
    if (state.peerOnline) setPeerPlaceholder(`已接通 ${state.peerAlias}，直接打字`);
    else setPeerPlaceholder(`点上方 #${state.roomCode} 复制链接邀朋友进来`);
    setTimeout(() => dom.textarea.focus(), 80);
  }

  function updatePeerHeader() {
    dom.peerAvatarHead.src = Engine.resolveAvatarUrl(state.peerAvatar);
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
  // INTERACTIONS (Profile Submit, Boop Ringing, Reactions, AI Handover, Exit)
  // =========================================================================
  dom.obForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const alias = dom.obAlias.value.trim();
    if (!alias) return;
    sound.ensure();
    state.alias = alias;
    state.province = dom.obProv.value;
    state.city = dom.obCity.value;
    saveLocalProfile();

    if (state.mode === "ws") {
      wsSend({
        type: "register_profile",
        uid: state.uid || undefined,
        authToken: state.authToken || undefined,
        alias: state.alias,
        gender: state.gender,
        province: state.province,
        city: state.city,
        avatar: state.avatar,
        tags: state.tags
      });
    } else {
      completeCloudLogin();
    }
  });

  dom.filterPills.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    sound.tick(500);
    state.filterTag = b.dataset.filter;
    renderLobby();
  });

  // Delegated Boop Call Handler (works from BOTH Force Graph selected card AND List rows!)
  dom.vLobby.addEventListener("click", (e) => {
    const copyBtn = e.target.closest("#btn-copy-lobby-link");
    if (copyBtn) {
      navigator.clipboard?.writeText(state.shareUrl).catch(() => {});
      toast("已复制链接，快发给朋友进来测引力距离");
      return;
    }

    const callBtn = e.target.closest("[data-call-uid]");
    if (callBtn && !callBtn.disabled) {
      sound.ensure();
      const targetUid = callBtn.dataset.callUid;
      if (state.mode === "ws") {
        wsSend({ type: "call_user", targetUid });
      } else {
        const peer = state.cloudPeersMap.get(targetUid);
        if (!peer) return;
        const callId = "c_" + Math.random().toString(36).slice(2, 9);
        const roomCode = "R" + Math.floor(1000 + Math.random() * 9000);
        state.activeCallId = callId;
        dom.callAvatar.src = Engine.resolveAvatarUrl(peer.avatar);
        dom.callTitle.textContent = `正在噗噗呼叫 ${peer.alias}`;
        dom.callSub.textContent = "等待对方接通...";
        dom.callTags.innerHTML = "";
        dom.callInBtns.classList.add("hidden");
        dom.callOutBtns.classList.remove("hidden");
        dom.callModal.classList.remove("hidden");
        cloudPub(CLOUD_LOBBY_TOPIC, {
          t: "ring", to: targetUid, callId, roomCode,
          fromAlias: state.alias, fromAvatar: state.avatar.length > 8000 ? "av_cat" : state.avatar,
          fromProvince: state.province, fromCity: state.city, fromTags: state.tags
        });
      }
      return;
    }

    const pinBtn = e.target.closest("[data-rejoin-pin]");
    if (pinBtn) {
      const pin = pinBtn.dataset.rejoinPin;
      if (state.mode === "ws") wsSend({ type: "join_room", code: pin });
      else joinCloudRoom(pin, "A");
    }
  });

  dom.btnAccept.addEventListener("click", () => {
    sound.stopRing();
    dom.callModal.classList.add("hidden");
    if (state.mode === "ws") {
      if (state.activeCallId) wsSend({ type: "respond_call", callId: state.activeCallId, accept: true });
    } else if (state.activeCallPeer) {
      cloudPub(CLOUD_LOBBY_TOPIC, {
        t: "ring_resp", callId: state.activeCallId, accept: true, roomCode: state.activeCallPeer.roomCode,
        fromAlias: state.alias, fromAvatar: state.avatar.length > 8000 ? "av_cat" : state.avatar, fromTags: state.tags
      });
      joinCloudRoom(state.activeCallPeer.roomCode, "B", state.activeCallPeer.alias, state.activeCallPeer.tags, state.activeCallPeer.avatar);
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
      dom.matchLabel.textContent = state.matching ? "引力雷达搜索中 · 点击取消" : "按引力匹配";
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "presence", ...myProfilePacket(), presence: state.matching ? "matching" : "idle" });
    }
  });

  // Edit My Profile Card Sheet
  dom.btnEditMe.addEventListener("click", () => {
    dom.editAlias.value = state.alias;
    renderAvatarStrip(dom.editAvatarStrip, dom.editAvatarPreview);
    dom.editGenderGroup.querySelectorAll(".gender-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.editGender === state.gender);
    });
    initLocationSelects(dom.editProv, dom.editCity, state.province, state.city);
    renderDimensionBuilder(editBuilderCfg);
    dom.meModal.classList.remove("hidden");
  });
  dom.meModal.addEventListener("click", (e) => { if (e.target === dom.meModal) dom.meModal.classList.add("hidden"); });
  dom.btnSaveMe.addEventListener("click", () => {
    const a = dom.editAlias.value.trim();
    if (!a) return;
    state.alias = a;
    state.province = dom.editProv.value;
    state.city = dom.editCity.value;
    saveLocalProfile();
    dom.meModal.classList.add("hidden");
    if (state.mode === "ws") {
      wsSend({
        type: "register_profile",
        uid: state.uid, authToken: state.authToken,
        alias: state.alias, gender: state.gender, province: state.province, city: state.city, avatar: state.avatar, tags: state.tags
      });
    } else {
      completeCloudLogin();
    }
    toast("引力名片已更新，距离星图已重算");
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

  // Human Live Keystroke Streaming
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

  // Mutual AI Bot Handover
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
    if (state.mode === "ws") wsSend({ type: "respond_ai_copilot", accept: false });
    else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_stop", reason: `${state.alias} 选择亲自打字交流` });
  });

  dom.btnNudge.addEventListener("click", () => {
    sound.chime();
    if (state.mode === "ws") wsSend({ type: "pulse_knock" });
    else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "nudge" });
  });

  // Shared Reactions: Gentle Float vs Full-Screen Firework/Bomb!
  dom.reactionTray.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-kind]");
    if (!chip) return;
    const kind = chip.dataset.kind;
    const mode = chip.dataset.mode || "float";
    if (state.mode === "ws") {
      wsSend({ type: "reaction_wave", kind, mode, xRatio: 0.5 });
    } else {
      fx.play(kind, mode);
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "react", kind, mode });
    }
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

  // Explicit Exit Room Button
  dom.btnLeave.addEventListener("click", () => {
    stopCloudAiMode();
    if (state.mode === "ws") {
      wsSend({ type: "leave_room" });
    } else {
      if (state.roomCode) cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "leave" });
      if (state.cloudRoomEs) { state.cloudRoomEs.close(); state.cloudRoomEs = null; }
      cloudPub(CLOUD_LOBBY_TOPIC, { t: "presence", ...myProfilePacket(), presence: "idle" });
    }
    state.roomCode = "";
    state.peerOnline = false;
    showView(dom.vLobby);
    renderLobby();
    toast("已退出房间");
  });

  bootTransport();
})();
