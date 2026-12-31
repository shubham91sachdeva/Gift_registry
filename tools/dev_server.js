#!/usr/bin/env node
/* Local test server. Runs apps-script/Code.gs against an in-memory fake Google Sheet and serves the site.
   Usage:  node tools/dev_server.js            then open http://localhost:8787
   Admin:  ADMIN_EMAILS=you@example.com node tools/dev_server.js
   Login codes that would be emailed are printed in this terminal.
   Nothing here touches Google; data lives in memory and resets when you stop it. */
const fs = require("fs"), path = require("path"), vm = require("vm"), http = require("http"), crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT || 8787);
const ADMINS = process.env.ADMIN_EMAILS || "admin@example.com";
const mails = [];

/* ---------- fake Google services ---------- */
function makeSheet(name) {
  const sh = { name, rows: [] };
  const noop = new Proxy(function () {}, { get: (_t, k) => (k === "then" ? undefined : noop), apply: () => noop });
  sh.appendRow = (r) => { sh.rows.push(r.slice()); };
  sh.getLastRow = () => sh.rows.length;
  sh.getRange = (r, c, nr, nc) => {
    if (typeof r === "string") return noop;
    nr = nr || 1; nc = nc || 1;
    return {
      getValues: () => { const o = []; for (let i = 0; i < nr; i++) { const row = sh.rows[r - 1 + i] || []; const x = []; for (let j = 0; j < nc; j++) x.push(row[c - 1 + j] === undefined ? "" : row[c - 1 + j]); o.push(x); } return o; },
      setValues: (vals) => { vals.forEach((v, i) => { const row = sh.rows[r - 1 + i] = sh.rows[r - 1 + i] || []; v.forEach((x, j) => { row[c - 1 + j] = x; }); }); },
      setValue: (x) => { const row = sh.rows[r - 1] = sh.rows[r - 1] || []; row[c - 1] = x; },
      setFontWeight: () => noop, setNumberFormat: () => noop, setDataValidation: () => noop
    };
  };
  sh.clear = () => { sh.rows = []; };
  ["setFrozenRows", "setColumnWidth", "setColumnWidths"].forEach((k) => { sh[k] = () => {}; });
  return sh;
}
const sheets = {};
const cacheStore = new Map(), props = new Map();
const sandbox = {
  console,
  SpreadsheetApp: {
    getActiveSpreadsheet: () => ({ getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = makeSheet(n)) }),
    newDataValidation: () => ({ requireValueInList: () => ({ build: () => ({}) }) }),
    flush() {}, getUi: () => ({ createMenu: () => ({ addItem() { return this; }, addToUi() {} }) })
  },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  CacheService: { getScriptCache: () => ({
    get: (k) => { const e = cacheStore.get(k); return e && e.x > Date.now() ? e.v : null; },
    put: (k, v, s) => { cacheStore.set(k, { v, x: Date.now() + s * 1000 }); },
    remove: (k) => { cacheStore.delete(k); } }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, v) }) },
  MailApp: { sendEmail: (m) => { mails.push(m); console.log("\n[email to " + m.to + "] " + m.body.split("\n")[0] + "\n"); } },
  Session: { getEffectiveUser: () => ({ getEmail: () => "" }) },
  ContentService: { MimeType: { JSON: "json" }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) },
  Utilities: {
    getUuid: () => crypto.randomUUID(),
    DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
    computeDigest: (_a, s) => Array.from(crypto.createHash("sha256").update(s).digest()).map((b) => (b > 127 ? b - 256 : b)),
    computeHmacSha256Signature: (s, key) => Array.from(crypto.createHmac("sha256", key).update(s).digest()).map((b) => (b > 127 ? b - 256 : b)),
    base64EncodeWebSafe: (x) => (Buffer.isBuffer(x) || typeof x === "string" ? Buffer.from(x) : Buffer.from(x.map((b) => b & 255))).toString("base64url"),
    base64DecodeWebSafe: (s) => Array.from(Buffer.from(s, "base64url")).map((b) => (b > 127 ? b - 256 : b)),
    newBlob: (bytes) => ({ getDataAsString: () => Buffer.from(bytes.map((b) => b & 255)).toString("utf8") })
  }
};
props.set("ADMIN_EMAILS", ADMINS);
vm.createContext(sandbox);
const code = fs.readFileSync(path.join(ROOT, "apps-script", "Code.gs"), "utf8").replace(/^const /gm, "var ");
vm.runInContext(code, sandbox);

/* ---------- http ---------- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".md": "text/plain", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") { res.writeHead(204, { "Access-Control-Allow-Headers": "*" }); return res.end(); }
  if (url.pathname === "/exec") {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      const out = req.method === "POST"
        ? sandbox.doPost({ postData: { contents: body } })
        : sandbox.doGet({ parameter: Object.fromEntries(url.searchParams) });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(out.s);
    });
    return;
  }
  if (url.pathname === "/__last_mail" && process.env.TEST) { res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify(mails[mails.length - 1] || null)); }
  if (url.pathname === "/__sheet" && process.env.TEST) { res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify(Object.fromEntries(Object.entries(sheets).map(([k, v]) => [k, v.rows])))); }
  if (url.pathname === "/config.js") {
    const cfg = fs.readFileSync(path.join(ROOT, "config.js"), "utf8").replace(/API_URL:\s*"[^"]*"/, 'API_URL: "/exec"');
    res.writeHead(200, { "Content-Type": "text/javascript" }); return res.end(cfg);
  }
  let file = path.join(ROOT, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("Not found"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
server.listen(PORT, () => console.log("Registry dev server on http://localhost:" + PORT + "  (admin emails: " + ADMINS + ")"));
