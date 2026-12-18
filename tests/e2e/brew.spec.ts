import { expect, test } from '@playwright/test';
import { seed, setNumber, stored, watchErrors } from './helpers';

test('calculator, guided timer and journal', async ({ page }) => {
  const noErrors = watchErrors(page);
  await seed(page);
  await page.clock.install();
  await page.goto('./#/brew');

  // Hoffmann's Ultimate V60 is the default: 30 g → 500 g. Ask for 15 g at 1:16.7.
  await setNumber(page, 'Coffee', '15');
  await expect(page.getByRole('textbox', { name: 'Water', exact: true })).toHaveValue('251');
  const steps = page.getByRole('list', { name: 'Steps' });
  await expect(steps).toContainText('251 g');
  await expect(steps).toContainText('151 g'); // 300 g of 500, scaled to 251

  await page.getByRole('button', { name: 'Start brewing' }).first().click();
  await expect(page).toHaveURL(/#\/go/);
  await expect(page.getByRole('heading', { name: 'Before you start' })).toBeVisible();
  await page.getByRole('button', { name: 'Start timer' }).click();

  // Bloom first, then the first main pour at 0:45.
  await expect(page.locator('.target')).toHaveText(/^30/);
  await page.clock.runFor(46_000);
  await expect(page.locator('.clock')).toHaveText('0:46');
  await expect(page.locator('.target')).toHaveText(/^151/);
  await page.clock.runFor(30_000);
  await expect(page.locator('.target')).toHaveText(/^251/);

  // Pause stops the clock.
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.clock.runFor(20_000);
  await expect(page.locator('.clock')).toHaveText('1:16');
  await page.getByRole('button', { name: 'Resume' }).click();
  await page.clock.runFor(150_000);

  await page.getByRole('button', { name: 'Done' }).first().click();
  await expect(page.getByRole('heading', { name: 'Enjoy your coffee' })).toBeVisible();
  await page.getByLabel('Notes').fill('test brew');
  await page.getByRole('button', { name: 'Save to journal' }).click();

  await page.goto('./#/journal');
  const entry = page.getByRole('button', { name: /The Ultimate V60.*15 g · 1:16\.7 · 3:4[67]/ });
  await expect(entry).toBeVisible(); // 46 + 30 + 150 s running (±1 s); the 20 s pause does not count
  const s = await stored(page);
  expect(s.brews).toHaveLength(1);
  expect(s.brews[0]).toMatchObject({ dose: 15, water: 251, notes: 'test brew', recipeId: 'hoffmann-ultimate' });

  // Survives a reload.
  await page.reload();
  await expect(entry).toBeVisible();
  noErrors();
});

test('iced recipe: the last pour equals the hot water, at any dose', async ({ page }) => {
  await seed(page, { setup: { recipeId: 'qava-iced', dose: 12.5, ratio: 16 } });
  await page.goto('./#/brew');
  // 12.5 g × 16 = 200 g in the cup: 63 g ice + 137 g hot water.
  await expect(page.getByText('Hot water 137 g + ice 63 g')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Steps' }).locator('li .g').filter({ hasText: /g$/ }).last()).toHaveText('137 g');
});

test('leaving a running brew asks first', async ({ page }) => {
  await seed(page);
  await page.clock.install();
  await page.goto('./#/go');
  await page.getByRole('button', { name: 'Start timer' }).click();
  await page.clock.runFor(10_000);
  let asked = false;
  page.once('dialog', (d) => { asked = true; d.dismiss(); });
  await page.getByRole('button', { name: 'Exit brew mode' }).click();
  expect(asked).toBe(true);
  await expect(page).toHaveURL(/#\/go/);
});
