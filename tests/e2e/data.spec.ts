import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { seed, stored } from './helpers';

// Hand the file over as bytes: Chrome on Windows cannot open the long test-output path and would see an empty file.
const asUpload = (name: string, buffer: Buffer) => ({ name, mimeType: 'application/json', buffer });

const brew = { id: 'b1', date: '2026-12-01T05:30:00.000Z', recipeId: 'hoffmann-ultimate', recipeName: 'The Ultimate V60', dose: 20, water: 334, ratio: 16.7, grind: 2, grindNote: '', tempC: 96, roast: 'light', waterName: 'Nova', tags: [], notes: 'kept in backup', rating: 4 };

test('export, reset, and import a backup', async ({ page }, info) => {
  await seed(page, { brews: [brew] });
  await page.goto('./#/settings');

  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export data (.json)' }).click()]);
  const file = info.outputPath('backup.json');
  await dl.saveAs(file);
  const backup = JSON.parse(await readFile(file, 'utf8'));
  expect(backup.app).toBe('v60-companion');
  expect(backup.data.brews[0].notes).toBe('kept in backup');

  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Erase all data' }).click();
  await expect.poll(async () => (await stored(page)).brews.length).toBe(0);

  await page.locator('input[type=file]').setInputFiles(asUpload('backup.json', await readFile(file)));
  await page.getByRole('button', { name: 'Replace everything' }).click();
  await expect(page.getByText('Imported 1 brews and 0 beans.')).toBeVisible();
  expect((await stored(page)).brews[0].notes).toBe('kept in backup');
});

test('a file that is not a backup is refused and changes nothing', async ({ page }) => {
  await seed(page, { brews: [brew] });
  await page.goto('./#/settings');
  await page.locator('input[type=file]').setInputFiles(asUpload('bad.json', Buffer.from('{"hello": 1}')));
  await expect(page.locator('#toast')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Replace everything' })).toHaveCount(0);
  expect((await stored(page)).brews).toHaveLength(1);
});
