function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const rows = sheet.getDataRange().getDisplayValues().slice(1);
  const exams = rows
    .filter((row) => row[0] !== '' || row[1] !== '')
    .map((row) => ({ course: row[0], date: row[1], time: row[2], hall: row[3] }));
  return ContentService.createTextOutput(JSON.stringify(exams)).setMimeType(ContentService.MimeType.JSON);
}
