/**
 * Gift registry backend. Generated from items.js by tools/make_script.py. Do not edit the CATALOG by hand.
 * Bound to the Google Sheet that stores the claims.
 *
 * Claims tab columns: Time | Item ID | Item | Qty | Giver | Note | Status
 * To free up a gift, set Status to Cancelled (or delete the row).
 */
const CATALOG = /*CATALOG*/{};
const CLAIMS = "Claims";

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "counts";
  if (action === "counts") return json_({ ok: true, counts: getCounts_() });
  return json_({ ok: false, error: "unknown_action" });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return json_({ ok: false, error: "busy", message: "The registry is busy. Please try again in a moment." });
  }
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (p.action !== "claim") return json_({ ok: false, error: "unknown_action" });

    const item = CATALOG[String(p.itemId)];
    if (!item) return json_({ ok: false, error: "no_such_item", message: "That item is not on the list." });

    const qty = parseInt(p.qty, 10);
    const name = clean_(p.name, 60);
    const note = clean_(p.note, 240);
    if (!name) return json_({ ok: false, error: "name", message: "Please add your name." });
    if (!(qty >= 1)) return json_({ ok: false, error: "qty", message: "Please pick a quantity." });

    const counts = getCounts_();
    const left = item.qty - (counts[p.itemId] || 0);
    if (qty > left) return json_({ ok: false, error: "taken", counts: counts });

    sheet_().appendRow([new Date(), p.itemId, item.name, qty, name, note, "Active"]);
    counts[p.itemId] = (counts[p.itemId] || 0) + qty;
    SpreadsheetApp.flush();
    return json_({ ok: true, counts: counts });
  } catch (err) {
    return json_({ ok: false, error: "server", message: "Something went wrong. Please try again." });
  } finally {
    lock.releaseLock();
  }
}

/** Sums active claims per item. Visitors only ever get these totals, never names. */
function getCounts_() {
  const sh = sheet_();
  const last = sh.getLastRow();
  const counts = {};
  if (last < 2) return counts;
  const rows = sh.getRange(2, 1, last - 1, 7).getValues();
  rows.forEach(function (r) {
    const status = String(r[6] || "Active").toLowerCase();
    if (status === "cancelled" || status === "canceled") return;
    const id = String(r[1]);
    const q = Number(r[3]) || 0;
    if (CATALOG[id]) counts[id] = (counts[id] || 0) + q;
  });
  return counts;
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CLAIMS);
  if (!sh) {
    sh = ss.insertSheet(CLAIMS);
    sh.appendRow(["Time", "Item ID", "Item", "Qty", "Giver", "Note", "Status"]);
    sh.setFrozenRows(1);
    sh.getRange("A1:G1").setFontWeight("bold");
    sh.getRange("A:A").setNumberFormat("dd mmm yyyy hh:mm");
    sh.getRange("G2:G").setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(["Active", "Cancelled"], true).build()
    );
    sh.setColumnWidths(1, 7, 140);
    sh.setColumnWidth(3, 260);
    sh.setColumnWidth(6, 300);
  }
  return sh;
}

/** Stops spreadsheet formulas in typed text, and trims length. */
function clean_(v, max) {
  let s = String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Menu: Registry > Refresh summary, a plain overview of what is still needed. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Registry").addItem("Refresh summary", "refreshSummary").addToUi();
}

function refreshSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Summary");
  if (!sh) sh = ss.insertSheet("Summary");
  sh.clear();
  const counts = getCounts_();
  const rows = [["Item", "Needed", "Claimed", "Still needed"]];
  Object.keys(CATALOG).forEach(function (id) {
    const c = counts[id] || 0;
    rows.push([CATALOG[id].name, CATALOG[id].qty, c, Math.max(0, CATALOG[id].qty - c)]);
  });
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
  sh.getRange("A1:D1").setFontWeight("bold");
  sh.setFrozenRows(1);
  sh.setColumnWidth(1, 300);
}
