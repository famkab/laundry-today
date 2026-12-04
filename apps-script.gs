/** @OnlyCurrentDoc */
// Laundry today: links the "Laundry log" Google Sheet to the website.
// @OnlyCurrentDoc limits this script to this one spreadsheet: it cannot open any other file in your Drive.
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
  if (KEY === 'change-this-word' || KEY.length < 8) return out({ ok: false, error: 'set a key of 8 or more characters in the script' });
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
      const row = [day, x.ok === true ? 'Dry' : 'Damp', num(x.p), num(x.thr), text(x.place), text(x.span),
        num(x.t), num(x.rh), num(x.dp), num(x.w), num(x.inT), num(x.inRH), text(x.src), text(x.at)];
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

// Numbers only, within a sensible range; anything else is left blank.
function num(v) {
  const n = Number(v);
  return (v === '' || v === null || v === undefined || !isFinite(n) || Math.abs(n) > 1000) ? '' : Math.round(n * 100) / 100;
}

// Short plain text. A leading apostrophe stops the sheet reading it as a formula.
function text(v) {
  if (v === null || v === undefined) return '';
  const s = String(v).replace(/[\u0000-\u001f]/g, ' ').slice(0, 80);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function asDay(v) {
  return v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(v);
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
