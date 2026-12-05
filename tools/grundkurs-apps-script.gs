/**
 * Grundkurs · Lernstände (Google Apps Script)
 *
 * Speichert verschlüsselte Lernstände aus dem After-Effects-Grundkurs.
 * Das Skript sieht nur unlesbaren Text: Verschlüsselt wird im Browser,
 * entschlüsselt nur im Admin-Bereich des Kurses.
 *
 * Einrichten:
 *  1. Neues Google Sheet anlegen, z. B. "Grundkurs Lernstände".
 *  2. Erweiterungen › Apps Script, diesen Code komplett einfügen, speichern.
 *  3. Bereitstellen › Neue Bereitstellung › Typ "Web-App"
 *     Ausführen als: Ich · Zugriff: Jeder  → Bereitstellen, Zugriff erlauben.
 *  4. Die Web-App-URL (endet auf /exec) in ae-grundkurs.html bei SHEET_URL eintragen.
 */

// SHA-256 des Admin-Schlüssels. Nur wer das Admin-Passwort kennt, kann lesen oder löschen.
var TOKEN_HASH = '94c2a511a9a8d6d7531e8e083385795526e29fa6bb2ef4ba40e14fef1ab2603e';
var MAX_BLOB = 200000;   // Zeichen pro Eintrag
var MAX_ROWS = 500;

function sheet_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Lernstände');
  if (!sh) {
    sh = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Lernstände');
    sh.appendRow(['id', 'blob', 'aktualisiert']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function hex_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
}
function isAdmin_(t) { return typeof t === 'string' && t.length === 64 && hex_(t) === TOKEN_HASH; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function findRow_(sh, id) {
  var ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (var i = 1; i < ids.length; i++) if (ids[i][0] === id) return i + 1;
  return 0;
}

// Kurs schreibt (upsert) · Admin löscht
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var b = JSON.parse(e.postData.contents);
    var id = String(b.id || '');
    if (!/^[0-9a-f]{24}$/.test(id)) return json_({ error: 'id' });
    var sh = sheet_(), row = findRow_(sh, id);
    if (b.del) {
      if (!isAdmin_(b.t)) return json_({ error: 'auth' });
      if (row) sh.deleteRow(row);
      return json_({ ok: true });
    }
    var blob = String(b.blob || '');
    if (blob.indexOf('v1.') !== 0 || blob.length > MAX_BLOB) return json_({ error: 'blob' });
    if (row) sh.getRange(row, 2, 1, 2).setValues([[blob, new Date()]]);
    else if (sh.getLastRow() - 1 < MAX_ROWS) sh.appendRow([id, blob, new Date()]);
    else return json_({ error: 'full' });
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Admin-Bereich liest
function doGet(e) {
  if (!isAdmin_(e.parameter.t)) return json_({ error: 'auth' });
  var v = sheet_().getDataRange().getValues().slice(1);
  return json_({ rows: v.map(function (r) { return { id: r[0], blob: r[1], ts: r[2] }; }) });
}
