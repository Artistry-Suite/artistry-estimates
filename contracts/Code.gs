/**
 * Artistry Contracts - Drive pipeline for Artistry Estimates (Phase A).
 *
 * Saves estimate PDFs to Google Drive:
 *   My Drive / Artistry Suite / Artistry Estimates / [Category] / [Last Name - Street] / [YYYY-MM-DD] Estimate - [Client].pdf
 * Categories: Driveways, Patios, Pool Decks, Walkways, Extensions. Folders are created when missing.
 * Only touches files inside Artistry Suite / Artistry Estimates. Never deletes anything permanently
 * (a replaced estimate goes to Drive's Trash, kept 30 days).
 *
 * Every request must carry the private key stored in Script Properties (name: ARTISTRY_KEY),
 * the same key used by Artistry Suite Data.
 *
 * PING (GET):   <web app url>?action=ping&key=YOUR_KEY
 *               -> {ok:true, pong:true, service:"artistry-contracts", version:"A1", time, timeET}
 * PING (POST):  {"action":"ping","key":K}
 *
 * UPLOAD (POST, text/plain JSON body):
 *   One request (small PDFs):
 *     {"action":"uploadEstimate","key":K, ...meta, "data":"<base64 PDF>"}
 *   In parts (large PDFs, the app sends parts of about 3 MB of base64):
 *     {"action":"uploadEstimate","key":K, ...meta, "uploadId":U, "part":0, "parts":N, "data":"<base64 part>"}
 *     ... part 1 .. part N-1 ...
 *     The reply to every part except the last is {"ok":true, "received":i, "parts":N}.
 *     The last part assembles the PDF and saves it.
 *   meta: estimateId (required, the app's id for this estimate), client (required), street, lastName (optional,
 *         the folder name the user confirmed; otherwise the last word of client), category (driveways | pooldecks |
 *         walkways | patios | extensions, or the folder name), date (optional YYYY-MM-DD, the day the estimate was
 *         saved on the phone; otherwise today, Eastern).
 *   -> {ok:true, fileId, url, name, path:[...], folderId, folderUrl, size, replaced:true|false, parts:N}
 *
 * Later phases (Contract tab, signing, emails) add their actions to ACTIONS below.
 */

var ROOT_NAME = 'Artistry Suite';
var EST_NAME = 'Artistry Estimates';
var PARTS_NAME = '_Uploads in progress';
var TZ = 'America/New_York';
var VERSION = 'A2';
var CATEGORIES = { driveways: 'Driveways', pooldecks: 'Pool Decks', walkways: 'Walkways', patios: 'Patios', extensions: 'Extensions' };
var MAX_PDF_BYTES = 25 * 1024 * 1024;   // reject bigger files
var MAX_PARTS = 40;
var PART_MAX_AGE_MS = 2 * 24 * 60 * 60 * 1000; // unfinished uploads are cleaned up after 2 days

/* ---------- entry points ---------- */

function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    if (!keyOk_(p.key)) return json_({ ok: false, error: 'unauthorized' });
    if ((p.action || 'ping') === 'ping') return json_(ping_());
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function doPost(e) {
  try {
    var body;
    try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
    catch (err) { return json_({ ok: false, error: 'bad json' }); }
    if (!keyOk_(body.key)) return json_({ ok: false, error: 'unauthorized' });
    var fn = ACTIONS[String(body.action || '')];
    if (!fn) return json_({ ok: false, error: 'unknown action' });
    return json_(fn(body));
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

var ACTIONS = {
  ping: function () { return ping_(); },
  uploadEstimate: function (b) { return uploadEstimate_(b); },
  // v1.15: editable project files
  listProjects: function (b) { return listProjects_(); },
  getProject: function (b) { return getProject_(b); },
  saveProject: function (b) { return saveProject_(b); }
  // Later: sendContract, contractStatus, clientOpen, clientSign, countersign, resend, voidContract, saveSignedContract ...
};

function ping_() {
  var now = new Date();
  return { ok: true, pong: true, service: 'artistry-contracts', version: VERSION, features: ['estimates', 'projects'], time: now.toISOString(), timeET: Utilities.formatDate(now, TZ, 'yyyy-MM-dd h:mm a') + ' ET' };
}

/* ---------- upload ---------- */

function uploadEstimate_(b) {
  var estimateId = text_(b.estimateId);
  var client = cleanName_(b.client);
  if (!estimateId || !client) return { ok: false, error: 'missing_fields' };
  if (!/^[A-Za-z0-9_-]{1,60}$/.test(estimateId)) return { ok: false, error: 'bad_estimate_id' };
  var category = categoryName_(b.category);
  if (!category) return { ok: false, error: 'bad_category' };
  var date = /^\d{4}-\d{2}-\d{2}$/.test(text_(b.date)) ? text_(b.date) : Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  var lastName = cleanName_(b.lastName) || lastWord_(client);
  var street = cleanName_(b.street);
  var clientFolder = street ? lastName + ' - ' + street : lastName;
  if (!b.data) return { ok: false, error: 'missing_data' };

  var parts = Number(b.parts || 1), part = Number(b.part || 0);
  var uploadId = text_(b.uploadId);
  var b64;
  if (parts > 1) {
    if (!(parts <= MAX_PARTS) || !(part >= 0) || part >= parts || Math.floor(parts) !== parts || Math.floor(part) !== part) return { ok: false, error: 'bad_part' };
    if (!/^[A-Za-z0-9_-]{1,60}$/.test(uploadId)) return { ok: false, error: 'bad_upload_id' };
    var store = partsFolder_(uploadId, true);
    var pname = 'part-' + part;
    var old = store.getFilesByName(pname);
    while (old.hasNext()) old.next().setTrashed(true);
    store.createFile(pname, String(b.data), MimeType.PLAIN_TEXT);
    if (part < parts - 1) return { ok: true, received: part, parts: parts };
    b64 = '';
    for (var i = 0; i < parts; i++) {
      var it = store.getFilesByName('part-' + i);
      if (!it.hasNext()) return { ok: false, error: 'missing_part_' + i };
      b64 += it.next().getBlob().getDataAsString();
    }
  } else {
    b64 = String(b.data);
  }

  var bytes;
  try { bytes = Utilities.base64Decode(b64.replace(/\s+/g, '')); }
  catch (err) { return { ok: false, error: 'bad_data' }; }
  if (!bytes.length) return { ok: false, error: 'empty_file' };
  if (bytes.length > MAX_PDF_BYTES) return { ok: false, error: 'too_large' };
  if (!(bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46)) return { ok: false, error: 'not_a_pdf' };

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var result;
  try {
    var suite = child_(DriveApp.getRootFolder(), ROOT_NAME, true);
    var estRoot = child_(suite, EST_NAME, true);
    var catFolder = child_(estRoot, category, true);
    var folder = child_(catFolder, clientFolder, true);
    var base = date + ' Estimate - ' + client;
    var tag = 'ae-estimate:' + estimateId;

    // Same estimate saved again the same day: replace that file (the old copy goes to Drive's Trash).
    var mine = null, taken = {};
    var files = folder.getFiles();
    while (files.hasNext()) {
      var f = files.next();
      if (f.isTrashed()) continue;
      taken[f.getName()] = true;
      if (!mine && String(f.getDescription() || '') === tag && f.getName().indexOf(date + ' Estimate - ') === 0) mine = f;
    }
    var name, replaced = false;
    if (mine) {
      name = mine.getName();
      mine.setTrashed(true);
      replaced = true;
    } else {
      name = base + '.pdf';
      for (var n = 2; taken[name]; n++) name = base + ' (' + n + ').pdf';
    }
    var file = folder.createFile(Utilities.newBlob(bytes, 'application/pdf', name));
    file.setDescription(tag);
    result = {
      ok: true, fileId: file.getId(), url: file.getUrl(), name: name,
      path: [ROOT_NAME, EST_NAME, category, clientFolder, name],
      folderId: folder.getId(), folderUrl: folder.getUrl(), size: bytes.length, replaced: replaced, parts: parts
    };
  } finally {
    lock.releaseLock();
  }
  if (parts > 1) { try { partsFolder_(uploadId, false).setTrashed(true); } catch (x) {} }
  try { cleanOldParts_(); } catch (x) {}
  return result;
}

/* ---------- helpers ---------- */

/* ---------- v1.15: editable project files ----------
 * One project file per estimate, in the same client folder as the PDF, updated in place:
 *   [Client folder] - Project File.json
 * The file holds the app's estimate data (photos embedded as data URLs), a format version, savedAt and savedBy.
 *
 * listProjects (POST) {"action":"listProjects","key":K}
 *   -> {ok:true, projects:[{fileId, name, category, clientFolder, folderId, estimateId, client, street, savedAt, modified, size}]}
 * getProject (POST) {"action":"getProject","key":K,"fileId":F}
 *   -> {ok:true, fileId, name, modified, size, data:"<base64 of the JSON file>"}
 * saveProject (POST) {"action":"saveProject","key":K, estimateId, client, street, lastName?, category, savedAt, savedBy?,
 *                     baseSavedAt (savedAt of the Drive copy this device loaded or last saved, "" if none), force?,
 *                     data | (uploadId, part, parts, data)}
 *   -> {ok:true, fileId, url, name, path, folderId, folderUrl, savedAt, created:true|false}
 *   -> {ok:false, error:"conflict", driveSavedAt, driveSavedBy}  when the Drive copy changed since baseSavedAt
 */

var PROJECT_SUFFIX = ' - Project File.json';
var PROJECT_TAG = 'ae-project:';
var EST_ROOT_ID = '';
var MAX_PROJECT_BYTES = 40 * 1024 * 1024;

function estRoot_(create) {
  var suite = child_(DriveApp.getRootFolder(), ROOT_NAME, create);
  var est = suite ? child_(suite, EST_NAME, create) : null;
  if (est) EST_ROOT_ID = est.getId();
  return est;
}

function isCategory_(name) {
  for (var id in CATEGORIES) if (CATEGORIES[id] === name) return true;
  return false;
}

function liveFiles_(folder) {
  var out = [], it = folder.getFiles();
  while (it.hasNext()) { var f = it.next(); if (!f.isTrashed()) out.push(f); }
  return out;
}

function projectInfo_(file) {
  try {
    var j = JSON.parse(file.getBlob().getDataAsString('UTF-8'));
    return { estimateId: text_(j.estimateId), savedAt: text_(j.savedAt), savedBy: text_(j.savedBy), client: text_(j.estimate && j.estimate.client), street: text_(j.estimate && j.estimate.street), ok: true };
  } catch (e) { return { ok: false }; }
}

/** Finds this estimate's project file: by its tag in the target folder, then anywhere under Artistry Estimates. */
function findProject_(folder, estimateId) {
  var tag = PROJECT_TAG + estimateId;
  var here = folder ? liveFiles_(folder) : [];
  for (var i = 0; i < here.length; i++) if (String(here[i].getDescription() || '') === tag) return here[i];
  var root = estRoot_(false);
  if (!root) return null;
  var cats = root.getFolders();
  while (cats.hasNext()) {
    var cat = cats.next();
    if (cat.isTrashed() || !isCategory_(cat.getName())) continue;
    var clients = cat.getFolders();
    while (clients.hasNext()) {
      var cf = clients.next();
      if (cf.isTrashed() || (folder && cf.getId() === folder.getId())) continue;
      var files = liveFiles_(cf);
      for (var k = 0; k < files.length; k++) if (String(files[k].getDescription() || '') === tag) return files[k];
    }
  }
  return null;
}

function insideEstimates_(file) {
  var root = estRoot_(false);
  if (!root) return false;
  var ps = file.getParents();
  while (ps.hasNext()) {
    var folder = ps.next();
    var pps = folder.getParents();
    while (pps.hasNext()) {
      var cat = pps.next();
      if (!isCategory_(cat.getName())) continue;
      var cps = cat.getParents();
      while (cps.hasNext()) { var top = cps.next(); if (top.getId() === root.getId() || (EST_ROOT_ID && top.getId() === EST_ROOT_ID)) return true; }
    }
  }
  return false;
}

function listProjects_() {
  var out = [];
  var root = estRoot_(false);
  if (!root) return { ok: true, projects: out, version: VERSION };
  var cats = root.getFolders();
  while (cats.hasNext()) {
    var cat = cats.next();
    if (cat.isTrashed() || !isCategory_(cat.getName())) continue;
    var clients = cat.getFolders();
    while (clients.hasNext()) {
      var cf = clients.next();
      if (cf.isTrashed()) continue;
      var files = liveFiles_(cf);
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (f.getName().slice(-PROJECT_SUFFIX.length) !== PROJECT_SUFFIX && !/ - Project File \(\d+\)\.json$/.test(f.getName())) continue;
        var info = projectInfo_(f);
        out.push({
          fileId: f.getId(), name: f.getName(), category: cat.getName(), clientFolder: cf.getName(), folderId: cf.getId(),
          estimateId: info.estimateId || String(f.getDescription() || '').replace(PROJECT_TAG, ''),
          client: info.client || '', street: info.street || '', savedAt: info.savedAt || '',
          modified: f.getLastUpdated().toISOString(), size: f.getSize()
        });
      }
    }
  }
  out.sort(function (a, b) { return String(b.modified).localeCompare(String(a.modified)); });
  return { ok: true, projects: out, version: VERSION };
}

function getProject_(b) {
  var id = text_(b.fileId);
  if (!id) return { ok: false, error: 'missing_fields' };
  var f;
  try { f = DriveApp.getFileById(id); } catch (e) { return { ok: false, error: 'not_found' }; }
  if (f.isTrashed() || !insideEstimates_(f)) return { ok: false, error: 'not_found' };
  var blob = f.getBlob();
  return { ok: true, fileId: f.getId(), name: f.getName(), modified: f.getLastUpdated().toISOString(), size: f.getSize(), data: Utilities.base64Encode(blob.getBytes()) };
}

function saveProject_(b) {
  var estimateId = text_(b.estimateId);
  var client = cleanName_(b.client);
  if (!estimateId || !client) return { ok: false, error: 'missing_fields' };
  if (!/^[A-Za-z0-9_-]{1,60}$/.test(estimateId)) return { ok: false, error: 'bad_estimate_id' };
  var category = categoryName_(b.category);
  if (!category) return { ok: false, error: 'bad_category' };
  var savedAt = text_(b.savedAt);
  if (!savedAt) return { ok: false, error: 'missing_fields' };
  if (!b.data) return { ok: false, error: 'missing_data' };
  var lastName = cleanName_(b.lastName) || lastWord_(client);
  var street = cleanName_(b.street);
  var clientFolder = street ? lastName + ' - ' + street : lastName;

  var parts = Number(b.parts || 1), part = Number(b.part || 0);
  var uploadId = text_(b.uploadId);
  var b64;
  if (parts > 1) {
    if (!(parts <= MAX_PARTS) || !(part >= 0) || part >= parts || Math.floor(parts) !== parts || Math.floor(part) !== part) return { ok: false, error: 'bad_part' };
    if (!/^[A-Za-z0-9_-]{1,60}$/.test(uploadId)) return { ok: false, error: 'bad_upload_id' };
    var store = partsFolder_(uploadId, true);
    var pname = 'part-' + part;
    var old = store.getFilesByName(pname);
    while (old.hasNext()) old.next().setTrashed(true);
    store.createFile(pname, String(b.data), MimeType.PLAIN_TEXT);
    if (part < parts - 1) return { ok: true, received: part, parts: parts };
    b64 = '';
    for (var i = 0; i < parts; i++) {
      var it = store.getFilesByName('part-' + i);
      if (!it.hasNext()) return { ok: false, error: 'missing_part_' + i };
      b64 += it.next().getBlob().getDataAsString();
    }
  } else {
    b64 = String(b.data);
  }

  var bytes;
  try { bytes = Utilities.base64Decode(b64.replace(/\s+/g, '')); }
  catch (err) { return { ok: false, error: 'bad_data' }; }
  if (!bytes.length) return { ok: false, error: 'empty_file' };
  if (bytes.length > MAX_PROJECT_BYTES) return { ok: false, error: 'too_large' };
  var text;
  try { text = Utilities.newBlob(bytes).getDataAsString('UTF-8'); } catch (e) { return { ok: false, error: 'bad_data' }; }
  var parsed;
  try { parsed = JSON.parse(text); } catch (e) { return { ok: false, error: 'bad_project' }; }
  if (!parsed || text_(parsed.estimateId) !== estimateId) return { ok: false, error: 'bad_project' };

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var result;
  try {
    var catFolder = child_(estRoot_(true), category, true);
    var folder = child_(catFolder, clientFolder, true);
    var mine = findProject_(folder, estimateId);
    if (mine && !b.force) {
      var info = projectInfo_(mine);
      var base = text_(b.baseSavedAt);
      if (info.savedAt && info.savedAt !== base) {
        return { ok: false, error: 'conflict', driveSavedAt: info.savedAt, driveSavedBy: info.savedBy || '', fileId: mine.getId() };
      }
    }
    var wanted = clientFolder + PROJECT_SUFFIX;
    var name = wanted;
    var taken = {};
    liveFiles_(folder).forEach(function (f) { if (!mine || f.getId() !== mine.getId()) taken[f.getName()] = true; });
    for (var n = 2; taken[name]; n++) name = clientFolder + ' - Project File (' + n + ').json';
    var created = !mine;
    if (mine) mine.setTrashed(true); // replaced in place: the old copy goes to Drive's Trash (kept 30 days)
    var file = folder.createFile(Utilities.newBlob(bytes, 'application/json', name));
    file.setDescription(PROJECT_TAG + estimateId);
    result = { ok: true, fileId: file.getId(), url: file.getUrl(), name: name, path: [ROOT_NAME, EST_NAME, category, clientFolder, name], folderId: folder.getId(), folderUrl: folder.getUrl(), savedAt: savedAt, created: created, size: bytes.length };
  } finally {
    lock.releaseLock();
  }
  if (parts > 1) { try { partsFolder_(uploadId, false).setTrashed(true); } catch (x) {} }
  return result;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function keyOk_(key) {
  var real = PropertiesService.getScriptProperties().getProperty('ARTISTRY_KEY');
  if (!real || !key) return false;
  key = String(key);
  if (key.length !== real.length) return false;
  var diff = 0;
  for (var i = 0; i < real.length; i++) diff |= key.charCodeAt(i) ^ real.charCodeAt(i);
  return diff === 0;
}

function text_(v) { return v === null || v === undefined ? '' : String(v).trim(); }

function cleanName_(s) {
  return String(s || '').replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
}

function lastWord_(name) {
  var w = cleanName_(name).split(' ');
  return w[w.length - 1] || 'Client';
}

function categoryName_(c) {
  var k = text_(c).toLowerCase();
  if (CATEGORIES[k]) return CATEGORIES[k];
  for (var id in CATEGORIES) if (CATEGORIES[id].toLowerCase() === k) return CATEGORIES[id];
  return '';
}

function child_(parent, name, create) {
  var it = parent.getFoldersByName(name);
  while (it.hasNext()) { var f = it.next(); if (!f.isTrashed()) return f; }
  return create ? parent.createFolder(name) : null;
}

function partsFolder_(uploadId, create) {
  var suite = child_(DriveApp.getRootFolder(), ROOT_NAME, true);
  var estRoot = child_(suite, EST_NAME, true);
  var parts = child_(estRoot, PARTS_NAME, create);
  if (!parts) return null;
  return child_(parts, uploadId, create);
}

function cleanOldParts_() {
  var suite = child_(DriveApp.getRootFolder(), ROOT_NAME, false);
  var estRoot = suite && child_(suite, EST_NAME, false);
  var parts = estRoot && child_(estRoot, PARTS_NAME, false);
  if (!parts) return;
  var it = parts.getFolders(), now = Date.now();
  while (it.hasNext()) {
    var f = it.next();
    if (now - f.getLastUpdated().getTime() > PART_MAX_AGE_MS) f.setTrashed(true);
  }
}
