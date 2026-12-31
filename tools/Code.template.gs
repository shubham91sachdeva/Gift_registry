/**
 * Gift registry backend. Generated from items.js by tools/make_script.py.
 * Do not edit DEFAULT_CATALOG or PHASES by hand: edit items.js and regenerate.
 *
 * Runs bound to the Google Sheet that stores everything:
 *   Items   the live catalogue. Seeded from DEFAULT_CATALOG on first use, then edited in the app by admins.
 *   Claims  one row per claim: Claim ID | Time | Item ID | Item | Qty | Giver | Email | Phone | Note | Status | Updated
 *   Guests  everyone who has logged in.
 *
 * Who is an admin: the Google account that owns this script, plus any emails in the Script Property
 * ADMIN_EMAILS (comma separated). Admins must prove their email with a one-time code.
 */
const DEFAULT_CATALOG = /*CATALOG*/[];
const PHASES = /*PHASES*/[];

const SHEET_ITEMS = "Items", SHEET_CLAIMS = "Claims", SHEET_GUESTS = "Guests";
const ITEM_HEADER = ["ID", "Name", "Stage", "Qty", "Price band", "Need", "Note", "Search words", "Order", "Active"];
const CLAIM_HEADER = ["Claim ID", "Time", "Item ID", "Item", "Qty", "Giver", "Email", "Phone", "Note", "Status", "Updated"];
const GUEST_HEADER = ["First seen", "Name", "Email", "Phone", "Last login"];
const GUEST_TOKEN_DAYS = 60, ADMIN_TOKEN_DAYS = 7;
const OTP_MINUTES = 10;
const API_VERSION = 2;

/* ------------------------------------------------------------------ entry points */

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "state";
  if (action !== "state") return json_({ ok: false, error: "unknown_action" });
  return withLock_(function () { return stateResponse_(); });
}

function doPost(e) {
  let p;
  try { p = JSON.parse((e && e.postData && e.postData.contents) || "{}"); }
  catch (err) { return json_({ ok: false, error: "bad_request", message: "That request could not be read." }); }
  return withLock_(function () {
    switch (p.action) {
      case "login": return login_(p);
      case "verify": return verify_(p);
      case "me": return meResponse_(auth_(p));
      case "claim": return claim_(p);
      case "updateClaim": return updateClaim_(p);
      case "cancelClaim": return cancelClaim_(p);
      case "adminSaveItem": return adminSaveItem_(p);
      case "adminDeleteItem": return adminDeleteItem_(p);
      case "adminClaims": return adminClaims_(p);
      default: return { ok: false, error: "unknown_action" };
    }
  });
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); }
  catch (err) { return json_({ ok: false, error: "busy", message: "The registry is busy. Please try again in a moment." }); }
  try {
    return json_(fn());
  } catch (err) {
    if (err && err.userMessage) return json_({ ok: false, error: err.code || "error", message: err.userMessage });
    console.error(err && err.stack ? err.stack : err);
    return json_({ ok: false, error: "server", message: "Something went wrong. Please try again." });
  } finally {
    lock.releaseLock();
  }
}

function fail_(code, message) { throw { code: code, userMessage: message }; }

/* ------------------------------------------------------------------ catalogue and state */

function itemsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_ITEMS);
  if (!sh) {
    sh = ss.insertSheet(SHEET_ITEMS);
    sh.appendRow(ITEM_HEADER);
    const rows = DEFAULT_CATALOG.map(function (it, i) {
      return [it.id, it.name, it.phase, it.qty, it.price, it.need, it.note || "", it.q || "", i + 1, true];
    });
    if (rows.length) sh.getRange(2, 1, rows.length, ITEM_HEADER.length).setValues(rows);
    sh.setFrozenRows(1);
    sh.getRange("A1:J1").setFontWeight("bold");
    sh.setColumnWidth(2, 260);
    sh.setColumnWidth(7, 320);
  }
  return sh;
}

function readItems_(includeInactive) {
  const sh = itemsSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const rows = sh.getRange(2, 1, last - 1, ITEM_HEADER.length).getValues();
  const out = [];
  rows.forEach(function (r, i) {
    const active = String(r[9]).toLowerCase() !== "false";
    if (!active && !includeInactive) return;
    out.push({
      id: String(r[0]), name: String(r[1]), phase: String(r[2]), qty: Number(r[3]) || 1,
      price: Number(r[4]) || 1, need: String(r[5]) === "nice" ? "nice" : "must",
      note: String(r[6] || ""), q: String(r[7] || ""), order: Number(r[8]) || 0, active: active, _row: i + 2
    });
  });
  out.sort(function (a, b) { return a.order - b.order; });
  return out;
}

function publicItem_(it) {
  return { id: it.id, name: it.name, phase: it.phase, qty: it.qty, price: it.price, need: it.need, note: it.note, q: it.q };
}

function claimsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_CLAIMS);
  if (!sh) {
    sh = ss.insertSheet(SHEET_CLAIMS);
    sh.appendRow(CLAIM_HEADER);
    sh.setFrozenRows(1);
    sh.getRange("A1:K1").setFontWeight("bold");
    sh.getRange("B:B").setNumberFormat("dd mmm yyyy hh:mm");
    sh.getRange("K:K").setNumberFormat("dd mmm yyyy hh:mm");
    sh.getRange("H:H").setNumberFormat("@");
    sh.getRange("J2:J").setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(["Active", "Cancelled"], true).build()
    );
    sh.setColumnWidth(4, 260);
    sh.setColumnWidth(9, 300);
  }
  return sh;
}

function readClaims_() {
  const sh = claimsSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, CLAIM_HEADER.length).getValues().map(function (r, i) {
    return {
      id: String(r[0]), time: r[1], itemId: String(r[2]), item: String(r[3]), qty: Number(r[4]) || 0,
      giver: String(r[5]), email: String(r[6] || "").toLowerCase(), phone: String(r[7] || ""),
      note: String(r[8] || ""), status: String(r[9] || "Active"), updated: r[10], _row: i + 2
    };
  });
}

function isActive_(c) { const s = c.status.toLowerCase(); return s !== "cancelled" && s !== "canceled"; }

/** Totals per item. Visitors only ever receive these numbers, never names. */
function countsFor_(items, claims) {
  const live = {};
  items.forEach(function (it) { live[it.id] = true; });
  const counts = {};
  claims.forEach(function (c) {
    if (isActive_(c) && live[c.itemId]) counts[c.itemId] = (counts[c.itemId] || 0) + c.qty;
  });
  return counts;
}

function stateResponse_() {
  const items = readItems_(false);
  return { ok: true, version: API_VERSION, items: items.map(publicItem_), phases: PHASES, counts: countsFor_(items, readClaims_()) };
}

/* ------------------------------------------------------------------ people, codes and tokens */

function normEmail_(v) {
  const s = String(v == null ? "" : v).trim().toLowerCase();
  if (!s) return "";
  if (s.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) fail_("email", "Please enter a valid email address.");
  return s;
}

function normPhone_(v) {
  let d = String(v == null ? "" : v).replace(/\D/g, "");
  if (!d) return "";
  if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
  else if (d.length === 11 && d.charAt(0) === "0") d = d.slice(1);
  if (!/^[6-9]\d{9}$/.test(d)) fail_("phone", "Please enter a valid 10-digit mobile number.");
  return d;
}

function clean_(v, max) {
  let s = String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function adminEmails_() {
  const list = [];
  try {
    const owner = Session.getEffectiveUser().getEmail();
    if (owner) list.push(String(owner).toLowerCase());
  } catch (err) {}
  const prop = PropertiesService.getScriptProperties().getProperty("ADMIN_EMAILS") || "";
  prop.split(/[\s,;]+/).forEach(function (e) { if (e) list.push(e.toLowerCase()); });
  return list;
}

function isAdminEmail_(email) { return !!email && adminEmails_().indexOf(email) > -1; }
function isAdmin_(a) { return !!(a && a.v === 1 && isAdminEmail_(a.e)); }

function secret_() {
  const props = PropertiesService.getScriptProperties();
  let s = props.getProperty("SECRET");
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); props.setProperty("SECRET", s); }
  return s;
}

function hex_(bytes) {
  return bytes.map(function (b) { return ("0" + ((b < 0 ? b + 256 : b) & 255).toString(16)).slice(-2); }).join("");
}
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }

function makeToken_(payload, days) {
  payload.x = Date.now() + days * 86400000;
  const body = Utilities.base64EncodeWebSafe(JSON.stringify(payload), Utilities.Charset.UTF_8);
  const sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(body, secret_()));
  return body + "." + sig;
}

function auth_(p) {
  const parts = String(p.token || "").split(".");
  const expired = function () { fail_("auth", "Your session has ended. Please log in again."); };
  if (parts.length !== 2) expired();
  const sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(parts[0], secret_()));
  if (sig !== parts[1]) expired();
  let a;
  try { a = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString()); }
  catch (err) { expired(); }
  if (!a || !(a.x > Date.now())) expired();
  return a;
}

function sendCode_(email) {
  const cache = CacheService.getScriptCache();
  const reqKey = "otpreq:" + sha_(email);
  const n = Number(cache.get(reqKey) || 0);
  if (n >= 3) fail_("rate", "Too many codes requested. Please wait " + OTP_MINUTES + " minutes and try again.");
  cache.put(reqKey, String(n + 1), OTP_MINUTES * 60);
  const code = ("000000" + (parseInt(Utilities.getUuid().replace(/-/g, "").slice(0, 8), 16) % 1000000)).slice(-6);
  cache.put("otp:" + sha_(email), JSON.stringify({ h: sha_(code + ":" + email + ":" + secret_()), a: 0 }), OTP_MINUTES * 60);
  MailApp.sendEmail({
    to: email,
    name: "Gift registry",
    subject: "Your gift registry login code",
    body: "Your login code is " + code + ".\n\nIt works for " + OTP_MINUTES + " minutes. If you did not ask for it, you can ignore this email."
  });
}

function guestUpsert_(name, email, phone) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_GUESTS);
  if (!sh) {
    sh = ss.insertSheet(SHEET_GUESTS);
    sh.appendRow(GUEST_HEADER);
    sh.setFrozenRows(1);
    sh.getRange("A1:E1").setFontWeight("bold");
    sh.getRange("D:D").setNumberFormat("@");
  }
  const last = sh.getLastRow();
  const now = new Date();
  if (last >= 2) {
    const rows = sh.getRange(2, 1, last - 1, 5).getValues();
    for (let i = 0; i < rows.length; i++) {
      const sameEmail = email && String(rows[i][2]).toLowerCase() === email;
      const samePhone = phone && String(rows[i][3]) === phone;
      if (sameEmail || samePhone) {
        sh.getRange(i + 2, 1, 1, 5).setValues([[rows[i][0], name, email || rows[i][2], phone || rows[i][3], now]]);
        return;
      }
    }
  }
  sh.appendRow([now, name, email, phone, now]);
}

function session_(name, email, phone, verified) {
  const days = verified ? ADMIN_TOKEN_DAYS : GUEST_TOKEN_DAYS;
  return makeToken_({ n: name, e: email, p: phone, v: verified ? 1 : 0 }, days);
}

function login_(p) {
  const name = clean_(p.name, 60);
  const email = normEmail_(p.email);
  const phone = normPhone_(p.phone);
  if (!name) fail_("name", "Please add your name.");
  if (!email && !phone) fail_("contact", "Please add an email address or a mobile number.");
  if (email && isAdminEmail_(email)) {
    sendCode_(email);
    return { ok: true, needCode: true, email: email };
  }
  guestUpsert_(name, email, phone);
  const a = { n: name, e: email, p: phone, v: 0 };
  const token = session_(name, email, phone, false);
  return Object.assign({ token: token }, meResponse_(a));
}

function verify_(p) {
  const name = clean_(p.name, 60);
  const email = normEmail_(p.email);
  const phone = normPhone_(p.phone);
  if (!name || !email) fail_("name", "Please add your name and email.");
  const cache = CacheService.getScriptCache();
  const key = "otp:" + sha_(email);
  const raw = cache.get(key);
  if (!raw) fail_("code", "That code has expired. Please request a new one.");
  const rec = JSON.parse(raw);
  const code = String(p.code || "").replace(/\D/g, "");
  if (rec.a >= 5) { cache.remove(key); fail_("code", "Too many wrong attempts. Please request a new code."); }
  if (sha_(code + ":" + email + ":" + secret_()) !== rec.h) {
    rec.a += 1;
    cache.put(key, JSON.stringify(rec), OTP_MINUTES * 60);
    fail_("code", "That code is not right. Please check it and try again.");
  }
  cache.remove(key);
  guestUpsert_(name, email, phone);
  const a = { n: name, e: email, p: phone, v: 1 };
  const token = session_(name, email, phone, true);
  return Object.assign({ token: token }, meResponse_(a));
}

function mine_(a, claims) {
  return claims.filter(function (c) {
    return isActive_(c) && ((a.e && c.email === a.e) || (a.p && c.phone === a.p));
  });
}

function claimOut_(c) { return { id: c.id, itemId: c.itemId, item: c.item, qty: c.qty, note: c.note }; }

function meResponse_(a) {
  return {
    ok: true,
    profile: { name: a.n, email: a.e, phone: a.p },
    isAdmin: isAdmin_(a),
    claims: mine_(a, readClaims_()).map(claimOut_)
  };
}

/* ------------------------------------------------------------------ claims */

function findItem_(id) {
  const items = readItems_(false);
  for (let i = 0; i < items.length; i++) if (items[i].id === String(id)) return { item: items[i], items: items };
  fail_("no_such_item", "That item is no longer on the list.");
}

function result_(a, extra) {
  const items = readItems_(false);
  const claims = readClaims_();
  return Object.assign({
    ok: true,
    counts: countsFor_(items, claims),
    claims: mine_(a, claims).map(claimOut_)
  }, extra || {});
}

function claim_(p) {
  const a = auth_(p);
  const found = findItem_(p.itemId);
  const qty = parseInt(p.qty, 10);
  if (!(qty >= 1)) fail_("qty", "Please pick a quantity.");
  const claims = readClaims_();
  const counts = countsFor_(found.items, claims);
  const left = found.item.qty - (counts[found.item.id] || 0);
  if (qty > left) return { ok: false, error: "taken", counts: counts };
  const note = clean_(p.note, 240);
  const now = new Date();
  const own = mine_(a, claims).filter(function (c) { return c.itemId === found.item.id; })[0];
  const sh = claimsSheet_();
  if (own) {
    sh.getRange(own._row, 5).setValue(own.qty + qty);
    if (note) sh.getRange(own._row, 9).setValue(note);
    sh.getRange(own._row, 11).setValue(now);
  } else {
    sh.appendRow([Utilities.getUuid().slice(0, 8), now, found.item.id, found.item.name, qty, a.n, a.e, a.p, note, "Active", now]);
  }
  SpreadsheetApp.flush();
  return result_(a);
}

function ownedClaim_(a, claimId) {
  const claims = readClaims_();
  for (let i = 0; i < claims.length; i++) {
    const c = claims[i];
    if (c.id !== String(claimId) || !isActive_(c)) continue;
    const owner = (a.e && c.email === a.e) || (a.p && c.phone === a.p);
    if (owner || isAdmin_(a)) return { claim: c, claims: claims };
    fail_("forbidden", "That gift belongs to someone else.");
  }
  fail_("no_such_claim", "We could not find that gift. It may already have been removed.");
}

function updateClaim_(p) {
  const a = auth_(p);
  const f = ownedClaim_(a, p.claimId);
  const qty = parseInt(p.qty, 10);
  if (!(qty >= 1)) fail_("qty", "Please pick a quantity.");
  const items = readItems_(false);
  const item = items.filter(function (it) { return it.id === f.claim.itemId; })[0];
  if (!item) fail_("no_such_item", "That item is no longer on the list.");
  const counts = countsFor_(items, f.claims);
  const left = item.qty - ((counts[item.id] || 0) - f.claim.qty);
  if (qty > left) return { ok: false, error: "taken", counts: counts };
  const sh = claimsSheet_();
  sh.getRange(f.claim._row, 5).setValue(qty);
  sh.getRange(f.claim._row, 9).setValue(clean_(p.note, 240));
  sh.getRange(f.claim._row, 11).setValue(new Date());
  SpreadsheetApp.flush();
  return result_(a);
}

function cancelClaim_(p) {
  const a = auth_(p);
  const f = ownedClaim_(a, p.claimId);
  const sh = claimsSheet_();
  sh.getRange(f.claim._row, 10).setValue("Cancelled");
  sh.getRange(f.claim._row, 11).setValue(new Date());
  SpreadsheetApp.flush();
  return result_(a);
}

/* ------------------------------------------------------------------ admin */

function requireAdmin_(p) {
  const a = auth_(p);
  if (!isAdmin_(a)) fail_("forbidden", "Only the parents can do that.");
  return a;
}

function slug_(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "item";
}

function adminSaveItem_(p) {
  const a = requireAdmin_(p);
  const it = p.item || {};
  const name = clean_(it.name, 80);
  const phase = String(it.phase || "");
  const qty = parseInt(it.qty, 10);
  const price = parseInt(it.price, 10);
  const need = it.need === "nice" ? "nice" : "must";
  if (!name) fail_("name", "Please give the item a name.");
  if (!PHASES.some(function (ph) { return ph.id === phase; })) fail_("phase", "Please choose a stage.");
  if (!(qty >= 1 && qty <= 99)) fail_("qty", "Quantity must be between 1 and 99.");
  if (!(price >= 1 && price <= 4)) fail_("price", "Please choose a price band.");
  const note = clean_(it.note, 300);
  const q = clean_(it.q, 80);
  const all = readItems_(true);
  const sh = itemsSheet_();
  if (it.id) {
    const cur = all.filter(function (x) { return x.id === String(it.id); })[0];
    if (!cur) fail_("no_such_item", "That item no longer exists.");
    const claimed = countsFor_(all.filter(function (x) { return x.active; }), readClaims_())[cur.id] || 0;
    if (qty < claimed) fail_("qty", claimed + " are already claimed. Cancel a claim first, or set the quantity to " + claimed + " or more.");
    sh.getRange(cur._row, 1, 1, ITEM_HEADER.length).setValues([[cur.id, name, phase, qty, price, need, note, q, cur.order, true]]);
  } else {
    const order = all.reduce(function (m, x) { return Math.max(m, x.order); }, 0) + 1;
    const id = slug_(name) + "-" + Utilities.getUuid().slice(0, 4);
    sh.appendRow([id, name, phase, qty, price, need, note, q, order, true]);
  }
  SpreadsheetApp.flush();
  return Object.assign(stateResponse_(), { claims: mine_(a, readClaims_()).map(claimOut_) });
}

function adminDeleteItem_(p) {
  const a = requireAdmin_(p);
  const all = readItems_(true);
  const cur = all.filter(function (x) { return x.id === String(p.id); })[0];
  if (!cur) fail_("no_such_item", "That item no longer exists.");
  itemsSheet_().getRange(cur._row, 10).setValue(false);
  SpreadsheetApp.flush();
  return Object.assign(stateResponse_(), { claims: mine_(a, readClaims_()).map(claimOut_) });
}

function adminClaims_(p) {
  requireAdmin_(p);
  const live = {};
  readItems_(false).forEach(function (it) { live[it.id] = true; });
  const claims = readClaims_().map(function (c) {
    return {
      id: c.id, itemId: c.itemId, item: c.item, qty: c.qty, giver: c.giver, email: c.email, phone: c.phone,
      note: c.note, status: isActive_(c) ? "Active" : "Cancelled",
      time: c.time && c.time.toISOString ? c.time.toISOString() : String(c.time || ""),
      itemRemoved: !live[c.itemId]
    };
  });
  return { ok: true, claims: claims.reverse() };
}

/* ------------------------------------------------------------------ helpers and sheet menu */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Run this once from the Apps Script editor (select "authorize" and press Run) after pasting the code.
 * It makes Google ask for the permissions the web app needs: the sheet, and sending login-code emails.
 */
function authorize() {
  SpreadsheetApp.getActiveSpreadsheet().getName();
  const left = MailApp.getRemainingDailyQuota();
  itemsSheet_(); claimsSheet_();
  console.log("Authorized. Emails left today: " + left + ". Admins: " + adminEmails_().join(", "));
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Registry").addItem("Refresh summary", "refreshSummary").addToUi();
}

/** Builds a Summary tab: what is needed, claimed and still open. */
function refreshSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Summary");
  if (!sh) sh = ss.insertSheet("Summary");
  sh.clear();
  const items = readItems_(false);
  const counts = countsFor_(items, readClaims_());
  const rows = [["Item", "Needed", "Claimed", "Still needed"]];
  items.forEach(function (it) {
    const c = counts[it.id] || 0;
    rows.push([it.name, it.qty, c, Math.max(0, it.qty - c)]);
  });
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
  sh.getRange("A1:D1").setFontWeight("bold");
  sh.setFrozenRows(1);
  sh.setColumnWidth(1, 300);
}
