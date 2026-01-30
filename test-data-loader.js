/**
 * Load test cases from the Excel file (Assignment 1 - Test cases.xlsx).
 * Sheet: " Test cases" (first data sheet)
 * Columns: TC ID (0), Test case name (1), Input length type (2), input (3), Expected output (4), Actual output (5), ...
 */

const XLSX = require('xlsx');
const path = require('path');

const EXCEL_PATH = path.join(__dirname, 'Assignment 1 - Test cases.xlsx');
const SHEET_NAME = ' Test cases';

/**
 * Normalize string for comparison: trim, collapse whitespace, normalize line endings.
 */
function normalizeText(str) {
  if (str == null || typeof str !== 'string') return '';
  return str
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n+/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * Load all test case rows that have TC ID and non-empty input.
 * @returns {Array<{ tcId: string, name: string, inputLengthType: string, input: string, expectedOutput: string, isPositive: boolean }>}
 */
function loadTestCases() {
  const workbook = XLSX.readFile(EXCEL_PATH);
  const sheet = workbook.Sheets[SHEET_NAME];
  if (!sheet) {
    throw new Error(`Sheet "${SHEET_NAME}" not found. Available: ${workbook.SheetNames.join(', ')}`);
  }
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  const header = rows[0];
  const dataRows = rows.slice(1);
  const cases = [];
  for (const row of dataRows) {
    const tcId = row[0] != null ? String(row[0]).trim() : '';
    const input = row[3] != null ? String(row[3]).trim() : '';
    if (!tcId || !input) continue;
    const name = (row[1] != null ? String(row[1]) : '').replace(/\r\n/g, ' ').trim();
    const inputLengthType = (row[2] != null ? String(row[2]) : '').trim();
    const expectedOutput = row[4] != null ? String(row[4]) : '';
    const isPositive = /^Pos[_\-]?(Fun|UI)/i.test(tcId);
    cases.push({
      tcId,
      name: name || tcId,
      inputLengthType,
      input,
      expectedOutput,
      normalizedExpected: normalizeText(expectedOutput),
      isPositive,
    });
  }
  return cases;
}

module.exports = { loadTestCases, normalizeText, EXCEL_PATH, SHEET_NAME };
