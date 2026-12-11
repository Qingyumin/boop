/**
 * Boop 5.0 Production Server · 100% Real-Human Edition (Zero Bots, Zero Fake Counts)
 *
 * Core Principles:
 *   1. ZERO Simulated Peers: Every person in the Online Lobby, Channel Counts, and Matchmaking Queue
 *      is a genuine live WebSocket human connection authenticated against SQLite (`src/store.js`).
 *   2. Real Presence & Ringing:
 *      - Live Lobby broadcasts real online users (`idle` vs `in_room`) + exact per-tag online counts.
 *      - Direct Call (`call_user` -> `incoming_call` -> `respond_call`): ring any online colleague/stranger!
 *      - Pure Real-Human Matchmaking (`match_stranger`): pairs two real waiting humans by highest tag resonance;
 *        never spawns a fake bot if you are the only person waiting.
 *   3. Two-Sided Consensual AI Co-Pilot (`src/ai-gateway.js`):
 *      - Only between two real humans who BOTH click consent in a room.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const os = require("os");

const store = require("./src/store");
const aiGateway = require("./src/ai-gateway");
const distEngine = require("./public/distance-engine");

const PORT = Number(process.env.PORT || 3680);
const PUBLIC_DIR = path.join(__dirname, "public");
const EXTRA_STATIC_DIRS = {
  "/releases/": path.join(__dirname, "releases"),
  "/xhs-minitool/": path.join(__dirname, "xhs-minitool"),
  "/xhs-launch/": path.join(__dirname, "xhs-launch")
};
const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".apk": "application/vnd.android.package-archive",
  ".zip": "application/zip",
  ".md": "text/markdown; charset=utf-8"
};

const TAG_CATALOG = distEngine.CAPSULE_CATEGORIES;

const ICEBREAKER_DECK = [
  "刷过三遍以上的一部剧或电影？",
  "明天突然放假七天，第一站去哪？",
  "耳机里最舍不得切走的一首歌？",
  "最近哪一瞬间让你觉得很治愈？"
];

function computeResonance(userOrTagsA = [], userOrTagsB = []) {
  const uA = Array.isArray(userOrTagsA) ? { tags: userOrTagsA } : userOrTagsA;
  const uB = Array.isArray(userOrTagsB) ? { tags: userOrTagsB } : userOrTagsB;
  return distEngine.computeSocialDistance(uA, uB);
}

// Live Real-Human State
const rooms = new Map();             // roomCode -> Room
const matchQueue = [];               // Array<Client> (real waiting humans only)
const allClients = new Set();        // All open WebSocket connections
const authedByUid = new Map();       // uid -> Set<Client> (supports multi-tab cleanly)
const pendingCalls = new Map();      // callId -> { callId, caller, callee, timer }

function getLanUrls() {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        urls.push({ name, ip: net.address, url: `http://${net.address}:${PORT}` });
      }
    }
  }
  return urls;
}

/**
 * Snapshot of REAL online authenticated users (deduplicated by uid)
 */
function getRealOnlineUsersSnapshot() {
  const users = [];
  for (const [uid, clientSet] of authedByUid.entries()) {
    // Pick active client representative (prefer one in a room or matching)
    let rep = null;
    for (const c of clientSet) {
      if (!c.socket.destroyed) {
        rep = c;
        if (c.roomCode || matchQueue.includes(c)) break;
      }
    }
    if (!rep) continue;
    let presence = "idle";
    if (rep.roomCode) presence = "in_room";
    else if (matchQueue.includes(rep)) presence = "matching";

    users.push({
      uid,
      alias: rep.alias,
      gender: rep.gender || "",
      province: rep.province || "",
      city: rep.city || "",
      lat: typeof rep.lat === "number" ? rep.lat : null,
      lng: typeof rep.lng === "number" ? rep.lng : null,
      locLabel: rep.locLabel || rep.city || "",
      avatar: rep.avatar || "av_cat",
      statusLine: rep.statusLine || "",
      personaBio: rep.personaBio || "",
      tags: rep.tags || [],
      vibeScore: rep.vibeScore || 5.0,
      presence
    });
  }
  return users;
}

function broadcastLobbyPresence() {
  const allOnline = getRealOnlineUsersSnapshot();
  const tagCounts = {};
  for (const u of allOnline) {
    for (const t of u.tags) {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    }
  }

  for (const client of allClients) {
    if (!client.uid || client.socket.destroyed) continue;
    const peers = allOnline
      .filter((u) => u.uid !== client.uid)
      .map((u) => {
        const res = computeResonance(client, u);
        return {
          ...u,
          distance: res.distance,
          distanceLabel: res.distanceLabel,
          geoKm: res.geoKm,
          geoText: res.geoText,
          resonanceScore: res.score,
          sharedTags: res.sharedTags
        };
      })
      .sort((a, b) => {
        const availA = a.presence === "in_room" ? 0 : 1;
        const availB = b.presence === "in_room" ? 0 : 1;
        if (availA !== availB) return availB - availA;
        return a.distance - b.distance;
      });

    const onlineUidSet = new Set(allOnline.map((u) => u.uid));
    const bonds = store.listBonds(client.uid).map((b) => ({
      ...b,
      peerOnline: onlineUidSet.has(b.peerUid)
    }));

    safeSend(client, {
      type: "lobby_snapshot",
      onlineTotal: allOnline.length,
      waitingInQueue: matchQueue.length,
      tagCounts,
      peers,
      bonds
    });
  }
}

// WebSocket RFC 6455 Framing
function encodeWsFrame(obj) {
  const json = typeof obj === "string" ? obj : JSON.stringify(obj);
  const data = Buffer.from(json, "utf8");
  const len = data.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, data]);
}

function parseWsFrames(buffer) {
  const messages = [];
  let offset = 0;
  while (offset + 2 <= buffer.length) {
    const firstByte = buffer[offset];
    const secondByte = buffer[offset + 1];
    const opcode = firstByte & 0x0f;
    const isMasked = (secondByte & 0x80) !== 0;
    let payloadLen = secondByte & 0x7f;
    let cursor = offset + 2;

    if (payloadLen === 126) {
      if (cursor + 2 > buffer.length) break;
      payloadLen = buffer.readUInt16BE(cursor);
      cursor += 2;
    } else if (payloadLen === 127) {
      if (cursor + 8 > buffer.length) break;
      payloadLen = Number(buffer.readBigUInt64BE(cursor));
      cursor += 8;
    }

    const maskBytes = isMasked ? 4 : 0;
    if (cursor + maskBytes + payloadLen > buffer.length) break;

    let payload = buffer.subarray(cursor + maskBytes, cursor + maskBytes + payloadLen);
    if (isMasked) {
      const mask = buffer.subarray(cursor, cursor + 4);
      const unmasked = Buffer.allocUnsafe(payloadLen);
      for (let i = 0; i < payloadLen; i++) unmasked[i] = payload[i] ^ mask[i & 3];
      payload = unmasked;
    }

    offset = cursor + maskBytes + payloadLen;
    if (opcode === 0x8) messages.push({ type: "close" });
    else if (opcode === 0x9) messages.push({ type: "ping", data: payload });
    else if (opcode === 0x1) messages.push({ type: "text", text: payload.toString("utf8") });
  }
  return { messages, remaining: buffer.subarray(offset) };
}

function safeSend(client, payload) {
  if (!client || !client.socket || client.socket.destroyed || !client.socket.writable) return;
  try {
    client.socket.write(encodeWsFrame(payload));
  } catch (_) {}
}

function registerUidConnection(client, uid) {
  if (client.uid && client.uid !== uid) {
    const oldSet = authedByUid.get(client.uid);
    if (oldSet) {
      oldSet.delete(client);
      if (oldSet.size === 0) authedByUid.delete(client.uid);
    }
  }
  client.uid = uid;
  if (!authedByUid.has(uid)) authedByUid.set(uid, new Set());
  authedByUid.get(uid).add(client);
}

function findIdleClientByUid(uid) {
  const set = authedByUid.get(uid);
  if (!set) return null;
  for (const c of set) {
    if (!c.socket.destroyed && !c.roomCode) return c;
  }
  // Fallback: if the peer has an active socket that was left in a solo/stale room, allow calling them
  for (const c of set) {
    if (!c.socket.destroyed) return c;
  }
  return null;
}

function getOrCreateRoom(code, mode = "pin", initialChatMode = "boop") {
  let room = rooms.get(code);
  if (!room) {
    const persistedSparks = store.listRoomMessages(code);
    room = {
      code,
      mode,
      chatMode: initialChatMode === "chat" ? "chat" : "boop",
      seats: new Map(),
      liveState: {
        A: { text: "", composing: "", mood: "normal", source: "human" },
        B: { text: "", composing: "", mood: "normal", source: "human" }
      },
      sparks: persistedSparks,
      keepVotes: new Set(),
      permanentPin: null,
      aiConsent: new Set(),
      aiDelegatedSeats: new Set(),
      aiAbortController: null,
      aiLoopRunning: false,
      aiTurnCount: 0,
      icebreakerIdx: Math.floor(Math.random() * ICEBREAKER_DECK.length)
    };
    rooms.set(code, room);
  }
  return room;
}

function broadcastRoom(room, payload, excludeClient = null) {
  for (const [, peer] of room.seats.entries()) {
    if (peer !== excludeClient) safeSend(peer, payload);
  }
}

function buildRoster(room) {
  const roster = {};
  for (const s of ["A", "B"]) {
    const p = room.seats.get(s);
    roster[s] = p
      ? {
          online: true,
          uid: p.uid,
          alias: p.alias,
          gender: p.gender || "",
          province: p.province || "",
          city: p.city || "",
          lat: typeof p.lat === "number" ? p.lat : null,
          lng: typeof p.lng === "number" ? p.lng : null,
          locLabel: p.locLabel || p.city || "",
          avatar: p.avatar || "av_cat",
          statusLine: p.statusLine || "",
          personaBio: p.personaBio || "",
          tags: p.tags || [],
          vibeScore: p.vibeScore || 5.0
        }
      : { online: false };
  }
  return roster;
}

function buildRoomResonance(room) {
  const a = room.seats.get("A");
  const b = room.seats.get("B");
  if (!a || !b) return { score: null, sharedTags: [] };
  return computeResonance(a, b);
}

function stopRoomAiLoop(room) {
  if (room.aiAbortController) {
    try { room.aiAbortController.abort(); } catch (_) {}
    room.aiAbortController = null;
  }
  room.aiLoopRunning = false;
}

function broadcastAiState(room, noticeText = "") {
  const mutualActive = room.aiConsent.has("A") && room.aiConsent.has("B");
  broadcastRoom(room, {
    type: "ai_copilot_state",
    consentA: room.aiConsent.has("A"),
    consentB: room.aiConsent.has("B"),
    mutualActive,
    delegatedA: mutualActive && room.aiDelegatedSeats.has("A"),
    delegatedB: mutualActive && room.aiDelegatedSeats.has("B"),
    notice: noticeText
  });
}

/**
 * Mutual-Consent AI Co-Pilot between TWO REAL HUMANS
 */
async function runRoomAiLoop(room) {
  if (room.aiLoopRunning) return;
  const mutual = room.aiConsent.has("A") && room.aiConsent.has("B");
  if (!mutual || room.aiDelegatedSeats.size === 0) return;

  room.aiLoopRunning = true;
  const abortCtrl = new AbortController();
  room.aiAbortController = abortCtrl;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let speakerSeat = room.aiDelegatedSeats.has("A") ? "A" : "B";

  try {
    while (!abortCtrl.signal.aborted) {
      if (!(room.aiConsent.has("A") && room.aiConsent.has("B"))) break;
      if (!room.aiDelegatedSeats.has(speakerSeat)) {
        const alt = speakerSeat === "A" ? "B" : "A";
        if (room.aiDelegatedSeats.has(alt)) speakerSeat = alt;
        else break;
      }

      const speaker = room.seats.get(speakerSeat);
      const listenerSeat = speakerSeat === "A" ? "B" : "A";
      const listener = room.seats.get(listenerSeat);
      if (!speaker || !listener) break;

      if (speaker.uid) {
        const quota = store.consumeAiQuota(speaker.uid, store.getAiRuntimeConfig().dailyQuotaPerUser);
        if (!quota.allowed) {
          room.aiConsent.clear();
          room.aiDelegatedSeats.clear();
          broadcastAiState(room, "今日免费 AI 破冰句数已达上限，恢复真人实时敲字");
          break;
        }
      }

      const res = computeResonance(speaker.tags, listener.tags, listener.vibeScore);
      const promptCtx = {
        speakerAlias: speaker.alias,
        speakerBio: speaker.personaBio,
        speakerTags: speaker.tags,
        listenerAlias: listener.alias,
        listenerTags: listener.tags,
        sharedTags: res.sharedTags,
        icebreaker: ICEBREAKER_DECK[room.icebreakerIdx % ICEBREAKER_DECK.length]
      };

      const result = await aiGateway.generateAiTwinStream({
        promptCtx,
        recentSparks: room.sparks,
        turnIndex: room.aiTurnCount++,
        abortSignal: abortCtrl.signal,
        onFrame: (partialText) => {
          room.liveState[speakerSeat] = { text: partialText, composing: "", mood: "normal", source: "ai_twin" };
          broadcastRoom(room, {
            type: "live_stream_frame",
            seat: speakerSeat,
            source: "ai_twin",
            alias: speaker.alias,
            text: partialText,
            composing: "",
            isBackspace: false,
            mood: "normal",
            ts: Date.now()
          });
        }
      });

      if (abortCtrl.signal.aborted || !result.text) break;
      await sleep(1150);
      if (abortCtrl.signal.aborted) break;

      const spark = store.appendRoomMessage({
        id: crypto.randomUUID(),
        roomCode: room.code,
        uid: speaker.uid,
        seat: speakerSeat,
        alias: `${speaker.alias} · AI分身`,
        avatar: speaker.avatar || "av_cat",
        source: "ai_twin",
        mood: "normal",
        text: result.text,
        ts: Date.now()
      }) || {
        id: crypto.randomUUID(),
        uid: speaker.uid,
        seat: speakerSeat,
        alias: `${speaker.alias} · AI分身`,
        avatar: speaker.avatar || "av_cat",
        source: "ai_twin",
        engine: result.engine,
        text: result.text,
        ts: Date.now()
      };
      spark.engine = result.engine;
      room.sparks.push(spark);
      if (room.sparks.length > 80) room.sparks.shift();
      room.liveState[speakerSeat] = { text: "", composing: "", mood: "normal", source: "ai_twin" };

      broadcastRoom(room, { type: "bubble_flipped", seat: speakerSeat, source: "ai_twin", engine: result.engine, spark });

      const nextSeat = speakerSeat === "A" ? "B" : "A";
      if (room.aiDelegatedSeats.has(nextSeat)) speakerSeat = nextSeat;

      if (room.aiTurnCount >= 6) {
        room.aiDelegatedSeats.clear();
        room.aiConsent.clear();
        broadcastAiState(room, "AI 分身已完成破冰暖场，麦克风交还两位真人！");
        break;
      }
      await sleep(850);
    }
  } finally {
    room.aiLoopRunning = false;
  }
}

function removeFromMatchQueue(client) {
  const idx = matchQueue.indexOf(client);
  if (idx !== -1) {
    matchQueue.splice(idx, 1);
    client.focusTag = null;
    return true;
  }
  return false;
}

function leaveCurrentRoom(client, shouldBroadcastLobby = true) {
  const wasQueued = removeFromMatchQueue(client);
  if (!client.roomCode) {
    if (wasQueued && shouldBroadcastLobby) broadcastLobbyPresence();
    return;
  }

  const room = rooms.get(client.roomCode);
  const prevSeat = client.seat;
  client.roomCode = null;
  client.seat = null;

  if (room) {
    if (prevSeat && room.seats.get(prevSeat) === client) {
      room.seats.delete(prevSeat);
      room.liveState[prevSeat] = { text: "", composing: "", mood: "normal", source: "human" };
      room.aiConsent.delete(prevSeat);
      room.aiDelegatedSeats.delete(prevSeat);
    }
    stopRoomAiLoop(room);

    if (room.seats.size === 0) {
      rooms.delete(room.code);
    } else {
      // When one party exits a 1-on-1 chat, cleanly dissolve the session for the remaining peer too
      // so neither side gets stuck in an empty room with "in_room / 在聊" status!
      for (const [remSeat, remPeer] of Array.from(room.seats.entries())) {
        room.seats.delete(remSeat);
        remPeer.roomCode = null;
        remPeer.seat = null;
        safeSend(remPeer, {
          type: "roster_update",
          event: "left",
          actorSeat: prevSeat,
          actorAlias: client.alias,
          roster: { A: { online: false }, B: { online: false } }
        });
      }
      rooms.delete(room.code);
    }
  }

  if (shouldBroadcastLobby) broadcastLobbyPresence();
}

function assignClientToRoom(client, room, preferredSeat) {
  leaveCurrentRoom(client, false);
  let seat = null;
  if (preferredSeat && ["A", "B"].includes(preferredSeat) && !room.seats.has(preferredSeat)) seat = preferredSeat;
  else if (!room.seats.has("A")) seat = "A";
  else if (!room.seats.has("B")) seat = "B";

  if (!seat) {
    safeSend(client, { type: "error", message: `房间 #${room.code} 已满员（每间房限两位真人私密同频）` });
    return false;
  }

  // Prevent a user from joining the same room with two tabs of the same UID
  const otherSeat = seat === "A" ? "B" : "A";
  const otherPeer = room.seats.get(otherSeat);
  if (otherPeer && otherPeer.uid && otherPeer.uid === client.uid) {
    safeSend(client, { type: "error", message: "你已经在该房间中了，请将链接发给另一位同事/朋友加入" });
    return false;
  }

  client.roomCode = room.code;
  client.seat = seat;
  if (otherPeer && otherPeer.uid) {
    client.lastPeerUid = otherPeer.uid;
    otherPeer.lastPeerUid = client.uid;
  }
  room.seats.set(seat, client);

  const resonance = buildRoomResonance(room);
  safeSend(client, {
    type: "room_joined",
    roomCode: room.code,
    mode: room.mode,
    chatMode: room.chatMode || "boop",
    seat,
    alias: client.alias,
    roster: buildRoster(room),
    resonance,
    icebreaker: ICEBREAKER_DECK[room.icebreakerIdx % ICEBREAKER_DECK.length],
    liveState: room.liveState,
    sparks: room.sparks,
    aiState: {
      consentA: room.aiConsent.has("A"),
      consentB: room.aiConsent.has("B"),
      mutualActive: room.aiConsent.has("A") && room.aiConsent.has("B")
    }
  });

  broadcastRoom(room, {
    type: "roster_update",
    event: "joined",
    actorSeat: seat,
    actorAlias: client.alias,
    roster: buildRoster(room),
    resonance
  }, client);

  return true;
}

function handleClientMessage(client, msg) {
  if (!msg || typeof msg.type !== "string") return;

  // 1. Check saved session (`auth_resume`)
  if (msg.type === "auth_resume") {
    const user = store.getAuthenticatedUser(msg.uid, msg.authToken);
    if (!user) {
      safeSend(client, { type: "auth_required" });
      return;
    }
    client.authToken = user.authToken;
    client.alias = user.alias;
    client.gender = user.gender;
    client.province = user.province;
    client.city = user.city;
    client.lat = user.lat;
    client.lng = user.lng;
    client.locLabel = user.locLabel;
    client.avatar = user.avatar;
    client.statusLine = user.statusLine;
    client.personaBio = user.personaBio;
    client.tags = user.tags;
    client.vibeScore = user.vibeScore;
    registerUidConnection(client, user.uid);

    safeSend(client, { type: "auth_ready", user });
    broadcastLobbyPresence();
    return;
  }

  // 2. Passwordless Profile Card Update (`register_profile`)
  if (msg.type === "register_profile") {
    try {
      const user = store.upsertRealUser({
        uid: msg.uid || client.uid,
        authToken: msg.authToken || client.authToken,
        alias: msg.alias,
        gender: msg.gender,
        province: msg.province,
        city: msg.city,
        lat: msg.lat,
        lng: msg.lng,
        locLabel: msg.locLabel,
        avatar: msg.avatar,
        statusLine: msg.statusLine,
        personaBio: msg.personaBio,
        tags: msg.tags
      });
      client.authToken = user.authToken;
      client.alias = user.alias;
      client.gender = user.gender;
      client.province = user.province;
      client.city = user.city;
      client.lat = user.lat;
      client.lng = user.lng;
      client.locLabel = user.locLabel;
      client.avatar = user.avatar;
      client.statusLine = user.statusLine;
      client.personaBio = user.personaBio;
      client.tags = user.tags;
      client.vibeScore = user.vibeScore;
      registerUidConnection(client, user.uid);

      safeSend(client, { type: "auth_ready", user });
      broadcastLobbyPresence();
    } catch (e) {
      safeSend(client, { type: "error", message: e.message || "建档失败" });
    }
    return;
  }

  // Require real authentication for all social/room operations
  if (!client.uid) {
    safeSend(client, { type: "auth_required" });
    return;
  }

  // 3. Direct Ringing Call to an Online Colleague / Stranger (`call_user`)
  if (msg.type === "call_user") {
    const targetUid = String(msg.targetUid || "");
    if (!targetUid || targetUid === client.uid) return;
    const targetClient = findIdleClientByUid(targetUid);
    if (!targetClient) {
      safeSend(client, { type: "error", message: "对方当前正忙在别的房间，或刚刚离线" });
      broadcastLobbyPresence();
      return;
    }

    const callId = "call_" + crypto.randomBytes(5).toString("hex");
    const res = computeResonance(client, targetClient);

    const timer = setTimeout(() => {
      const c = pendingCalls.get(callId);
      if (!c) return;
      pendingCalls.delete(callId);
      safeSend(c.caller, { type: "call_ended", reason: "对方暂未接听呼叫" });
      safeSend(c.callee, { type: "call_cancelled", callId });
    }, 25000);

    pendingCalls.set(callId, { callId, caller: client, callee: targetClient, chatMode: msg.chatMode === "chat" ? "chat" : "boop", timer });

    safeSend(client, {
      type: "outgoing_call",
      callId,
      targetAlias: targetClient.alias
    });

    safeSend(targetClient, {
      type: "incoming_call",
      callId,
      chatMode: msg.chatMode === "chat" ? "chat" : "boop",
      fromUid: client.uid,
      fromAlias: client.alias,
      fromAvatar: client.avatar || "av_cat",
      fromCity: client.locLabel || client.city || "",
      geoText: res.geoText || "",
      fromStatus: client.statusLine,
      sharedTags: res.sharedTags,
      distance: res.distance,
      resonanceScore: res.score
    });
    return;
  }

  if (msg.type === "cancel_call") {
    const c = pendingCalls.get(msg.callId);
    if (c && c.caller === client) {
      clearTimeout(c.timer);
      pendingCalls.delete(msg.callId);
      safeSend(c.callee, { type: "call_cancelled", callId: msg.callId });
    }
    return;
  }

  if (msg.type === "respond_call") {
    const c = pendingCalls.get(msg.callId);
    if (!c || c.callee !== client) {
      safeSend(client, { type: "error", message: "该呼叫已过期或已取消" });
      return;
    }
    clearTimeout(c.timer);
    pendingCalls.delete(msg.callId);

    if (!msg.accept) {
      safeSend(c.caller, { type: "call_ended", reason: `${client.alias} 婉拒了本次同频邀请` });
      return;
    }

    if (c.caller.socket.destroyed || c.caller.roomCode) {
      safeSend(client, { type: "error", message: "呼叫方已进入其他房间或已离线" });
      return;
    }

    let code = "R" + crypto.randomInt(1000, 9999);
    while (rooms.has(code)) code = "R" + crypto.randomInt(1000, 9999);
    const room = getOrCreateRoom(code, "direct", c.chatMode || "boop");
    assignClientToRoom(c.caller, room, "A");
    assignClientToRoom(c.callee, room, "B");
    broadcastLobbyPresence();
    return;
  }

  // 4. 100% Real-Human Matchmaking Queue (NEVER spawns fake bots!)
  if (msg.type === "match_stranger") {
    leaveCurrentRoom(client, false);
    const focusTag = msg.focusTag ? String(msg.focusTag).trim() : null;
    client.focusTag = focusTag;
    client.prefChatMode = msg.chatMode === "chat" ? "chat" : "boop";

    // Search real waiting queue for another distinct real human (`candidate.uid !== client.uid`)
    let bestPeer = null;
    let bestScore = -1;
    for (const candidate of matchQueue) {
      if (candidate !== client && candidate.uid !== client.uid && !candidate.socket.destroyed) {
        const res = computeResonance(client, candidate);
        const focusBonus = focusTag && (candidate.focusTag === focusTag || candidate.tags.includes(focusTag)) ? 25 : 0;
        const modeBonus = candidate.prefChatMode === client.prefChatMode ? 12 : 0;
        const total = res.score + focusBonus + modeBonus;
        if (total > bestScore) {
          bestScore = total;
          bestPeer = candidate;
        }
      }
    }

    if (bestPeer) {
      removeFromMatchQueue(bestPeer);
      let code = "M" + crypto.randomInt(1000, 9999);
      while (rooms.has(code)) code = "M" + crypto.randomInt(1000, 9999);
      const roomChatMode = (bestPeer.prefChatMode === "chat" || client.prefChatMode === "chat") ? "chat" : "boop";
      const room = getOrCreateRoom(code, "stranger", roomChatMode);
      assignClientToRoom(bestPeer, room, "A");
      assignClientToRoom(client, room, "B");
      broadcastLobbyPresence();
      return;
    }

    // No other real human waiting yet -> stay in genuine real-human radar queue!
    matchQueue.push(client);
    safeSend(client, {
      type: "matching_radar",
      focusTag,
      waitingCount: matchQueue.length,
      onlineTotal: authedByUid.size
    });
    broadcastLobbyPresence();
    return;
  }

  if (msg.type === "cancel_match") {
    removeFromMatchQueue(client);
    safeSend(client, { type: "match_cancelled" });
    broadcastLobbyPresence();
    return;
  }

  // 5. Private 4-Digit Room / Colleague Invite Link
  if (msg.type === "create_room") {
    let code = String(crypto.randomInt(1000, 9999));
    while (rooms.has(code)) code = String(crypto.randomInt(1000, 9999));
    const room = getOrCreateRoom(code, "pin", msg.chatMode === "chat" ? "chat" : "boop");
    assignClientToRoom(client, room, "A");
    broadcastLobbyPresence();
    return;
  }

  if (msg.type === "join_room") {
    const clean = String(msg.code || "").trim().toUpperCase().slice(0, 8);
    if (!clean) {
      safeSend(client, { type: "error", message: "请输入有效房间频段码" });
      return;
    }
    store.touchBondChannel(clean);
    const room = getOrCreateRoom(clean, "pin", msg.chatMode === "chat" ? "chat" : "boop");
    assignClientToRoom(client, room);
    broadcastLobbyPresence();
    return;
  }

  if (msg.type === "leave_room") {
    leaveCurrentRoom(client, true);
    return;
  }

  if (msg.type === "submit_vibe_rating") {
    const stars = Math.max(1, Math.min(5, Number(msg.stars || 5)));
    if (client.lastPeerUid) {
      const updatedPeerScore = store.recordVibeRating(client.lastPeerUid, stars);
      const peerSet = authedByUid.get(client.lastPeerUid);
      if (peerSet && updatedPeerScore) {
        for (const pc of peerSet) {
          pc.vibeScore = updatedPeerScore;
          safeSend(pc, { type: "vibe_updated", vibeScore: updatedPeerScore });
        }
      }
      client.lastPeerUid = null;
    }
    broadcastLobbyPresence();
    return;
  }

  // Room-Scoped Live Stream Actions
  const room = client.roomCode ? rooms.get(client.roomCode) : null;
  if (!room || !client.seat) return;

  if (msg.type === "live_keystroke") {
    const isClientEdgeAi = msg.source === "ai_twin" && room.aiConsent.has("A") && room.aiConsent.has("B");

    if (!isClientEdgeAi && room.aiDelegatedSeats.has(client.seat)) {
      room.aiDelegatedSeats.delete(client.seat);
      stopRoomAiLoop(room);
      broadcastAiState(room, `${client.alias} 敲击键盘亲自接管了实时对话`);
      runRoomAiLoop(room);
    }

    const text = String(msg.text || "").slice(0, 280);
    const composing = String(msg.composing || "").slice(0, 60);
    const mood = ["normal", "whisper", "shout"].includes(msg.mood) ? msg.mood : "normal";
    const source = isClientEdgeAi ? "ai_twin" : "human";

    const prevLen = (room.liveState[client.seat]?.text || "").length;
    const isBackspace = Boolean(msg.isBackspace || text.length < prevLen);
    client.backspaceBurst = isBackspace ? (client.backspaceBurst || 0) + 1 : 0;

    room.liveState[client.seat] = { text, composing, mood, source };

    broadcastRoom(room, {
      type: "live_stream_frame",
      seat: client.seat,
      source,
      alias: client.alias,
      text,
      composing,
      isBackspace,
      backspaceBurst: client.backspaceBurst,
      mood,
      ts: Date.now()
    }, isClientEdgeAi ? null : client);
    return;
  }

  if (msg.type === "toggle_ai_copilot") {
    const otherSeat = client.seat === "A" ? "B" : "A";
    const otherPeer = room.seats.get(otherSeat);
    if (!otherPeer) {
      safeSend(client, { type: "error", message: "需等待另一位真人进入房间后，双方共同授权才能开启 AI 托管" });
      return;
    }

    const wantEnable = Boolean(msg.enable);
    if (!wantEnable) {
      room.aiConsent.clear();
      room.aiDelegatedSeats.clear();
      stopRoomAiLoop(room);
      broadcastAiState(room, `${client.alias} 关闭了 AI 托管，恢复纯真人实时敲字`);
      return;
    }

    room.aiConsent.add(client.seat);
    room.aiDelegatedSeats.add(client.seat);
    room.aiTurnCount = 0;

    if (room.aiConsent.has(otherSeat)) {
      room.aiDelegatedSeats.add(otherSeat);
      broadcastAiState(room, "双方已接受，AI 机器人正在托管代聊（按任意键随时接管）");
      runRoomAiLoop(room);
    } else {
      broadcastAiState(room, `${client.alias} 申请开启 AI 机器人托管`);
      safeSend(otherPeer, {
        type: "ai_invite",
        fromSeat: client.seat,
        fromAlias: client.alias,
        sharedTags: computeResonance(client.tags, otherPeer.tags).sharedTags
      });
    }
    return;
  }

  if (msg.type === "respond_ai_copilot") {
    const otherSeat = client.seat === "A" ? "B" : "A";
    const otherPeer = room.seats.get(otherSeat);
    if (!msg.accept) {
      room.aiConsent.clear();
      room.aiDelegatedSeats.clear();
      stopRoomAiLoop(room);
      broadcastAiState(room, `${client.alias} 暂未开启 AI 托管`);
      return;
    }
    if (otherPeer) {
      room.aiConsent.add("A");
      room.aiConsent.add("B");
      room.aiDelegatedSeats.add("A");
      room.aiDelegatedSeats.add("B");
      room.aiTurnCount = 0;
      broadcastAiState(room, "已接受！双方 AI 机器人开始自动托管对聊");
      runRoomAiLoop(room);
    }
    return;
  }

  if (msg.type === "draw_icebreaker") {
    room.icebreakerIdx = (room.icebreakerIdx + 1) % ICEBREAKER_DECK.length;
    broadcastRoom(room, { type: "icebreaker_card", question: ICEBREAKER_DECK[room.icebreakerIdx], byAlias: client.alias });
    return;
  }

  if (msg.type === "set_chat_mode") {
    const nextMode = msg.chatMode === "chat" ? "chat" : "boop";
    room.chatMode = nextMode;
    broadcastRoom(room, {
      type: "chat_mode_changed",
      chatMode: nextMode,
      bySeat: client.seat,
      byAlias: client.alias
    });
    return;
  }

  if (msg.type === "flip_bubble") {
    const finalLine = String(msg.text || room.liveState[client.seat]?.text || "").trim().slice(0, 400);
    const mood = ["normal", "whisper", "shout"].includes(msg.mood) ? msg.mood : (room.liveState[client.seat]?.mood || "normal");
    room.liveState[client.seat] = { text: "", composing: "", mood: "normal", source: "human" };
    if (!finalLine) return;
    const spark = store.appendRoomMessage({
      id: msg.msgId || crypto.randomUUID(),
      roomCode: room.code,
      uid: client.uid,
      seat: client.seat,
      alias: client.alias,
      avatar: client.avatar || "av_cat",
      source: "human",
      mood,
      text: finalLine,
      ts: Date.now()
    }) || {
      id: msg.msgId || crypto.randomUUID(),
      uid: client.uid,
      seat: client.seat,
      alias: client.alias,
      avatar: client.avatar || "av_cat",
      source: "human",
      mood,
      text: finalLine,
      ts: Date.now()
    };
    room.sparks.push(spark);
    if (room.sparks.length > 80) room.sparks.shift();
    broadcastRoom(room, { type: "bubble_flipped", seat: client.seat, source: "human", spark });
    return;
  }

  if (msg.type === "clear_room_history") {
    room.sparks = [];
    store.clearRoomMessages(room.code);
    broadcastRoom(room, { type: "room_history_cleared", byAlias: client.alias });
    return;
  }

  if (msg.type === "keep_stranger") {
    const otherSeat = client.seat === "A" ? "B" : "A";
    const otherPeer = room.seats.get(otherSeat);
    if (!otherPeer) {
      safeSend(client, { type: "error", message: "房间内还没有第二位真人" });
      return;
    }

    room.keepVotes.add(client.seat);
    const unlocked = room.keepVotes.has("A") && room.keepVotes.has("B");
    if (unlocked && !room.permanentPin) {
      room.permanentPin = String(crypto.randomInt(1000, 9999));
      const pA = room.seats.get("A");
      const pB = room.seats.get("B");
      if (pA && pB) {
        const res = computeResonance(pA.tags, pB.tags);
        store.createPermanentBond({
          channelPin: room.permanentPin,
          uidA: pA.uid,
          aliasA: pA.alias,
          uidB: pB.uid,
          aliasB: pB.alias,
          sharedTag: res.sharedTags[0] || pB.tags?.[0] || "真人同频"
        });
      }
    }

    broadcastRoom(room, {
      type: "keep_status",
      fromSeat: client.seat,
      fromAlias: client.alias,
      unlocked,
      permanentPin: room.permanentPin
    });

    if (unlocked) broadcastLobbyPresence();
    return;
  }

  if (msg.type === "reaction_wave") {
    broadcastRoom(room, {
      type: "reaction_wave",
      seat: client.seat,
      kind: msg.kind || "heart",
      mode: msg.mode || "float",
      xRatio: Number(msg.xRatio || 0.5)
    });
    return;
  }

  if (msg.type === "pulse_knock") {
    broadcastRoom(room, { type: "pulse_knock", seat: client.seat, alias: client.alias }, client);
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 32768) req.destroy();
    });
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

// HTTP + REST API Server
const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  // Allow cross-origin calls from GitHub Pages (`https://qingyumin.github.io`) to `/api/ai/*`
  if (urlObj.pathname.startsWith("/api/")) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Admin-Token");
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }
  }

  if (urlObj.pathname === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      ok: true,
      version: "8.7.0",
      realOnlineUsers: authedByUid.size,
      activeRooms: rooms.size,
      uptimeSec: Math.round(process.uptime())
    }));
    return;
  }

  if ((urlObj.pathname === "/api/info" || urlObj.pathname === "/api/public/info") && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify({
      app: "Boop",
      version: "8.7.0",
      port: PORT,
      lanUrls: getLanUrls(),
      realOnlineCount: authedByUid.size,
      registeredTotal: store.getRegisteredCount(),
      tagCatalog: TAG_CATALOG
    }));
    return;
  }

  // Admin Release & Registration Console APIs (`/admin.html`)
  if (urlObj.pathname === "/api/admin/ai" && req.method === "GET") {
    const aiStatus = await aiGateway.probeAiBackends();
    const onlineSet = new Set(authedByUid.keys());
    const users = store.listRegisteredUsers().map((u) => ({ ...u, online: onlineSet.has(u.uid) }));
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify({
      ok: true,
      realOnlineCount: authedByUid.size,
      registeredTotal: store.getRegisteredCount(),
      activeRooms: rooms.size,
      lanUrls: getLanUrls(),
      releaseMeta: store.getReleaseMeta(),
      users,
      aiStatus
    }));
    return;
  }

  if (urlObj.pathname === "/api/admin/register-user" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const user = store.upsertRealUser({
        alias: body.alias,
        statusLine: "",
        personaBio: "",
        tags: Array.isArray(body.tags) && body.tags.length ? body.tags : ["摸鱼", "冰美式"]
      });
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, user }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  if (urlObj.pathname === "/api/admin/release" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const releaseMeta = store.saveReleaseMeta(body);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, releaseMeta }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  if (urlObj.pathname === "/api/ai/config" && req.method === "POST") {
    const adminToken = process.env.BOOP_ADMIN_TOKEN;
    if (adminToken && req.headers["x-admin-token"] !== adminToken) {
      res.writeHead(403, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: "管理员密钥 BOOP_ADMIN_TOKEN 校验未通过" }));
      return;
    }
    try {
      const body = await readJsonBody(req);
      store.saveAiRuntimeConfig(body);
      const aiStatus = await aiGateway.probeAiBackends();
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, aiStatus }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  if (urlObj.pathname === "/api/ai/chat" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      let finalReply = "";
      const result = await aiGateway.generateAiTwinStream({
        promptCtx: {
          speakerAlias: String(body.speakerAlias || "我"),
          speakerBio: String(body.speakerBio || "慢热真诚"),
          speakerTags: Array.isArray(body.speakerTags) ? body.speakerTags : ["音乐"],
          listenerAlias: String(body.listenerAlias || "朋友"),
          listenerTags: Array.isArray(body.listenerTags) ? body.listenerTags : ["电影"],
          sharedTags: Array.isArray(body.sharedTags) ? body.sharedTags : [],
          icebreaker: String(body.icebreaker || ""),
          skill: String(body.skill || "standup")
        },
        recentSparks: Array.isArray(body.recentSparks) ? body.recentSparks : [],
        turnIndex: Number(body.turnIndex || 0),
        onFrame: (txt) => { finalReply = txt; }
      });
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, text: result.text || finalReply, engine: result.engine }));
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  if (urlObj.pathname === "/api/ai/test" && req.method === "POST") {
    try {
      const t0 = Date.now();
      let preview = "";
      const result = await aiGateway.generateAiTwinStream({
        promptCtx: {
          speakerAlias: "产品经理阿泽",
          speakerBio: "重度冰美式爱好者",
          speakerTags: ["刚开完会透口气", "绝命毒师"],
          listenerAlias: "研发同学小林",
          listenerTags: ["绝命毒师"],
          sharedTags: ["绝命毒师"]
        },
        recentSparks: [],
        turnIndex: 0,
        onFrame: (txt) => { preview = txt; }
      });
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, engine: result.engine, sample: preview, elapsedMs: Date.now() - t0 }));
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  let reqPath = urlObj.pathname === "/" ? "/index.html" : urlObj.pathname;
  if (reqPath === "/xhs-minitool" || reqPath === "/xhs-minitool/") reqPath = "/xhs-minitool/index.html";
  if (reqPath === "/xhs-launch" || reqPath === "/xhs-launch/") reqPath = "/xhs-launch/slides.html";

  let baseDir = PUBLIC_DIR;
  let subPath = reqPath;
  for (const [prefix, targetDir] of Object.entries(EXTRA_STATIC_DIRS)) {
    if (reqPath.startsWith(prefix)) {
      baseDir = targetDir;
      subPath = reqPath.slice(prefix.length);
      break;
    }
  }
  const normalized = path.normalize(subPath).replace(/^(\.\.[\/\\])+/, "");
  const fullPath = path.join(baseDir, normalized);

  if (!fullPath.startsWith(baseDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    fs.createReadStream(fullPath).pipe(res);
  });
});

// WebSocket Upgrade
server.on("upgrade", (req, socket) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (urlObj.pathname !== "/ws") {
    socket.destroy();
    return;
  }
  const key = req.headers["sec-websocket-key"];
  if (!key) {
    socket.destroy();
    return;
  }

  const acceptKey = crypto.createHash("sha1").update(key + WS_GUID).digest("base64");
  socket.write([
    "HTTP/1.1 101 Switching Protocols",
    "Upgrade: websocket",
    "Connection: Upgrade",
    `Sec-WebSocket-Accept: ${acceptKey}`,
    "\r\n"
  ].join("\r\n"));
  socket.setNoDelay(true);

  const client = {
    id: crypto.randomUUID(),
    uid: null,
    authToken: null,
    socket,
    roomCode: null,
    seat: null,
    alias: "",
    statusLine: "",
    personaBio: "",
    tags: [],
    vibeScore: 5.0,
    backspaceBurst: 0,
    lastPeerUid: null
  };
  allClients.add(client);

  let recvBuffer = Buffer.alloc(0);
  socket.on("data", (chunk) => {
    recvBuffer = Buffer.concat([recvBuffer, chunk]);
    if (recvBuffer.length > 524288) {
      socket.destroy();
      return;
    }
    const { messages, remaining } = parseWsFrames(recvBuffer);
    recvBuffer = remaining;
    for (const frame of messages) {
      if (frame.type === "close") { socket.end(); return; }
      if (frame.type === "ping") {
        const pong = Buffer.alloc(2 + frame.data.length);
        pong[0] = 0x8a;
        pong[1] = frame.data.length;
        frame.data.copy(pong, 2);
        socket.write(pong);
        continue;
      }
      if (frame.type === "text") {
        try { handleClientMessage(client, JSON.parse(frame.text)); } catch (_) {}
      }
    }
  });

  const cleanup = () => {
    allClients.delete(client);
    // Clean up any pending calls involving this client
    for (const [cid, c] of pendingCalls.entries()) {
      if (c.caller === client || c.callee === client) {
        clearTimeout(c.timer);
        pendingCalls.delete(cid);
        if (c.caller === client) safeSend(c.callee, { type: "call_cancelled", callId: cid });
        else safeSend(c.caller, { type: "call_ended", reason: "对方已离线" });
      }
    }
    if (client.uid) {
      const set = authedByUid.get(client.uid);
      if (set) {
        set.delete(client);
        if (set.size === 0) authedByUid.delete(client.uid);
      }
    }
    leaveCurrentRoom(client, true);
    broadcastLobbyPresence();
  };
  socket.on("close", cleanup);
  socket.on("error", cleanup);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`\n[Boop 5.0 Real-Human Production] http://127.0.0.1:${PORT}`);
  console.log(`[Admin Console] http://127.0.0.1:${PORT}/admin.html`);
  for (const item of getLanUrls()) {
    console.log(`[Share with Colleagues on LAN] ${item.url} (${item.name})`);
  }
});
