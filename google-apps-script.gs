/**
 * MJ MECHANICAL — GOOGLE APPS SCRIPT BACKEND
 * -------------------------------------------------------
 * This script receives Quick Enquiry form submissions from the
 * website and stores them as rows in a Google Sheet. It also
 * serves that data back as JSON for the Admin Dashboard charts.
 *
 * SETUP INSTRUCTIONS (also see README.md):
 * 1. Go to https://sheets.google.com and create a new spreadsheet
 *    named "MJ Mechanical Enquiries".
 * 2. Rename the first tab (bottom-left) to: Enquiries
 * 3. In Extensions menu -> Apps Script. Delete any starter code
 *    and paste this entire file in. Save (Ctrl/Cmd+S).
 * 4. Click "Deploy" -> "New deployment".
 *    - Click the gear icon next to "Select type" -> choose "Web app".
 *    - Description: "MJ Mechanical Enquiry API"
 *    - Execute as: Me
 *    - Who has access: Anyone
 *    - Click Deploy, then authorize the script when prompted.
 * 5. Copy the "Web app URL" you are given.
 * 6. Paste that URL as the value of SHEET_API_URL inside config.js
 *    (in this same project, next to index.html).
 * 7. Open booking.html in a browser and submit a test enquiry —
 *    a new row should appear in your "Enquiries" sheet automatically.
 *
 * The sheet header row is created automatically the first time
 * a submission comes in, if it does not already exist.
 */

var SHEET_NAME = 'Enquiries';
var HEADERS = ['Timestamp', 'Name', 'Phone', 'Email', 'Vehicle', 'Service', 'Preferred Date', 'Message'];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

/**
 * Handles POST requests from the Quick Enquiry form (booking.html)
 * and writes a new row to the sheet.
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = getSheet_();

    sheet.appendRow([
      new Date(),
      data.name || '',
      data.phone || '',
      data.email || '',
      data.vehicle || '',
      data.service || '',
      data.date || '',
      data.message || ''
    ]);

    return jsonResponse_({ result: 'success' });
  } catch (err) {
    return jsonResponse_({ result: 'error', message: err.message });
  }
}

/**
 * Handles GET requests from the Admin Dashboard and returns all
 * enquiry rows as JSON for the table + charts.
 */
function doGet(e) {
  try {
    var sheet = getSheet_();
    var rows = sheet.getDataRange().getValues();
    var headers = rows.shift();

    var records = rows.map(function (row) {
      var obj = {};
      headers.forEach(function (h, i) {
        var val = row[i];
        if (val instanceof Date) val = val.toISOString();
        obj[h] = val;
      });
      return obj;
    });

    return jsonResponse_({ result: 'success', records: records });
  } catch (err) {
    return jsonResponse_({ result: 'error', message: err.message });
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
