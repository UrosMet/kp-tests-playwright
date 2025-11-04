import { test} from '@playwright/test';
import { acceptCookiesIfPresent, dismissGoogleOneTap, expectLoginForm } from '../pages/helpers';

test('Otvaranje login - na adresaru', async ({ page }) => {
  await dismissGoogleOneTap(page).catch(() => {});

  const sampleAd = process.env.KP_SAMPLE_AD_URL;
  if (!sampleAd) {
    test.skip(true, 'Set KP_SAMPLE_AD_URL u environment (npr: https://www.kupujemprodajem.com/...)');
    return;
  }
  await page.goto(sampleAd, { waitUntil: 'domcontentloaded' });
  await acceptCookiesIfPresent(page).catch(() => {});

  const addToAddressBook =
    page.getByRole('button', { name: /Dodaj(te)? u adresar/i }).first()
      .or(
        page.locator(
          'button:has-text("Dodaj u adresar"), button:has-text("Dodajte u adresar")'
        ).first()
      );

      try {
        await addToAddressBook.click({ timeout: 8000 });
      } catch {
        await dismissGoogleOneTap(page).catch(() => {});
        try {
          await addToAddressBook.click({ timeout: 8000 });
        } catch {
          await addToAddressBook.click({ force: true, timeout: 8000 });
        }
      }
      await expectLoginForm(page);

  await expectLoginForm(page);

});
