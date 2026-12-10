/**
 * Boop 5.0 Real-Human Production · Native SQLite Persistence Store (`node:sqlite`)
 * Zero simulated users, zero fake numbers.
 * Persists:
 *   - `users`: real registered users (`uid`, `auth_token`, `alias`, `status_line`, `persona_bio`, `tags_json`, `vibe_score`)
 *   - `bonds`: mutually unlocked real friends ("留灯结识通讯录")
 *   - `kv_config`: admin-only AI gateway config
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { DatabaseSync } = require("node:sqlite");
const distEngine = require("../public/distance-engine");

function simp(str) {
  return distEngine && typeof distEngine.toSimplifiedZh === "function"
    ? distEngine.toSimplifiedZh(String(str || ""))
    : String(str || "");
}

const DATA_DIR = path.join(__dirname, "..", "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = process.env.BOOP_DB_PATH || path.join(DATA_DIR, "boop_prod.sqlite");
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;

  CREATE TABLE IF NOT EXISTS users (
    uid TEXT PRIMARY KEY,
    auth_token TEXT NOT NULL,
    alias TEXT NOT NULL,
    status_line TEXT NOT NULL DEFAULT '在线等一位真人实时敲字同频',
    persona_bio TEXT NOT NULL DEFAULT '慢热但真诚，期待和真实的人聊喜欢的事',
    tags_json TEXT NOT NULL DEFAULT '["绝命毒师","落日飞车"]',
    vibe_score REAL NOT NULL DEFAULT 5.00,
    ratings_count INTEGER NOT NULL DEFAULT 1,
    ai_calls_today INTEGER NOT NULL DEFAULT 0,
    ai_quota_day TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bonds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    channel_pin TEXT NOT NULL UNIQUE,
    uid_a TEXT NOT NULL,
    alias_a TEXT NOT NULL,
    uid_b TEXT NOT NULL,
    alias_b TEXT NOT NULL,
    shared_tag TEXT NOT NULL DEFAULT '同频结识',
    created_at INTEGER NOT NULL,
    last_active_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_bonds_uid_a ON bonds(uid_a);
  CREATE INDEX IF NOT EXISTS idx_bonds_uid_b ON bonds(uid_b);

  CREATE TABLE IF NOT EXISTS kv_config (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS room_messages (
    id TEXT PRIMARY KEY,
    room_code TEXT NOT NULL,
    sender_uid TEXT NOT NULL DEFAULT '',
    sender_seat TEXT NOT NULL DEFAULT 'A',
    sender_alias TEXT NOT NULL,
    sender_avatar TEXT NOT NULL DEFAULT 'av_cat',
    source TEXT NOT NULL DEFAULT 'human',
    mood TEXT NOT NULL DEFAULT 'normal',
    text TEXT NOT NULL,
    ts INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_room_messages_code_ts ON room_messages(room_code, ts);
`);

// Safe schema migration if upgrading from v4/v5/v6
try { db.exec(`ALTER TABLE users ADD COLUMN status_line TEXT NOT NULL DEFAULT '在线等一位真人实时敲字同频';`); } catch (_) {}
try { db.exec(`ALTER TABLE users ADD COLUMN gender TEXT NOT NULL DEFAULT '';`); } catch (_) {}
try { db.exec(`ALTER TABLE users ADD COLUMN province TEXT NOT NULL DEFAULT '';`); } catch (_) {}
try { db.exec(`ALTER TABLE users ADD COLUMN city TEXT NOT NULL DEFAULT '';`); } catch (_) {}
try { db.exec(`ALTER TABLE users ADD COLUMN lat REAL DEFAULT NULL;`); } catch (_) {}
try { db.exec(`ALTER TABLE users ADD COLUMN lng REAL DEFAULT NULL;`); } catch (_) {}
try { db.exec(`ALTER TABLE users ADD COLUMN loc_label TEXT NOT NULL DEFAULT '';`); } catch (_) {}
try { db.exec(`ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT 'av_cat';`); } catch (_) {}

// Clean out any earlier simulated bonds (`sim_*`) so the database is 100% pure real human data
try {
  db.exec(`DELETE FROM bonds WHERE uid_a LIKE 'sim_%' OR uid_b LIKE 'sim_%';`);
} catch (_) {}

// One-time & boot-time normalization of any Traditional Chinese place names / aliases in SQLite (`鼓樓區` -> `鼓楼区`, `輝縣市` -> `辉县市`)
try {
  const allRows = db.prepare("SELECT uid, alias, province, city, loc_label, tags_json FROM users").all();
  const updStmt = db.prepare("UPDATE users SET alias = ?, province = ?, city = ?, loc_label = ?, tags_json = ? WHERE uid = ?");
  for (const r of allRows) {
    const sAlias = simp(r.alias);
    const sProv = simp(r.province);
    const sCity = simp(r.city);
    const sLoc = simp(r.loc_label);
    const sTags = simp(r.tags_json);
    if (sAlias !== r.alias || sProv !== r.province || sCity !== r.city || sLoc !== r.loc_label || sTags !== r.tags_json) {
      updStmt.run(sAlias, sProv, sCity, sLoc, sTags, r.uid);
    }
  }
} catch (_) {}

const stmts = {
  getUser: db.prepare("SELECT * FROM users WHERE uid = ?"),
  insertUser: db.prepare(`
    INSERT INTO users (uid, auth_token, alias, gender, province, city, lat, lng, loc_label, avatar, status_line, persona_bio, tags_json, vibe_score, ratings_count, ai_calls_today, ai_quota_day, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.00, 1, 0, ?, ?, ?)
  `),
  updateProfile: db.prepare(`
    UPDATE users SET alias = ?, gender = ?, province = ?, city = ?, lat = ?, lng = ?, loc_label = ?, avatar = ?, status_line = ?, persona_bio = ?, tags_json = ?, updated_at = ? WHERE uid = ?
  `),
  updateRating: db.prepare(`
    UPDATE users SET vibe_score = ?, ratings_count = ?, updated_at = ? WHERE uid = ?
  `),
  updateAiQuota: db.prepare(`
    UPDATE users SET ai_calls_today = ?, ai_quota_day = ? WHERE uid = ?
  `),
  insertBond: db.prepare(`
    INSERT OR IGNORE INTO bonds (channel_pin, uid_a, alias_a, uid_b, alias_b, shared_tag, created_at, last_active_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),
  listBondsForUser: db.prepare(`
    SELECT * FROM bonds WHERE uid_a = ? OR uid_b = ? ORDER BY last_active_at DESC LIMIT 60
  `),
  touchBond: db.prepare(`
    UPDATE bonds SET last_active_at = ? WHERE channel_pin = ?
  `),
  countRegisteredUsers: db.prepare("SELECT COUNT(*) AS cnt FROM users"),
  listAllUsers: db.prepare("SELECT uid, auth_token, alias, status_line, tags_json, vibe_score, created_at, updated_at FROM users ORDER BY updated_at DESC LIMIT 200"),
  getKv: db.prepare("SELECT v FROM kv_config WHERE k = ?"),
  setKv: db.prepare("INSERT INTO kv_config (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v"),
  insertRoomMsg: db.prepare(`
    INSERT OR IGNORE INTO room_messages (id, room_code, sender_uid, sender_seat, sender_alias, sender_avatar, source, mood, text, ts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  listRoomMsgs: db.prepare(`
    SELECT * FROM (
      SELECT * FROM room_messages WHERE room_code = ? ORDER BY ts DESC LIMIT 80
    ) ORDER BY ts ASC
  `),
  pruneRoomMsgs: db.prepare(`
    DELETE FROM room_messages WHERE room_code = ? AND id NOT IN (
      SELECT id FROM room_messages WHERE room_code = ? ORDER BY ts DESC LIMIT 120
    )
  `),
  clearRoomMsgs: db.prepare("DELETE FROM room_messages WHERE room_code = ?")
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function safeParseTags(jsonStr) {
  try {
    const arr = JSON.parse(jsonStr);
    if (Array.isArray(arr) && arr.length) return arr.slice(0, 14);
  } catch (_) {}
  return [];
}

function getAuthenticatedUser(uid, authToken) {
  if (!uid || !authToken) return null;
  const row = stmts.getUser.get(uid);
  if (!row || row.auth_token !== authToken) return null;
  return {
    uid: row.uid,
    authToken: row.auth_token,
    alias: simp(row.alias),
    gender: simp(row.gender || ""),
    province: simp(row.province || ""),
    city: simp(row.city || ""),
    lat: typeof row.lat === "number" ? row.lat : null,
    lng: typeof row.lng === "number" ? row.lng : null,
    locLabel: simp(row.loc_label || row.city || ""),
    avatar: row.avatar || "av_cat",
    statusLine: simp(row.status_line || "在线等一位真人实时敲字同频"),
    personaBio: simp(row.persona_bio || ""),
    tags: safeParseTags(row.tags_json).map((t) => simp(t)),
    vibeScore: row.vibe_score,
    ratingsCount: row.ratings_count
  };
}

function upsertRealUser({ uid, authToken, alias, gender, province, city, lat, lng, locLabel, avatar, statusLine, personaBio, tags }) {
  const now = Date.now();
  const cleanAlias = simp(String(alias || "").trim()).slice(0, 18);
  if (!cleanAlias) throw new Error("请填写你的名字或代号");
  const cleanGender = simp(String(gender || "").trim()).slice(0, 10);
  const cleanProv = simp(String(province || "").trim()).slice(0, 16);
  const cleanCity = simp(String(city || "").trim()).slice(0, 24);
  const cleanLat = typeof lat === "number" && Number.isFinite(lat) ? Number(lat.toFixed(6)) : null;
  const cleanLng = typeof lng === "number" && Number.isFinite(lng) ? Number(lng.toFixed(6)) : null;
  const cleanLocLabel = simp(String(locLabel || cleanCity || "").trim()).slice(0, 28);
  const cleanAvatar = String(avatar || "av_cat").slice(0, 64000);
  const cleanStatus = simp(String(statusLine || "").trim()).slice(0, 48);
  const cleanBio = simp(String(personaBio || "").trim()).slice(0, 80);
  const cleanTags = Array.isArray(tags) && tags.length ? tags.map((t) => simp(String(t).trim())).filter(Boolean).slice(0, 14) : ["落日飞车", "绝命毒师"];

  const existing = getAuthenticatedUser(uid, authToken);
  if (existing) {
    stmts.updateProfile.run(cleanAlias, cleanGender, cleanProv, cleanCity, cleanLat, cleanLng, cleanLocLabel, cleanAvatar, cleanStatus, cleanBio, JSON.stringify(cleanTags), now, existing.uid);
    return {
      ...existing,
      alias: cleanAlias,
      gender: cleanGender,
      province: cleanProv,
      city: cleanCity,
      lat: cleanLat,
      lng: cleanLng,
      locLabel: cleanLocLabel,
      avatar: cleanAvatar,
      statusLine: cleanStatus,
      personaBio: cleanBio,
      tags: cleanTags
    };
  }

  const newUid = "u_" + crypto.randomBytes(5).toString("hex");
  const newToken = crypto.randomBytes(18).toString("hex");
  stmts.insertUser.run(newUid, newToken, cleanAlias, cleanGender, cleanProv, cleanCity, cleanLat, cleanLng, cleanLocLabel, cleanAvatar, cleanStatus, cleanBio, JSON.stringify(cleanTags), todayKey(), now, now);
  return {
    uid: newUid,
    authToken: newToken,
    alias: cleanAlias,
    gender: cleanGender,
    province: cleanProv,
    city: cleanCity,
    lat: cleanLat,
    lng: cleanLng,
    locLabel: cleanLocLabel,
    avatar: cleanAvatar,
    statusLine: cleanStatus,
    personaBio: cleanBio,
    tags: cleanTags,
    vibeScore: 5.00,
    ratingsCount: 1
  };
}

function recordVibeRating(targetUid, stars) {
  if (!targetUid) return null;
  const row = stmts.getUser.get(targetUid);
  if (!row) return null;
  const s = Math.max(1, Math.min(5, Number(stars) || 5));
  const nextCount = row.ratings_count + 1;
  const nextScore = Number(((row.vibe_score * row.ratings_count + s) / nextCount).toFixed(2));
  stmts.updateRating.run(nextScore, nextCount, Date.now(), targetUid);
  return nextScore;
}

function consumeAiQuota(uid, dailyCap = 150) {
  if (!uid) return { allowed: true, remaining: dailyCap };
  const row = stmts.getUser.get(uid);
  if (!row) return { allowed: true, remaining: dailyCap };
  const day = todayKey();
  const used = row.ai_quota_day === day ? row.ai_calls_today : 0;
  if (used >= dailyCap) return { allowed: false, remaining: 0, cap: dailyCap };
  stmts.updateAiQuota.run(used + 1, day, uid);
  return { allowed: true, remaining: dailyCap - (used + 1), cap: dailyCap };
}

function createPermanentBond({ channelPin, uidA, aliasA, uidB, aliasB, sharedTag }) {
  const now = Date.now();
  stmts.insertBond.run(channelPin, uidA, aliasA, uidB, aliasB, sharedTag || "同频结识", now, now);
}

function listBonds(uid) {
  if (!uid) return [];
  const rows = stmts.listBondsForUser.all(uid, uid);
  return rows.map((r) => {
    const isA = r.uid_a === uid;
    const peerUid = isA ? r.uid_b : r.uid_a;
    const peerRow = peerUid ? stmts.getUser.get(peerUid) : null;
    return {
      channelPin: r.channel_pin,
      peerUid,
      peerAlias: simp(peerRow?.alias || (isA ? r.alias_b : r.alias_a)),
      peerAvatar: peerRow?.avatar || "av_astro",
      peerLoc: simp(peerRow?.loc_label || peerRow?.city || ""),
      peerTags: peerRow ? safeParseTags(peerRow.tags_json).map((t) => simp(t)) : [],
      sharedTag: simp(r.shared_tag),
      lastActiveAt: r.last_active_at
    };
  });
}

function touchBondChannel(pin) {
  stmts.touchBond.run(Date.now(), pin);
}

function getRegisteredCount() {
  return stmts.countRegisteredUsers.get()?.cnt || 0;
}

function listRegisteredUsers() {
  return stmts.listAllUsers.all().map((r) => ({
    uid: r.uid,
    authToken: r.auth_token,
    alias: r.alias,
    statusLine: r.status_line,
    tags: safeParseTags(r.tags_json),
    vibeScore: r.vibe_score,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  }));
}

function getReleaseMeta() {
  const saved = stmts.getKv.get("release_meta");
  if (!saved) return { githubRepo: "", pagesUrl: "", registeredAt: null, relayNamespace: "boop_live_v6_qingyumin" };
  try { return JSON.parse(saved.v); } catch (_) { return {}; }
}

function saveReleaseMeta(meta) {
  const next = { ...getReleaseMeta(), ...meta, updatedAt: Date.now() };
  stmts.setKv.run("release_meta", JSON.stringify(next));
  return next;
}

function getAiRuntimeConfig() {
  const saved = stmts.getKv.get("ai_runtime_config");
  const defaults = {
    providerMode: process.env.BOOP_AI_MODE || "auto",
    cloudBaseUrl: process.env.BOOP_LLM_BASE_URL || "https://api.siliconflow.cn/v1",
    cloudModel: process.env.BOOP_LLM_MODEL || "Qwen/Qwen2.5-7B-Instruct",
    cloudApiKey: process.env.BOOP_LLM_API_KEY || "",
    localBaseUrl: process.env.BOOP_LOCAL_LLM_URL || "http://127.0.0.1:11434/v1",
    localModel: process.env.BOOP_LOCAL_LLM_MODEL || "qwen2.5:7b",
    dailyQuotaPerUser: Number(process.env.BOOP_AI_DAILY_QUOTA || 150)
  };
  if (!saved) return defaults;
  try {
    const parsed = JSON.parse(saved.v);
    return { ...defaults, ...parsed, cloudApiKey: parsed.cloudApiKey || defaults.cloudApiKey };
  } catch (_) {
    return defaults;
  }
}

function saveAiRuntimeConfig(partial) {
  const cur = getAiRuntimeConfig();
  const next = {
    ...cur,
    providerMode: partial.providerMode || cur.providerMode,
    cloudBaseUrl: partial.cloudBaseUrl ? String(partial.cloudBaseUrl).trim().replace(/\/+$/, "") : cur.cloudBaseUrl,
    cloudModel: partial.cloudModel ? String(partial.cloudModel).trim() : cur.cloudModel,
    localBaseUrl: partial.localBaseUrl ? String(partial.localBaseUrl).trim().replace(/\/+$/, "") : cur.localBaseUrl,
    localModel: partial.localModel ? String(partial.localModel).trim() : cur.localModel
  };
  if (typeof partial.cloudApiKey === "string" && !partial.cloudApiKey.includes("****")) {
    next.cloudApiKey = partial.cloudApiKey.trim();
  }
  stmts.setKv.run("ai_runtime_config", JSON.stringify(next));
  return next;
}

function appendRoomMessage({ id, roomCode, uid, seat, alias, avatar, source, mood, text, ts }) {
  if (!roomCode || !text) return null;
  const msgId = id || crypto.randomUUID();
  const now = ts || Date.now();
  const safeAvatar = avatar && String(avatar).length <= 64000 ? String(avatar) : "av_cat";
  stmts.insertRoomMsg.run(
    msgId,
    String(roomCode),
    String(uid || ""),
    String(seat || "A"),
    String(alias || "朋友"),
    safeAvatar,
    String(source || "human"),
    String(mood || "normal"),
    String(text).slice(0, 400),
    now
  );
  try { stmts.pruneRoomMsgs.run(String(roomCode), String(roomCode)); } catch (_) {}
  return {
    id: msgId,
    uid: String(uid || ""),
    seat: String(seat || "A"),
    alias: String(alias || "朋友"),
    avatar: safeAvatar,
    source: String(source || "human"),
    mood: String(mood || "normal"),
    text: String(text).slice(0, 400),
    ts: now
  };
}

function listRoomMessages(roomCode) {
  if (!roomCode) return [];
  return stmts.listRoomMsgs.all(String(roomCode)).map((r) => ({
    id: r.id,
    uid: r.sender_uid,
    seat: r.sender_seat,
    alias: r.sender_alias,
    avatar: r.sender_avatar || "av_cat",
    source: r.source || "human",
    mood: r.mood || "normal",
    text: r.text,
    ts: r.ts
  }));
}

function clearRoomMessages(roomCode) {
  if (!roomCode) return;
  stmts.clearRoomMsgs.run(String(roomCode));
}

module.exports = {
  DB_PATH,
  getAuthenticatedUser,
  upsertRealUser,
  recordVibeRating,
  consumeAiQuota,
  createPermanentBond,
  listBonds,
  touchBondChannel,
  getRegisteredCount,
  listRegisteredUsers,
  getReleaseMeta,
  saveReleaseMeta,
  getAiRuntimeConfig,
  saveAiRuntimeConfig,
  appendRoomMessage,
  listRoomMessages,
  clearRoomMessages
};
