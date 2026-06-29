/**
 * Bluefins "Guess the Voice" — backend (record only).
 *
 * Receives players' guesses from the GitHub Pages site and appends a row to the
 * bound Google Sheet. It does NOT score answers — it just records who guessed
 * what, so you can review (and reveal) the results yourself later.
 *
 * SETUP (see README-deploy.md for detail):
 *   1. Create a Google Sheet. Extensions → Apps Script.
 *   2. Paste this whole file in. Save.
 *   3. Deploy → New deployment → type "Web app".
 *        Execute as: Me.   Who has access: Anyone.
 *   4. Copy the Web app URL → paste into game.js CONFIG.endpoint.
 */

// Clip ids, in order — used to lay out the spreadsheet columns.
const CLIP_IDS = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const player = String(body.player || "Anonymous").slice(0, 80);
    const answers = body.answers || {};

    appendRow(player, answers);

    return json({ ok: true });
  } catch (err) {
    return json({ error: String(err) });
  }
}

function appendRow(player, answers) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  // Write a header row once.
  if (sheet.getLastRow() === 0) {
    const header = ["Timestamp", "Player"]
      .concat(CLIP_IDS.map((id) => "Q" + id));
    sheet.appendRow(header);
  }

  const row = [new Date(), player]
    .concat(CLIP_IDS.map((id) => answers[id] || ""));
  sheet.appendRow(row);
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Lets you sanity-check the URL in a browser (GET shows a heartbeat).
function doGet() {
  return json({ ok: true, service: "bluefins-guess-the-voice" });
}
