/**
 * Human Bingo: copies guests' selfies into your own Google Drive.
 * Paste this into a new project at script.google.com. Steps are in the setup guide
 * beside this file. Nothing secret belongs in this file: the host key is made by
 * setup() and kept in the script's own private settings.
 */
var PARENT = "Human Bingo";        // the folder in your Drive
var MAX_CHARS = 4000000;           // about 3 MB a photo
var MAX_PHOTOS = 1500;             // for each game
var MAX_GAMES_OPEN_DAYS = 14;      // a game stops taking photos after this

/** Run this once from the editor. It makes your host key and shows it in the log. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty("hostKey");
  if (!key) { key = newCode_(); props.setProperty("hostKey", key); }
  parentFolder_();
  Logger.log("Your host key (keep it to yourself): " + key);
}

/** Run this if the host key ever gets out. The old key stops working at once. */
function newHostKey() {
  PropertiesService.getScriptProperties().deleteProperty("hostKey");
  setup();
}

function doGet() { return reply_({ ok: true, app: "human-bingo" }); }

function doPost(e) {
  try {
    var m = JSON.parse(e.postData.contents);
    if (m.a === "put") return reply_(put_(m));
    if (["open", "close", "reopen"].indexOf(m.a) < 0) return reply_({ ok: false, e: "bad" });
    var props = PropertiesService.getScriptProperties(), key = props.getProperty("hostKey");
    if (!key || m.h !== key) return reply_({ ok: false, e: "key" });
    return reply_(m.a === "open" ? open_(m, props) : setOpen_(m, props, m.a === "reopen"));
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, e: "error" });
  }
}

function open_(m, props) {
  var day = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HHmm");
  var folder = parentFolder_().createFolder(day + " " + clean_(m.t, 80));
  var code = newCode_();
  props.setProperty("game_" + code, JSON.stringify({ f: folder.getId(), open: true, at: Date.now() }));
  return { ok: true, k: code, url: folder.getUrl() };
}

function setOpen_(m, props, open) {
  var game = game_(props, m.k);
  if (!game) return { ok: false, e: "closed" };
  game.open = open;
  if (open) game.at = Date.now();
  props.setProperty("game_" + m.k, JSON.stringify(game));
  return { ok: true, open: open };
}

function put_(m) {
  var props = PropertiesService.getScriptProperties(), game = game_(props, m.k);
  if (!game || !game.open || Date.now() - game.at > MAX_GAMES_OPEN_DAYS * 86400000) return { ok: false, e: "closed" };
  if (!/^[a-f0-9]{12}$/.test(String(m.g)) || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].indexOf(m.i) < 0) return { ok: false, e: "bad" };
  if (typeof m.d !== "string" || !m.d || m.d.length > MAX_CHARS) return { ok: false, e: "bad" };
  var bytes = Utilities.base64Decode(m.d);
  if ((bytes[0] & 255) !== 255 || (bytes[1] & 255) !== 216) return { ok: false, e: "bad" };   // JPEG photos only
  var folder = DriveApp.getFolderById(game.f);
  var name = clean_(m.n, 40) + " - " + ("0" + (m.i + 1)).slice(-2) + " - " + clean_(m.q, 70) + " - " + m.g + ".jpg";
  // The same guest and square always gets the same name, so a retake replaces its old photo.
  var old = [], it = folder.getFilesByName(name);
  while (it.hasNext()) old.push(it.next());
  if (!old.length && !countOne_(props, m.k)) return { ok: false, e: "full" };
  var file = folder.createFile(Utilities.newBlob(bytes, "image/jpeg", name));
  old.forEach(function (f) { if (f.getId() !== file.getId()) f.setTrashed(true); });
  return { ok: true };
}

/** Counts photos one at a time, even when several phones send at once. */
function countOne_(props, code) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var n = Number(props.getProperty("count_" + code) || 0);
    if (n >= MAX_PHOTOS) return false;
    props.setProperty("count_" + code, String(n + 1));
    return true;
  } finally { lock.releaseLock(); }
}

function game_(props, code) {
  if (!/^[a-f0-9]{32}$/.test(String(code))) return null;
  var raw = props.getProperty("game_" + code);
  return raw ? JSON.parse(raw) : null;
}
function parentFolder_() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty("parent");
  if (id) { try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (err) {} }
  var made = DriveApp.createFolder(PARENT);
  props.setProperty("parent", made.getId());
  return made;
}
function newCode_() { return Utilities.getUuid().replace(/-/g, ""); }
function clean_(v, max) { return String(v || "").replace(/[\u0000-\u001f\\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, max).trim() || "Guest"; }
function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
