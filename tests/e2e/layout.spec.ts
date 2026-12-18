import { expect, test } from '@playwright/test';
import { seed, watchErrors } from './helpers';

const ROUTES = ['brew', 'recipes', 'tune', 'library/roasters', 'library/beans', 'library/origins', 'water', 'journal', 'settings', 'go'];

for (const lang of ['en', 'ar'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`every screen fits, ${lang} ${theme}`, async ({ page }) => {
      const noErrors = watchErrors(page);
      await seed(page, { settings: { lang, theme } });
      for (const r of ROUTES) {
        await page.goto('./#/' + r);
        await expect(page.locator('h1, .brew').first()).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        // nothing pushes the page sideways
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, `${r} overflows by ${over}px`).toBeLessThanOrEqual(0);
      }
      noErrors();
    });
  }
}

test('switching language in Settings flips the layout', async ({ page }) => {
  await seed(page);
  await page.goto('./#/settings');
  await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
