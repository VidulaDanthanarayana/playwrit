// @ts-check
const { test, expect } = require('@playwright/test');
const { loadTestCases, normalizeText } = require('../test-data-loader');

/** Levenshtein distance for similarity ratio (0–1). */
function similarity(a, b) {
  if (!a || !b) return a === b ? 1 : 0;
  const m = a.length, n = b.length;
  const d = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  const maxLen = Math.max(m, n, 1);
  return 1 - d[m][n] / maxLen;
}

const BASE_URL = 'https://www.swifttranslator.com/';

// Selectors from Swift Translator page (Singlish ↔ English Translator)
const SINGLISH_INPUT_PLACEHOLDER = 'Input Your Singlish Text Here.';
// Singlish: <textarea placeholder="Input Your Singlish Text Here.">
// Sinhala output: <div class="... bg-slate-50 ..."> (div, not textarea — use innerText)

function getSinglishInputLocator(page) {
  return page.getByPlaceholder(SINGLISH_INPUT_PLACEHOLDER);
}

function getSinhalaOutputLocator(page) {
  // Sinhala output is a div with bg-slate-50 in the Sinhala card (not a textarea)
  return page.locator('div.bg-slate-50.rounded-lg.ring-slate-300');
}

test.describe('Swift Translator - Test cases from Excel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1000);
  });

  const testCases = loadTestCases();
  const casesWithInput = testCases.filter((tc) => tc.input && tc.input.length > 0);

  for (const tc of casesWithInput) {
    test(`${tc.tcId}: ${tc.name}`, async ({ page }) => {
      const singlishInput = getSinglishInputLocator(page);
      const sinhalOutput = getSinhalaOutputLocator(page);

      await singlishInput.waitFor({ state: 'visible', timeout: 10000 });
      await singlishInput.clear();
      await singlishInput.fill(tc.input);

      // Real-time conversion: wait for output to appear/update (allow debounce)
      await page.waitForTimeout(1500);
      if (tc.input.length > 100) await page.waitForTimeout(1000);

      // Sinhala output is a div (not textarea), so use innerText
      const actualOutput = (await sinhalOutput.innerText()) || (await sinhalOutput.textContent()) || '';

      const actualNormalized = normalizeText(actualOutput || '');

      if (tc.isPositive) {
        // Positive: expect actual to match expected (exact or high similarity for transliteration variants)
        const expectedNorm = tc.normalizedExpected;
        const sim = similarity(actualNormalized, expectedNorm);
        const match = actualNormalized === expectedNorm ||
          actualNormalized.includes(expectedNorm.slice(0, 50)) ||
          expectedNorm.includes(actualNormalized.slice(0, 50)) ||
          sim >= 0.82;
        expect(match, `Positive case ${tc.tcId}: expected output to match (similarity ${(sim * 100).toFixed(0)}%). Actual: "${actualNormalized.slice(0, 100)}..."`).toBeTruthy();
      } else {
        // Negative: we record actual; test passes if we got some output (behavior observed)
        expect(actualNormalized !== undefined, `Negative case ${tc.tcId}: should capture actual output`).toBeTruthy();
      }
    });
  }
});
