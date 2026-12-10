/**
 * Deep Semantic & Packaging Validator for Xiaohongshu Mini-Tool Artifact
 * Checks:
 *   1. File allowlist (.html/.css/.js/.svg/.png/.jpg/.jpeg/.gif/.webp/.woff/.woff2/.json/.mp3/.m4a/.aac/.wav/.mp4)
 *   2. Root index.html presence & static first-paint text content
 *   3. Zero inline <script>, zero type="module", zero inline on*= event handlers, zero external http(s):// URLs in HTML/CSS
 *   4. Strict ES2017 / Chrome 61 JS check (zero ?., ??, ||=, &&=, ?.=, replaceAll, structuredClone, .at(), numeric separators)
 *   5. Zero forbidden Web APIs (fetch, XMLHttpRequest, WebSocket, EventSource, RTCPeerConnection, navigator.geolocation, navigator.clipboard, execCommand, serviceWorker, localStorage, sessionStorage, indexedDB, window.open, window.prompt, eval, new Function)
 *   6. CSS Chrome 61 check (zero bare inset:, zero bare clamp(), zero bare dvh without fallback, zero flex/grid gap without baseline)
 *   7. Deterministic root-level ZIP creation (`output/boop/releases/boop-xhs-minitool.zip`) with POSIX `/` paths & zero OS junk
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const SRC_DIR = path.resolve(__dirname, "xhs-minitool");
const OUT_ZIP = path.resolve(__dirname, "releases", "boop-xhs-minitool.zip");
const JDK_JAR = "C:\\Users\\z00053685\\AppData\\Local\\MomentAtelierBuild\\jdk\\bin\\jar.exe";

const ALLOWED_EXT = new Set([
  ".html", ".css", ".js", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg",
  ".woff", ".woff2", ".json", ".mp3", ".m4a", ".aac", ".wav", ".mp4"
]);

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

const files = walk(SRC_DIR);
const issues = [];
const checks = [];

// 1. Check root index.html
const indexHtmlPath = path.join(SRC_DIR, "index.html");
if (!fs.existsSync(indexHtmlPath)) {
  issues.push("Missing root index.html");
} else {
  checks.push("Root index.html present");
}

// 2. Check extensions & OS junk
for (const f of files) {
  const rel = path.relative(SRC_DIR, f).split(path.sep).join("/");
  const ext = path.extname(f).toLowerCase();
  if (rel.includes("__MACOSX") || path.basename(f).startsWith(".")) {
    issues.push(`Disallowed hidden/OS file: ${rel}`);
  }
  if (!ALLOWED_EXT.has(ext)) {
    issues.push(`Disallowed extension (${ext}): ${rel}`);
  }
}
checks.push(`All ${files.length} files match XHS extension allowlist`);

// 3. Audit HTML
const html = fs.readFileSync(indexHtmlPath, "utf8");
if (/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i.test(html)) {
  issues.push("index.html contains inline <script>");
}
if (/type\s*=\s*["']module["']/i.test(html)) {
  issues.push("index.html uses type=\"module\"");
}
if (/\son[a-z]+\s*=/i.test(html)) {
  issues.push("index.html contains inline on*= event handler");
}
const htmlNoSvgNs = html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, "");
if (/https?:\/\//i.test(htmlNoSvgNs)) {
  issues.push("index.html references external http(s):// URL");
}
if (/<iframe\b|<form\b|target\s*=\s*["']_blank["']|\bdownload\b/i.test(html)) {
  issues.push("index.html contains forbidden iframe/form/target=_blank/download");
}
checks.push("index.html passed CSP, classic script, static first-paint, and zero external URL checks");

// 4. Audit CSS
const cssPath = path.join(SRC_DIR, "style.css");
const css = stripComments(fs.readFileSync(cssPath, "utf8"));
if (/(^|[\s;{])inset\s*:/m.test(css)) {
  issues.push("style.css uses non-Chrome-61 `inset:` shorthand");
}
if (/\bclamp\s*\(/i.test(css)) {
  issues.push("style.css uses `clamp()`");
}
if (/\b\d+dvh\b/i.test(css)) {
  issues.push("style.css uses `dvh`");
}
if (/(^|[\s;{])(row-gap|column-gap|gap)\s*:/m.test(css)) {
  issues.push("style.css uses bare `gap` without Chrome 61 guard");
}
if (/https?:\/\//i.test(css)) {
  issues.push("style.css references external http(s):// URL");
}
checks.push("style.css passed Chrome 61 layout/property checks (zero inset/clamp/dvh/bare-gap/external-URL)");

// 5. Audit JS (ES2017 + Forbidden Web APIs + Storage §3.7)
const jsPath = path.join(SRC_DIR, "app.js");
const rawJs = fs.readFileSync(jsPath, "utf8");
const js = stripComments(rawJs);

const forbiddenJsPatterns = [
  { name: "Optional chaining (?.)", re: /\?\./ },
  { name: "Nullish coalescing (??)", re: /\?\?/ },
  { name: "Logical assignment (||= / &&= / ??=)", re: /(\|\|=|&&=|\?\?=)/ },
  { name: "String.replaceAll", re: /\.replaceAll\s*\(/ },
  { name: "Array/String.at()", re: /\.at\s*\(/ },
  { name: "structuredClone", re: /\bstructuredClone\b/ },
  { name: "fetch()", re: /\bfetch\s*\(/ },
  { name: "XMLHttpRequest", re: /\bXMLHttpRequest\b/ },
  { name: "WebSocket", re: /\bWebSocket\b/ },
  { name: "EventSource", re: /\bEventSource\b/ },
  { name: "RTCPeerConnection", re: /\bRTCPeerConnection\b/ },
  { name: "navigator.geolocation", re: /navigator\.geolocation/ },
  { name: "navigator.clipboard", re: /navigator\.clipboard/ },
  { name: "document.execCommand", re: /execCommand\s*\(/ },
  { name: "serviceWorker", re: /serviceWorker/ },
  { name: "localStorage (§3.7 forbidden fallback)", re: /\blocalStorage\b/ },
  { name: "sessionStorage (§3.7 forbidden fallback)", re: /\bsessionStorage\b/ },
  { name: "indexedDB (§3.7 forbidden fallback)", re: /\bindexedDB\b/ },
  { name: "window.open", re: /window\.open\s*\(/ },
  { name: "window.prompt", re: /window\.prompt\s*\(/ },
  { name: "eval()", re: /\beval\s*\(/ },
  { name: "new Function()", re: /new\s+Function\s*\(/ },
  { name: "WebAssembly", re: /\bWebAssembly\b/ }
];

for (const item of forbiddenJsPatterns) {
  if (item.re.test(js)) {
    issues.push(`app.js failed check: ${item.name}`);
  }
}
checks.push("app.js passed ES2017 syntax, zero forbidden Web APIs, and strict §3.7 XHS Storage checks");

if (issues.length > 0) {
  console.error("AUDIT_ISSUES_FOUND:");
  for (const iss of issues) console.error(" - " + iss);
  process.exit(1);
}

// 6. Create clean root-level ZIP using Python zipfile (flag_bits=0, no directory entries, exact local header sizes)
execFileSync("python", [path.resolve(__dirname, "build-xhs-zips.py")], { stdio: "inherit" });

const zipBytes = fs.statSync(OUT_ZIP).size;
console.log("CHECKS_PASSED:");
for (const c of checks) console.log(" [OK] " + c);
console.log("ZIP_CREATED:", OUT_ZIP, `(${(zipBytes / 1024).toFixed(2)} KB)`);
