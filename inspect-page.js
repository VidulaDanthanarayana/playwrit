/**
 * Quick script to find Singlish input and Sinhala output selectors on swifttranslator.com
 * Run: node inspect-page.js
 */
const { chromium } = require('@playwright/test');

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://www.swifttranslator.com/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  const textareas = await page.locator('textarea').all();
  console.log('Textareas count:', textareas.length);
  for (let i = 0; i < textareas.length; i++) {
    const placeholder = await textareas[i].getAttribute('placeholder');
    const id = await textareas[i].getAttribute('id');
    const name = await textareas[i].getAttribute('name');
    const ariaLabel = await textareas[i].getAttribute('aria-label');
    console.log(`Textarea ${i}: placeholder=${placeholder}, id=${id}, name=${name}, aria-label=${ariaLabel}`);
  }

  const inputs = await page.locator('input[type="text"]').all();
  console.log('Input[type=text] count:', inputs.length);

  const contentEditables = await page.locator('[contenteditable="true"]').all();
  console.log('Contenteditable count:', contentEditables.length);
  for (let i = 0; i < contentEditables.length; i++) {
    const role = await contentEditables[i].getAttribute('role');
    const ariaLabel = await contentEditables[i].getAttribute('aria-label');
    console.log(`Contenteditable ${i}: role=${role}, aria-label=${ariaLabel}`);
  }

  const byRole = await page.getByRole('textbox').all();
  console.log('Role=textbox count:', byRole.length);

  await browser.close();
}

main().catch(console.error);
