// @ts-nocheck
/**
 * Thanusha & Bhanuka – Wedding RSVP & Wishes → Google Sheets
 *
 * Paste this whole file into the Apps Script editor (Code.gs) and deploy it as a Web App.
 * Two sheets are created automatically with formatted headers:
 *   • "RSVP"   – Timestamp | Guest Name | Invited As | Attendance | Number of Guests | Phone Number
 *   • "Wishes" – Timestamp | Name | Invited As | Wish
 * Wishes are only stored here. The invitation website never reads or displays them.
 */

const SPREADSHEET_ID = "104_1Ag955WLIOJc2HPYdGw9zC6N7st_IPTw_U-j-kzI";

const FORMS = {
  rsvp: {
    sheetName: "RSVP",
    headerColor: "#1d4430",
    columns: [
      { header: "Timestamp", param: null, width: 170 },
      { header: "Guest Name", param: "name", width: 200 },
      { header: "Invited As", param: "invitedAs", width: 200 },
      { header: "Attendance", param: "attendance", width: 130 },
      { header: "Number of Guests", param: "guests", width: 140 },
      { header: "Phone Number", param: "phone", width: 150 },
    ],
    required: ["name", "attendance"],
  },
  wish: {
    sheetName: "Wishes",
    headerColor: "#b8913a",
    columns: [
      { header: "Timestamp", param: null, width: 170 },
      { header: "Name", param: "name", width: 200 },
      { header: "Invited As", param: "invitedAs", width: 200 },
      { header: "Wish", param: "message", width: 480 },
    ],
    required: ["name", "message"],
  },
};

const MAX_FIELD_LENGTH = 1000;

/* ------------------------------------------------------------------ */
/* Web App entry points                                                */
/* ------------------------------------------------------------------ */

function doPost(e) {
  return handleRequest_(e);
}

function doGet(e) {
  return handleRequest_(e);
}

/**
 * Run this once from the editor (select "setup" → Run) to create both sheets
 * with headers immediately and grant the script permission to the spreadsheet.
 */
function setup() {
  const ss = getSpreadsheet_();
  Object.keys(FORMS).forEach(function (key) {
    ensureSheet_(ss, FORMS[key]);
  });
  Logger.log("Sheets ready: " + Object.keys(FORMS).map(function (k) { return FORMS[k].sheetName; }).join(", "));
}

/* ------------------------------------------------------------------ */
/* Request handling                                                    */
/* ------------------------------------------------------------------ */

function handleRequest_(e) {
  const params = (e && e.parameter) || {};
  const formName = String(params.formName || "").trim().toLowerCase();

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return json_({ result: "error", error: "Server is busy, please try again." });
  }

  try {
    const ss = getSpreadsheet_();

    // Always make sure both sheets exist with headers.
    Object.keys(FORMS).forEach(function (key) {
      ensureSheet_(ss, FORMS[key]);
    });

    // A plain visit to the /exec URL just reports status.
    if (!formName) {
      return json_({
        result: "ok",
        message: "Wedding RSVP & Wishes endpoint is running.",
        sheets: Object.keys(FORMS).map(function (k) { return FORMS[k].sheetName; }),
      });
    }

    const form = FORMS[formName];
    if (!form) {
      return json_({ result: "error", error: "Invalid formName: " + formName });
    }

    const missing = form.required.filter(function (p) {
      return !clean_(params[p]);
    });
    if (missing.length) {
      return json_({ result: "error", error: "Missing required field(s): " + missing.join(", ") });
    }

    const sheet = ss.getSheetByName(form.sheetName);
    const row = form.columns.map(function (col) {
      return col.param === null ? new Date() : safeCell_(clean_(params[col.param]));
    });

    sheet.appendRow(row);
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");

    return json_({ result: "success", sheet: form.sheetName, row: lastRow });
  } catch (error) {
    return json_({ result: "error", error: String(error && error.message ? error.message : error) });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getSpreadsheet_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/** Creates the sheet if missing and (re)writes + styles the header row if it doesn't match. */
function ensureSheet_(ss, form) {
  let sheet = ss.getSheetByName(form.sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(form.sheetName);
  }

  const headers = form.columns.map(function (c) { return c.header; });

  if (sheet.getMaxColumns() < headers.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
  }

  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  const existing = headerRange.getValues()[0];
  const matches = headers.every(function (h, i) {
    return String(existing[i]).trim() === h;
  });

  if (!matches) {
    // If the first row holds data instead of headers, push it down rather than overwrite it.
    const firstRowHasData = existing.some(function (v) { return String(v).trim() !== ""; });
    if (firstRowHasData) {
      sheet.insertRowBefore(1);
    }

    headerRange
      .setValues([headers])
      .setFontWeight("bold")
      .setFontColor("#ffffff")
      .setBackground(form.headerColor)
      .setHorizontalAlignment("center")
      .setVerticalAlignment("middle");

    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 32);

    form.columns.forEach(function (col, i) {
      sheet.setColumnWidth(i + 1, col.width);
    });

    // Long text columns wrap nicely.
    const wishCol = headers.indexOf("Wish");
    if (wishCol !== -1) {
      sheet.getRange(2, wishCol + 1, sheet.getMaxRows() - 1, 1).setWrap(true);
    }

    // Phone numbers stay as text (keeps leading 0 / +94).
    const phoneCol = headers.indexOf("Phone Number");
    if (phoneCol !== -1) {
      sheet.getRange(2, phoneCol + 1, sheet.getMaxRows() - 1, 1).setNumberFormat("@");
    }
  }

  return sheet;
}

/** Trims, normalises and caps the length of a submitted value. */
function clean_(value) {
  if (value === undefined || value === null) return "";
  return String(value).replace(/\r\n?/g, "\n").trim().slice(0, MAX_FIELD_LENGTH);
}

/** Stops values like "=IMPORTXML(...)" from being executed as formulas. */
function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
