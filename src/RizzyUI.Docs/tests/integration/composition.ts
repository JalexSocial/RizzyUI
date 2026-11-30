import { expect, test, type Page } from '@playwright/test';
import { collectPageErrors } from './helpers';

// Component architecture consistency audit (CAC-001, CAC-004, CAC-005, CAC-006, CAC-014) on real
// RizzyUI components: /_tests/composition (Components/IntegrationTests/CompositionHarness.razor).

const started = (page: Page, id: string) =>
  page.evaluate(i => Boolean((document.getElementById(i) as any)?._x_dataStack
    ?? (document.querySelector(`[data-alpine-root="${i}"]`) as any)?._x_dataStack), id);

export function defineCompositionSpecs(runtime: string) {
  test.describe(`Composition (${runtime})`, () => {
    test('End in the outer tab list selects the last outer tab, not a nested one (CAC-001)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      const outer = page.getByRole('tablist', { name: 'Outer tabs' });
      const inner = page.getByRole('tablist', { name: 'Inner tabs' });
      await expect(outer.getByRole('tab', { name: 'Outer one' })).toHaveAttribute('aria-selected', 'true');

      await outer.getByRole('tab', { name: 'Outer one' }).focus();
      await page.keyboard.press('End');
      await expect(outer.getByRole('tab', { name: 'Outer two' })).toHaveAttribute('aria-selected', 'true');
      await expect(outer.getByRole('tab', { name: 'Outer two' })).toBeFocused();
      await expect(page.getByText('Outer panel two')).toBeVisible();

      await page.keyboard.press('Home');
      await expect(outer.getByRole('tab', { name: 'Outer one' })).toHaveAttribute('aria-selected', 'true');
      await expect(outer.getByRole('tab', { name: 'Outer one' })).toBeFocused();

      // The inner list moves only the inner selection.
      await inner.getByRole('tab', { name: 'Inner one' }).focus();
      await page.keyboard.press('End');
      await expect(inner.getByRole('tab', { name: 'Inner two' })).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByText('Inner panel two')).toBeVisible();
      await expect(outer.getByRole('tab', { name: 'Outer one' })).toHaveAttribute('aria-selected', 'true');
      await expect(inner.getByRole('tab', { name: 'Inner two' })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(inner.getByRole('tab', { name: 'Inner one' })).toHaveAttribute('aria-selected', 'true');
      await expect(outer.getByRole('tab', { name: 'Outer one' })).toHaveAttribute('aria-selected', 'true');
      expect(errors).toEqual([]);
    });

    test('a vetoed rz:dismiss keeps the dropdown open; the next Escape closes it and restores focus (CAC-014)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      const trigger = page.getByRole('button', { name: 'Veto menu' });
      await trigger.click();
      const menu = page.getByRole('menu');
      await expect(menu).toBeVisible();

      await page.evaluate(() => {
        (window as any).__dismissals = 0;
        document.addEventListener('rz:dismiss', e => { (window as any).__dismissals++; e.preventDefault(); }, { once: true });
      });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => (window as any).__dismissals)).toBe(1);
      await expect(menu).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(errors).toEqual([]);
    });

    test('nested independent providers each keep their own date and form field (CAC-006)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect(page.locator('#outer-date')).toHaveText('2026-03-10');
      await expect(page.locator('#inner-date')).toHaveText('2026-03-20');
      await expect(page.locator('#inner-calendar [role="gridcell"] button').first()).toBeVisible();

      // Pick the 25th in the inner calendar: only the inner provider changes.
      await page.locator('#inner-calendar [role="gridcell"] button').filter({ hasText: /^25$/ }).first().click();
      await expect(page.locator('#inner-date')).toHaveText('2026-03-25');
      await expect(page.locator('#outer-date')).toHaveText('2026-03-10');

      // And the 5th in the outer calendar: only the outer provider changes.
      await page.locator('#outer-calendar [role="gridcell"] button').filter({ hasText: /^5$/ }).first().click();
      await expect(page.locator('#outer-date')).toHaveText('2026-03-05');
      await expect(page.locator('#inner-date')).toHaveText('2026-03-25');

      const fields = await page.evaluate(() => [...new FormData(document.getElementById('providers-form') as HTMLFormElement).entries()]
        .filter(([name]) => name === 'Outer' || name === 'Inner'));
      expect(fields).toEqual([['Outer', '2026-03-05'], ['Inner', '2026-03-25']]);

      // Native submission posts the same values.
      const response = page.waitForResponse(r => r.url().endsWith('/_tests/composition/echo'));
      await page.locator('#providers-submit').click();
      const posted = await (await response).json();
      expect(posted.Outer).toEqual(['2026-03-05']);
      expect(posted.Inner).toEqual(['2026-03-25']);
      expect(errors).toEqual([]);
    });

    test('a carousel removed while Embla loads never builds a widget; a live one builds one (CAC-004)', async ({ page }) => {
      // Count Embla constructions and whether the viewport was attached, without changing the asset.
      await page.addInitScript(() => {
        const w = window as any;
        w.__embla = [];
        let real: any;
        Object.defineProperty(window, 'EmblaCarousel', {
          configurable: true,
          get: () => real,
          set: (factory: any) => {
            real = function (viewport: Element, ...rest: unknown[]) {
              w.__embla.push(viewport.isConnected ? 'connected' : 'detached');
              return factory(viewport, ...rest);
            };
            Object.assign(real, factory);
          },
        });
      });
      let release!: () => void;
      const held = new Promise<void>(resolve => (release = resolve));
      await page.route(/embla-carousel@[^/]+\/embla-carousel\.umd\.js/, async route => {
        const response = await route.fetch();
        await held;
        await route.fulfill({ response });
      });

      // The held asset would also hold the load event.
      await page.goto('/_tests/composition', { waitUntil: 'domcontentloaded' });
      await expect.poll(() => started(page, 'late-carousel')).toBe(true);
      await page.evaluate(() => document.getElementById('carousel-wrapper')!.remove());
      await page.waitForTimeout(100);
      release();
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => (window as any).__embla)).toEqual([]);

      // Control: a fresh page with the asset available builds exactly one attached widget.
      await page.unroute(/embla-carousel@[^/]+\/embla-carousel\.umd\.js/);
      await page.goto('/_tests/composition');
      await expect.poll(() => page.evaluate(() => (window as any).__embla)).toEqual(['connected']);
    });

    test('an older search that answers last does not replace newer results (CAC-005)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      const input = page.getByPlaceholder('Search ordered items');
      await expect.poll(() => started(page, 'command-ordered')).toBe(true);

      const slowSent = page.waitForRequest(r => r.url().includes('command-items?q=slow'));
      await input.fill('slow');
      await slowSent; // debounce (300 ms) elapsed: the slow request (1.5 s) is in flight
      const fast = page.waitForResponse(r => r.url().includes('command-items?q=fast'));
      await input.fill('fast');
      await fast;
      const list = page.locator('#command-ordered');
      await expect(list).toContainText('Result for fast');
      // Past the slow answer (aborted since CAC-005; it used to arrive now and win).
      await page.waitForTimeout(1700);
      // Before CAC-005 the older response arrived last and replaced these results.
      await expect(list).toContainText('Result for fast');
      await expect(list).not.toContainText('Result for slow');
      expect(errors).toEqual([]);
    });
  });
}
