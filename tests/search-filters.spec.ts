import { test, expect } from '@playwright/test';
import { acceptCookiesIfPresent ,dismissGoogleOneTap } from '../pages/helpers';

test('Filtriranje bluze - vise od 1000 rezultata', async ({ page }) => {
  await page.goto('/');
  await acceptCookiesIfPresent(page);
  await dismissGoogleOneTap(page);
  await page.locator('a[href*="/odeca-zenska"]').first().click();
  const bluzeLink = page.locator('a[aria-label="Bluze"]').first();
  await bluzeLink.waitFor({ state: 'visible', timeout: 15000 });
  await bluzeLink.click();

  const priceTag = page.locator('section[class*="SearchTag"] :text("Cena")').first();
  await priceTag.waitFor({ state: 'visible', timeout: 15000 });
  await priceTag.click();

  const priceDialog = page.locator('section[class*="SearchTag_priceTagContent__"]').first();
  await priceDialog.waitFor({ state: 'visible', timeout: 15000 });
  await dismissGoogleOneTap(page);
  const minPrice = priceDialog
    .locator('input[name*="priceFrom"], input[placeholder*="Cena od"], input[aria-label*="priceFrom"], input#priceFrom')
    .first();
  await minPrice.fill('100');

  await priceDialog.locator('label[for="hasPriceyes"] div[class*="Checkbox_checkmark"]').first().click();

  const rsdRadio = priceDialog.locator('input[aria-label="rsd"]');
  if (await rsdRadio.count()) {
    try { await rsdRadio.check(); } catch { await rsdRadio.check({ force: true }); }
  }

  const crumbSpan = page.locator('[class*="BreadcrumbHolder_breadcrumb"] span:has-text("rezultat")').first();
  const prevCrumb = await crumbSpan.innerText().catch(() => '');

  const applyPrice = priceDialog
    .locator('button:has-text("Primeni"), button:has-text("Primeni filtere"), button:has-text("Prikaži"), button:has-text("Filtriraj")')
    .first();

  await Promise.all([
    applyPrice.click(),
    priceDialog.waitFor({ state: 'detached', timeout: 10000 }).catch(() => {}),
    page.waitForResponse(
      r => /search|pretraga|oglasi|list/i.test(r.url()),
      { timeout: 15000 }
    ).catch(() => {})
  ]);

  await crumbSpan.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await expect
    .poll(async () => (await crumbSpan.innerText().catch(() => prevCrumb)).replace(/\u00a0/g, ' ').trim(), { timeout: 15000 })
    .not.toBe(prevCrumb);

  await dismissGoogleOneTap(page);

  const conditionPlaceholder = page.locator('#react-select-condition-placeholder').first();
  const conditionInput       = page.locator('input[id^="react-select-condition-"][id$="-input"]').first();
  const conditionControl     = page.locator('div[id^="react-select-condition-"][class*="-control"], [aria-labelledby="react-select-condition-placeholder"]').first();
  const conditionListbox     = page.locator('div[id^="react-select-condition-"][id$="-listbox"]').first();


  async function openCondition() {
    if (await conditionListbox.isVisible().catch(() => false)) return;
    if (await conditionPlaceholder.isVisible().catch(() => false)) {
      await conditionPlaceholder.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center' }));
      await conditionPlaceholder.click({ timeout: 5000 }).catch(() => {});
    }
    if (!(await conditionListbox.isVisible().catch(() => false))) {
      await conditionInput.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center' }));
      await conditionInput.evaluate(el => (el as HTMLElement).focus());
      try {
        await page.keyboard.press('ArrowDown');
      } catch {
        await page.keyboard.press('Space');
      }
    }
    if (!(await conditionListbox.isVisible().catch(() => false))) {
      await conditionControl.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center' }));
      await conditionControl.click({ timeout: 5000, position: { x: 8, y: 8 } }).catch(() => {});
      if (!(await conditionListbox.isVisible().catch(() => false))) {
        await conditionInput.evaluate(el => (el as HTMLElement).focus()).catch(() => {});
        await page.keyboard.press('ArrowDown').catch(() => {});
      }
    }
    await conditionListbox.waitFor({ state: 'visible', timeout: 10000 });
    await page.waitForTimeout(80);
}

  async function pickCondition(name: RegExp) {
    await openCondition();
    const opt = conditionListbox.getByRole('option', { name }).first();
    await opt.evaluate(el => el.scrollIntoView({ block: 'nearest', inline: 'nearest' })).catch(() => {});
    await opt.waitFor({ state: 'visible', timeout: 10000 });
    try { await opt.click(); } catch { await opt.click({ force: true }); }
    await page.waitForTimeout(60);
  }

  await pickCondition(/^Novo$/i);
  await pickCondition(/Nekorišćeno\s*\(polovno\)|Nekorišćeno/i);

  await page.locator('button[aria-label="Pretražite"]').click();


  const coutSpan = page
    .locator('[class*="BreadcrumbHolder_breadcrumb"] span:has-text("rezultat")')
    .first();

  await coutSpan.waitFor({ state: 'visible', timeout: 15000 });

  const txt = (await coutSpan.innerText()).replace(/\u00a0/g, ' ').trim();
  const m = txt.match(/(\d[\d\.]*)\s*(rezultat)/i);
  let total = 0;
  if (m) {
    total = parseInt(m[1].replace(/\./g, ''), 10);
  }

  if (!Number.isFinite(total) || total === 0) {
    const all = (await page.locator('[class*="BreadcrumbHolder_breadcrumb"]').first().innerText().catch(() => '')) || '';
    const nums = all.replace(/\u00a0/g, ' ').replace(/\./g, ' ').match(/\d+/g);
    if (nums) total = Math.max(...nums.map(n => parseInt(n, 10)).filter(n => !Number.isNaN(n)));
  }

  console.log('Ukupan broj rezultata:', total);
  expect(total).toBeGreaterThan(1000);

  
});
