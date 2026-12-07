/**
 * Boop 4.0 Production · Multi-Tier Streaming AI Co-Pilot Gateway (`src/ai-gateway.js`)
 *
 * Solves the exact Production Architecture question:
 *   "AI 目前我的个人电脑可以，但是服务器如何能用呢？"
 *
 * Production 3+1 Routing Architecture (Zero GPU required on your Web Server!):
 *   [Tier 1 · Cloud Serverless LLM API (`cloud`)]
 *     - Any cheap 1C2G Linux cloud server ($3/mo / ¥28/mo) calls an OpenAI-compatible SSE endpoint
 *       (DeepSeek V3, Qwen-Turbo, SiliconFlow Free Qwen2.5-7B, Doubao, Groq, OpenAI).
 *     - Real-time Server-Sent Events (SSE) token streaming -> piped directly into Boop's
 *       character-by-character WebSocket `live_stream_frame`!
 *     - Cost: ~¥0.0002 per AI turn (10,000 AI turns ≈ ¥2 RMB!).
 *
 *   [Tier 2 · Local PC / Hybrid Reverse Tunnel (`local`)]
 *     - Connects to Ollama (`http://127.0.0.1:11434/v1`) or LM Studio (`http://127.0.0.1:1234/v1`)
 *       on your personal PC (e.g. Intel Arc 140T 16GB GPU!), or exposed to your cloud server via
 *       Cloudflare Tunnel / Tailscale / frp (`BOOP_LOCAL_LLM_URL`).
 *
 *   [Tier 3 · Client-Side WebGPU / Browser Edge (`client_edge`)]
 *     - Users whose phone/browser supports WebGPU or Chrome `window.ai` can run the AI Twin
 *       100% on their own device, streaming `live_keystroke` (`source: "ai_twin"`) through the
 *       server with ZERO server compute or API cost!
 *
 *   [Tier 4 · Zero-Cost Context-Aware Persona Engine (`smart_fallback`)]
 *     - Always-online deterministic fallback when no API key is configured yet or upstream times out,
 *       dynamically weaving shared micro-tags, icebreakers, and live conversation context.
 */

const { getAiRuntimeConfig } = require("./store");

const PRESET_PROVIDERS = [
  {
    id: "siliconflow",
    name: "硅基流动 SiliconFlow（推荐：Qwen2.5-7B 永久免费额度）",
    baseUrl: "https://api.siliconflow.cn/v1",
    defaultModel: "Qwen/Qwen2.5-7B-Instruct",
    costHint: "注册即送额度，7B 模型免费，服务器 0 显卡直连"
  },
  {
    id: "deepseek",
    name: "DeepSeek 官方开放平台（极高情商中文破冰）",
    baseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    costHint: "约 ¥0.0003 / 句，1 万句破冰仅需 ~3 元"
  },
  {
    id: "aliyun",
    name: "阿里云百炼 DashScope（通义千问 Qwen-Plus / Turbo）",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    defaultModel: "qwen-turbo",
    costHint: "国内云服务器同城低延迟 < 180ms"
  },
  {
    id: "ollama_local",
    name: "个人电脑本地算力 / 内网穿透（Ollama / LM Studio）",
    baseUrl: "http://127.0.0.1:11434/v1",
    defaultModel: "qwen2.5:7b",
    costHint: "调用你本机 Intel Arc 16GB 显卡，0 API 费用"
  }
];

function buildSystemPrompt({ speakerAlias, speakerBio, speakerTags, listenerAlias, listenerTags, sharedTags, icebreaker }) {
  const overlap = sharedTags && sharedTags.length ? sharedTags.join("、") : "深夜同频电波";
  return [
    `你是即时通讯社交产品「Boop」里的【透明可视 AI 托管分身】，当前正在代表用户「${speakerAlias}」与「${listenerAlias}」实时逐字聊天。`,
    `铁律：`,
    `1. 双方真人均已明确授权且屏幕亮着紫色【AI分身透明代聊中】标识，你绝不能伪装成真人，开头请自然带上简短分身感或替主人破冰的口吻。`,
    `2. 我方主人标签：${(speakerTags || []).join("、")}；人设签名：${speakerBio || "慢热真诚"}。`,
    `3. 对方标签：${(listenerTags || []).join("、")}；双方重合灵魂标签：${overlap}。`,
    icebreaker ? `4. 当前房间破冰共答题：「${icebreaker}」。` : "",
    `5. 只输出一句自然、有网感、不油腻的中文短句（严格控制在 28～56 个字以内，不要换行，不要加引号或 Markdown），留出话头方便双方真人随时敲键盘插话接管！`
  ].filter(Boolean).join("\n");
}

function buildConversationMessages(promptCtx, recentSparks = []) {
  const sys = buildSystemPrompt(promptCtx);
  const history = recentSparks.slice(-5).map((s) => ({
    role: s.alias.includes(promptCtx.speakerAlias) ? "assistant" : "user",
    content: `${s.alias}: ${s.text}`
  }));
  if (history.length === 0) {
    history.push({
      role: "user",
      content: `请结合我们重合的标签（${(promptCtx.sharedTags || promptCtx.speakerTags || []).slice(0, 2).join(" / ")}）替我家主人先打个有趣的招呼破冰吧！`
    });
  } else {
    history.push({
      role: "user",
      content: "请接住上面那句话，用轻松具体的细节回一句（不超过55字）。"
    });
  }
  return [{ role: "system", content: sys }, ...history];
}

/**
 * Stream tokens via OpenAI-compatible `/chat/completions` (`stream: true`)
 * Uses native Node 20+ `fetch` — works identically on Windows PC & Linux Cloud Docker!
 */
async function streamOpenAiCompatible({ baseUrl, apiKey, model, messages, onDelta, abortSignal, timeoutMs = 9000 }) {
  const url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error("LLM_TIMEOUT")), timeoutMs);
  if (abortSignal) {
    abortSignal.addEventListener("abort", () => controller.abort(new Error("CANCELLED")), { once: true });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        max_tokens: 95,
        temperature: 0.82
      }),
      signal: controller.signal
    });

    if (!res.ok || !res.body) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`HTTP_${res.status}: ${errBody.slice(0, 120)}`);
    }

    const decoder = new TextDecoder("utf-8");
    let buffer = "";
    let fullText = "";

    for await (const chunk of res.body) {
      if (abortSignal && abortSignal.aborted) break;
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || !line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") break;
        try {
          const json = JSON.parse(payload);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            await onDelta(delta, fullText);
          }
        } catch (_) {}
      }
    }

    return fullText.trim();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Probe connectivity of Local PC LLM (Ollama / LM Studio) and Cloud LLM
 */
async function probeAiBackends() {
  const cfg = getAiRuntimeConfig();
  const status = {
    providerMode: cfg.providerMode,
    cloudConfigured: Boolean(cfg.cloudApiKey),
    cloudBaseUrl: cfg.cloudBaseUrl,
    cloudModel: cfg.cloudModel,
    maskedApiKey: cfg.cloudApiKey ? `${cfg.cloudApiKey.slice(0, 5)}****${cfg.cloudApiKey.slice(-3)}` : "",
    localBaseUrl: cfg.localBaseUrl,
    localModel: cfg.localModel,
    localOnline: false,
    localDetectedModels: [],
    activeEngineLabel: "智能语义分身引擎（免 Key 零成本兜底）",
    presets: PRESET_PROVIDERS
  };

  // Probe Local Ollama / OpenAI-compatible server with 1.2s fast timeout
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 1200);
    const modelsRes = await fetch(`${cfg.localBaseUrl.replace(/\/+$/, "")}/models`, { signal: ctrl.signal });
    clearTimeout(t);
    if (modelsRes.ok) {
      const data = await modelsRes.json();
      status.localOnline = true;
      status.localDetectedModels = (data.data || []).map((m) => m.id).slice(0, 8);
    }
  } catch (_) {}

  if (cfg.providerMode === "cloud" && status.cloudConfigured) {
    status.activeEngineLabel = `云端大模型流式直连 (${cfg.cloudModel})`;
  } else if (cfg.providerMode === "local" && status.localOnline) {
    status.activeEngineLabel = `本地/穿透 GPU 算力 (${status.localDetectedModels[0] || cfg.localModel})`;
  } else if (cfg.providerMode === "auto") {
    if (status.cloudConfigured) status.activeEngineLabel = `云端大模型流式直连 (${cfg.cloudModel})`;
    else if (status.localOnline) status.activeEngineLabel = `本机 GPU 算力 (${status.localDetectedModels[0] || cfg.localModel})`;
  }

  return status;
}

/**
 * Smart Context-Aware Fallback Generator (Zero API Key / Offline Safe)
 */
function buildSmartFallbackLine(ctx, turnIndex = 0, recentSparks = []) {
  const shared = (ctx.sharedTags && ctx.sharedTags.length ? ctx.sharedTags : ctx.speakerTags || ["同频信号"]).slice(0, 2);
  const tagText = shared.join(" & ");
  const lastPeerSpark = [...recentSparks].reverse().find((s) => !s.alias.includes(ctx.speakerAlias));

  const templates = [
    `[AI分身·${ctx.speakerAlias}] 已获双方授权亮灯代聊！检测到重合标签「#${tagText}」，替主人先问：你是哪个瞬间入坑的？`,
    lastPeerSpark
      ? `[AI分身·${ctx.speakerAlias}] 接住刚才那句！我家主人人设是「${(ctx.speakerBio || "慢热同频").slice(0, 14)}」，聊到 #${shared[0]} 他绝对能熬夜接话。`
      : `[AI分身·${ctx.speakerAlias}] 报告「${ctx.listenerAlias}」，咱俩契合度拉满，真人随时敲一下键盘就能一秒把我挤下线亲自聊！`,
    ctx.icebreaker
      ? `[AI分身·${ctx.speakerAlias}] 看到头顶的破冰题「${ctx.icebreaker.slice(0, 14)}…」，按主人的 #${shared[0]} 属性，他肯定选最冷门那个答案！`
      : `[AI分身·${ctx.speakerAlias}] 双人透明托管巡航中～既然都挂着 #${shared[0]}，要不要交换一个私藏宝藏单品？`
  ];
  return templates[turnIndex % templates.length];
}

/**
 * Unified Streaming Generator for a Room Turn
 * Streams character-by-character via `onFrame(currentFullText)` at natural human/hologram cadence.
 */
async function generateAiTwinStream({ promptCtx, recentSparks, turnIndex, onFrame, abortSignal }) {
  const cfg = getAiRuntimeConfig();
  const messages = buildConversationMessages(promptCtx, recentSparks);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let accumulated = "";
  const prefix = `[AI分身·${promptCtx.speakerAlias}] `;

  // Helper to pace token chunks into smooth character-by-character visual typing
  async function emitPacedChars(newChars) {
    for (const ch of Array.from(newChars)) {
      if (abortSignal && abortSignal.aborted) return;
      accumulated += ch;
      onFrame(accumulated);
      await sleep(42 + Math.floor(Math.random() * 24));
    }
  }

  // 1. Try Cloud API if configured and mode is "auto" or "cloud"
  if ((cfg.providerMode === "auto" || cfg.providerMode === "cloud") && cfg.cloudApiKey) {
    try {
      await emitPacedChars(prefix);
      const llmText = await streamOpenAiCompatible({
        baseUrl: cfg.cloudBaseUrl,
        apiKey: cfg.cloudApiKey,
        model: cfg.cloudModel,
        messages,
        abortSignal,
        onDelta: async (delta) => {
          // Strip duplicate bracket prefix if the LLM also wrote one
          const clean = accumulated === prefix ? delta.replace(/^【?\[?AI分身[^\]]*\]?】?\s*/, "") : delta;
          if (clean) await emitPacedChars(clean);
        }
      });
      if (llmText) return { text: accumulated, engine: `cloud:${cfg.cloudModel}` };
    } catch (err) {
      if (abortSignal && abortSignal.aborted) return { text: accumulated, aborted: true };
      // Fall through seamlessly to Tier 2 / Tier 4
    }
  }

  // 2. Try Local PC / Tunnel Ollama or LM Studio if mode is "auto" or "local"
  if (cfg.providerMode === "auto" || cfg.providerMode === "local") {
    try {
      accumulated = "";
      const ctrl = new AbortController();
      const quickCheck = setTimeout(() => ctrl.abort(), 900);
      const ping = await fetch(`${cfg.localBaseUrl.replace(/\/+$/, "")}/models`, { signal: ctrl.signal });
      clearTimeout(quickCheck);

      if (ping.ok) {
        const modelsJson = await ping.json().catch(() => ({}));
        const pickedModel = modelsJson?.data?.[0]?.id || cfg.localModel;
        await emitPacedChars(prefix);
        const localText = await streamOpenAiCompatible({
          baseUrl: cfg.localBaseUrl,
          apiKey: "ollama",
          model: pickedModel,
          messages,
          abortSignal,
          onDelta: async (delta) => {
            const clean = accumulated === prefix ? delta.replace(/^【?\[?AI分身[^\]]*\]?】?\s*/, "") : delta;
            if (clean) await emitPacedChars(clean);
          }
        });
        if (localText) return { text: accumulated, engine: `local:${pickedModel}` };
      }
    } catch (_) {
      if (abortSignal && abortSignal.aborted) return { text: accumulated, aborted: true };
    }
  }

  // 3. Always-Available Smart Persona Engine (Zero Cost / Zero Latency Failure)
  accumulated = "";
  const fallbackLine = buildSmartFallbackLine(promptCtx, turnIndex, recentSparks);
  await emitPacedChars(fallbackLine);
  return { text: accumulated, engine: "smart_persona" };
}

module.exports = {
  PRESET_PROVIDERS,
  probeAiBackends,
  generateAiTwinStream,
  streamOpenAiCompatible
};
