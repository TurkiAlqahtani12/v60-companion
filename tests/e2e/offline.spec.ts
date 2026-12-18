import { expect, test } from '@playwright/test';
import { seed } from './helpers';

test('works offline after the first visit, roaster catalogue included', async ({ page, context }) => {
  await seed(page);
  await page.goto('./');
  // wait until the service worker has cached the app and controls the page
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('./#/library/roasters'); // lazy-loaded chunk must come from the cache
  await expect(page.getByText('Beans with a V60 recipe: 97')).toBeVisible();
  await page.goto('./#/go');
  await expect(page.getByRole('button', { name: 'Start timer' })).toBeVisible();
});
