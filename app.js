/**
 * Boop 7.5 · Real-Human Live Typing & Gravity Social App
 * - Zero-Auth MQTT-over-WSS Multi-Broker Global Relay + Local WebSocket (Zero 4KB Payload Drops!)
 * - Real GPS + IP Geolocation + Exact Meter/Kilometer Haversine Physical Distance
 * - Scalable Orbiting Star Graph (Top-10 Large Avatars + 11+ Orbiting Star Dots)
 * - Pop-Zoom Interactive Stage Stickers (摸摸头/干杯/比心/抱抱/击掌/戳脸) + Fullscreen Fireworks/Bomb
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
    "周末更喜欢宅家充电，还是出门吹风？"
  ];

  const REACTION_CATALOG = {
    pat:        { icon: "🤚", label: "摸摸头", mode: "pop", color: "#D4F872" },
    cheers:     { icon: "🥂", label: "干杯", mode: "pop", color: "#F6C86E" },
    coffee:     { icon: "🥂", label: "干杯", mode: "pop", color: "#F6C86E" },
    heart:      { icon: "💖", label: "比心", mode: "pop", color: "#FF6B9E" },
    hug:        { icon: "🫂", label: "抱抱", mode: "pop", color: "#FFB3D1" },
    highfive:   { icon: "🙌", label: "击掌", mode: "pop", color: "#7CE8FF" },
    poke:       { icon: "👉", label: "戳脸", mode: "pop", color: "#C3B8FF" },
    kiss:       { icon: "😘", label: "飞吻", mode: "pop", color: "#FF6B9E" },
    lol:        { icon: "🤣", label: "笑疯", mode: "pop", color: "#FFE270" },
    rose:       { icon: "🌹", label: "送花", mode: "pop", color: "#FF5D73" },
    coffee_cup: { icon: "☕", label: "请喝咖啡", mode: "pop", color: "#E2A76F" },
    watermelon: { icon: "🍉", label: "吃瓜", mode: "pop", color: "#7CF29C" },
    catpaw:     { icon: "🐾", label: "猫爪拍拍", mode: "pop", color: "#FFB3D1" },
    doge:       { icon: "🐶", label: "汪一下", mode: "pop", color: "#F6C86E" },
    thumbs:     { icon: "👍", label: "超赞", mode: "pop", color: "#D4F872" },
    ghost_boo:  { icon: "👻", label: "鬼脸", mode: "pop", color: "#C3B8FF" },
    bubble:     { icon: "🫧", label: "戳泡泡", mode: "pop", color: "#7CE8FF" },
    sakura:     { icon: "🌸", label: "落樱", mode: "pop", color: "#FFB3D1" },
    moon:       { icon: "🌙", label: "晚安", mode: "pop", color: "#C3B8FF" },
    firework:   { icon: "🎆", label: "漫天烟花", mode: "fullscreen", color: "#FFE270" },
    bomb:       { icon: "💣", label: "超新星炸弹", mode: "fullscreen", color: "#FF5D73" },
    meteor:     { icon: "🌠", label: "流星雨", mode: "fullscreen", color: "#7CE8FF" },
    champagne:  { icon: "🍾", label: "香槟礼花", mode: "fullscreen", color: "#F6C86E" }
  };

  // =========================================================================
  // TACTILE WEB AUDIO (Keystrokes, Pop-Boing, Chimes & Full-Screen Booms)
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
    popBoing() {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(320, t);
      o.frequency.exponentialRampToValueAtTime(760, t + 0.09);
      o.frequency.exponentialRampToValueAtTime(590, t + 0.19);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.23);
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
  // STAGE POP-ZOOM STICKERS + FULL-SCREEN FIREWORK/BOMB ENGINE
  // =========================================================================
  class FullScreenFx {
    constructor(canvas, floatLayer, shell) {
      this.el = canvas;
      this.ctx = canvas.getContext("2d");
      this.floatLayer = floatLayer;
      this.shell = shell;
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
      this.ctx.setTransform(dpr, 0, 0, this.w ? dpr : 1, 0, 0);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // Sudden Pop-Zoom Interactive Sticker + Radial Sparkle Burst!
    spawnPopZoom(kind = "pat") {
      const meta = REACTION_CATALOG[kind] || REACTION_CATALOG.pat;
      sound.popBoing();

      // Clear excessive old stickers so rapid clicks stay snappy
      while (this.floatLayer.children.length >= 4) {
        this.floatLayer.firstElementChild.remove();
      }

      // Pure borderless inner emoji ONLY — zero card box, zero border ring, zero edge!
      const wrap = document.createElement("div");
      wrap.className = "pop-sticker";
      const jitterX = (Math.random() - 0.5) * 44;
      const jitterY = (Math.random() - 0.5) * 30;
      wrap.style.left = `calc(50% + ${jitterX}px)`;
      wrap.style.top = `calc(44% + ${jitterY}px)`;
      wrap.innerHTML = `<span class="pop-emoji-pure">${meta.icon}</span>`;
      this.floatLayer.appendChild(wrap);
      setTimeout(() => wrap.remove(), 1320);

      // Subtle playful sparkle dots around the borderless emoji
      const cx = this.w * 0.5 + jitterX;
      const cy = this.h * 0.44 + jitterY;
      const cols = [meta.color, "#FFE270", "#7CE8FF", "#FF8EC7"];
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
        const sp = 3.8 + Math.random() * 5.2;
        this.particles.push({
          x: cx, y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          g: 0.08,
          drag: 0.94,
          size: 2.6 + Math.random() * 2.8,
          alpha: 0.95,
          decay: 0.032 + Math.random() * 0.012,
          color: cols[i % cols.length]
        });
      }
      this.startLoop();
    }
    // Fullscreen Firework Salvo, Supernova Bomb, Meteor Shower, or Champagne Fountain!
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
      } else if (kind === "meteor") {
        const cols = ["#7CE8FF", "#FFFFFF", "#C3B8FF", "#D4F872"];
        for (let m = 0; m < 10; m++) {
          setTimeout(() => {
            sound.chime();
            const startX = this.w * (0.15 + Math.random() * 0.85);
            const startY = this.h * (0.04 + Math.random() * 0.28);
            for (let t = 0; t < 18; t++) {
              this.particles.push({
                x: startX + t * 4,
                y: startY - t * 3,
                vx: -5.5 - Math.random() * 2.5,
                vy: 5.0 + Math.random() * 2.4,
                g: 0.02,
                drag: 0.985,
                size: Math.max(1.4, 4.4 - t * 0.18),
                alpha: 1 - t * 0.04,
                decay: 0.018,
                color: cols[m % cols.length]
              });
            }
            this.startLoop();
          }, m * 95);
        }
      } else if (kind === "champagne") {
        sound.popBoing();
        sound.chime();
        const cols = ["#FFE270", "#F6C86E", "#FF7EB6", "#7CF29C", "#7CE8FF", "#FFFFFF"];
        for (let wave = 0; wave < 3; wave++) {
          setTimeout(() => {
            const cx = this.w * 0.5;
            const cy = this.h * 0.76;
            for (let i = 0; i < 55; i++) {
              const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.15;
              const sp = 7 + Math.random() * 10;
              this.particles.push({
                x: cx + (Math.random() - 0.5) * 30,
                y: cy,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                g: 0.18,
                drag: 0.975,
                size: 2.8 + Math.random() * 3.5,
                alpha: 1,
                decay: 0.012 + Math.random() * 0.008,
                color: cols[i % cols.length]
              });
            }
            this.startLoop();
          }, wave * 170);
        }
      } else {
        const palette = [
          ["#FFE270", "#FF9A5A", "#FFF6CC"],
          ["#FF7EB6", "#7CE8FF", "#E4C7FF"],
          ["#D4F872", "#7CF29C", "#7CE8FF"],
          ["#FF9A5A", "#FF5D9E", "#FFE270"],
          ["#7CE8FF", "#C3B8FF", "#FFFFFF"]
        ];
        const coords = [[0.24, 0.20], [0.74, 0.28], [0.48, 0.48], [0.26, 0.68], [0.72, 0.62]];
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
      const m = mode || REACTION_CATALOG[kind]?.mode || "pop";
      if (m === "fullscreen" || kind === "firework" || kind === "bomb" || kind === "meteor" || kind === "champagne") {
        this.triggerFullScreen(kind);
      } else {
        this.spawnPopZoom(kind);
      }
    }
    clear() {
      this.particles = [];
      this.rings = [];
      this.running = false;
      if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
      if (dom.floatLayer) dom.floatLayer.innerHTML = "";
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
  // SCALABLE ORBITING STAR GRAPH (Top-10 Large Avatars + 11+ Rotating Star Dots)
  // =========================================================================
  class SocialForceGraph {
    constructor(canvas, onSelectPeer) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onSelectPeer = onSelectPeer;
      this.nodes = new Map(); // uid -> node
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
      const cy = (this.h || 380) * 0.44;
      const maxOrbit = Math.min(cx, cy) * 0.86;

      // Sort strictly by weighted gravitational distance (closest / highest weight first!)
      const sorted = [...peers].sort((a, b) => (a.distance ?? 0.5) - (b.distance ?? 0.5));

      const validIds = new Set(sorted.map((p) => p.uid));
      for (const id of this.nodes.keys()) {
        if (!validIds.has(id)) this.nodes.delete(id);
      }

      sorted.forEach((p, idx) => {
        const isHero = idx < 10; // Top 10 closest peers = Large Avatar; 11+ = Rotating Star Dot!
        // Stagger Top-10 Heroes into 2 spacious concentric rings (Inner Top-4 vs Mid 5-10) so 10 avatars never crowd!
        const heroR = idx < 4
          ? maxOrbit * (0.46 + idx * 0.03)
          : maxOrbit * (0.72 + ((idx - 4) % 3) * 0.045);
        const dotRingR = maxOrbit * (0.94 + ((idx - 10) % 2) * 0.06);
        const targetR = isHero ? heroR : dotRingR;

        let node = this.nodes.get(p.uid);
        if (!node) {
          const angle = isHero
            ? (idx < 4 ? (idx / 4) * Math.PI * 2 + 0.3 : ((idx - 4) / 6) * Math.PI * 2 + 0.8)
            : ((idx - 10) * 1.15) % (Math.PI * 2);
          node = {
            uid: p.uid,
            x: cx + Math.cos(angle) * targetR,
            y: cy + Math.sin(angle) * targetR,
            vx: 0,
            vy: 0,
            orbitAngle: angle,
            orbitSpeed: (idx % 2 === 0 ? 1 : -1) * (0.0032 + (idx % 5) * 0.0007),
            swimSeed: idx * 1.73 + Math.random() * 2,
            r: isHero ? 19 : 5.5
          };
          this.nodes.set(p.uid, node);
        }
        node.peer = p;
        node.rank = idx;
        node.isHero = isHero;
        node.r = isHero ? 19 : 5.5;
        node.targetR = targetR;
      });

      if (sorted.length > 0) {
        if (!this.selectedUid || !this.nodes.has(this.selectedUid)) {
          this.selectedUid = sorted[0].uid;
          this.onSelectPeer(sorted[0]);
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
        // Check Hero avatars first, then orbiting star dots (generous 14px touch target)
        const list = Array.from(this.nodes.values()).sort((a, b) => (a.isHero === b.isHero ? 0 : a.isHero ? -1 : 1));
        for (const node of list) {
          const hitR = node.isHero ? node.r + 9 : 14;
          if (Math.hypot(x - node.x, y - node.y) <= hitR) {
            this.selectedUid = node.uid;
            if (node.isHero) this.draggingNode = node;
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
        this.draggingNode.y = Math.max(30, Math.min(this.h - 74, y));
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
      const cy = this.nodes.size > 0 ? h * 0.42 : h * 0.48;
      this.phase += 0.022;

      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue("--accent").trim() || "#D4F872";
      const text1 = styles.getPropertyValue("--text-1").trim() || "#F5F5F7";
      const text2 = styles.getPropertyValue("--text-2").trim() || "#9898A4";
      const graphLine = styles.getPropertyValue("--graph-line").trim() || "rgba(212,248,114,0.34)";
      const graphRing = styles.getPropertyValue("--graph-ring").trim() || "rgba(255,255,255,0.06)";
      const surf2 = styles.getPropertyValue("--surface-2").trim() || "#22222C";

      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);

      // 1. Draw Clean Orbital Rings
      const maxR = Math.min(cx, cy) * 0.88;
      [0.36, 0.66, 0.94].forEach((ratio, idx) => {
        ctx.save();
        ctx.strokeStyle = graphRing;
        ctx.lineWidth = 1;
        ctx.setLineDash(idx === 2 ? [3, 5] : idx === 1 ? [4, 5] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * ratio, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      const heroes = [];
      const dots = [];
      for (const n of this.nodes.values()) {
        if (n.isHero) heroes.push(n);
        else dots.push(n);
      }

      // 2A. Step Swimming + Spring-Coulomb Physics for Top-10 Hero Avatars
      for (let i = 0; i < heroes.length; i++) {
        const n = heroes[i];
        if (n === this.draggingNode) continue;

        const swimWave = Math.sin(this.phase * 1.15 + n.swimSeed) * 6;
        const desiredR = n.targetR + swimWave;
        const dx = n.x - cx;
        const dy = n.y - cy;
        const distPx = Math.hypot(dx, dy) || 1;
        const radialErr = desiredR - distPx;
        n.vx += (dx / distPx) * radialErr * 0.045;
        n.vy += (dy / distPx) * radialErr * 0.045;

        // Gentle continuous orbital swimming motion (游动旋转)
        const swimSpeed = 0.068 + (10 - n.rank) * 0.004;
        n.vx += (-dy / distPx) * swimSpeed;
        n.vy += (dx / distPx) * swimSpeed;

        // Pairwise repulsion among Top-10 avatars + strong Center Self guard so no avatar covers "我"
        const minCenterSep = 68;
        if (distPx < minCenterSep) {
          const cPush = (minCenterSep - distPx) * 0.14;
          n.vx += (dx / distPx) * cPush;
          n.vy += (dy / distPx) * cPush;
        }
        for (let j = i + 1; j < heroes.length; j++) {
          const m = heroes[j];
          const rx = n.x - m.x;
          const ry = n.y - m.y;
          const d2 = rx * rx + ry * ry;
        const minSep = 74;
        if (d2 < minSep * minSep && d2 > 0.1) {
          const d = Math.sqrt(d2);
          const push = (minSep - d) * 0.14;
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
        n.x = Math.max(42, Math.min(w - 42, n.x + n.vx));
        n.y = Math.max(36, Math.min(h - 92, n.y + n.vy));
      }

      // 2B. Step Smooth Orbital Rotation for 11+ Star Dots
      for (const d of dots) {
        d.orbitAngle += d.orbitSpeed;
        const breathe = Math.sin(this.phase * 1.4 + d.swimSeed) * 4;
        const r = Math.min(Math.min(cx - 18, cy - 18), d.targetR + breathe);
        d.x = cx + Math.cos(d.orbitAngle) * r;
        d.y = cy + Math.sin(d.orbitAngle) * r;
      }

      // 3. Draw Weighted Tether Lines for Top-10 Heroes (+ Selected Star Dot if clicked!)
      for (const n of [...heroes, ...dots.filter((d) => d.uid === this.selectedUid)]) {
        const p = n.peer;
        const strength = Math.max(0.18, 1 - (p.distance || 0.5));
        const isSel = n.uid === this.selectedUid;

        ctx.save();
        ctx.strokeStyle = isSel ? accent : graphLine;
        ctx.lineWidth = isSel ? 2.4 : 0.9 + strength * 1.8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();

        const tPulse = (this.phase * (0.35 + strength * 0.35)) % 1;
        const px = cx + (n.x - cx) * tPulse;
        const py = cy + (n.y - cy) * tPulse;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px, py, isSel ? 3 : 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Draw Orbiting Star Dots (11+ Peers)
      for (const d of dots) {
        const isSel = d.uid === this.selectedUid;
        const twinkle = 0.55 + 0.45 * Math.sin(this.phase * 2.2 + d.swimSeed);
        ctx.save();
        ctx.globalAlpha = isSel ? 1 : twinkle;
        ctx.fillStyle = isSel ? accent : text2;
        ctx.beginPath();
        ctx.arc(d.x, d.y, isSel ? 8 : d.r, 0, Math.PI * 2);
        ctx.fill();

        if (isSel) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = "600 11px -apple-system, PingFang SC, sans-serif";
          ctx.fillStyle = text1;
          ctx.textAlign = "center";
          ctx.fillText(d.peer.alias, d.x, d.y - 15);
        }
        ctx.restore();
      }

      // 5. Draw Center Self Node ("我")
      const pulseR = 26 + Math.sin(this.phase * 1.4) * 2.5;
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.15;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR + 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this.drawAvatarCircle(cx, cy, 24, this.me?.avatar, accent, 2.6);
      ctx.save();
      ctx.font = "600 11.5px -apple-system, PingFang SC, sans-serif";
      ctx.fillStyle = text1;
      ctx.textAlign = "center";
      ctx.fillText(this.me?.alias || "我", cx, cy + 38);
      ctx.restore();

      if (heroes.length === 0 && dots.length === 0) {
        ctx.save();
        ctx.font = "500 12.5px -apple-system, PingFang SC, sans-serif";
        ctx.fillStyle = text2;
        ctx.textAlign = "center";
        ctx.fillText("分享链接，邀朋友进入星图", cx, cy + 72);
        ctx.restore();
      }

      // 6. Draw Top-10 Hero Avatar Nodes
      for (const n of heroes) {
        const p = n.peer;
        const isSel = n.uid === this.selectedUid;
        if (isSel) {
          ctx.save();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 5, this.phase * 0.5, this.phase * 0.5 + Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        this.drawAvatarCircle(n.x, n.y, n.r, p.avatar, isSel ? accent : surf2, isSel ? 2.5 : 1.6);

        ctx.save();
        ctx.font = "600 11.5px -apple-system, PingFang SC, sans-serif";
        ctx.fillStyle = text1;
        ctx.textAlign = "center";
        const distBadge = p.geoText ? ` · ${p.geoText}` : "";
        const labelY = n.y < cy - 8 ? n.y - n.r - 9 : n.y + n.r + 14;
        ctx.fillText(`${p.alias}${distBadge}`, n.x, labelY);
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
  // MINIMAL ZERO-DEPENDENCY MQTT 3.1.1 OVER WSS CLIENT (Unlimited Custom Avatars!)
  // =========================================================================
  class MiniMqttWss {
    constructor(url, clientId, onMsg, onOpen) {
      this.url = url;
      this.clientId = clientId;
      this.onMsg = onMsg;
      this.onOpen = onOpen;
      this.ws = null;
      this.connected = false;
      this.subs = new Set();
      this.queue = [];
      this.buf = new Uint8Array(0);
      this.pingTimer = null;
      this.pktId = 1;
      this.closed = false;
      this.connect();
    }
    encStr(s) {
      const b = new TextEncoder().encode(s);
      const out = new Uint8Array(2 + b.length);
      out[0] = (b.length >> 8) & 0xff;
      out[1] = b.length & 0xff;
      out.set(b, 2);
      return out;
    }
    encLen(len) {
      const out = [];
      do {
        let d = len % 128;
        len = Math.floor(len / 128);
        if (len > 0) d |= 128;
        out.push(d);
      } while (len > 0);
      return new Uint8Array(out);
    }
    pack(typeFlags, body) {
      const rem = this.encLen(body.length);
      const pkt = new Uint8Array(1 + rem.length + body.length);
      pkt[0] = typeFlags;
      pkt.set(rem, 1);
      pkt.set(body, 1 + rem.length);
      return pkt;
    }
    concat(...arrs) {
      const total = arrs.reduce((s, a) => s + a.length, 0);
      const out = new Uint8Array(total);
      let off = 0;
      for (const a of arrs) { out.set(a, off); off += a.length; }
      return out;
    }
    connect() {
      if (this.closed) return;
      try {
        const ws = new WebSocket(this.url, "mqtt");
        ws.binaryType = "arraybuffer";
        this.ws = ws;
        ws.onopen = () => {
          // MQTT 3.1.1 CONNECT packet (Clean Session = 0x02, KeepAlive = 30s)
          const vh = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x1e]);
          const pl = this.encStr(this.clientId);
          ws.send(this.pack(0x10, this.concat(vh, pl)));
        };
        ws.onmessage = (ev) => {
          const chunk = new Uint8Array(ev.data);
          this.buf = this.concat(this.buf, chunk);
          this.drainPackets();
        };
        ws.onclose = () => {
          this.connected = false;
          clearInterval(this.pingTimer);
          if (!this.closed) setTimeout(() => this.connect(), 2000);
        };
        ws.onerror = () => {};
      } catch (_) {}
    }
    drainPackets() {
      while (this.buf.length >= 2) {
        let mul = 1, val = 0, idx = 1, byte = 0;
        do {
          if (idx >= this.buf.length) return; // wait for more bytes
          byte = this.buf[idx++];
          val += (byte & 127) * mul;
          mul *= 128;
        } while ((byte & 128) !== 0);
        const totalLen = idx + val;
        if (this.buf.length < totalLen) return;

        const header = this.buf[0];
        const type = header >> 4;
        const body = this.buf.slice(idx, totalLen);
        this.buf = this.buf.slice(totalLen);

        if (type === 2) {
          // CONNACK
          this.connected = true;
          for (const t of this.subs) this.sendSub(t);
          while (this.queue.length) {
            const [t, p] = this.queue.shift();
            this.sendPub(t, p);
          }
          clearInterval(this.pingTimer);
          this.pingTimer = setInterval(() => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
              this.ws.send(new Uint8Array([0xc0, 0x00]));
            }
          }, 22000);
          if (this.onOpen) this.onOpen();
        } else if (type === 3) {
          // PUBLISH
          const qos = (header >> 1) & 0x03;
          const tLen = (body[0] << 8) | body[1];
          const topic = new TextDecoder().decode(body.slice(2, 2 + tLen));
          const pStart = 2 + tLen + (qos > 0 ? 2 : 0);
          const text = new TextDecoder().decode(body.slice(pStart));
          if (this.onMsg) this.onMsg(topic, text);
        }
      }
    }
    subscribe(topic) {
      this.subs.add(topic);
      if (this.connected) this.sendSub(topic);
    }
    unsubscribe(topic) {
      this.subs.delete(topic);
      if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      const id = (this.pktId++ & 0x7fff) || 1;
      const idBytes = new Uint8Array([(id >> 8) & 0xff, id & 0xff]);
      this.ws.send(this.pack(0xa2, this.concat(idBytes, this.encStr(topic))));
    }
    sendSub(topic) {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      const id = (this.pktId++ & 0x7fff) || 1;
      const idBytes = new Uint8Array([(id >> 8) & 0xff, id & 0xff]);
      this.ws.send(this.pack(0x82, this.concat(idBytes, this.encStr(topic), new Uint8Array([0x00]))));
    }
    publish(topic, objStr) {
      if (this.connected && this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.sendPub(topic, objStr);
      } else {
        if (this.queue.length < 30) this.queue.push([topic, objStr]);
      }
    }
    sendPub(topic, objStr) {
      const tBytes = this.encStr(topic);
      const pBytes = new TextEncoder().encode(objStr);
      this.ws.send(this.pack(0x30, this.concat(tBytes, pBytes)));
    }
    destroy() {
      this.closed = true;
      clearInterval(this.pingTimer);
      try { this.ws?.close(); } catch (_) {}
    }
  }

  // =========================================================================
  // STATE & PERSISTENCE (Auto GPS Coordinates + Theme + Capsules + Favorites)
  // =========================================================================
  const simpZh = (s) => (Engine && typeof Engine.toSimplifiedZh === "function" ? Engine.toSimplifiedZh(String(s || "")) : String(s || ""));

  function loadSavedTags() {
    try {
      const t = JSON.parse(localStorage.getItem(storePrefix + "tags") || "null");
      if (Array.isArray(t) && t.length) return t.map((x) => simpZh(x)).slice(0, 10);
    } catch (_) {}
    return ["INFP", "落日飞车", "绝命毒师", "塞尔达", "羽毛球"];
  }

  function loadSavedFavorites() {
    try {
      const favs = JSON.parse(localStorage.getItem(storePrefix + "favorites") || "[]");
      if (Array.isArray(favs)) {
        return favs.map((f) => ({
          ...f,
          peerAlias: simpZh(f.peerAlias || "常聊伙伴"),
          peerLoc: simpZh(f.peerLoc || ""),
          peerTags: Array.isArray(f.peerTags) ? f.peerTags.map((t) => simpZh(t)) : []
        }));
      }
    } catch (_) {}
    return [];
  }

  function saveFavorites() {
    try {
      localStorage.setItem(storePrefix + "favorites", JSON.stringify((state.favorites || []).slice(0, 40)));
    } catch (_) {}
  }

  function loadSavedNum(key) {
    const raw = localStorage.getItem(storePrefix + key);
    if (raw === null || raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  const state = {
    mode: "detecting",
    ws: null,
    theme: localStorage.getItem(storePrefix + "theme") || "obsidian",
    lobbyMode: localStorage.getItem(storePrefix + "lobby_mode") || "graph",
    prefChatMode: localStorage.getItem(storePrefix + "pref_chat_mode") || "boop",
    roomChatMode: localStorage.getItem(storePrefix + "pref_chat_mode") || "boop",
    chatHistory: [],
    peerUid: "",
    peerLoc: "",
    uid: localStorage.getItem(storePrefix + "uid") || "",
    authToken: localStorage.getItem(storePrefix + "token") || "",
    alias: simpZh(localStorage.getItem(storePrefix + "alias") || ""),
    gender: simpZh(localStorage.getItem(storePrefix + "gender") || "男生"),
    province: simpZh(localStorage.getItem(storePrefix + "province") || ""),
    city: simpZh(localStorage.getItem(storePrefix + "city") || ""),
    lat: loadSavedNum("lat"),
    lng: loadSavedNum("lng"),
    locLabel: simpZh(localStorage.getItem(storePrefix + "loc_label") || ""),
    locSource: localStorage.getItem(storePrefix + "loc_source") || "",
    avatar: localStorage.getItem(storePrefix + "avatar") || "av_cat",
    tags: loadSavedTags(),
    activeObDim: "persona",
    activeEditDim: "persona",
    filterTag: "",
    matching: false,
    spotlightIdx: 0,
    spotlightUid: "",
    onlineTotal: 1,
    peers: [],
    bonds: [],
    favorites: loadSavedFavorites(),
    activeCallId: null,
    activeCallPeer: null,
    roomCode: "",
    seat: "A",
    peerOnline: false,
    peerAlias: "",
    peerAvatar: "av_astro",
    peerTags: [],
    soloAiPeer: false,
    duetMode: false,
    posterStyleIdx: 0,
    aiMyConsent: false,
    aiMutualActive: false,
    aiSessionId: 0,
    aiStartedAt: 0,
    aiTimerHandle: null,
    aiSkill: localStorage.getItem(storePrefix + "ai_skill") || "standup",
    qwenProvider: localStorage.getItem(storePrefix + "qwen_provider") || "auto",
    qwenApiKey: localStorage.getItem(storePrefix + "qwen_api_key") || "",
    qwenEngineLabel: "千问灵魂伴聊",
    mood: "normal",
    composing: false,
    imeText: "",
    lastVal: "",
    hesitateTimer: null,
    pendingRoomUrl: (qs.get("room") || "").trim().toUpperCase(),
    shareUrl: location.origin + location.pathname,
    mqttBrokers: [],
    seenMsgIds: new Set(),
    cloudPeersMap: new Map(),
    cloudHeartbeat: null,
    cloudRoomHeartbeat: null,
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
    obLocBtn: $("ob-loc-btn"),
    obLocText: $("ob-loc-text"),
    obAvatarPreview: $("ob-avatar-preview"),
    obAvatarFile: $("ob-avatar-file"),
    obAvatarStrip: $("ob-avatar-strip"),
    obAlias: $("ob-alias"),
    obGenderGroup: $("ob-gender-group"),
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
    savedSectionCap: $("saved-section-cap"),
    savedList: $("saved-list"),
    btnTabFav: $("btn-tab-fav"),
    btnQuickMatch: $("btn-quick-match"),
    matchLabel: $("match-label"),
    btnLobbyAiSolo: $("btn-lobby-ai-solo"),
    btnOpenRoomSheet: $("btn-open-room-sheet"),
    // Room
    btnLeave: $("btn-leave"),
    peerAvatarHead: $("peer-avatar-head"),
    peerDot: $("peer-dot"),
    peerName: $("peer-name"),
    roomBadge: $("room-code-badge"),
    btnKeep: $("btn-keep"),
    roomTopicBar: $("room-topic-bar"),
    topicPill: $("topic-pill"),
    btnCloseTopic: $("btn-close-topic"),
    honkStage: $("honk-stage"),
    peerBubble: $("peer-bubble"),
    aiPeerBadge: $("ai-peer-badge"),
    ghostLine: $("ghost-line"),
    peerWordsWrap: $("peer-words-wrap"),
    peerWords: $("peer-words"),
    peerIme: $("peer-ime"),
    peerCaret: $("peer-caret"),
    peerStateTag: $("peer-state-tag"),
    duetInputRow: $("duet-input-row"),
    duetInput: $("duet-input"),
    btnDuetFlip: $("btn-duet-flip"),
    chatStreamBox: $("chat-stream-box"),
    chatStreamCount: $("chat-stream-count"),
    btnClearHistory: $("btn-clear-history"),
    chatHistoryList: $("chat-history-list"),
    chatLivePreview: $("chat-live-preview"),
    chatLiveAvatar: $("chat-live-avatar"),
    chatLiveWords: $("chat-live-words"),
    chatLiveIme: $("chat-live-ime"),
    btnTopic: $("btn-topic"),
    btnAi: $("btn-ai"),
    btnDuet: $("btn-duet"),
    btnNudge: $("btn-nudge"),
    btnPoster: $("btn-poster"),
    reactionTray: $("reaction-tray"),
    btnMoreEmoji: $("btn-more-emoji"),
    emojiDrawer: $("emoji-drawer"),
    aiSkillBar: $("ai-skill-bar"),
    textarea: $("live-textarea"),
    btnClear: $("btn-clear"),
    btnFlip: $("btn-flip"),
    selfHint: $("self-hint"),
    // Edit Sheet
    meModal: $("me-modal"),
    editLocBtn: $("edit-loc-btn"),
    editLocText: $("edit-loc-text"),
    editAvatarPreview: $("edit-avatar-preview"),
    editAvatarFile: $("edit-avatar-file"),
    editAvatarStrip: $("edit-avatar-strip"),
    editAlias: $("edit-alias"),
    editGenderGroup: $("edit-gender-group"),
    editSelCount: $("edit-sel-count"),
    editSelectedPills: $("edit-selected-pills"),
    editDimTabs: $("edit-dim-tabs"),
    editDimPool: $("edit-dim-pool"),
    editQwenProvider: $("edit-qwen-provider"),
    editQwenKey: $("edit-qwen-key"),
    qwenStatusBadge: $("qwen-status-badge"),
    btnSaveMe: $("btn-save-me"),
    btnWipeLocal: $("btn-wipe-local"),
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
    posterModal: $("poster-modal"),
    posterCanvas: $("poster-canvas"),
    btnClosePoster: $("btn-close-poster"),
    btnSavePoster: $("btn-save-poster"),
    btnCopyQuote: $("btn-copy-quote"),
    btnRerenderPoster: $("btn-rerender-poster"),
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
    toastTimer = setTimeout(() => dom.toast.classList.add("hidden"), 2400);
  }

  function showView(v) {
    [dom.vOnboard, dom.vLobby, dom.vLive].forEach((x) => x.classList.remove("active"));
    v.classList.add("active");
    if (v === dom.vLobby && state.lobbyMode === "graph") {
      setTimeout(() => forceGraph.resize(), 40);
    }
  }

  // =========================================================================
  // REAL GPS + IP FALLBACK + CHINESE REVERSE GEOCODING (Zero Manual Dropdowns!)
  // =========================================================================
  function cleanZhPlace(str) {
    return simpZh(String(str || ""))
      .replace(/(维吾尔自治区|回族自治区|壮族自治区|自治区|特别行政区|省|市)$/u, "")
      .trim();
  }

  function updateLocationBadges() {
    state.locLabel = simpZh(state.locLabel);
    const label = state.locLabel || "零定位·星球漫游";
    if (dom.obLocText) dom.obLocText.textContent = label;
    if (dom.editLocText) dom.editLocText.textContent = label;
    if (dom.myLocBadge) {
      dom.myLocBadge.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>${esc(label)}</span>`;
    }
  }

  async function reverseGeocodeZh(lat, lng) {
    try {
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=zh-cn`);
      if (!r.ok) return "";
      const d = await r.json();
      const city = cleanZhPlace(d.city || d.principalSubdivision || "");
      const district = simpZh(String(d.locality || "").trim());
      if (city && district && district !== city && !district.includes(city)) {
        return simpZh(`${city}·${district}`);
      }
      return simpZh(city || district || "");
    } catch (_) {
      return "";
    }
  }

  async function fetchIpCoordsFallback() {
    // Try ipwho.is first, then get.geojs.io
    try {
      const r1 = await fetch("https://ipwho.is/");
      if (r1.ok) {
        const d1 = await r1.json();
        if (d1 && d1.success !== false && typeof d1.latitude === "number" && typeof d1.longitude === "number") {
          return { lat: d1.latitude, lng: d1.longitude };
        }
      }
    } catch (_) {}
    try {
      const r2 = await fetch("https://get.geojs.io/v1/ip/geo.json");
      if (r2.ok) {
        const d2 = await r2.json();
        const lat = Number(d2.latitude);
        const lng = Number(d2.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          return { lat, lng };
        }
      }
    } catch (_) {}
    return null;
  }

  async function acquireRealLocation(manualTrigger = false) {
    if (manualTrigger) {
      if (dom.obLocText) dom.obLocText.textContent = "定位中...";
      if (dom.editLocText) dom.editLocText.textContent = "定位中...";
    }

    let coords = null;
    let source = "ip";

    // 1. Prefer Browser High-Accuracy Hardware GPS / Wi-Fi Triangulation (Exact 10m-100m!)
    if ("geolocation" in navigator) {
      coords = await new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 5500, maximumAge: manualTrigger ? 0 : 180000 }
        );
      });
      if (coords) source = "gps";
    }

    // 2. Desktop / Permission-Denied Seamless IP Geolocation Fallback
    if (!coords) {
      coords = await fetchIpCoordsFallback();
    }

    if (!coords) {
      if (!state.locLabel) state.locLabel = "地球漫游";
      updateLocationBadges();
      if (manualTrigger) toast("浏览器暂未授权精准定位，已保持当前位置");
      return;
    }

    state.lat = Number(coords.lat.toFixed(6));
    state.lng = Number(coords.lng.toFixed(6));
    state.locSource = source;

    const zhName = await reverseGeocodeZh(state.lat, state.lng);
    state.locLabel = zhName || "已定位";
    state.city = zhName.split("·")[0] || state.city || "";
    saveLocalProfile();
    updateLocationBadges();

    // Sync updated real coordinates to live lobby immediately if already logged in
    if (state.alias) {
      if (state.mode === "ws") {
        wsSend({
          type: "register_profile",
          uid: state.uid || undefined,
          authToken: state.authToken || undefined,
          alias: state.alias,
          gender: state.gender,
          province: state.province,
          city: state.city,
          lat: state.lat,
          lng: state.lng,
          locLabel: state.locLabel,
          avatar: state.avatar,
          tags: state.tags
        });
      } else if (state.mode === "cloud") {
        announceCloudPresence();
        refreshCloudLobbySnapshot();
      }
    }
    if (manualTrigger) toast(`已刷新真实定位：${state.locLabel}`);
  }

  [dom.obLocBtn, dom.editLocBtn, dom.myLocBadge].forEach((btn) => {
    if (btn) btn.addEventListener("click", () => acquireRealLocation(true));
  });
  updateLocationBadges();
  // Privacy-First v8.6: Zero silent geolocation or external IP lookups on boot!
  // Coordinates are requested ONLY when the user explicitly taps the location shield chip.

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
  // AVATAR PICKER + COMPACT CUSTOM IMAGE UPLOAD (Crisp 80x80 <= 2.4KB Base64!)
  // =========================================================================
  function renderAvatarStrip(stripEl, previewEl) {
    previewEl.src = Engine.resolveAvatarUrl(state.avatar);
    stripEl.innerHTML = Engine.PRESET_AVATARS.map((a) => `
      <button type="button" class="avatar-preset-item ${state.avatar === a.id ? "active" : ""}" data-avatar-id="${a.id}" title="${a.label}">
        <img src="${a.dataUrl}" alt="${a.label}" />
      </button>
    `).join("");
  }

  function compressDataUrlCompact(srcUrl, cb) {
    const img = new Image();
    img.onload = () => {
      const size = 80;
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      let out = c.toDataURL("image/webp", 0.68);
      if (!out.startsWith("data:image/webp") || out.length > 2600) {
        out = c.toDataURL("image/jpeg", 0.66);
      }
      if (out.length > 2800) {
        out = c.toDataURL("image/jpeg", 0.52);
      }
      cb(out);
    };
    img.src = srcUrl;
  }

  function compressUploadedAvatar(file, cb) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => compressDataUrlCompact(reader.result, cb);
    reader.readAsDataURL(file);
  }

  // Auto-upgrade any legacy oversized >3.2KB custom avatar stored in localStorage from v7.0!
  if (state.avatar && state.avatar.startsWith("data:image/") && state.avatar.length > 3000) {
    compressDataUrlCompact(state.avatar, (compactUrl) => {
      state.avatar = compactUrl;
      localStorage.setItem(storePrefix + "avatar", compactUrl);
      renderAvatarStrip(dom.obAvatarStrip, dom.obAvatarPreview);
      if (dom.lobbyMyAvatar) dom.lobbyMyAvatar.src = compactUrl;
    });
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
        toast("头像已上传");
      });
    });
  }

  // =========================================================================
  // 8-DIMENSION CAPSULE DRAWER (Distinct Underlined Tabs vs Tactile Capsules)
  // =========================================================================
  function renderDimensionBuilder({ countEl, selectedEl, tabsEl, poolEl, activeDimKey }) {
    const activeDim = state[activeDimKey];
    const weights = Engine.getCapsuleWeights(state.tags);
    countEl.textContent = `${state.tags.length} / 10`;

    selectedEl.innerHTML = state.tags.map((t, idx) => `
      <button type="button" class="pill selected" style="height:28px;padding:0 10px;font-size:12px;" data-remove-tag="${esc(t)}">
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
          <input type="text" maxlength="10" placeholder="输入小众爱好、歌手或性格词..." style="width:100%;" data-custom-tag-inp />
          <button type="button" data-custom-tag-btn>+</button>
        </div>
      `;
    } else {
      const cat = Engine.CAPSULE_CATEGORIES.find((c) => c.id === activeDim) || Engine.CAPSULE_CATEGORIES[0];
      poolEl.innerHTML = cat.tags.map((t) => {
        const idx = state.tags.indexOf(t);
        const on = idx !== -1;
        return `
          <button type="button" class="pill ${on ? "selected" : ""}" data-toggle-tag="${esc(t)}">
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
      if (state.tags.length <= 2) { toast("至少保留 2 个标签"); return; }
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
          if (state.tags.length >= 10) { toast("最多选 10 个标签"); return; }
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
    const locArea = peer.locLabel || peer.city || "";
    const distReal = peer.geoText || (typeof peer.geoKm === "number" ? Engine.formatPhysicalDistance(peer.geoKm) : "");
    const shared = (peer.sharedTags && peer.sharedTags.length ? peer.sharedTags : (peer.tags || [])).slice(0, 3);
    const btnText = state.prefChatMode === "chat" ? "畅聊" : "噗噗";

    dom.graphSelectedCard.classList.remove("hidden");
    dom.graphSelectedCard.innerHTML = `
      <div class="person-left">
        <img class="avatar-sm" src="${Engine.resolveAvatarUrl(peer.avatar)}" alt="" />
        <div style="min-width:0;">
          <div class="person-head" style="flex-wrap:wrap;gap:6px;">
            <span class="person-name">${esc(peer.alias)}</span>
            ${peer.gender && peer.gender !== "保密" ? `<span class="person-loc">${esc(peer.gender)}</span>` : ""}
            <span class="match-score-pill">${peer.resonanceScore || 85}%${distReal ? ` · 相距 ${esc(distReal)}` : ""}</span>
          </div>
          <div style="font-size:11px;color:var(--text-2);margin-top:3px;">
            ${[locArea, shared.map((t) => "#" + t).join(" ")].filter(Boolean).join(" · ")}
          </div>
        </div>
      </div>
      <button type="button" class="btn-boop" data-call-uid="${esc(peer.uid)}">
        ${btnText}
      </button>
    `;
  });

  // =========================================================================
  // DUAL CHAT MODE ENGINE (噗噗瞬时翻篇 ⇄ 畅聊留痕 + 历史记录持久化)
  // =========================================================================
  function getHistoryStoreKey(code) {
    return `${storePrefix}hist_${String(code || "").toUpperCase()}`;
  }

  function loadLocalRoomHistory(code) {
    if (!code) return [];
    try {
      const arr = JSON.parse(localStorage.getItem(getHistoryStoreKey(code)) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalRoomHistory(code, items) {
    if (!code) return;
    try {
      localStorage.setItem(getHistoryStoreKey(code), JSON.stringify(items || []));
    } catch (_) {}
  }

  function mergeRoomHistory(incomingList) {
    if (!Array.isArray(incomingList) || incomingList.length === 0) return;
    const byKey = new Map();
    for (const item of [...state.chatHistory, ...incomingList]) {
      if (!item || !item.text) continue;
      const key = item.id || `${item.uid || item.seat || item.alias}_${item.at || 0}_${item.text}`;
      byKey.set(key, item);
    }
    state.chatHistory = Array.from(byKey.values())
      .sort((a, b) => (a.at || 0) - (b.at || 0));
    saveLocalRoomHistory(state.roomCode, state.chatHistory);
    renderChatHistory();
  }

  function appendChatHistoryItem(item) {
    if (!item || !item.text) return;
    const msgObj = {
      id: item.id || `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      seat: item.seat || "",
      uid: item.uid || "",
      alias: item.alias || "伙伴",
      avatar: item.avatar || "",
      mood: item.mood || "normal",
      source: item.source || "human",
      text: String(item.text),
      at: item.at || Date.now()
    };
    const dup = state.chatHistory.some((x) => x.id === msgObj.id || (Math.abs((x.at || 0) - msgObj.at) < 1200 && x.text === msgObj.text && (x.uid ? x.uid === msgObj.uid : x.alias === msgObj.alias)));
    if (!dup) {
      state.chatHistory.push(msgObj);
      saveLocalRoomHistory(state.roomCode, state.chatHistory);
    }
    renderChatHistory();
  }

  function formatTimeHm(ts) {
    const d = new Date(ts || Date.now());
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function renderChatHistory() {
    if (!dom.chatHistoryList) return;
    if (dom.chatStreamCount) {
      dom.chatStreamCount.textContent = state.chatHistory.length > 0
        ? `畅聊记录 · ${state.chatHistory.length} 条消息`
        : "畅聊记录";
    }
    if (state.chatHistory.length === 0) {
      dom.chatHistoryList.innerHTML = `<div class="chat-empty-hint">开始畅聊吧</div>`;
      return;
    }
    dom.chatHistoryList.innerHTML = state.chatHistory.map((m) => {
      const isSelf = (m.uid && state.uid && m.uid === state.uid)
        || (m.alias && state.alias && m.alias === state.alias)
        || (!m.uid && !m.alias && m.seat && m.seat === state.seat);
      const avatarVal = isSelf ? state.avatar : (m.avatar || state.peerAvatar || "av_astro");
      const nameStr = isSelf ? (state.alias || "我") : (m.alias || state.peerAlias || "对方");
      const aiTag = m.source === "ai_twin" ? " · AI" : "";
      const cleanBubbleText = String(m.text || "").replace(/^(\[(?:千问|AI)[^\]]*\]\s*)+/, "");
      return `
        <div class="chat-msg-row ${isSelf ? "self" : "peer"}">
          <img class="avatar-xs" src="${Engine.resolveAvatarUrl(avatarVal)}" alt="" />
          <div class="chat-msg-col">
            <div class="chat-msg-meta">${esc(nameStr)}${aiTag} · ${formatTimeHm(m.at)}</div>
            <div class="chat-msg-bubble" data-mood="${esc(m.mood || "normal")}">${esc(cleanBubbleText)}</div>
          </div>
        </div>
      `;
    }).join("");
    dom.chatHistoryList.scrollTop = dom.chatHistoryList.scrollHeight;
  }

  function setTopicBanner(question) {
    if (!question) {
      if (dom.roomTopicBar) dom.roomTopicBar.classList.add("hidden");
      return;
    }
    dom.topicPill.textContent = question;
    if (dom.roomTopicBar) dom.roomTopicBar.classList.remove("hidden");
  }

  function setPrefChatMode(mode) {
    const m = mode === "chat" ? "chat" : "boop";
    state.prefChatMode = m;
    localStorage.setItem(storePrefix + "pref_chat_mode", m);
    document.querySelectorAll("[data-pref-chat-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.prefChatMode === m);
    });
    if (dom.matchLabel) {
      dom.matchLabel.textContent = "寻觅最契合";
    }
    renderLobby();
  }

  function applyRoomChatMode(mode, syncRemote = false) {
    const m = mode === "chat" ? "chat" : "boop";
    state.roomChatMode = m;
    if (dom.honkStage) dom.honkStage.dataset.chatMode = m;
    document.querySelectorAll("[data-room-chat-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.roomChatMode === m);
    });
    if (dom.peerBubble) dom.peerBubble.classList.toggle("hidden", m === "chat");
    if (dom.chatStreamBox) dom.chatStreamBox.classList.toggle("hidden", m !== "chat");
    if (dom.btnFlip) dom.btnFlip.textContent = m === "chat" ? "发送" : "翻篇";
    if (dom.textarea) {
      dom.textarea.placeholder = "开始畅聊吧";
    }
    if (!state.aiMutualActive && dom.selfHint) {
      dom.selfHint.textContent = `${dom.textarea.value.length} / 280`;
    }
    renderChatHistory();

    if (syncRemote && state.roomCode) {
      setPrefChatMode(m);
      if (state.mode === "ws") {
        wsSend({ type: "set_chat_mode", chatMode: m });
      } else {
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
          t: "chat_mode",
          chatMode: m,
          alias: state.alias
        });
      }
      toast(m === "chat" ? "已切换为「畅聊模式」· 保留对话记录" : "已切换为「噗噗模式」· 回车即翻篇");
    }
  }

  document.querySelectorAll("[data-pref-chat-mode]").forEach((b) => {
    b.addEventListener("click", () => {
      sound.tick(520);
      setPrefChatMode(b.dataset.prefChatMode);
      toast(b.dataset.prefChatMode === "chat" ? "默认偏好：畅聊留痕" : "默认偏好：噗噗翻篇");
    });
  });

  document.querySelectorAll("[data-room-chat-mode]").forEach((b) => {
    b.addEventListener("click", () => {
      sound.tick(540);
      applyRoomChatMode(b.dataset.roomChatMode, true);
    });
  });

  if (dom.btnCloseTopic) {
    dom.btnCloseTopic.addEventListener("click", () => {
      if (dom.roomTopicBar) dom.roomTopicBar.classList.add("hidden");
    });
  }

  if (dom.btnClearHistory) {
    dom.btnClearHistory.addEventListener("click", () => {
      state.chatHistory = [];
      saveLocalRoomHistory(state.roomCode, []);
      renderChatHistory();
      if (state.mode === "ws" && state.roomCode) {
        wsSend({ type: "clear_room_history" });
      } else if (state.roomCode) {
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "clear_hist", alias: state.alias });
      }
      toast("已清空本房间聊天记录");
    });
  }

  document.querySelectorAll("[data-pref-chat-mode]").forEach((b) => {
    b.classList.toggle("active", b.dataset.prefChatMode === state.prefChatMode);
  });
  if (dom.matchLabel) {
    dom.matchLabel.textContent = "寻觅最契合";
  }

  function setLobbyMode(mode) {
    const m = ["graph", "list", "fav"].includes(mode) ? mode : "graph";
    state.lobbyMode = m;
    localStorage.setItem(storePrefix + "lobby_mode", m);
    document.querySelectorAll("[data-lobby-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.lobbyMode === m);
    });
    dom.lobbyGraphWrap.classList.toggle("hidden", m !== "graph");
    dom.lobbyListWrap.classList.toggle("hidden", m === "graph");
    if (m === "graph") {
      setTimeout(() => {
        forceGraph.resize();
        renderLobby();
      }, 20);
    } else {
      renderLobby();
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
  // QWEN (通义千问) LOCAL + CLOUD + CONTEXTUAL MULTI-TURN ENGINE (GitHub Pages & Local)
  // =========================================================================
  const QWEN_ENDPOINTS = {
    ollama: {
      baseUrl: "http://127.0.0.1:11434/v1",
      model: "qwen2.5:7b",
      label: "本机千问 Ollama"
    },
    lmstudio: {
      baseUrl: "http://127.0.0.1:1234/v1",
      model: "qwen2.5-7b-instruct",
      label: "本机千问 LM Studio"
    },
    dashscope: {
      baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      model: "qwen-plus",
      label: "通义千问 Qwen-Plus"
    },
    siliconflow: {
      baseUrl: "https://api.siliconflow.cn/v1",
      model: "Qwen/Qwen2.5-7B-Instruct",
      label: "硅基千问 Qwen2.5"
    }
  };

  const AI_SOUL_SKILLS = {
    standup: {
      name: "🎤 脱口秀解压",
      promptHint: "用幽默自嘲、像朋友间开放麦脱口秀一样的口吻，吐槽生活或工作里的小荒诞，把情绪轻松抖出来，接地气又好笑，绝不端着。"
    },
    healing: {
      name: "🫂 情绪树洞",
      promptHint: "温柔高共情，像深夜懂你的知心老友，接住对方的疲惫、焦虑或心事，帮对方释放压力，不讲大道理，给足情绪价值。"
    },
    philosophy: {
      name: "🌌 心理与哲思",
      promptHint: "结合心理学或生活哲学，聊一些通透、有深度却不枯燥的人生小顿悟、自我和解与内心秩序，让人听完心里一下子豁达。"
    },
    worklife: {
      name: "☕ 职场与生活",
      promptHint: "像下班后一起喝一杯的朋友，聊聊打工人的精神状态、摸鱼哲学、对理想生活的向往，既有烟火气又有解压感。"
    },
    friendship: {
      name: "✨ 友情与正能量",
      promptHint: "真诚、温暖、充满生命力，聊人与人之间难得的同频、靠谱的友情和生活里微小却发光的快乐，给人满满的正能量。"
    }
  };

  function getActiveSkillMeta() {
    return AI_SOUL_SKILLS[state.aiSkill] || AI_SOUL_SKILLS.standup;
  }

  function setAiSkill(skillKey, syncRemote = false) {
    const k = AI_SOUL_SKILLS[skillKey] ? skillKey : "standup";
    state.aiSkill = k;
    localStorage.setItem(storePrefix + "ai_skill", k);
    document.querySelectorAll("[data-ai-skill]").forEach((b) => {
      b.classList.toggle("active", b.dataset.aiSkill === k);
    });
    if (syncRemote && state.roomCode) {
      if (state.mode === "ws") {
        wsSend({ type: "set_ai_skill", skill: k });
      } else {
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
          t: "ai_skill",
          skill: k,
          alias: state.alias
        });
      }
      toast(`已切换 AI 灵魂频道：${AI_SOUL_SKILLS[k].name}`);
    }
  }

  document.querySelectorAll("[data-ai-skill]").forEach((b) => {
    b.classList.toggle("active", b.dataset.aiSkill === state.aiSkill);
    b.addEventListener("click", () => {
      sound.tick(540);
      setAiSkill(b.dataset.aiSkill, true);
    });
  });

  function buildQwenMessages(turnIdx) {
    const myAlias = state.alias || "我";
    const peerAlias = state.peerAlias || "朋友";
    const skillMeta = getActiveSkillMeta();
    const topicText = dom.topicPill && dom.roomTopicBar && !dom.roomTopicBar.classList.contains("hidden")
      ? dom.topicPill.textContent
      : "";

    const sys = [
      `你是「${myAlias}」的灵魂伴聊分身，正在和好友「${peerAlias}」聊天。`,
      `当前聊天风格：【${skillMeta.name}】——${skillMeta.promptHint}`,
      `严格遵守：`,
      `1. 极简短句：每次只说 14～28 个中文字！像真人发消息一样简短、接地气、一针见血。`,
      `2. 严禁把用户的个人标签（如 INTJ、高共情等）放进句子里！严禁加引号「」或中括号[]！`,
      `3. 严禁和上面历史消息里的句子重复，顺着上一句话自然往下接梗或反问。`,
      topicText ? `4. 当前参考话题：${topicText}` : ""
    ].filter(Boolean).join("\n");

    const recent = (state.chatHistory || []).map((m) => ({
      role: (m.uid && m.uid === state.uid) || (m.alias && m.alias === myAlias) ? "assistant" : "user",
      content: String(m.text || "").replace(/^(\[[^\]]+\]\s*)+/, "")
    }));

    if (recent.length === 0) {
      recent.push({
        role: "user",
        content: `用【${skillMeta.name}】风格跟「${peerAlias}」说第一句接地气的短话（15～26字，不带任何标签词）。`
      });
    } else {
      recent.push({
        role: "user",
        content: `用【${skillMeta.name}】风格接上面这句话，15～26字口语短句，绝不重复前文，不带任何标签词。`
      });
    }

    return [{ role: "system", content: sys }, ...recent];
  }

  async function callQwenEndpoint({ baseUrl, apiKey, model, messages, timeoutMs = 4200 }) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const headers = { "Content-Type": "application/json" };
      if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;
      const res = await fetch(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model,
          messages,
          stream: false,
          max_tokens: 95,
          temperature: 0.88
        }),
        signal: ctrl.signal
      });
      if (!res.ok) return null;
      const data = await res.json();
      const raw = (data.choices?.[0]?.message?.content || "").trim().replace(/\s+/g, " ");
      if (!raw) return null;
      return raw.replace(/^(\[[^\]]+\]\s*)+/, "").replace(/^["'“”]+|["'“”]+$/g, "").slice(0, 120);
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function tryLocalOllamaQwen(messages) {
    for (const ep of [QWEN_ENDPOINTS.ollama, QWEN_ENDPOINTS.lmstudio]) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 900);
      try {
        const mRes = await fetch(`${ep.baseUrl}/models`, { signal: ctrl.signal });
        clearTimeout(t);
        if (mRes.ok) {
          const mJson = await mRes.json().catch(() => ({}));
          const list = Array.isArray(mJson.data) ? mJson.data : (Array.isArray(mJson.models) ? mJson.models : []);
          const qwenModel = list.find((x) => /qwen/i.test(x.id || x.name || ""))?.id
            || list[0]?.id
            || ep.model;
          const reply = await callQwenEndpoint({
            baseUrl: ep.baseUrl,
            apiKey: "",
            model: qwenModel,
            messages,
            timeoutMs: 5500
          });
          if (reply) {
            state.qwenEngineLabel = `${ep.label} (${qwenModel})`;
            return reply;
          }
        }
      } catch (_) {
        clearTimeout(t);
      }
    }
    return null;
  }

  function buildContextualQwenLocalLine(turnIdx, myAlias, peerAlias) {
    const skill = state.aiSkill || "standup";
    const recentTexts = new Set(
      (state.chatHistory || []).map((m) => String(m.text || "").trim())
    );

    const scriptsBySkill = {
      standup: [
        `我发现只要周一不照镜子，就不知道自己眼神有多慈祥哈哈，你今天忙不？`,
        `上班就像演没剧本的连续剧，全靠演技硬撑，你今天飙戏累不累？`,
        `刚才想早睡，结果手机死活拉着我的手不放，你也经常这样吧？`,
        `现在的精神状态就是：大事清醒，小事随缘，偶尔发疯最养生！`,
        `为什么周末像开了二倍速，工作日却像卡了PPT？太离谱了哈哈`,
        `要是明天突然白送一天带薪假，你第一件事是补觉还是出门浪？`,
        `当代人最大的自律，就是白天搬砖，晚上熬夜给自己做精神人工呼吸～`,
        `我宣布今晚谁也不聊工作，谁提KPI谁请喝奶茶！`,
        `以前总想当情绪稳定的大人，后来发现偶尔吐槽两句才最解压！`,
        `我每天的运动量：起床翻身、上班翻白眼、晚上翻手机哈哈`,
        `刚算了一卦，今晚咱俩聊天宜大笑、宜躺平、忌内耗！`,
        `说真的，人生苦短，遇到聊得来的人就得多贫两句，你平时笑点低吗？`,
        `只要我不跟自己较劲，焦虑就追不上我，你最近有啥好玩的事没？`,
        `有时候真想把闹钟捐给有需要的人，你早起困难户还是夜猫子？`,
        `生活已经够严肃了，咱们就负责把普通日子过成脱口秀现场！`,
        `你有没有那种明明很困，但舍不得结束今天的感觉？俗称报复性熬夜哈哈`,
        `成年人的快乐其实超简单：耳机一戴、宵夜一摆、跟合拍的人瞎聊！`,
        `如果快乐有开关，我觉得下班打卡那一秒绝对是总闸！`,
        `跟同频的人扯闲篇真的比喝冰美式还提神，你现在在干嘛呢？`,
        `我发现聪明人都有一个共同点：就是擅长在无聊的生活里自己找乐子～`
      ],
      healing: [
        `今天忙了一天辛苦啦，进到这儿就彻底卸下防备，咱们随便聊聊。`,
        `有时候觉得累，不一定是做错了什么，只是心里的电量刚好用完了。`,
        `今晚不用当坚强的大人，不想努力也没关系，歇会儿完全不丢人。`,
        `不管今天外面有多吵，这会儿只属于你自己，深呼吸放松一下～`,
        `能感觉到你平时很顾及别人感受，但也别忘了把温柔留一份给自己呀。`,
        `心情像天气一样，偶尔下场小雨很正常，我陪你等云散开。`,
        `最近有没有哪个瞬间觉得特别疲惫，想找个树洞倒一倒？我听着呢。`,
        `把今天不痛快的事都留在这儿翻篇，明天醒来又是轻装上阵的一天。`,
        `真正的休息不是刷一下午手机，而是心里不再为没发生的事焦虑。`,
        `如果给今天的心情打个分，不管是几分，你都已经做得很棒了。`,
        `累的时候就去吃顿热乎的、洗个热水澡，身体暖了心就跟着松下来了。`,
        `不用逼自己时刻充满干劲，允许自己偶尔慢半拍，才是最好的自愈。`,
        `你看，哪怕隔着屏幕，也有人在认真听你说话，今晚一定能睡个好觉。`,
        `生活不是考试，没有标准答案，怎么让自己舒服就怎么过。`,
        `愿你今晚放下所有待办事项，只管安心做个好梦 ✨`,
        `平时遇到烦心事，你是喜欢找朋友倾诉，还是自己安静待一会儿？`
      ],
      philosophy: [
        `人生不是用来赶进度的，而是用来体验的，慢一点反而看得清风景。`,
        `我越来越觉得，真正的松弛感，是把注意力从远方拉回眼前的当下。`,
        `当我们不再试图向所有人证明自己时，反而一下子获得了真正的自由。`,
        `人与人最舒服的关系，大概就是各自独立，却又能彼此照亮。`,
        `很多烦恼其实都是对未来的预支焦虑，活在当下这一秒最踏实。`,
        `叔本华说人要么庸俗要么孤独，其实两个清醒的灵魂碰杯就是第三种解法。`,
        `给生活做减法真的会上瘾，留住三两个懂你的朋友就足够丰盛了。`,
        `接纳自己的不完美，大概是成年人给自己最顶级的情绪自由。`,
        `世界越快，心越要慢。你平时有什么让自己瞬间安静下来的小习惯吗？`,
        `生命里最好的时刻，往往都是那些看似无所事事、却内心平静的瞬间。`,
        `不用羡慕别人的节奏，有人三分钟泡面，有人三小时煲汤，都各有滋味。`,
        `能在喧嚣里守住自己内心的一点秩序，就已经是很了不起的修行了。`,
        `有时候换个视角看问题，原本觉得过不去的坎，回头看全成了故事。`,
        `你觉得现在的自己，比两年前更接近理想中的状态了吗？`,
        `保持一点天真和好奇心，是对抗生活琐碎最酷的武器。`,
        `每一次真诚的对话，其实都是一场微型的精神旅行。`
      ],
      worklife: [
        `今天搬砖状态咋样？下班那一刻是不是感觉灵魂终于归位了哈哈`,
        `工作是做不完的，但生活是自己的，今晚打算怎么犒劳一下自己？`,
        `打工人最大的默契，就是白天认真搞钱，晚上认真享受生活！`,
        `每天应付完一堆工作消息，晚上能这样纯粹地跟朋友闲聊太治愈了。`,
        `你平时下班回家路上，是怎么快速把自己切换回生活模式的？`,
        `有时候真想暂停手头的一切，去个海边小城吹三天海风，你想去哪？`,
        `好的生活不是没有压力，而是忙完一天后，心里依然留着小期待。`,
        `职场里大家都戴着面具客套，还是这儿不用字斟句酌最轻松！`,
        `最近工作上有没有什么让你想吐槽、或者特别有成就感的小事？`,
        `不管明天有多少待办，今晚这几个小时百分之百属于你自己 ☕`,
        `如果现在不用考虑收入，你最想尝试的一份理想职业是什么？`,
        `忙里偷闲喝口热饮、聊两句闲天，这才是普通日子里的高光时刻。`,
        `我发现会休息的人往往更会生活，你周末一般是充电派还是出门派？`,
        `敬每一个认真生活又依然保留热爱的普通人，今天也超棒的！`
      ],
      friendship: [
        `茫茫人海能在这儿碰上聊几句，本身就是今天超有意思的缘分 ✨`,
        `好的友情就像一阵清爽的风，不用刻意找话题，待着就觉得很舒服。`,
        `生活里最开心的事，就是随便抛个梗，对面刚好有人能秒懂！`,
        `跟你聊天一点都不紧绷，特别像认识很久的老朋友在树洞夜谈。`,
        `真正难得的不是聊了多少话，而是每一句都不用设防、发自内心。`,
        `希望今晚这段小小的对话，能给你充上满满的好心情和正能量！`,
        `高山流水遇知音，放在今天其实就是刚好你也懂我的奇奇怪怪～`,
        `如果送一句最温暖的祝福给现在的自己，你最想对自己说什么？`,
        `愿咱们不管走多远，都能遇到接得住梗、也接得住情绪的好朋友。`,
        `随时可以敲键盘亲自接管深聊，或者就这么松弛地唠下去也很棒 🌟`,
        `人这辈子能遇到几个说话不累的朋友太重要了，今晚聊得超开心！`,
        `哪怕明天各自忙碌，今晚这份同频的快乐也是实打实攒下了！`
      ]
    };

    const list = scriptsBySkill[skill] || scriptsBySkill.standup;
    state.qwenEngineLabel = getActiveSkillMeta().name;

    // Pick a line that has NOT been used in recent chatHistory!
    const offset = (turnIdx * 3 + (state.seat === "B" ? 7 : 0)) % list.length;
    for (let i = 0; i < list.length; i++) {
      const candidate = list[(offset + i) % list.length];
      if (!recentTexts.has(candidate)) {
        return candidate;
      }
    }
    return list[turnIdx % list.length];
  }

  async function generateQwenTurnReply(turnIdx) {
    const messages = buildQwenMessages(turnIdx);
    const pref = state.qwenProvider || "auto";
    const key = (state.qwenApiKey || "").trim();

    // 1. Try Unified Product Server Gateway (`/api/ai/chat`) first — zero user config!
    try {
      const srvCtrl = new AbortController();
      const srvTimer = setTimeout(() => srvCtrl.abort(), 3600);
      const shared = (state.tags || []).filter((t) => (state.peerTags || []).includes(t));
      const topicText = dom.topicPill && dom.roomTopicBar && !dom.roomTopicBar.classList.contains("hidden")
        ? dom.topicPill.textContent
        : "";
      const srvRes = await fetch("./api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          speakerAlias: state.alias,
          speakerTags: state.tags,
          listenerAlias: state.peerAlias || "朋友",
          listenerTags: state.peerTags,
          sharedTags: shared,
          icebreaker: topicText,
          skill: state.aiSkill || "standup",
          recentSparks: state.chatHistory || [],
          turnIndex: turnIdx
        }),
        signal: srvCtrl.signal
      });
      clearTimeout(srvTimer);
      if (srvRes.ok) {
        const srvData = await srvRes.json();
        if (srvData && srvData.text) {
          state.qwenEngineLabel = getActiveSkillMeta().name;
          return String(srvData.text).replace(/^(\[[^\]]+\]\s*)+/, "");
        }
      }
    } catch (_) {}

    // 2. Try Zero-Key Public Cloud AI Relay (`text.pollinations.ai`) for pure GitHub Pages static mode!
    try {
      const pubCtrl = new AbortController();
      const pubTimer = setTimeout(() => pubCtrl.abort(), 3800);
      const skillMeta = getActiveSkillMeta();
      const recentTexts = new Set((state.chatHistory || []).slice(-20).map((m) => String(m.text || "").trim()));
      const lastPeer = [...(state.chatHistory || [])].reverse().find((m) => m.uid !== state.uid);
      const qPrompt = lastPeer?.text
        ? `用【${skillMeta.name}】（${skillMeta.promptHint}）接好友这句话：「${lastPeer.text.slice(0, 32)}」。只回一句15到26字的中文生活化口语短句，不带任何标签词，不加引号：`
        : `用【${skillMeta.name}】（${skillMeta.promptHint}）跟好友打个招呼。只回一句15到26字的中文生活化口语短句，不带任何标签词，不加引号：`;
      const seed = Math.floor(Math.random() * 1000000);
      const pubRes = await fetch(`https://text.pollinations.ai/${encodeURIComponent(qPrompt)}?model=openai&seed=${seed}`, {
        signal: pubCtrl.signal
      });
      clearTimeout(pubTimer);
      if (pubRes.ok) {
        const rawTxt = (await pubRes.text()).trim().replace(/\s+/g, " ");
        if (rawTxt && !rawTxt.includes("Free limit") && !rawTxt.startsWith("{")) {
          const clean = rawTxt.replace(/^(\[[^\]]+\]\s*)+/, "").replace(/^["'“”]+|["'“”]+$/g, "").slice(0, 48);
          if (clean && !recentTexts.has(clean)) {
            state.qwenEngineLabel = skillMeta.name;
            return clean;
          }
        }
      }
    } catch (_) {}

    // 3. Rich Contextual Built-in Qwen Persona Engine (100% Hosted inside GitHub Repo, Zero-Key, Unlimited Turns!)
    return buildContextualQwenLocalLine(
      turnIdx,
      state.alias,
      state.peerAlias || "朋友",
      state.tags,
      state.peerTags
    );
  }

  const AI_MAX_DURATION_MS = 10 * 60 * 1000;
  const AI_TIRED_MSG = "AI已经聊10分钟了，累了，主人你自己聊吧！";

  async function startCloudAiBotTurn(turnIdx, sessionId) {
    if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;
    if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
      stopCloudAiMode(AI_TIRED_MSG);
      return;
    }
    const activeSeat = turnIdx % 2 === 0 ? "A" : "B";
    if (state.seat !== activeSeat) return;

    dom.selfHint.textContent = "千问 AI 思考中 · 按任意键接管";
    const line = await generateQwenTurnReply(turnIdx);
    if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;
    if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
      stopCloudAiMode(AI_TIRED_MSG);
      return;
    }

    for (let i = 2; i <= line.length + 1; i += 2) {
      if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;
      if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
        stopCloudAiMode(AI_TIRED_MSG);
        return;
      }
      const slice = line.slice(0, i);
      dom.textarea.value = slice;
      dom.selfHint.textContent = `${state.qwenEngineLabel} 托管中 · 按任意键接管`;
      sound.tick(620);
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
        t: "key", source: "ai_twin", text: slice, composing: "", mood: "normal"
      });
      await new Promise((r) => setTimeout(r, 115));
    }

    await new Promise((r) => setTimeout(r, 950));
    if (!state.aiMutualActive || state.aiSessionId !== sessionId || !state.roomCode) return;
    if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
      stopCloudAiMode(AI_TIRED_MSG);
      return;
    }

    dom.textarea.value = "";
    dom.selfHint.textContent = `${state.qwenEngineLabel} 托管中 · 等待对方回复`;
    const aiMsgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    appendChatHistoryItem({
      id: aiMsgId,
      seat: state.seat,
      uid: state.uid,
      alias: state.alias,
      avatar: state.avatar,
      mood: "normal",
      source: "ai_twin",
      text: line,
      at: Date.now()
    });
    cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
      t: "flip", id: aiMsgId, uid: state.uid, alias: state.alias, avatar: state.avatar, source: "ai_twin", text: line, nextAiTurn: turnIdx + 1, sessionId
    });
  }

  function setAiUiActive(active) {
    state.aiMutualActive = active;
    if (active) {
      state.aiStartedAt = Date.now();
      if (state.aiTimerHandle) clearTimeout(state.aiTimerHandle);
      state.aiTimerHandle = setTimeout(() => {
        if (state.aiMutualActive || state.soloAiPeer) {
          stopCloudAiMode(AI_TIRED_MSG);
          if (state.roomCode && !state.soloAiPeer) {
            cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
              t: "ai_stop",
              reason: AI_TIRED_MSG
            });
          }
        }
      }, AI_MAX_DURATION_MS);
    } else {
      state.aiStartedAt = 0;
      if (state.aiTimerHandle) {
        clearTimeout(state.aiTimerHandle);
        state.aiTimerHandle = null;
      }
    }
    const isAiRunning = Boolean(active || state.aiMyConsent || state.soloAiPeer);
    dom.btnAi.classList.toggle("active", isAiRunning);
    dom.btnAi.textContent = state.soloAiPeer ? "停止陪聊" : active ? "停止托管" : state.aiMyConsent ? "等待接受..." : "AI 陪聊";
    dom.aiPeerBadge.textContent = state.soloAiPeer ? "灵感搭子陪聊中" : "AI 托管中";
    dom.aiPeerBadge.classList.toggle("hidden", !(active || state.soloAiPeer));
    if (dom.aiSkillBar) dom.aiSkillBar.classList.toggle("hidden", !isAiRunning);
    if (!active && !state.soloAiPeer) dom.selfHint.textContent = `${dom.textarea.value.length} / 280`;
  }

  function stopCloudAiMode(reasonText = "") {
    state.aiSessionId++;
    state.aiMyConsent = false;
    if (state.soloAiPeer) {
      state.soloAiPeer = false;
    }
    setAiUiActive(false);
    dom.aiInviteModal.classList.add("hidden");
    if (reasonText) {
      dom.selfHint.textContent = reasonText;
      toast(reasonText);
    }
  }

  async function triggerSoloAiPeerReply(userSentence = "") {
    if (!state.soloAiPeer || !state.roomCode) return;
    const sessionId = state.aiSessionId;
    if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
      stopCloudAiMode(AI_TIRED_MSG);
      return;
    }
    setPeerPlaceholder("灵感搭子正在斟酌回复...");
    await new Promise((r) => setTimeout(r, 380));
    if (!state.soloAiPeer || state.aiSessionId !== sessionId) return;

    const turnIdx = (state.chatHistory ? state.chatHistory.length : 0) + 1;
    const line = await generateQwenTurnReply(turnIdx);
    if (!state.soloAiPeer || state.aiSessionId !== sessionId) return;
    if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
      stopCloudAiMode(AI_TIRED_MSG);
      return;
    }

    for (let i = 2; i <= line.length + 1; i += 2) {
      if (!state.soloAiPeer || state.aiSessionId !== sessionId) return;
      if (state.aiStartedAt && Date.now() - state.aiStartedAt >= AI_MAX_DURATION_MS) {
        stopCloudAiMode(AI_TIRED_MSG);
        return;
      }
      const slice = line.slice(0, i);
      renderPeerLiveFrame({
        text: slice,
        composing: "",
        isBackspace: false,
        mood: "normal",
        source: "ai_twin"
      });
      await new Promise((r) => setTimeout(r, 75));
    }

    await new Promise((r) => setTimeout(r, 520));
    if (!state.soloAiPeer || state.aiSessionId !== sessionId) return;

    const aiMsgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    appendChatHistoryItem({
      id: aiMsgId,
      seat: state.seat === "A" ? "B" : "A",
      uid: "ai_solo_companion",
      alias: state.peerAlias || "噗噗灵感搭子",
      avatar: state.peerAvatar || "av_astro",
      mood: "normal",
      source: "ai_twin",
      text: line,
      at: Date.now()
    });
    dom.ghostLine.textContent = line;
    dom.ghostLine.classList.remove("hidden");
    dom.peerWordsWrap.classList.remove("muted");
    dom.peerWords.textContent = line;
    dom.peerIme.classList.add("hidden");
    dom.peerCaret.classList.add("hidden");
    if (dom.chatLivePreview) dom.chatLivePreview.classList.add("hidden");
    sound.chime();
  }

  function startSoloAiCompanionMode(openRoomIfNeeded = false) {
    sound.ensure();
    if (openRoomIfNeeded && !state.roomCode) {
      const code = "A" + Math.floor(100 + Math.random() * 900);
      joinCloudRoom(code, "A", "噗噗灵感搭子", ["脱口秀解压", "情绪树洞", "灵魂共鸣"], "av_astro", state.prefChatMode || "boop");
    }
    state.soloAiPeer = true;
    state.duetMode = false;
    if (dom.duetInputRow) dom.duetInputRow.classList.add("hidden");
    if (dom.btnDuet) dom.btnDuet.classList.remove("active");
    state.peerOnline = true;
    if (!state.peerAlias || state.peerAlias === "等待加入" || state.peerAlias === "同屏好友") {
      state.peerAlias = "噗噗灵感搭子";
    }
    state.peerAvatar = state.peerAvatar || "av_astro";
    state.aiSessionId = Date.now();
    updatePeerHeader();
    setAiUiActive(true);
    const meta = getActiveSkillMeta();
    toast(`✨ 灵感搭子已上线（${meta.name}），敲字翻篇即可实时对聊`);
    triggerSoloAiPeerReply("");
  }

  function toggleDuetMode() {
    sound.ensure();
    sound.tick(560);
    state.duetMode = !state.duetMode;
    if (dom.btnDuet) dom.btnDuet.classList.toggle("active", state.duetMode);
    if (dom.duetInputRow) dom.duetInputRow.classList.toggle("hidden", !state.duetMode);
    if (state.duetMode) {
      if (state.soloAiPeer) {
        stopCloudAiMode();
      }
      state.peerOnline = true;
      if (!state.peerAlias || state.peerAlias === "等待加入" || state.peerAlias === "噗噗灵感搭子") {
        state.peerAlias = "同屏好友";
      }
      updatePeerHeader();
      setPeerPlaceholder("同屏双人模式已开启，上方输入代表对方");
      if (dom.duetInput) dom.duetInput.focus();
      toast("已开启同屏双人对噗，一部手机也能面对面玩");
    } else {
      toast("已关闭同屏双人输入栏");
    }
  }

  // =========================================================================
  // DUAL-REDUNDANT REAL-TIME CLOUD RELAY (EMQX WSS + HiveMQ WSS -> Zero Drops!)
  // =========================================================================
  const CLOUD_LOBBY_TOPIC = "boop/v8/qingyumin/lobby";
  const CLOUD_ROOM_PREFIX = "boop/v8/qingyumin/room/";
  const WSS_BROKERS = [
    "wss://broker.emqx.io:8084/mqtt",
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://test.mosquitto.org:8081"
  ];

  function saveLocalProfile() {
    localStorage.setItem(storePrefix + "uid", state.uid);
    localStorage.setItem(storePrefix + "token", state.authToken);
    localStorage.setItem(storePrefix + "alias", state.alias);
    localStorage.setItem(storePrefix + "gender", state.gender);
    localStorage.setItem(storePrefix + "province", state.province || "");
    localStorage.setItem(storePrefix + "city", state.city || "");
    if (typeof state.lat === "number") localStorage.setItem(storePrefix + "lat", String(state.lat));
    if (typeof state.lng === "number") localStorage.setItem(storePrefix + "lng", String(state.lng));
    localStorage.setItem(storePrefix + "loc_label", state.locLabel || "");
    localStorage.setItem(storePrefix + "loc_source", state.locSource || "");
    localStorage.setItem(storePrefix + "avatar", state.avatar);
    localStorage.setItem(storePrefix + "tags", JSON.stringify(state.tags));
    localStorage.setItem(storePrefix + "qwen_provider", state.qwenProvider || "auto");
    localStorage.setItem(storePrefix + "qwen_api_key", state.qwenApiKey || "");
  }

  function myProfilePacket() {
    // Custom uploaded avatars are already compressed <= 2.6KB, and MQTT WSS supports 64KB+!
    const safeAvatar = state.avatar && state.avatar.length <= 24000 ? state.avatar : "av_cat";
    return {
      alias: state.alias,
      gender: state.gender,
      province: state.province,
      city: state.city,
      lat: state.lat,
      lng: state.lng,
      locLabel: state.locLabel,
      avatar: safeAvatar,
      tags: state.tags,
      prefChatMode: state.prefChatMode
    };
  }

  function ensureMqttMesh() {
    if (state.mqttBrokers.length > 0) return;
    WSS_BROKERS.forEach((url, idx) => {
      const cid = `boop_${state.uid}_${idx}_${Math.random().toString(36).slice(2, 7)}`;
      const client = new MiniMqttWss(
        url,
        cid,
        (topic, rawText) => onCloudRawPacket(topic, rawText),
        () => {
          // Immediately announce presence when broker socket connects!
          announceCloudPresence();
          if (state.roomCode) sendCloudRoomJoin();
        }
      );
      client.subscribe(CLOUD_LOBBY_TOPIC);
      state.mqttBrokers.push(client);
    });
  }

  function cloudSub(topic) {
    ensureMqttMesh();
    for (const c of state.mqttBrokers) c.subscribe(topic);
  }

  function cloudUnsub(topic) {
    for (const c of state.mqttBrokers) c.unsubscribe(topic);
  }

  function cloudPub(topic, obj) {
    ensureMqttMesh();
    const mid = `${state.uid}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const str = JSON.stringify({ ...obj, _from: state.uid, _mid: mid, _ts: Date.now() });
    for (const c of state.mqttBrokers) {
      c.publish(topic, str);
    }
  }

  function onCloudRawPacket(topic, rawText) {
    try {
      const msg = JSON.parse(rawText);
      if (!msg || msg._from === state.uid) return;
      if (msg._mid) {
        if (state.seenMsgIds.has(msg._mid)) return;
        state.seenMsgIds.add(msg._mid);
        if (state.seenMsgIds.size > 600) {
          const first = state.seenMsgIds.values().next().value;
          state.seenMsgIds.delete(first);
        }
      }
      if (topic === CLOUD_LOBBY_TOPIC) {
        handleCloudLobbyMsg(msg);
      } else if (state.roomCode && topic === `${CLOUD_ROOM_PREFIX}${state.roomCode}`) {
        handleCloudRoomMsg(msg);
      }
    } catch (_) {}
  }

  function announceCloudPresence() {
    if (!state.alias || state.mode !== "cloud") return;
    cloudPub(CLOUD_LOBBY_TOPIC, {
      t: "presence",
      ...myProfilePacket(),
      presence: state.roomCode ? "in_room" : state.matching ? "matching" : "idle"
    });
  }

  function startCloudMode() {
    state.mode = "cloud";
    if (!state.uid) {
      state.uid = "u_" + Math.random().toString(36).slice(2, 10);
      state.authToken = "cloud_" + Math.random().toString(36).slice(2, 12);
    }
    if (!state.alias) {
      ensureMqttMesh();
      showView(dom.vOnboard);
      return;
    }
    completeCloudLogin();
  }

  function completeCloudLogin() {
    saveLocalProfile();
    if (!state.roomCode) showView(dom.vLobby);
    renderLobby();

    ensureMqttMesh();
    announceCloudPresence();
    // Staggered triple-announce so newly opened tabs synchronize reliably across public WSS brokers
    setTimeout(() => announceCloudPresence(), 450);
    setTimeout(() => announceCloudPresence(), 1400);

    clearInterval(state.cloudHeartbeat);
    state.cloudHeartbeat = setInterval(() => {
      const now = Date.now();
      for (const [id, p] of state.cloudPeersMap.entries()) {
        if (now - p.seenAt > 28000) state.cloudPeersMap.delete(id);
      }
      refreshCloudLobbySnapshot();
      announceCloudPresence();
    }, 8500);

    if (state.pendingRoomUrl) {
      const code = state.pendingRoomUrl;
      state.pendingRoomUrl = "";
      joinCloudRoom(code, "B");
    }
  }

  function upsertCloudPeer(msg) {
    const prev = state.cloudPeersMap.get(msg._from);
    state.cloudPeersMap.set(msg._from, {
      uid: msg._from,
      alias: simpZh(msg.alias || prev?.alias || "朋友"),
      gender: simpZh(msg.gender || prev?.gender || ""),
      province: simpZh(msg.province || ""),
      city: simpZh(msg.city || ""),
      lat: typeof msg.lat === "number" ? msg.lat : (prev?.lat ?? null),
      lng: typeof msg.lng === "number" ? msg.lng : (prev?.lng ?? null),
      locLabel: simpZh(msg.locLabel || msg.city || prev?.locLabel || ""),
      avatar: msg.avatar || prev?.avatar || "av_astro",
      tags: Array.isArray(msg.tags) ? msg.tags.map((t) => simpZh(t)) : (prev?.tags || []),
      presence: msg.presence || "idle",
      seenAt: Date.now()
    });
    return prev;
  }

  function handleCloudLobbyMsg(msg) {
    if (msg.t === "presence") {
      const prev = upsertCloudPeer(msg);
      refreshCloudLobbySnapshot();
      // Reply immediately if peer is new OR every time a fresh login broadcast arrives
      if (!prev || Date.now() - (prev._lastAckAt || 0) > 6000) {
        const entry = state.cloudPeersMap.get(msg._from);
        if (entry) entry._lastAckAt = Date.now();
        cloudPub(CLOUD_LOBBY_TOPIC, {
          t: "presence_ack",
          to: msg._from,
          ...myProfilePacket(),
          presence: state.roomCode ? "in_room" : state.matching ? "matching" : "idle"
        });
      }
      if (state.matching && msg.presence === "matching" && !state.roomCode && state.uid < msg._from) {
        const code = "R" + Math.floor(1000 + Math.random() * 9000);
        state.matching = false;
        dom.matchLabel.textContent = state.prefChatMode === "chat" ? "随机畅聊" : "随机噗噗";
        const agreedMode = (state.prefChatMode === "chat" || msg.prefChatMode === "chat") ? "chat" : "boop";
        const pkt = myProfilePacket();
        cloudPub(CLOUD_LOBBY_TOPIC, {
          t: "match_pair",
          to: msg._from,
          roomCode: code,
          chatMode: agreedMode,
          peerAlias: pkt.alias,
          peerAvatar: pkt.avatar,
          peerTags: pkt.tags
        });
        joinCloudRoom(code, "A", msg.alias, msg.tags, msg.avatar, agreedMode);
      }
      return;
    }

    if (msg.t === "presence_ack") {
      upsertCloudPeer(msg);
      refreshCloudLobbySnapshot();
      return;
    }

    if (msg.t === "match_pair" && msg.to === state.uid && !state.roomCode) {
      state.matching = false;
      dom.matchLabel.textContent = state.prefChatMode === "chat" ? "随机畅聊" : "随机噗噗";
      joinCloudRoom(msg.roomCode, "B", msg.peerAlias, msg.peerTags, msg.peerAvatar, msg.chatMode || state.prefChatMode);
      return;
    }

    if (msg.t === "ring" && msg.to === state.uid) {
      if (state.roomCode) {
        leaveCurrentRoom(true);
      }
      state.activeCallId = msg.callId;
      state.activeCallPeer = {
        uid: msg._from,
        alias: msg.fromAlias,
        avatar: msg.fromAvatar,
        roomCode: msg.roomCode,
        chatMode: msg.chatMode || "boop",
        tags: msg.fromTags || []
      };
      const res = Engine.computeSocialDistance(state, {
        lat: msg.fromLat,
        lng: msg.fromLng,
        province: msg.fromProvince,
        city: msg.fromCity,
        tags: msg.fromTags || []
      });
      sound.startRing();
      showIncomingCallModal({
        alias: msg.fromAlias,
        avatar: msg.fromAvatar,
        city: msg.fromLocLabel || msg.fromCity || "",
        geoText: res.geoText,
        sharedTags: res.sharedTags,
        score: res.score,
        distance: res.distance,
        chatMode: msg.chatMode || "boop"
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
      if (msg.accept) {
        const mode = state.pendingOutChatMode || state.prefChatMode;
        state.pendingOutRoomCode = "";
        joinCloudRoom(msg.roomCode, "A", msg.fromAlias, msg.fromTags, msg.fromAvatar, mode);
      } else {
        if (state.pendingOutRoomCode) { cloudUnsub(`${CLOUD_ROOM_PREFIX}${state.pendingOutRoomCode}`); state.pendingOutRoomCode = ""; }
        toast("对方暂未接听");
      }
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
        geoText: res.geoText,
        resonanceScore: res.score,
        sharedTags: res.sharedTags
      };
    }).sort((a, b) => a.distance - b.distance);
    state.onlineTotal = 1 + arr.length;
    state.peers = arr;
    renderLobby();
  }

  function sendCloudRoomJoin(isAck = false) {
    if (!state.roomCode) return;
    const pkt = myProfilePacket();
    cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
      t: isAck ? "join_ack" : "join",
      alias: pkt.alias,
      avatar: pkt.avatar,
      tags: pkt.tags,
      chatMode: state.roomChatMode,
      recentHist: isAck ? state.chatHistory.slice(-15) : undefined,
      seatPref: state.seat,
      peerSeat: state.seat
    });
  }

  function promoteCloudPeerOnline(m) {
    const wasOffline = !state.peerOnline || state.soloAiPeer || state.duetMode;
    if (state.soloAiPeer) {
      state.soloAiPeer = false;
      setAiUiActive(false);
    }
    if (state.duetMode) {
      state.duetMode = false;
      if (dom.btnDuet) dom.btnDuet.classList.remove("active");
      if (dom.duetInputRow) dom.duetInputRow.classList.add("hidden");
    }
    state.peerOnline = true;
    if (m._from) state.peerUid = m._from;
    if (m.alias) state.peerAlias = m.alias;
    else if (!state.peerAlias) state.peerAlias = "同频伙伴";
    if (m.avatar) state.peerAvatar = m.avatar;
    if (Array.isArray(m.tags) && m.tags.length) state.peerTags = m.tags;
    updatePeerHeader();
    if (wasOffline && dom.peerWordsWrap.classList.contains("muted")) {
      sound.chime();
      setPeerPlaceholder(`${state.peerAlias} 已在房间，开始畅聊吧`);
    } else if (wasOffline) {
      sound.chime();
    }
  }

  function joinCloudRoom(code, seat, knownPeerAlias = "", knownPeerTags = [], knownPeerAvatar = "av_astro", initialChatMode = "") {
    if (state.roomCode && state.roomCode !== code) {
      cloudUnsub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`);
    }
    stopCloudAiMode();
    state.roomCode = code;
    state.seat = seat || "A";
    state.peerOnline = Boolean(knownPeerAlias);
    state.peerAlias = knownPeerAlias || "";
    state.peerAvatar = knownPeerAvatar || "av_astro";
    state.peerTags = knownPeerTags || [];
    state.cloudKeepPeer = false;
    state.chatHistory = loadLocalRoomHistory(code);
    state.roomChatMode = initialChatMode || state.prefChatMode || "boop";

    enterRoomUi();
    applyRoomChatMode(state.roomChatMode, false);
    sound.chime();

    const topic = `${CLOUD_ROOM_PREFIX}${code}`;
    cloudSub(topic);
    announceCloudPresence();

    // Send immediate join + rapid handshake retries + continuous 3.5s room heartbeat so neither side EVER gets stuck on "等待加入"!
    sendCloudRoomJoin(false);
    setTimeout(() => { if (state.roomCode === code) sendCloudRoomJoin(false); }, 350);
    setTimeout(() => { if (state.roomCode === code) sendCloudRoomJoin(false); }, 1100);

    clearInterval(state.cloudRoomHeartbeat);
    state.cloudRoomHeartbeat = setInterval(() => {
      if (!state.roomCode || state.mode !== "cloud") return;
      const pkt = myProfilePacket();
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
        t: "room_hb",
        alias: pkt.alias,
        avatar: pkt.avatar,
        tags: pkt.tags,
        seat: state.seat,
        chatMode: state.roomChatMode,
        curText: dom.textarea.value || ""
      });
    }, 3500);
  }

  function handleCloudRoomMsg(m) {
    if (m.t === "join") {
      if (state.seat === m.seatPref) {
        state.seat = String(state.uid) < String(m._from) ? "A" : "B";
      }
      promoteCloudPeerOnline(m);
      if (m.chatMode === "chat" && state.roomChatMode !== "chat") {
        applyRoomChatMode("chat", false);
      }
      sendCloudRoomJoin(true);
    } else if (m.t === "join_ack") {
      if (m.peerSeat) {
        state.seat = m.peerSeat === "A" ? "B" : "A";
      } else if (state.seat === m.seatPref) {
        state.seat = String(state.uid) < String(m._from) ? "A" : "B";
      }
      promoteCloudPeerOnline(m);
      if (Array.isArray(m.recentHist) && m.recentHist.length) {
        mergeRoomHistory(m.recentHist);
      }
      if (m.chatMode === "chat" && state.roomChatMode !== "chat") {
        applyRoomChatMode("chat", false);
      }
    } else if (m.t === "room_hb") {
      if (!state.peerOnline || (m.alias && m.alias !== state.peerAlias)) {
        promoteCloudPeerOnline(m);
      }
      if (m.curText && dom.peerWordsWrap.classList.contains("muted")) {
        renderPeerLiveFrame({ text: m.curText, composing: "", source: "human" });
      }
    } else if (m.t === "chat_mode") {
      if (!state.peerOnline) promoteCloudPeerOnline(m);
      if (m.chatMode && m.chatMode !== state.roomChatMode) {
        sound.chime();
        applyRoomChatMode(m.chatMode, false);
        toast(`${m.alias || state.peerAlias || "对方"} 切换到了「${m.chatMode === "chat" ? "畅聊留痕" : "噗噗翻篇"}」`);
      }
    } else if (m.t === "clear_hist") {
      state.chatHistory = [];
      saveLocalRoomHistory(state.roomCode, []);
      renderChatHistory();
      toast(`${m.alias || state.peerAlias || "对方"} 清空了聊天记录`);
    } else if (m.t === "key") {
      if (!state.peerOnline) promoteCloudPeerOnline(m);
      renderPeerLiveFrame(m);
    } else if (m.t === "flip") {
      if (!state.peerOnline) promoteCloudPeerOnline(m);
      appendChatHistoryItem({
        id: m.id,
        uid: m.uid || m._from,
        alias: m.alias || state.peerAlias || "对方",
        avatar: m.avatar || state.peerAvatar,
        mood: m.mood || "normal",
        source: m.source || "human",
        text: m.text,
        at: m._ts || Date.now()
      });
      onPeerFlipped(m.text);
      if (typeof m.nextAiTurn === "number" && state.aiMutualActive && m.sessionId === state.aiSessionId) {
        startCloudAiBotTurn(m.nextAiTurn, m.sessionId);
      }
    } else if (m.t === "topic") {
      if (!state.peerOnline) promoteCloudPeerOnline(m);
      sound.chime();
      setTopicBanner(m.q);
    } else if (m.t === "ai_skill") {
      if (m.skill && AI_SOUL_SKILLS[m.skill]) {
        setAiSkill(m.skill, false);
        toast(`${m.alias || state.peerAlias || "对方"} 切换 AI 灵魂频道：${AI_SOUL_SKILLS[m.skill].name}`);
      }
    } else if (m.t === "ai_invite") {
      if (!state.peerOnline) promoteCloudPeerOnline(m);
      if (m.skill && AI_SOUL_SKILLS[m.skill]) setAiSkill(m.skill, false);
      sound.chime();
      dom.aiInviteTitle.textContent = `${m.fromAlias || state.peerAlias || "对方"} 邀请开启 AI 托管`;
      dom.aiInviteModal.classList.remove("hidden");
    } else if (m.t === "ai_accept") {
      sound.chime();
      if (m.skill && AI_SOUL_SKILLS[m.skill]) setAiSkill(m.skill, false);
      state.aiSessionId = m.sessionId;
      setAiUiActive(true);
      toast(`双方 AI 开启「${getActiveSkillMeta().name}」对聊`);
      startCloudAiBotTurn(0, m.sessionId);
    } else if (m.t === "ai_stop") {
      stopCloudAiMode(m.reason || "已退出 AI 托管");
    } else if (m.t === "react") {
      if (!state.peerOnline) promoteCloudPeerOnline(m);
      fx.play(m.kind, m.mode);
    } else if (m.t === "nudge") {
      if (!state.peerOnline) promoteCloudPeerOnline(m);
      sound.chime();
      dom.shell.classList.remove("shake");
      void dom.shell.offsetWidth;
      dom.shell.classList.add("shake");
    } else if (m.t === "keep") {
      state.cloudKeepPeer = true;
      if (dom.btnKeep.classList.contains("active")) finalizeCloudBond();
      else toast(`${state.peerAlias || "对方"} 点亮了收藏`);
    } else if (m.t === "leave") {
      toast(`${state.peerAlias || "对方"} 已退出本次聊天`);
      leaveCurrentRoom(true);
    }
  }

  function upsertFavoritePeer(entry = {}) {
    const peerAlias = simpZh(entry.peerAlias || state.peerAlias || "");
    const peerUid = entry.peerUid || state.peerUid || "";
    const channelPin = entry.channelPin || state.roomCode || "";
    if (!peerAlias && !peerUid && !channelPin) return null;

    const liveMatch = (state.peers || []).find((p) => (peerUid && p.uid === peerUid) || (peerAlias && simpZh(p.alias) === peerAlias));
    const item = {
      id: peerUid || (peerAlias ? `alias_${peerAlias}` : `pin_${channelPin}`),
      peerUid: peerUid || liveMatch?.uid || "",
      peerAlias: peerAlias || simpZh(liveMatch?.alias || "常聊伙伴"),
      peerAvatar: entry.peerAvatar || state.peerAvatar || liveMatch?.avatar || "av_astro",
      peerGender: simpZh(entry.peerGender || liveMatch?.gender || ""),
      peerLoc: simpZh(entry.peerLoc || state.peerLoc || liveMatch?.locLabel || liveMatch?.city || ""),
      peerTags: (entry.peerTags && entry.peerTags.length ? entry.peerTags : (state.peerTags && state.peerTags.length ? state.peerTags : (liveMatch?.tags || []))).map((t) => simpZh(t)).slice(0, 6),
      channelPin: channelPin || "",
      savedAt: entry.savedAt || Date.now()
    };

    const idx = state.favorites.findIndex((f) =>
      (item.peerUid && f.peerUid && f.peerUid === item.peerUid) ||
      (item.peerAlias && f.peerAlias === item.peerAlias) ||
      (item.channelPin && f.channelPin && f.channelPin === item.channelPin)
    );
    if (idx >= 0) {
      const prev = state.favorites[idx];
      state.favorites[idx] = {
        ...prev,
        ...item,
        peerUid: item.peerUid || prev.peerUid,
        peerLoc: item.peerLoc || prev.peerLoc,
        peerTags: item.peerTags.length ? item.peerTags : (prev.peerTags || []),
        channelPin: item.channelPin || prev.channelPin
      };
    } else {
      state.favorites.unshift(item);
    }
    saveFavorites();
    return item;
  }

  function syncBondsIntoFavorites(bonds = []) {
    if (!Array.isArray(bonds)) return;
    let changed = false;
    for (const b of bonds) {
      if (!b || (!b.peerAlias && !b.channelPin)) continue;
      const exists = state.favorites.some((f) =>
        (b.peerUid && f.peerUid === b.peerUid) ||
        (b.peerAlias && f.peerAlias === simpZh(b.peerAlias)) ||
        (b.channelPin && f.channelPin === b.channelPin)
      );
      if (!exists) {
        state.favorites.push({
          id: b.peerUid || `pin_${b.channelPin}`,
          peerUid: b.peerUid || "",
          peerAlias: simpZh(b.peerAlias || "常聊好友"),
          peerAvatar: b.peerAvatar || "av_astro",
          peerGender: "",
          peerLoc: simpZh(b.peerLoc || ""),
          peerTags: Array.isArray(b.peerTags) && b.peerTags.length ? b.peerTags.map((t) => simpZh(t)) : (b.sharedTag ? [simpZh(b.sharedTag)] : []),
          channelPin: b.channelPin || "",
          savedAt: b.lastActiveAt || Date.now()
        });
        changed = true;
      }
    }
    if (changed) saveFavorites();
  }

  function finalizeCloudBond() {
    sound.chime();
    fx.play("firework", "fullscreen");
    const saved = JSON.parse(localStorage.getItem(storePrefix + "bonds") || "[]");
    if (!saved.some((b) => b.channelPin === state.roomCode)) {
      saved.unshift({ channelPin: state.roomCode, peerUid: state.peerUid, peerAlias: simpZh(state.peerAlias || "常聊好友"), peerAvatar: state.peerAvatar, peerOnline: true });
      localStorage.setItem(storePrefix + "bonds", JSON.stringify(saved.slice(0, 20)));
    }
    state.bonds = saved;
    upsertFavoritePeer({
      peerUid: state.peerUid,
      peerAlias: state.peerAlias,
      peerAvatar: state.peerAvatar,
      peerTags: state.peerTags,
      channelPin: state.roomCode
    });
    toast(`已加入「收藏」并互存常聊 #${state.roomCode}`);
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
        state.alias = simpZh(u.alias);
        if (u.gender) state.gender = simpZh(u.gender);
        if (typeof u.lat === "number" && state.lat === null) state.lat = u.lat;
        if (typeof u.lng === "number" && state.lng === null) state.lng = u.lng;
        if (u.locLabel && !state.locLabel) state.locLabel = simpZh(u.locLabel);
        if (u.avatar) state.avatar = u.avatar;
        if (Array.isArray(u.tags) && u.tags.length) state.tags = u.tags.map((t) => simpZh(t));
        saveLocalProfile();
        updateLocationBadges();
        // If browser already acquired fresher GPS coordinates than DB, push them seamlessly
        if (typeof state.lat === "number" && state.lat !== u.lat) {
          wsSend({
            type: "register_profile",
            uid: state.uid,
            authToken: state.authToken,
            alias: state.alias,
            gender: state.gender,
            province: state.province,
            city: state.city,
            lat: state.lat,
            lng: state.lng,
            locLabel: state.locLabel,
            avatar: state.avatar,
            tags: state.tags
          });
        }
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
        state.peers = (msg.peers || []).map((p) => ({
          ...p,
          alias: simpZh(p.alias),
          gender: simpZh(p.gender || ""),
          province: simpZh(p.province || ""),
          city: simpZh(p.city || ""),
          locLabel: simpZh(p.locLabel || p.city || ""),
          tags: Array.isArray(p.tags) ? p.tags.map((t) => simpZh(t)) : []
        }));
        state.bonds = msg.bonds || [];
        syncBondsIntoFavorites(state.bonds);
        renderLobby();
        break;

      case "outgoing_call":
        state.activeCallId = msg.callId;
        dom.callAvatar.src = Engine.resolveAvatarUrl(state.avatar);
        dom.callTitle.textContent = `呼叫 ${msg.targetAlias}`;
        dom.callSub.textContent = "等待对方接通...";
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
          geoText: msg.geoText,
          sharedTags: msg.sharedTags || [],
          score: msg.resonanceScore,
          distance: msg.distance,
          chatMode: msg.chatMode || "boop"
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
        state.matching = false;
        dom.matchLabel.textContent = "寻觅最契合";
        break;

      case "match_cancelled":
        state.matching = false;
        dom.matchLabel.textContent = "寻觅最契合";
        break;

      case "room_joined": {
        sound.stopRing();
        dom.callModal.classList.add("hidden");
        dom.aiInviteModal.classList.add("hidden");
        state.matching = false;
        dom.matchLabel.textContent = "寻觅最契合";

        state.roomCode = msg.roomCode;
        state.seat = msg.seat;
        const pSeat = msg.seat === "A" ? "B" : "A";
        const peer = msg.roster && msg.roster[pSeat];
        state.peerOnline = Boolean(peer && peer.online);
        state.peerUid = peer?.uid || "";
        state.peerAlias = simpZh(peer?.alias || "");
        state.peerLoc = simpZh(peer?.locLabel || peer?.city || "");
        state.peerAvatar = peer?.avatar || "av_astro";
        state.peerTags = Array.isArray(peer?.tags) ? peer.tags.map((t) => simpZh(t)) : [];
        state.aiMyConsent = false;
        setAiUiActive(false);

        state.chatHistory = loadLocalRoomHistory(msg.roomCode);
        if (Array.isArray(msg.sparks) && msg.sparks.length) {
          mergeRoomHistory(msg.sparks);
        }
        state.roomChatMode = msg.chatMode || state.prefChatMode || "boop";

        enterRoomUi();
        applyRoomChatMode(state.roomChatMode, false);
        if (msg.icebreaker) {
          setTopicBanner(msg.icebreaker);
        }
        sound.chime();
        break;
      }

      case "roster_update": {
        const pSeat = state.seat === "A" ? "B" : "A";
        const peer = msg.roster && msg.roster[pSeat];
        state.peerOnline = Boolean(peer && peer.online);
        if (peer?.uid) state.peerUid = peer.uid;
        state.peerAlias = simpZh(peer?.alias || "");
        if (peer?.locLabel || peer?.city) state.peerLoc = simpZh(peer.locLabel || peer.city);
        if (peer?.avatar) state.peerAvatar = peer.avatar;
        state.peerTags = Array.isArray(peer?.tags) ? peer.tags.map((t) => simpZh(t)) : [];
        updatePeerHeader();
        if (state.peerOnline && msg.event === "joined") {
          sound.chime();
          setPeerPlaceholder(`${state.peerAlias} 已在房间，开始畅聊吧`);
        } else if (!state.peerOnline && msg.event === "left") {
          toast(`${msg.actorAlias || "对方"} 已退出本次聊天`);
          leaveCurrentRoom(true);
        } else if (!state.peerOnline) {
          setAiUiActive(false);
          setPeerPlaceholder("对方已离开房间");
          if (dom.chatLivePreview) dom.chatLivePreview.classList.add("hidden");
        }
        break;
      }

      case "chat_mode_changed":
        if (msg.chatMode && msg.chatMode !== state.roomChatMode) {
          sound.chime();
          applyRoomChatMode(msg.chatMode, false);
          if (msg.bySeat && msg.bySeat !== state.seat) {
            toast(`${msg.byAlias || state.peerAlias || "对方"} 切换到了「${msg.chatMode === "chat" ? "畅聊留痕" : "噗噗翻篇"}」`);
          }
        }
        break;

      case "room_history_cleared":
        state.chatHistory = [];
        saveLocalRoomHistory(state.roomCode, []);
        renderChatHistory();
        if (msg.byAlias && msg.byAlias !== state.alias) {
          toast(`${msg.byAlias} 清空了聊天记录`);
        }
        break;

      case "ai_invite":
        sound.chime();
        dom.aiInviteTitle.textContent = `${msg.fromAlias || "对方"} 邀请开启 AI 托管`;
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
            dom.selfHint.textContent = "AI 托管中 · 按任意键接管";
            sound.tick(640);
          }
        } else {
          if (!state.peerOnline) {
            state.peerOnline = true;
            if (msg.alias) state.peerAlias = msg.alias;
            updatePeerHeader();
          }
          renderPeerLiveFrame(msg);
        }
        break;

      case "bubble_flipped":
        if (msg.spark) {
          appendChatHistoryItem(msg.spark);
        }
        if (msg.seat === state.seat && msg.source === "ai_twin") {
          dom.textarea.value = "";
          dom.selfHint.textContent = state.aiMutualActive ? "AI 托管中" : "0 / 280";
        } else if (msg.seat !== state.seat) {
          onPeerFlipped(msg.spark?.text);
        }
        break;

      case "icebreaker_card":
        sound.chime();
        setTopicBanner(msg.question);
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
          upsertFavoritePeer({
            peerUid: state.peerUid,
            peerAlias: state.peerAlias,
            peerAvatar: state.peerAvatar,
            peerLoc: state.peerLoc,
            peerTags: state.peerTags,
            channelPin: msg.permanentPin || state.roomCode
          });
          toast(`已互存常聊 #${msg.permanentPin}`);
        } else if (msg.fromSeat === state.seat) {
          dom.btnKeep.classList.add("active");
          upsertFavoritePeer({
            peerUid: state.peerUid,
            peerAlias: state.peerAlias,
            peerAvatar: state.peerAvatar,
            peerLoc: state.peerLoc,
            peerTags: state.peerTags,
            channelPin: state.roomCode
          });
          toast("已加入「收藏」列表，点亮常聊");
        } else {
          toast(`${simpZh(msg.fromAlias)} 收藏了你`);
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
  function showIncomingCallModal({ alias, avatar, city, geoText, sharedTags, score, chatMode }) {
    dom.callAvatar.src = Engine.resolveAvatarUrl(avatar || "av_astro");
    dom.callTitle.textContent = chatMode === "chat" ? `${alias} 邀你畅聊` : `${alias} 噗噗了你`;
    const modeLabel = chatMode === "chat" ? "保留记录" : "瞬时翻篇";
    const meta = [modeLabel, city, geoText ? `相距 ${geoText}` : "", score ? `契合 ${score}%` : ""].filter(Boolean).join(" · ");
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
    updateLocationBadges();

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

    // Always compute exact local GPS distance if coordinates available + normalize Simplified Chinese
    const enrichedPeers = state.peers.map((p) => {
      const res = Engine.computeSocialDistance(state, p);
      return {
        ...p,
        alias: simpZh(p.alias),
        gender: simpZh(p.gender || ""),
        province: simpZh(p.province || ""),
        city: simpZh(p.city || ""),
        locLabel: simpZh(p.locLabel || p.city || ""),
        tags: Array.isArray(p.tags) ? p.tags.map((t) => simpZh(t)) : [],
        distance: typeof p.distance === "number" ? p.distance : res.distance,
        distanceLabel: p.distanceLabel || res.distanceLabel,
        geoKm: res.geoKm !== null ? res.geoKm : p.geoKm,
        geoText: res.geoText || p.geoText || "",
        resonanceScore: p.resonanceScore || res.score,
        sharedTags: p.sharedTags || res.sharedTags
      };
    }).sort((a, b) => a.distance - b.distance);

    const visiblePeers = state.filterTag
      ? enrichedPeers.filter((p) => (p.tags || []).includes(state.filterTag))
      : enrichedPeers;

    // Update Favorites Tab Counter cleanly if user has saved peers
    syncBondsIntoFavorites(state.bonds);
    if (dom.btnTabFav) {
      dom.btnTabFav.textContent = state.favorites.length > 0 ? `收藏 ${state.favorites.length}` : "收藏";
    }

    // 1. Update Scalable Orbiting Star Graph (Top-10 Avatars + 11+ Star Dots)
    forceGraph.syncPeers(state, visiblePeers);

    // 2. If in Favorites Mode ("fav"), show Saved Favorites List with Live Online / Busy / Offline Status
    if (state.lobbyMode === "fav") {
      dom.peopleList.classList.add("hidden");
      dom.savedSection.classList.remove("hidden");
      if (dom.savedSectionCap) {
        dom.savedSectionCap.textContent = `我收藏的同频伙伴 (${state.favorites.length})`;
      }
      if (state.favorites.length === 0) {
        dom.savedList.innerHTML = `
          <div class="solo-card">
            <h2>还没有收藏的伙伴</h2>
            <p>在对聊房间点击右上角「收藏」，即可在这里随时查看对方是否在线并一键呼叫</p>
          </div>
        `;
      } else {
        dom.savedList.innerHTML = state.favorites.map((f) => {
          const livePeer = enrichedPeers.find((p) =>
            (f.peerUid && p.uid === f.peerUid) ||
            (f.peerAlias && p.alias === simpZh(f.peerAlias))
          );
          const isOnline = Boolean(livePeer);
          const alias = simpZh(livePeer?.alias || f.peerAlias || "常聊伙伴");
          const avatar = livePeer?.avatar || f.peerAvatar || "av_astro";
          const locArea = simpZh(livePeer?.locLabel || livePeer?.city || f.peerLoc || "");
          const distStr = livePeer?.geoText ? `相距 ${livePeer.geoText}` : "";
          const statusStr = isOnline ? "在线" : "离线";
          const metaStr = [locArea, distStr].filter(Boolean).join(" · ");
          const tags = (livePeer?.tags && livePeer.tags.length ? livePeer.tags : (f.peerTags || [])).slice(0, 4);
          const caps = tags.map((t) => {
            const hit = state.tags.includes(t);
            return `<span class="mini-cap ${hit ? "match" : ""}">#${esc(simpZh(t))}</span>`;
          }).join("");

          return `
            <div class="person-row">
              <div class="person-left">
                <img class="avatar-sm" src="${Engine.resolveAvatarUrl(avatar)}" alt="" />
                <div class="person-info">
                  <div class="person-head" style="flex-wrap:wrap;">
                    <span class="dot ${isOnline ? "" : "off"}"></span>
                    <span class="person-name">${esc(alias)}</span>
                    <span class="match-score-pill">${esc(statusStr)}</span>
                    ${f.channelPin ? `<span class="mini-cap">#${esc(f.channelPin)}</span>` : ""}
                  </div>
                  ${metaStr ? `<div class="person-loc">${esc(metaStr)}</div>` : ""}
                  ${caps ? `<div class="person-pills">${caps}</div>` : ""}
                </div>
              </div>
              <div class="fav-actions">
                ${isOnline && livePeer?.uid ? `
                  <button type="button" class="btn-boop" data-call-uid="${esc(livePeer.uid)}">
                    ${state.prefChatMode === "chat" ? "畅聊" : "噗噗"}
                  </button>
                ` : (f.channelPin ? `
                  <button type="button" class="btn-ghost" style="height:34px;padding:0 12px;font-size:12px;" data-rejoin-pin="${esc(f.channelPin)}">常聊房</button>
                ` : "")}
                <button type="button" class="btn-unfav" data-remove-fav="${esc(f.id || f.peerUid || f.peerAlias)}" title="取消收藏">×</button>
              </div>
            </div>
          `;
        }).join("");
      }
      return;
    }

    // 3. Otherwise ("list" or background of "graph"), show Online People List
    dom.peopleList.classList.remove("hidden");
    dom.savedSection.classList.add("hidden");

    if (visiblePeers.length === 0) {
      dom.peopleList.innerHTML = `
        <div class="solo-card">
          <h2>暂无在线伙伴</h2>
          <p>一键召唤 AI 灵感搭子陪聊，或复制邀请链接邀朋友进来</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
            <button type="button" class="btn-primary" id="btn-solo-ai-companion" style="height:40px;padding:0 16px;font-size:13px;">✨ 开启 AI 灵感搭子</button>
            <button type="button" class="btn-ghost" id="btn-copy-lobby-link" style="height:40px;padding:0 16px;font-size:13px;">复制邀请链接</button>
          </div>
        </div>
      `;
    } else {
      dom.peopleList.innerHTML = visiblePeers.map((p) => {
        const isSpot = state.spotlightUid && p.uid === state.spotlightUid;
        const peerWeights = Engine.getCapsuleWeights(p.tags || []);
        const locArea = simpZh(p.locLabel || p.city || "");
        const distStr = p.geoText ? `相距 ${p.geoText}` : "";
        const locStr = [p.gender && p.gender !== "保密" ? simpZh(p.gender) : "", locArea, distStr].filter(Boolean).join(" · ");
        const caps = (p.tags || []).slice(0, 5).map((t, idx) => {
          const hit = state.tags.includes(t);
          return `<span class="mini-cap ${hit ? "match" : ""}">${esc(simpZh(t))} ${peerWeights[idx] || ""}%</span>`;
        }).join("");
        return `
          <div class="person-row ${isSpot ? "spotlight" : ""}" data-peer-card-uid="${esc(p.uid)}">
            <div class="person-left">
              <img class="avatar-sm" src="${Engine.resolveAvatarUrl(p.avatar)}" alt="" />
              <div class="person-info">
                <div class="person-head" style="flex-wrap:wrap;">
                  <span class="dot"></span>
                  <span class="person-name">${esc(p.alias)}</span>
                  <span class="match-score-pill">契合 ${p.resonanceScore}%</span>
                </div>
                ${locStr ? `<div class="person-loc">${esc(locStr)}</div>` : ""}
                <div class="person-pills">${caps}</div>
              </div>
            </div>
            <button type="button" class="btn-boop" data-call-uid="${esc(p.uid)}">
              ${state.prefChatMode === "chat" ? "畅聊" : "噗噗"}
            </button>
          </div>
        `;
      }).join("");
    }
  }

  function enterRoomUi() {
    showView(dom.vLive);
    setTopicBanner("");
    dom.ghostLine.classList.add("hidden");
    dom.peerStateTag.classList.add("hidden");
    if (dom.chatLivePreview) dom.chatLivePreview.classList.add("hidden");
    if (dom.emojiDrawer) dom.emojiDrawer.classList.add("hidden");
    if (dom.btnMoreEmoji) {
      dom.btnMoreEmoji.classList.remove("open");
      dom.btnMoreEmoji.setAttribute("aria-expanded", "false");
    }
    dom.btnKeep.classList.remove("active");
    dom.textarea.value = "";
    dom.selfHint.textContent = "0 / 280";
    updatePeerHeader();
    renderChatHistory();
    if (state.peerOnline) setPeerPlaceholder(`已接通 ${state.peerAlias}，开始畅聊吧`);
    else setPeerPlaceholder(`点上方 #${state.roomCode} 复制链接邀朋友`);
    setTimeout(() => dom.textarea.focus(), 80);
  }

  function updatePeerHeader() {
    const resolvedAv = Engine.resolveAvatarUrl(state.peerAvatar);
    dom.peerAvatarHead.src = resolvedAv;
    if (dom.chatLiveAvatar) dom.chatLiveAvatar.src = resolvedAv;
    dom.peerDot.classList.toggle("off", !state.peerOnline);
    dom.peerName.textContent = state.peerOnline ? state.peerAlias : "等待加入";
    dom.roomBadge.textContent = `#${state.roomCode}`;
  }

  function setPeerPlaceholder(txt) {
    dom.peerWordsWrap.classList.add("muted");
    dom.peerWords.textContent = txt;
    dom.peerIme.classList.add("hidden");
    dom.peerCaret.classList.add("hidden");
    if (dom.chatLivePreview) dom.chatLivePreview.classList.add("hidden");
  }

  function renderPeerLiveFrame({ text, composing, isBackspace, backspaceBurst, mood, source }) {
    if (mood) dom.peerBubble.dataset.mood = mood;
    if (source === "ai_twin") dom.aiPeerBadge.classList.remove("hidden");
    const has = Boolean((text && text.length) || (composing && composing.length));
    if (!has) {
      setPeerPlaceholder("对方清空了气泡");
    } else {
      // 1. Update Honk Zero-Send Bubble
      dom.peerWordsWrap.classList.remove("muted");
      dom.peerWords.textContent = text || "";
      if (composing) {
        dom.peerIme.textContent = composing;
        dom.peerIme.classList.remove("hidden");
      } else {
        dom.peerIme.classList.add("hidden");
      }
      dom.peerCaret.classList.remove("hidden");

      // 2. Also update live typing preview bar inside WeChat Retained Chat Mode!
      if (dom.chatLivePreview) {
        dom.chatLiveWords.textContent = text || "";
        if (composing) {
          dom.chatLiveIme.textContent = composing;
          dom.chatLiveIme.classList.remove("hidden");
        } else {
          dom.chatLiveIme.classList.add("hidden");
        }
        dom.chatLivePreview.classList.remove("hidden");
      }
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
    if (dom.chatLivePreview) dom.chatLivePreview.classList.add("hidden");
    setPeerPlaceholder(state.aiMutualActive ? "AI 正在组织下一句..." : "等待下一句");
  }

  // =========================================================================
  // INTERACTIONS (Profile Submit, Boop Ringing, Pop-Zoom Reactions, Exit)
  // =========================================================================
  dom.obForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const alias = dom.obAlias.value.trim();
    if (!alias) return;
    sound.ensure();
    state.alias = alias;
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
        lat: state.lat,
        lng: state.lng,
        locLabel: state.locLabel,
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

  dom.vLobby.addEventListener("click", (e) => {
    const soloAiBtn = e.target.closest("#btn-solo-ai-companion");
    if (soloAiBtn) {
      startSoloAiCompanionMode(true);
      return;
    }

    const copyBtn = e.target.closest("#btn-copy-lobby-link");
    if (copyBtn) {
      navigator.clipboard?.writeText(state.shareUrl).catch(() => {});
      toast("已复制链接");
      return;
    }

    const unfavBtn = e.target.closest("[data-remove-fav]");
    if (unfavBtn) {
      sound.tick(460);
      const targetKey = unfavBtn.dataset.removeFav;
      state.favorites = state.favorites.filter((f) =>
        (f.id || f.peerUid || f.peerAlias) !== targetKey &&
        f.peerUid !== targetKey &&
        f.peerAlias !== targetKey
      );
      saveFavorites();
      renderLobby();
      toast("已移出收藏列表");
      return;
    }

    const callBtn = e.target.closest("[data-call-uid]");
    if (callBtn && !callBtn.disabled) {
      sound.ensure();
      const targetUid = callBtn.dataset.callUid;
      const desiredMode = state.prefChatMode || "boop";
      if (state.mode === "ws") {
        wsSend({ type: "call_user", targetUid, chatMode: desiredMode });
      } else {
        const peer = state.cloudPeersMap.get(targetUid);
        if (!peer) return;
        const callId = "c_" + Math.random().toString(36).slice(2, 9);
        const roomCode = "R" + Math.floor(1000 + Math.random() * 9000);
        const pkt = myProfilePacket();
        state.activeCallId = callId;
        state.pendingOutRoomCode = roomCode;
        state.pendingOutChatMode = desiredMode;
        // Pre-subscribe to room topic immediately so zero early keystrokes from callee are missed!
        cloudSub(`${CLOUD_ROOM_PREFIX}${roomCode}`);
        dom.callAvatar.src = Engine.resolveAvatarUrl(peer.avatar);
        dom.callTitle.textContent = desiredMode === "chat" ? `邀请 ${peer.alias} 畅聊` : `呼叫 ${peer.alias}`;
        dom.callSub.textContent = "等待对方接通...";
        dom.callTags.innerHTML = "";
        dom.callInBtns.classList.add("hidden");
        dom.callOutBtns.classList.remove("hidden");
        dom.callModal.classList.remove("hidden");
        cloudPub(CLOUD_LOBBY_TOPIC, {
          t: "ring",
          to: targetUid,
          callId,
          roomCode,
          chatMode: desiredMode,
          fromAlias: pkt.alias,
          fromAvatar: pkt.avatar,
          fromLat: pkt.lat,
          fromLng: pkt.lng,
          fromLocLabel: pkt.locLabel,
          fromTags: pkt.tags
        });
      }
      return;
    }

    const pinBtn = e.target.closest("[data-rejoin-pin]");
    if (pinBtn) {
      const pin = pinBtn.dataset.rejoinPin;
      if (state.mode === "ws") wsSend({ type: "join_room", code: pin, chatMode: state.prefChatMode });
      else joinCloudRoom(pin, "A", "", [], "av_astro", state.prefChatMode);
    }
  });

  dom.btnAccept.addEventListener("click", () => {
    sound.stopRing();
    dom.callModal.classList.add("hidden");
    if (state.mode === "ws") {
      if (state.activeCallId) wsSend({ type: "respond_call", callId: state.activeCallId, accept: true });
    } else if (state.activeCallPeer) {
      const pkt = myProfilePacket();
      cloudPub(CLOUD_LOBBY_TOPIC, {
        t: "ring_resp",
        callId: state.activeCallId,
        accept: true,
        roomCode: state.activeCallPeer.roomCode,
        fromAlias: pkt.alias,
        fromAvatar: pkt.avatar,
        fromTags: pkt.tags
      });
      joinCloudRoom(
        state.activeCallPeer.roomCode,
        "B",
        state.activeCallPeer.alias,
        state.activeCallPeer.tags,
        state.activeCallPeer.avatar,
        state.activeCallPeer.chatMode || state.prefChatMode
      );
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

  // Issue ①: Replace passive/unannounced random room queue with Instant Best-Match Spotlight ("寻觅最契合")
  dom.btnQuickMatch.addEventListener("click", () => {
    sound.ensure();
    sound.tick(580);

    const enriched = state.peers.map((p) => {
      const res = Engine.computeSocialDistance(state, p);
      return {
        ...p,
        alias: simpZh(p.alias),
        gender: simpZh(p.gender || ""),
        locLabel: simpZh(p.locLabel || p.city || ""),
        tags: Array.isArray(p.tags) ? p.tags.map((t) => simpZh(t)) : [],
        distance: typeof p.distance === "number" ? p.distance : res.distance,
        geoKm: res.geoKm !== null ? res.geoKm : p.geoKm,
        geoText: res.geoText || p.geoText || "",
        resonanceScore: p.resonanceScore || res.score,
        sharedTags: p.sharedTags || res.sharedTags
      };
    });

    const pool = state.filterTag
      ? enriched.filter((p) => (p.tags || []).includes(state.filterTag))
      : enriched;

    if (pool.length === 0) {
      toast("当前暂无可推荐的在线伙伴，快邀朋友进来吧");
      return;
    }

    // Prefer idle peers with highest resonance & closest social distance
    const sorted = [...pool].sort((a, b) => {
      const aIdle = a.presence === "in_room" ? 1 : 0;
      const bIdle = b.presence === "in_room" ? 1 : 0;
      if (aIdle !== bIdle) return aIdle - bIdle;
      if ((b.resonanceScore || 0) !== (a.resonanceScore || 0)) {
        return (b.resonanceScore || 0) - (a.resonanceScore || 0);
      }
      return (a.distance ?? 0.5) - (b.distance ?? 0.5);
    });

    const topPool = sorted.slice(0, Math.min(5, sorted.length));
    const picked = topPool[state.spotlightIdx % topPool.length];
    state.spotlightIdx = (state.spotlightIdx + 1) % Math.max(1, topPool.length);
    state.spotlightUid = picked.uid;

    if (state.lobbyMode === "fav") {
      setLobbyMode("graph");
    }

    if (state.lobbyMode === "graph") {
      forceGraph.selectedUid = picked.uid;
      forceGraph.onSelectPeer(picked);
      dom.graphSelectedCard.classList.remove("shake");
      void dom.graphSelectedCard.offsetWidth;
      dom.graphSelectedCard.classList.add("shake");
    } else {
      renderLobby();
      const cardEl = dom.peopleList.querySelector(`[data-peer-card-uid="${CSS.escape(picked.uid)}"]`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    const sharedHint = picked.sharedTags && picked.sharedTags.length
      ? ` · 同好 #${picked.sharedTags[0]}`
      : "";
    toast(`✨ 为你寻得最契合伙伴：${picked.alias}（契合 ${picked.resonanceScore}%${sharedHint}）`);
  });

  // Edit My Profile Card Sheet
  dom.btnEditMe.addEventListener("click", () => {
    dom.editAlias.value = state.alias;
    renderAvatarStrip(dom.editAvatarStrip, dom.editAvatarPreview);
    dom.editGenderGroup.querySelectorAll(".gender-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.editGender === state.gender);
    });
    if (dom.editQwenProvider) dom.editQwenProvider.value = state.qwenProvider || "auto";
    if (dom.editQwenKey) dom.editQwenKey.value = state.qwenApiKey || "";
    updateLocationBadges();
    renderDimensionBuilder(editBuilderCfg);
    dom.meModal.classList.remove("hidden");
  });
  dom.meModal.addEventListener("click", (e) => { if (e.target === dom.meModal) dom.meModal.classList.add("hidden"); });
  dom.btnSaveMe.addEventListener("click", () => {
    const a = dom.editAlias.value.trim();
    if (!a) return;
    state.alias = a;
    if (dom.editQwenProvider) state.qwenProvider = dom.editQwenProvider.value || "auto";
    if (dom.editQwenKey) state.qwenApiKey = dom.editQwenKey.value.trim();
    saveLocalProfile();
    dom.meModal.classList.add("hidden");
    if (state.mode === "ws") {
      wsSend({
        type: "register_profile",
        uid: state.uid,
        authToken: state.authToken,
        alias: state.alias,
        gender: state.gender,
        province: state.province,
        city: state.city,
        lat: state.lat,
        lng: state.lng,
        locLabel: state.locLabel,
        avatar: state.avatar,
        tags: state.tags
      });
    } else {
      announceCloudPresence();
      refreshCloudLobbySnapshot();
    }
    toast("名片已保存");
  });

  if (dom.btnLobbyAiSolo) {
    dom.btnLobbyAiSolo.addEventListener("click", () => {
      startSoloAiCompanionMode(true);
    });
  }

  // Private Room Sheet
  dom.btnOpenRoomSheet.addEventListener("click", () => dom.roomModal.classList.remove("hidden"));
  dom.btnCloseRoomModal.addEventListener("click", () => dom.roomModal.classList.add("hidden"));
  dom.roomModal.addEventListener("click", (e) => { if (e.target === dom.roomModal) dom.roomModal.classList.add("hidden"); });

  dom.btnNewRoom.addEventListener("click", () => {
    dom.roomModal.classList.add("hidden");
    sound.ensure();
    if (state.mode === "ws") wsSend({ type: "create_room", chatMode: state.prefChatMode });
    else joinCloudRoom(String(Math.floor(1000 + Math.random() * 9000)), "A", "", [], "av_astro", state.prefChatMode);
  });

  dom.joinRoomForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = dom.roomCodeInput.value.trim().toUpperCase();
    if (!code) return;
    dom.roomModal.classList.add("hidden");
    sound.ensure();
    if (state.mode === "ws") wsSend({ type: "join_room", code, chatMode: state.prefChatMode });
    else joinCloudRoom(code, "B", "", [], "av_astro", state.prefChatMode);
  });

  dom.roomBadge.addEventListener("click", () => {
    const link = `${state.shareUrl}?room=${encodeURIComponent(state.roomCode)}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    toast(`已复制房间链接 #${state.roomCode}`);
  });

  // Human Live Keystroke Streaming (Ultra-low 45ms throttle over WSS!)
  function pushLiveFrame(isBack = false) {
    if (state.mode === "cloud" && state.aiMutualActive) {
      stopCloudAiMode("你已接管键盘");
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_stop", reason: `${state.alias} 已亲自接管聊天` });
    }
    const raw = dom.textarea.value;
    let text = raw;
    let composing = "";
    if (state.composing && state.imeText) {
      composing = state.imeText;
      if (text.endsWith(composing)) text = text.slice(0, text.length - composing.length);
    }
    dom.selfHint.textContent = `${raw.length} / 280`;

    if (state.mode === "ws") {
      wsSend({ type: "live_keystroke", source: "human", text, composing, isBackspace: isBack, mood: state.mood });
    } else if (state.roomCode) {
      state.cloudPendingFrame = {
        t: "key",
        alias: state.alias,
        source: "human",
        text,
        composing,
        isBackspace: isBack,
        mood: state.mood
      };
      if (!state.cloudKeystrokeTimer) {
        state.cloudKeystrokeTimer = setTimeout(() => {
          const f = state.cloudPendingFrame;
          state.cloudKeystrokeTimer = null;
          if (f && state.roomCode) {
            cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, f);
            // Echo once after 180ms if still the latest frame so a newly-subscribing peer catches the first word immediately
            setTimeout(() => {
              if (state.roomCode && state.cloudPendingFrame === f) {
                cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, f);
              }
            }, 180);
          }
        }, 45);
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
    const localMsgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    if (state.mode === "ws") {
      wsSend({ type: "flip_bubble", text: line, mood: state.mood });
    } else {
      appendChatHistoryItem({
        id: localMsgId,
        seat: state.seat,
        uid: state.uid,
        alias: state.alias,
        avatar: state.avatar,
        mood: state.mood,
        source: "human",
        text: line,
        at: Date.now()
      });
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, {
        t: "flip",
        id: localMsgId,
        uid: state.uid,
        alias: state.alias,
        avatar: state.avatar,
        mood: state.mood,
        source: "human",
        text: line
      });
    }
    dom.textarea.value = "";
    state.lastVal = "";
    dom.selfHint.textContent = "0 / 280";
    dom.textarea.focus();
    if (state.soloAiPeer) {
      triggerSoloAiPeerReply(line);
    }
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
      setTopicBanner(q);
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "topic", q });
    }
  });

  // Mutual AI Bot Handover & Solo AI Companion Mode
  dom.btnAi.addEventListener("click", () => {
    sound.ensure();
    if (state.soloAiPeer) {
      stopCloudAiMode("已停止灵感搭子陪聊");
      return;
    }
    if (!state.peerOnline || state.duetMode) {
      startSoloAiCompanionMode(false);
      return;
    }
    if (state.mode === "ws") {
      const wantEnable = !(state.aiMutualActive || state.aiMyConsent);
      wsSend({ type: "toggle_ai_copilot", enable: wantEnable });
    } else {
      if (state.aiMutualActive || state.aiMyConsent) {
        stopCloudAiMode("已停止 AI 托管");
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_stop", reason: `${state.alias} 关闭了 AI 托管` });
      } else {
        state.aiMyConsent = true;
        setAiUiActive(false);
        toast("已邀请对方开启 AI 托管");
        cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_invite", fromAlias: state.alias, skill: state.aiSkill });
      }
    }
  });

  if (dom.btnDuet) {
    dom.btnDuet.addEventListener("click", toggleDuetMode);
  }
  if (dom.duetInput) {
    dom.duetInput.addEventListener("input", () => {
      sound.ensure();
      const val = dom.duetInput.value;
      renderPeerLiveFrame({
        text: val,
        composing: "",
        isBackspace: false,
        mood: "normal",
        source: "human"
      });
    });
    dom.duetInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        dom.btnDuetFlip?.click();
      }
    });
  }
  if (dom.btnDuetFlip) {
    dom.btnDuetFlip.addEventListener("click", () => {
      const val = (dom.duetInput?.value || "").trim();
      if (!val) {
        dom.duetInput?.focus();
        return;
      }
      sound.chime();
      const peerSeat = state.seat === "A" ? "B" : "A";
      appendChatHistoryItem({
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        seat: peerSeat,
        uid: "duet_peer",
        alias: state.peerAlias || "同屏好友",
        avatar: state.peerAvatar || "av_astro",
        mood: "normal",
        source: "human",
        text: val,
        at: Date.now()
      });
      onPeerFlipped(val);
      if (dom.duetInput) dom.duetInput.value = "";
    });
  }

  // Resonance Souvenir Poster Card (噗噗共鸣纪念卡)
  function wrapPosterLines(ctx, text, maxWidth, maxLines) {
    const raw = String(text || "");
    const lines = [];
    let cur = "";
    for (let i = 0; i < raw.length; i++) {
      const test = cur + raw[i];
      if (ctx.measureText(test).width > maxWidth && cur.length > 0) {
        lines.push(cur);
        cur = raw[i];
        if (lines.length >= maxLines) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }

  function posterRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function getLatestPosterQuotes() {
    let myQuote = (dom.textarea?.value || "").trim();
    let peerQuote = "";
    const hist = Array.isArray(state.chatHistory) ? state.chatHistory : [];
    for (let i = hist.length - 1; i >= 0; i--) {
      const item = hist[i];
      if (!item || !item.text) continue;
      const isMine = (item.uid && item.uid === state.uid) || (item.seat && item.seat === state.seat);
      if (isMine && !myQuote) myQuote = item.text;
      if (!isMine && !peerQuote) peerQuote = item.text;
      if (myQuote && peerQuote) break;
    }
    if (!peerQuote) {
      const rawPeer = (dom.peerWords?.textContent || "").trim();
      const ghost = (dom.ghostLine?.textContent || "").trim();
      peerQuote = (!dom.peerWordsWrap?.classList.contains("muted") && rawPeer) ? rawPeer : (ghost || "敲下第一个字，对方那边就实时跳出来啦～");
    }
    if (!myQuote) {
      myQuote = "不用按发送键，每个字都在实时跳动 ✨";
    }
    return { myQuote, peerQuote };
  }

  function renderPosterCanvas() {
    const cvs = dom.posterCanvas;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const palettes = [
      { bg: "#101015", cardBg: "#1A1A23", accent: "#D4F872", badgeInk: "#0E1204", inkMain: "#F5F5F7", inkSub: "#9A9AA8" },
      { bg: "#FFF2F7", cardBg: "#FFFFFF", accent: "#FF5D9E", badgeInk: "#FFFFFF", inkMain: "#221C20", inkSub: "#6E656B" },
      { bg: "#ECFAF8", cardBg: "#FFFFFF", accent: "#0EA5A0", badgeInk: "#FFFFFF", inkMain: "#162625", inkSub: "#5C7472" },
      { bg: "#EAE6DF", cardBg: "#FFFFFF", accent: "#6E8277", badgeInk: "#FFFFFF", inkMain: "#252320", inkSub: "#716C65" }
    ];
    const themeMap = { obsidian: 0, candy: 1, soda: 2, morandi: 3, sunset: 0 };
    const baseIdx = themeMap[state.theme] ?? 0;
    const pal = palettes[(baseIdx + (state.posterStyleIdx || 0)) % palettes.length];

    const W = 720;
    const H = 960;
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = pal.accent;
    posterRoundRect(ctx, 48, 52, 248, 46, 23);
    ctx.fill();
    ctx.fillStyle = pal.badgeInk;
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Boop 噗噗 · 共鸣纪念卡", 70, 82);

    ctx.fillStyle = pal.inkSub;
    ctx.font = "20px sans-serif";
    ctx.fillText(`房间 #${state.roomCode || "LIVE"} · 零发送键树洞`, 420, 82);

    ctx.fillStyle = pal.cardBg;
    posterRoundRect(ctx, 48, 128, 624, 126, 26);
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.font = "bold 20px sans-serif";
    const skillMeta = getActiveSkillMeta();
    ctx.fillText(`破冰话题 · ${skillMeta.icon} ${skillMeta.name}`, 80, 168);
    ctx.fillStyle = pal.inkMain;
    ctx.font = "23px sans-serif";
    const currentTopic = (dom.topicPill?.textContent || "").trim() || TOPICS[0];
    const topicLines = wrapPosterLines(ctx, currentTopic, 560, 2);
    for (let t = 0; t < topicLines.length; t++) {
      ctx.fillText(topicLines[t], 80, 206 + t * 32);
    }

    const { myQuote, peerQuote } = getLatestPosterQuotes();

    ctx.fillStyle = pal.cardBg;
    posterRoundRect(ctx, 48, 282, 624, 240, 32);
    ctx.fill();
    ctx.fillStyle = pal.inkSub;
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(state.peerAlias || "同频搭子", 82, 328);
    ctx.fillStyle = pal.inkMain;
    ctx.font = "bold 27px sans-serif";
    const pLines = wrapPosterLines(ctx, peerQuote, 556, 4);
    for (let i = 0; i < pLines.length; i++) {
      ctx.fillText(pLines[i], 82, 378 + i * 38);
    }

    ctx.fillStyle = pal.cardBg;
    posterRoundRect(ctx, 48, 550, 624, 240, 32);
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`${state.alias || "我"} · 实时敲字瞬间`, 82, 596);
    ctx.fillStyle = pal.inkMain;
    ctx.font = "bold 27px sans-serif";
    const mLines = wrapPosterLines(ctx, myQuote, 556, 4);
    for (let m = 0; m < mLines.length; m++) {
      ctx.fillText(mLines[m], 82, 646 + m * 38);
    }

    const totalCount = Math.max(1, (state.chatHistory ? state.chatHistory.length : 0));
    ctx.fillStyle = pal.inkSub;
    ctx.font = "20px sans-serif";
    ctx.fillText(`本局共鸣互动 ${totalCount} 句 · 纯本地零隐私采集生成`, 48, 864);
    ctx.fillStyle = pal.inkMain;
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Boop 噗噗 · 每个字都不用等发送键", 48, 904);
  }

  if (dom.btnPoster && dom.posterModal) {
    dom.btnPoster.addEventListener("click", () => {
      sound.ensure();
      sound.chime();
      renderPosterCanvas();
      dom.posterModal.classList.remove("hidden");
    });
  }
  if (dom.btnClosePoster && dom.posterModal) {
    dom.btnClosePoster.addEventListener("click", () => {
      dom.posterModal.classList.add("hidden");
    });
    dom.posterModal.addEventListener("click", (e) => {
      if (e.target === dom.posterModal) dom.posterModal.classList.add("hidden");
    });
  }
  if (dom.btnRerenderPoster) {
    dom.btnRerenderPoster.addEventListener("click", () => {
      sound.tick(580);
      state.posterStyleIdx = ((state.posterStyleIdx || 0) + 1) % 4;
      renderPosterCanvas();
      toast("已切换纪念卡配色版式");
    });
  }
  if (dom.btnCopyQuote) {
    dom.btnCopyQuote.addEventListener("click", () => {
      const { myQuote, peerQuote } = getLatestPosterQuotes();
      const text = `【Boop 噗噗共鸣卡】\n${state.peerAlias || "搭子"}：${peerQuote}\n${state.alias || "我"}：${myQuote}`;
      navigator.clipboard?.writeText(text).catch(() => {});
      toast("已复制共鸣金句");
    });
  }
  if (dom.btnSavePoster) {
    dom.btnSavePoster.addEventListener("click", () => {
      renderPosterCanvas();
      const dataUrl = dom.posterCanvas.toDataURL("image/png");
      const fileName = `Boop-噗噗共鸣纪念卡-${Date.now()}.png`;
      if (window.BoopAndroid && typeof window.BoopAndroid.savePosterPng === "function") {
        const ok = window.BoopAndroid.savePosterPng(dataUrl, fileName);
        if (ok) {
          toast("纪念卡已保存至手机相册 Pictures/Boop");
        } else {
          toast("保存纪念卡失败，请重试");
        }
        return;
      }
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("已下载噗噗共鸣纪念卡 PNG");
    });
  }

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
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_accept", sessionId: sid, skill: state.aiSkill });
      toast(`双方 AI 开启「${getActiveSkillMeta().name}」对聊`);
      startCloudAiBotTurn(0, sid);
    }
  });

  dom.btnAiDecline.addEventListener("click", () => {
    dom.aiInviteModal.classList.add("hidden");
    if (state.mode === "ws") wsSend({ type: "respond_ai_copilot", accept: false });
    else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "ai_stop", reason: `${state.alias} 选择亲自打字` });
  });

  dom.btnNudge.addEventListener("click", () => {
    sound.chime();
    if (state.mode === "ws") wsSend({ type: "pulse_knock" });
    else cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "nudge", alias: state.alias });
  });

  // Shared Reactions: Pure Borderless Pop-Zoom Emojis + Collapsible Fun Drawer + Fullscreen FX!
  if (dom.btnMoreEmoji && dom.emojiDrawer) {
    dom.btnMoreEmoji.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.tick(520);
      const willOpen = dom.emojiDrawer.classList.contains("hidden");
      dom.emojiDrawer.classList.toggle("hidden", !willOpen);
      dom.btnMoreEmoji.classList.toggle("open", willOpen);
      dom.btnMoreEmoji.setAttribute("aria-expanded", String(willOpen));
    });
  }

  dom.reactionTray.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-kind]");
    if (!chip) return;
    const kind = chip.dataset.kind;
    const mode = chip.dataset.mode || "pop";
    if (state.mode === "ws") {
      wsSend({ type: "reaction_wave", kind, mode, xRatio: 0.5 });
    } else {
      fx.play(kind, mode);
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "react", alias: state.alias, kind, mode });
    }
    // Auto-collapse fullscreen FX drawer or keep open for rapid multi-boop? If fullscreen FX, collapse cleanly so user sees full fireworks!
    if (mode === "fullscreen" && dom.emojiDrawer && !dom.emojiDrawer.classList.contains("hidden")) {
      dom.emojiDrawer.classList.add("hidden");
      if (dom.btnMoreEmoji) {
        dom.btnMoreEmoji.classList.remove("open");
        dom.btnMoreEmoji.setAttribute("aria-expanded", "false");
      }
    }
  });

  dom.btnKeep.addEventListener("click", () => {
    sound.tick(560);
    dom.btnKeep.classList.add("active");
    upsertFavoritePeer({
      peerUid: state.peerUid,
      peerAlias: state.peerAlias,
      peerAvatar: state.peerAvatar,
      peerLoc: state.peerLoc,
      peerTags: state.peerTags,
      channelPin: state.roomCode
    });
    if (state.mode === "ws") {
      wsSend({ type: "keep_stranger" });
    } else {
      cloudPub(`${CLOUD_ROOM_PREFIX}${state.roomCode}`, { t: "keep", alias: state.alias });
      if (state.cloudKeepPeer) finalizeCloudBond();
      else toast("已加入「收藏」列表，可在大厅随时查看在线状态");
    }
  });

  // Explicit Exit Room Button
  function leaveCurrentRoom(fromPeerLeave = false) {
    stopCloudAiMode();
    state.duetMode = false;
    if (dom.btnDuet) dom.btnDuet.classList.remove("active");
    if (dom.duetInputRow) dom.duetInputRow.classList.add("hidden");
    if (dom.posterModal) dom.posterModal.classList.add("hidden");
    clearInterval(state.cloudRoomHeartbeat);
    fx.clear();
    if (state.mode === "ws") {
      if (!fromPeerLeave) wsSend({ type: "leave_room" });
    } else {
      if (state.roomCode) {
        const oldTopic = `${CLOUD_ROOM_PREFIX}${state.roomCode}`;
        if (!fromPeerLeave) cloudPub(oldTopic, { t: "leave", alias: state.alias });
        setTimeout(() => cloudUnsub(oldTopic), 250);
      }
      state.roomCode = "";
      state.peerOnline = false;
      announceCloudPresence();
      setTimeout(announceCloudPresence, 300);
    }
    state.roomCode = "";
    state.peerOnline = false;
    // Clear any stale 'in_room' marker on peers so exiting a chat immediately allows re-booping/re-chatting
    for (const p of state.cloudPeersMap.values()) {
      if (p.presence === "in_room") p.presence = "idle";
    }
    state.peers = (state.peers || []).map((p) => ({
      ...p,
      presence: p.presence === "in_room" ? "idle" : p.presence
    }));
    showView(dom.vLobby);
    renderLobby();
  }

  dom.btnLeave.addEventListener("click", () => leaveCurrentRoom(false));

  // One-Tap Local Trace Wipe (Zero-Registration Privacy Guarantee)
  if (dom.btnWipeLocal) {
    dom.btnWipeLocal.addEventListener("click", () => {
      if (!confirm("确定一键抹除本机保存的昵称、标签、常聊房间与全部本地聊天痕迹吗？")) return;
      try {
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith(storePrefix) || k.startsWith("boop7_") || k.startsWith("boop6_"))) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));
      } catch (_) {}
      dom.meModal.classList.add("hidden");
      toast("已抹除全部本机痕迹，即将恢复全新状态");
      setTimeout(() => location.reload(), 450);
    });
  }

  // Android / Mobile VisualViewport Soft-Keyboard Height Sync
  function syncViewportHeight() {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (h > 200) {
      document.documentElement.style.setProperty("--app-height", `${Math.round(h)}px`);
    }
  }
  syncViewportHeight();
  window.addEventListener("resize", syncViewportHeight);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportHeight);
  }

  // Native Android Hardware Back Hook: returns true if an overlay/drawer/room was closed cleanly
  window.__boopHandleBack = function () {
    if (dom.posterModal && !dom.posterModal.classList.contains("hidden")) {
      dom.posterModal.classList.add("hidden");
      return true;
    }
    if (dom.emojiDrawer && !dom.emojiDrawer.classList.contains("hidden")) {
      dom.emojiDrawer.classList.add("hidden");
      if (dom.btnMoreEmoji) {
        dom.btnMoreEmoji.classList.remove("open");
        dom.btnMoreEmoji.setAttribute("aria-expanded", "false");
      }
      return true;
    }
    if (dom.themePop && !dom.themePop.classList.contains("hidden")) {
      dom.themePop.classList.add("hidden");
      return true;
    }
    if (dom.aiInviteModal && !dom.aiInviteModal.classList.contains("hidden")) {
      dom.btnAiDecline.click();
      return true;
    }
    if (dom.callModal && !dom.callModal.classList.contains("hidden")) {
      if (!dom.callOutBtns.classList.contains("hidden")) dom.btnCancelCall.click();
      else dom.btnDecline.click();
      return true;
    }
    if (dom.roomModal && !dom.roomModal.classList.contains("hidden")) {
      dom.roomModal.classList.add("hidden");
      return true;
    }
    if (dom.meModal && !dom.meModal.classList.contains("hidden")) {
      dom.meModal.classList.add("hidden");
      return true;
    }
    if (dom.vLive && dom.vLive.classList.contains("active")) {
      leaveCurrentRoom();
      return true;
    }
    if (state.matching && dom.btnMatch) {
      dom.btnMatch.click();
      return true;
    }
    return false;
  };

  bootTransport();
})();
