// Laundry today: links the "Laundry log" Google Sheet to the website.
// Paste this into the sheet's Extensions > Apps Script editor.
// 1. Change KEY below to a word only you know. You type the same word on the website.
// 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
// 3. Copy the web app URL (ends in /exec) into the website's "Google Sheet link" box.

const KEY = 'change-this-word';
const TAB = 'Log';
const WIDTH = 14; // Date to Logged at

function doGet() {
  return out({ ok: true, note: 'Laundry log is running. The website talks to it with POST.' });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: 'bad request' }); }
  if (!body || body.key !== KEY) return out({ ok: false, error: 'wrong key' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB);
    if (body.action === 'list') return out({ ok: true, log: list(sh) });

    const day = String(body.d || (body.entry && body.entry.d) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return out({ ok: false, error: 'bad date' });
    const at = findRow(sh, day);

    if (body.action === 'delete') {
      if (at) sh.deleteRow(at);
      return out({ ok: true });
    }

    if (body.action === 'add') {
      const x = body.entry || {};
      const row = [day, x.ok ? 'Dry' : 'Damp', x.p, x.thr, x.place, x.span, x.t, x.rh, x.dp, x.w, x.inT, x.inRH, x.src, x.at]
        .map(v => (v === null || v === undefined) ? '' : v);
      if (at) sh.getRange(at, 1, 1, WIDTH).setValues([row]);
      else sh.appendRow(row);
      return out({ ok: true });
    }
    return out({ ok: false, error: 'unknown action' });
  } finally {
    lock.releaseLock();
  }
}

function list(sh) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 3).getValues()
    .filter(r => r[0] !== '')
    .map(r => ({ d: asDay(r[0]), ok: r[1] === 'Dry', p: Number(r[2]) || 0 }));
}

function findRow(sh, day) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const col = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < col.length; i++) if (asDay(col[i][0]) === day) return i + 2;
  return 0;
}

function asDay(v) {
  return v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(v);
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
