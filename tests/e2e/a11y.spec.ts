import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { sampleJournal } from './fixtures';
import { seed } from './helpers';

// Accessibility and design audit of every screen and pop-up, in both languages and both themes.
// Bars: WCAG 2.2 AA (axe-core), plus the app's own for a phone used with wet hands:
// controls at least 44 × 44 px, text at least 12 px, a visible focus ring, and reduced motion honoured.

const ROUTES = ['brew', 'recipes', 'recipes/kasuya-46', 'tune', 'library/roasters', 'library/beans', 'library/origins', 'library/process', 'library/roast', 'water', 'journal', 'settings'];

const bean = { id: 'bean1', name: 'Jazan Khawlani', roaster: 'Test', origin: 'Saudi Arabia', process: 'Natural', roastLevel: 'light', notes: '', createdAt: '2026-12-01', priceSar: 60, weightG: 250, roastDate: '2026-12-10' };
const brew = { id: 'b1', date: '2026-12-01T05:30:00.000Z', recipeId: 'hoffmann-ultimate', recipeName: 'The Ultimate V60', beanId: 'bean1', dose: 20, water: 334, ratio: 16.7, grind: 2, grindNote: '', tempC: 96, roast: 'light', waterName: 'Nova', tags: ['sweet'], notes: 'nice', rating: 4, totalTime: 205 };

/** Controls smaller than 44 × 44 px. Links inside running text are exempt (WCAG 2.5.8). */
function smallTargets(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const sel = 'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=tab], [role=switch]';
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
      if (el.closest('[hidden], [aria-hidden=true], .skip')) continue;
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && (el.parentElement?.textContent ?? '').trim().length > (el.textContent ?? '').trim().length + 10) continue;
      const t = (el.matches('input[type=checkbox], input[type=radio]') && el.closest('label')) ? el.closest('label')!.getBoundingClientRect() : r;
      if (t.width < 44 - 0.5 || t.height < 44 - 0.5) out.push(`${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(t.width)}×${Math.round(t.height)}`);
    }
    return out;
  });
}

/** Visible text smaller than 12 px. */
function tinyText(page: Page) {
  return page.evaluate(() => {
    const out = new Set<string>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode as Text;
      const el = n.parentElement;
      if (!el || !n.textContent?.trim() || (el.closest('svg') && el.tagName !== 'text')) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
      let px = parseFloat(getComputedStyle(el).fontSize);
      // text in a scaled SVG renders at font-size × (shown width ÷ viewBox width)
      const svg = el.closest('svg');
      if (svg?.viewBox.baseVal?.width) px *= svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      px = Math.round(px * 10) / 10;
      if (px < 12) out.add(`${px}px "${n.textContent.trim().slice(0, 30)}"`);
    }
    return [...out];
  });
}

async function audit(page: Page, where: string, phone: boolean) {
  // measure the settled page, not colours half-way through a fade-in
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
  await page.waitForTimeout(50);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const problems = [
    ...axe.violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`),
    ...(phone ? (await smallTargets(page)).map((s) => `small target ${s}`) : []),
    ...(await tinyText(page)).map((s) => `tiny text ${s}`),
  ];
  expect.soft(problems, where).toEqual([]);
}

for (const lang of ['en', 'ar'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`audit ${lang} ${theme}`, async ({ page }, info) => {
      test.setTimeout(120_000);
      const phone = info.project.name === 'phone';
      const journal = sampleJournal();
      await seed(page, { settings: { lang, theme }, beans: [bean, ...journal.beans], brews: [brew, ...journal.brews], setup: { beanId: 'bean1' } });
      for (const r of ROUTES) {
        await page.goto('./#/' + r);
        await expect(page.locator('h1').first()).toBeVisible();
        await audit(page, r, phone);
      }
      // charts with a hover tooltip and an open table
      await page.goto('./#/journal');
      await page.locator('.chart-wrap svg').first().hover({ position: { x: 120, y: 80 } });
      await expect(page.locator('.ctip')).toBeVisible();
      await page.locator('.chart-card summary').first().click();
      await audit(page, 'journal charts', phone);
      // pop-up forms
      await page.goto('./#/library/beans');
      await page.locator('main .btn.primary').first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await audit(page, 'bean form', phone);
      await page.keyboard.press('Escape');
      await page.goto('./#/journal');
      await page.getByRole('button', { name: lang === 'en' ? 'Log a brew' : 'سجّل تحضيرًا' }).click();
      // a phone opens the new entry in a pop-up; a laptop shows it in the side panel
      if (phone) await expect(page.getByRole('dialog')).toBeVisible();
      await audit(page, 'log brew form', phone);
      // brew mode: before, during and after
      await page.clock.install();
      await page.goto('./#/go');
      await expect(page.locator('.brew')).toBeVisible();
      await audit(page, 'brew prep', phone);
      await page.locator('.brew .btn.primary').first().click();
      await page.clock.runFor(50_000);
      await audit(page, 'brew running', phone);
      await page.clock.runFor(200_000);
      await page.locator('.controls .btn.primary').last().click();
      await expect(page.locator('.beans')).toBeVisible();
      await audit(page, 'brew done', phone);
    });
  }
}

test('keyboard: visible focus, radio arrows, and pop-ups keep focus inside', async ({ page }) => {
  await seed(page, { beans: [bean] });
  await page.goto('./#/brew');
  // Every control reached by Tab shows a focus ring (outline or ring shadow).
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      if (!el || el === document.body) return 'none';
      const cs = getComputedStyle(el);
      const host = el.closest('.stepper') ?? el;
      const hs = getComputedStyle(host);
      const has = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2) || cs.boxShadow !== 'none' || hs.boxShadow !== 'none';
      return has ? 'ok' : `${el.tagName} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}"`;
    });
    expect.soft(ring, `focus ring after ${i + 1} Tab presses`).toBe('ok');
  }

  // Grind: arrow keys change the choice; only the chosen grind is a Tab stop.
  const grind = page.getByRole('radiogroup', { name: 'Grind' });
  const chosen = grind.locator('[aria-checked=true]');
  const before = await chosen.getAttribute('aria-label');
  await chosen.focus();
  await page.keyboard.press('ArrowRight');
  await expect(chosen).not.toHaveAttribute('aria-label', before!);
  await expect(chosen).toBeFocused();
  await expect(grind.locator('[tabindex="0"]')).toHaveCount(1);

  // Pop-up: Tab stays inside, Escape closes and returns focus to the opener.
  await page.goto('./#/library/beans');
  const opener = page.locator('main .btn.primary').first();
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press(i % 7 === 6 ? 'Shift+Tab' : 'Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('reduced motion turns animations off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page);
  await page.goto('./#/brew');
  const d = await page.locator('.seg button').first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(parseFloat(d)).toBeLessThan(0.01);
});
