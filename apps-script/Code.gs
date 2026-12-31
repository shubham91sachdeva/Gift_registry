/**
 * Gift registry backend. Generated from items.js by tools/make_script.py. Do not edit the CATALOG by hand.
 * Bound to the Google Sheet that stores the claims.
 *
 * Claims tab columns: Time | Item ID | Item | Qty | Giver | Note | Status
 * To free up a gift, set Status to Cancelled (or delete the row).
 */
const CATALOG = {
 "crib": {
  "name": "Baby crib or cot",
  "qty": 2
 },
 "crib-mattress": {
  "name": "Crib mattress",
  "qty": 2
 },
 "mattress-protector": {
  "name": "Waterproof mattress protectors",
  "qty": 4
 },
 "fitted-sheets": {
  "name": "Fitted crib sheets (cotton)",
  "qty": 6
 },
 "swaddles": {
  "name": "Muslin swaddle wraps",
  "qty": 8
 },
 "blankets": {
  "name": "Light cotton blankets",
  "qty": 4
 },
 "baby-monitor": {
  "name": "Baby monitor",
  "qty": 1
 },
 "night-lamp": {
  "name": "Soft night lamp",
  "qty": 1
 },
 "diaper-station": {
  "name": "Changing table or diaper caddy",
  "qty": 1
 },
 "changing-mats": {
  "name": "Waterproof changing mats",
  "qty": 3
 },
 "laundry-basket": {
  "name": "Laundry basket for baby clothes",
  "qty": 1
 },
 "baby-detergent": {
  "name": "Baby-safe laundry detergent",
  "qty": 2
 },
 "wardrobe": {
  "name": "Small baby wardrobe or storage cubes",
  "qty": 1
 },
 "pregnancy-pillow": {
  "name": "Full-body pregnancy pillow",
  "qty": 1
 },
 "maternity-wear": {
  "name": "Maternity nightwear and loungewear",
  "qty": 3
 },
 "maternity-support-belt": {
  "name": "Maternity support belt",
  "qty": 1
 },
 "stretch-oil": {
  "name": "Stretch mark cream or body butter",
  "qty": 2
 },
 "footrest-massager": {
  "name": "Foot massager or footrest",
  "qty": 1
 },
 "comfy-footwear": {
  "name": "Soft, non-slip slippers",
  "qty": 2
 },
 "prenatal-class": {
  "name": "Childbirth or newborn-care class",
  "qty": 1
 },
 "hospital-bag": {
  "name": "Large hospital bag or trolley",
  "qty": 1
 },
 "pouches": {
  "name": "Zip pouches to pack the bag",
  "qty": 6
 },
 "bodysuits-nb": {
  "name": "Newborn bodysuits, front-open",
  "qty": 12
 },
 "sleepsuits": {
  "name": "Sleepsuits with zip or snaps",
  "qty": 8
 },
 "caps-mittens": {
  "name": "Caps, mittens and socks sets",
  "qty": 6
 },
 "going-home-outfit": {
  "name": "Going-home outfits",
  "qty": 2
 },
 "hospital-blankets": {
  "name": "Soft receiving blankets",
  "qty": 4
 },
 "diapers-nb": {
  "name": "Newborn diapers",
  "qty": 4
 },
 "wipes": {
  "name": "Water or fragrance-free baby wipes",
  "qty": 6
 },
 "car-seat": {
  "name": "Infant car seats (rear-facing)",
  "qty": 2
 },
 "maternity-gown": {
  "name": "Front-open hospital gowns for mom",
  "qty": 3
 },
 "disposable-underwear": {
  "name": "Disposable postpartum underwear",
  "qty": 3
 },
 "maternity-pads": {
  "name": "Maternity pads",
  "qty": 4
 },
 "toiletries": {
  "name": "Hospital toiletries kit for mom",
  "qty": 1
 },
 "lip-balm-snacks": {
  "name": "Hospital snack and comfort box",
  "qty": 1
 },
 "photo-session": {
  "name": "Newborn photoshoot voucher",
  "qty": 1
 },
 "bassinet": {
  "name": "Bassinet or rocker for the living room",
  "qty": 2
 },
 "bouncer": {
  "name": "Baby bouncer or rocker chair",
  "qty": 2
 },
 "sleep-sacks": {
  "name": "Sleep sacks or wearable blankets",
  "qty": 4
 },
 "baby-carrier": {
  "name": "Baby carrier or wrap",
  "qty": 2
 },
 "stroller": {
  "name": "Twin stroller",
  "qty": 1
 },
 "bath-tub": {
  "name": "Baby bath tubs",
  "qty": 2
 },
 "bath-thermometer": {
  "name": "Bath thermometer",
  "qty": 1
 },
 "hooded-towels": {
  "name": "Hooded baby towels",
  "qty": 4
 },
 "washcloths": {
  "name": "Soft washcloths",
  "qty": 10
 },
 "bath-products": {
  "name": "Gentle baby wash, shampoo and moisturiser",
  "qty": 2
 },
 "nappy-cream": {
  "name": "Diaper rash cream",
  "qty": 3
 },
 "diapers-s": {
  "name": "Diapers, size S",
  "qty": 6
 },
 "cloth-nappies": {
  "name": "Cloth nappies or langots",
  "qty": 20
 },
 "diaper-disposal": {
  "name": "Diaper disposal bags",
  "qty": 6
 },
 "baby-clothes-3m": {
  "name": "Clothes, 3-6 months",
  "qty": 12
 },
 "bibs-burp": {
  "name": "Bibs and burp cloths",
  "qty": 16
 },
 "feeding-bottles": {
  "name": "Anti-colic feeding bottles",
  "qty": 6
 },
 "bottle-brush": {
  "name": "Bottle brush and drying rack",
  "qty": 1
 },
 "sterilizer": {
  "name": "Bottle sterilizer and dryer",
  "qty": 1
 },
 "bottle-warmer": {
  "name": "Bottle warmer",
  "qty": 1
 },
 "pacifiers": {
  "name": "Orthodontic pacifiers",
  "qty": 4
 },
 "thermometer": {
  "name": "Digital thermometer",
  "qty": 1
 },
 "nail-care": {
  "name": "Baby nail clipper and file set",
  "qty": 1
 },
 "first-aid": {
  "name": "Baby grooming and first-aid kit",
  "qty": 1
 },
 "humidifier": {
  "name": "Room humidifier or air purifier",
  "qty": 1
 },
 "white-noise": {
  "name": "White-noise machine",
  "qty": 1
 },
 "twin-schedule": {
  "name": "Feeding and sleep tracker for twins",
  "qty": 1
 },
 "meal-prep": {
  "name": "Meal delivery vouchers for the family",
  "qty": 6
 },
 "cleaning-help": {
  "name": "Home cleaning or help hours",
  "qty": 4
 },
 "nursing-pillow": {
  "name": "Twin nursing pillow",
  "qty": 1
 },
 "nursing-bras": {
  "name": "Nursing bras",
  "qty": 4
 },
 "nursing-pads": {
  "name": "Nursing pads",
  "qty": 4
 },
 "breast-pump": {
  "name": "Electric breast pump (double)",
  "qty": 1
 },
 "storage-bags": {
  "name": "Milk storage bags and trays",
  "qty": 3
 },
 "nipple-cream": {
  "name": "Nipple cream",
  "qty": 2
 },
 "postpartum-belt": {
  "name": "Postpartum belly belt",
  "qty": 1
 },
 "peri-bottle": {
  "name": "Peri bottle and sitz bath",
  "qty": 1
 },
 "hot-water-bottle": {
  "name": "Heating pad or hot water bag",
  "qty": 1
 },
 "water-bottle": {
  "name": "Large insulated water bottle",
  "qty": 1
 },
 "lactation": {
  "name": "Lactation consultant visit",
  "qty": 1
 },
 "spa-massage": {
  "name": "Postpartum massage voucher",
  "qty": 1
 },
 "bed-tray": {
  "name": "Bed tray or reading pillow",
  "qty": 1
 },
 "play-gym": {
  "name": "Play gym or activity mat",
  "qty": 2
 },
 "soft-books": {
  "name": "Soft cloth and board books",
  "qty": 6
 },
 "rattles-teethers": {
  "name": "Rattles and teething toys",
  "qty": 6
 },
 "tummy-time": {
  "name": "Tummy-time pillow or mat",
  "qty": 2
 },
 "stroller-fan": {
  "name": "Stroller rain cover and sunshade",
  "qty": 1
 },
 "growth-journal": {
  "name": "Milestone cards or baby journal",
  "qty": 2
 },
 "high-chair": {
  "name": "High chairs",
  "qty": 2
 }
};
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
