import { Page, expect } from '@playwright/test';

export async function acceptCookiesIfPresent(page: Page) {
  const selectors = [
    'button:has-text("Prihvatam")',
    'button:has-text("Prihvati")',
    'text=Prihvatam sve',
    '[data-test="accept-cookies"]',
  ];
  for (const s of selectors) {
    const btn = page.locator(s);
    if (await btn.first().isVisible().catch(() => false)) {
      await btn.first().click({ trial: false });
      break;
    }
  }
}

export async function expectLoginForm(page: Page) {
  const loginIndicators = [
    'text=/Prijav|Uloguj|Sign in|Log in/i',
    'input[type="password"]',
    'input[name="username"], input[name="email"], input[autocomplete="username"]',
    'form[action*="login"], form[action*="prijav"], form[action*="ulog"]',
  ];

  const loginUrl = /(login|prijav|ulog|auth|account|kpizlog)/i;
  const pagesToCheck = [page, ...page.context().pages()];
  let found = false;
  for (const p of pagesToCheck) {
    for (const selector of loginIndicators) {
      const el = p.locator(selector).first();
      if (await el.isVisible().catch(() => false)) {
        found = true;
        break;
      }
    }
    if (found) break;
  }
  expect(found).toBeTruthy();
}

export async function dismissGoogleOneTap(page: Page) {
  const gsiFrame = page.frameLocator(
    'iframe[src*="accounts.google.com/gsi/"], iframe[src*="gsi/client"], iframe[src*="gsi/iframe"]'
  ).first();

  await page.waitForTimeout(150);
  const closeBtn = gsiFrame.locator(
    '[aria-label="Close"], [aria-label="Dismiss"], [data-action="close"], [role="button"][aria-label*="zatv"], [role="button"][aria-label*="close"]'
  ).first();
  if (await closeBtn.isVisible().catch(() => false)) {
    await closeBtn.click().catch(() => {});
  }
  const continueBtn = gsiFrame.locator('button:has-text("Nastavi"), button:has-text("Continue")').first();
  if (await continueBtn.isVisible().catch(() => false)) {
    await continueBtn.click().catch(() => {});
  }
  if (await page.locator('iframe[src*="accounts.google.com/gsi/"]').isVisible().catch(() => false)) {
    await page.keyboard.press('Escape').catch(() => {});
  }
  if (await page.locator('iframe[src*="accounts.google.com/gsi/"]').isVisible().catch(() => false)) {
    await page.evaluate(() => {
      document
        .querySelectorAll('iframe[src*="accounts.google.com/gsi/"], iframe[src*="gsi/client"], iframe[src*="gsi/iframe"]')
        .forEach(el => ((el as HTMLElement).style.display = 'none'));
    }).catch(() => {});
  }
}