import { expect, type Page } from '@playwright/test';

export const KEY = 'v60-companion:v1';

/** Start every test from a known state (English, light), unless the page already saved data of its own. */
export async function seed(page: Page, data: Record<string, unknown> = {}) {
  await page.addInitScript(([key, d]) => {
    if (localStorage.getItem(key)) return;
    const base = { version: 1, settings: { lang: 'en', theme: 'light', hijri: false, muted: true, vibrate: false, cupSize: 250 } };
    localStorage.setItem(key, JSON.stringify({ ...base, ...d, settings: { ...base.settings, ...((d as { settings?: object }).settings ?? {}) } }));
  }, [KEY, data] as const);
}

/** Fail the test on any uncaught page error or console error. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return () => expect(errors, 'console errors').toEqual([]);
}

export async function setNumber(page: Page, label: string, value: string) {
  const input = page.getByRole('textbox', { name: label, exact: true });
  await input.fill(value);
  await input.blur();
}

export const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
