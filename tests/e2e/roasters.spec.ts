import { expect, test } from '@playwright/test';
import { seed, stored } from './helpers';

test('Library opens on the roasters, and Recipes links there', async ({ page }) => {
  await seed(page);
  await page.goto('./#/recipes');
  await page.getByRole('link', { name: /Saudi roasters’ recipes/ }).click();
  await expect(page).toHaveURL(/#\/library\/roasters/);
  await expect(page.getByText('Beans with a V60 recipe: 97')).toBeVisible();

  await page.goto('./#/library');
  await expect(page.getByRole('tab', { name: 'Roasters' }).or(page.getByRole('button', { name: 'Roasters', exact: true })).first()).toBeVisible();
  await expect(page.getByText('Beans with a V60 recipe: 97')).toBeVisible();
});

test('search, iced version, and brew a roaster’s recipe', async ({ page }) => {
  await seed(page);
  await page.goto('./#/library/roasters');
  await page.getByRole('searchbox', { name: 'Search roaster, bean or origin' }).fill('هامبيلا');
  const card = page.locator('.card', { hasText: 'إثيوبيا - هامبيلا' }).filter({ has: page.getByRole('tab') }).first();
  await expect(card).toBeVisible();

  // The iced version shows its ice (it was missed by the first collection).
  await card.getByRole('tab', { name: 'Iced' }).click();
  await expect(card.getByText('150 g ice')).toBeVisible();
  await card.getByRole('button', { name: 'Brew this' }).click();

  await expect(page).toHaveURL(/#\/brew/);
  await expect(page.getByText('Hot water 150 g + ice 150 g')).toBeVisible();
  const s = await stored(page);
  expect(s.setup).toMatchObject({ dose: 20, ratio: 15, tempC: 89 });
  expect(s.recipes[0]).toMatchObject({ roaster: true, ice: 150, water: 300 });
});

test('add a roaster’s bean to my beans with its recipe', async ({ page }) => {
  await seed(page);
  await page.goto('./#/library/roasters');
  const card = page.locator('.card').filter({ has: page.getByRole('button', { name: 'Add to my beans' }) }).first();
  const name = (await card.locator('h3').first().textContent())!.trim();
  await card.getByRole('button', { name: 'Add to my beans' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /^Save/ }).click();
  await expect(dialog).toBeHidden();

  const s = await stored(page);
  expect(s.beans).toHaveLength(1);
  expect(s.beans[0].name).toBe(name);
  expect(s.beans[0].recipeId).toMatch(/^rb-/);
  expect(s.recipes.map((r: { id: string }) => r.id)).toContain(s.beans[0].recipeId);
});
