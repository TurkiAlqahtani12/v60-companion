import { expect, test } from '@playwright/test';
import { sampleJournal } from './fixtures';
import { seed } from './helpers';

test('journal charts: four charts, tables, tooltips, and the bean filter', async ({ page }) => {
  await seed(page, sampleJournal(new Date('2026-12-18T09:00:00')));
  await page.clock.setFixedTime(new Date('2026-12-18T09:00:00'));
  await page.goto('./#/journal');

  const cards = page.locator('.chart-card');
  await expect(cards).toHaveCount(4);
  await expect(cards.locator('h3')).toHaveText(['Brews per week', 'Rating over time', 'What you brew', 'Coffee spend per month']);

  // Brews per week: 12 columns; the table lists every week and adds up to the brews in that span.
  const weeks = cards.nth(0);
  await weeks.locator('summary').click();
  const rows = weeks.locator('tbody tr');
  await expect(rows).toHaveCount(12);
  const counts = (await rows.locator('td').allTextContents()).map(Number);
  expect(counts.reduce((a, b) => a + b, 0)).toBe(sampleJournal(new Date('2026-12-18T09:00:00')).brews.filter((b) => +new Date(b.date) > +new Date('2026-12-18T09:00:00') - 84 * 86400000).length);

  // Keyboard reads the chart one point at a time.
  const svg = weeks.locator('svg');
  await svg.focus();
  await page.keyboard.press('End');
  await expect(weeks.locator('.ctip')).toContainText('Week of');
  await page.keyboard.press('Escape');
  await expect(weeks.locator('.ctip')).toHaveCount(0);

  // What you brew: most brewed first, with each recipe's average rating.
  const recipes = cards.nth(2).locator('.hbars li');
  await expect(recipes.first()).toContainText('The Ultimate V60');
  await expect(recipes.first()).toContainText('Average rating');

  // Spend: six months, in SAR.
  await cards.nth(3).locator('summary').click();
  await expect(cards.nth(3).locator('tbody tr')).toHaveCount(6);
  await expect(cards.nth(3).locator('tbody tr').first()).toContainText('December 2026');
  await expect(cards.nth(3).locator('tbody tr').first()).toContainText('SAR');

  // The bean filter sits above the charts and narrows them all.
  const total = page.locator('.tile').first().locator('.v');
  await expect(total).toHaveText('40');
  await page.getByRole('combobox', { name: 'Bean' }).selectOption({ label: 'Ethiopia Hambela' });
  await expect(total).toHaveText('14');
  await expect(page.locator('.bitem')).toHaveCount(14);
});

test('one brew: numbers only, no empty charts', async ({ page }) => {
  const j = sampleJournal();
  await seed(page, { beans: j.beans, brews: j.brews.slice(0, 1) });
  await page.goto('./#/journal');
  await expect(page.locator('.tile').first()).toBeVisible();
  await expect(page.locator('.chart-card')).toHaveCount(0);
});
