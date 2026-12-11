import { expect, test, type Page } from '@playwright/test';
import { collectPageErrors } from './helpers';

// Component architecture consistency audit (CAC-001, CAC-004, CAC-005, CAC-006, CAC-014) on real
// RizzyUI components: /_tests/composition (Components/IntegrationTests/CompositionHarness.razor).

/**
 * Opens the composition dialog and waits until it has settled: visible, focus moved inside, and its
 * focus trap (which Alpine activates a few milliseconds after opening) in place, as it is by the time a
 * user acts in it.
 */
async function openMenuDialog(page: Page) {
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('composition:open-menu-dialog')));
  const dialog = page.getByRole('dialog', { name: 'Menu dialog' });
  await expect(dialog).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')))).toBe(true);
  await page.waitForTimeout(50);
  return dialog;
}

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
      // Each held request, so the test can wait until the asset has really been served: the fetch from the CDN can
      // take longer than the test's own pauses.
      const served: Promise<void>[] = [];
      await page.route(/embla-carousel@[^/]+\/embla-carousel\.umd\.js/, route => {
        const done = (async () => {
          const response = await route.fetch();
          await held;
          await route.fulfill({ response });
        })();
        served.push(done);
        return done;
      });

      // The held asset would also hold the load event.
      await page.goto('/_tests/composition', { waitUntil: 'domcontentloaded' });
      await expect.poll(() => started(page, 'late-carousel')).toBe(true);
      await page.evaluate(() => document.getElementById('carousel-wrapper')!.remove());
      await page.waitForTimeout(100);
      release();
      await Promise.all(served);
      await page.waitForTimeout(500);
      expect(served.length).toBeGreaterThan(0);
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

    test('an inner provider whose calendar is in a popover leaves the outer provider alone (CAC-006)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect(page.locator('#host-date')).toHaveText('2026-03-10');
      await page.locator('#trip-trigger').click();
      const day = page.locator('#trip-calendar [role="gridcell"] button').filter({ hasText: /^22$/ }).first();
      await expect(day).toBeVisible();
      await day.click();
      await expect(page.locator('#trip-date')).toHaveText('2026-03-22');
      await expect(page.locator('#host-date')).toHaveText('2026-03-10');
      const fields = await page.evaluate(() => [...new FormData(document.getElementById('popover-providers-form') as HTMLFormElement).entries()]);
      expect(fields).toEqual([['Host', '2026-03-10'], ['Trip', '2026-03-22']]);
      expect(errors).toEqual([]);
    });

    test('a calendar and a combobox removed while their scripts load build no widget (CAC-012)', async ({ page }) => {
      await page.addInitScript(() => {
        const w = window as any;
        w.__widgets = [];
        const watch = (name: string, wrap: (value: any) => any) => {
          let real: any;
          Object.defineProperty(window, name, { configurable: true, get: () => real, set: v => { real = wrap(v); } });
        };
        const record = (kind: string, el: Element | null) => w.__widgets.push(`${kind}:${el?.isConnected ? 'connected' : 'detached'}`);
        watch('TomSelect', ctor => new Proxy(ctor, {
          construct(target, args) { record('combobox', args[0]); return Reflect.construct(target, args); },
        }));
        watch('VanillaCalendarPro', mod => new Proxy(mod, {
          get(target, prop) {
            const value = target[prop];
            return prop === 'Calendar'
              ? new Proxy(value, { construct(t, args) { record(`calendar#${(args[0] as Element)?.closest('[id]')?.id}`, args[0]); return Reflect.construct(t, args); } })
              : value;
          },
        }));
      });
      const assets = /tom-select@[^/]+\/dist\/js\/tom-select\.complete\.min\.js|vanilla-calendar-pro@[^/]+\/index\.js/;
      let release!: () => void;
      const held = new Promise<void>(resolve => (release = resolve));
      await page.route(assets, async route => {
        const response = await route.fetch();
        await held;
        await route.fulfill({ response });
      });

      await page.goto('/_tests/composition', { waitUntil: 'domcontentloaded' });
      await expect.poll(() => started(page, 'late-calendar')).toBe(true);
      await expect.poll(() => page.evaluate(() => Boolean((document.querySelector('#late-combobox-wrapper [x-data]') as any)?._x_dataStack))).toBe(true);
      await page.evaluate(() => {
        document.getElementById('late-calendar-wrapper')!.remove();
        document.getElementById('late-combobox-wrapper')!.remove();
      });
      await page.waitForTimeout(100);
      release();
      // The page's other calendars (the providers') start once the script arrives.
      await expect.poll(() => page.evaluate(() => (window as any).__widgets.length)).toBeGreaterThanOrEqual(3);
      await page.waitForTimeout(300);
      const widgets: string[] = await page.evaluate(() => (window as any).__widgets);
      expect(widgets.filter(w => w.endsWith(':detached'))).toEqual([]);
      expect(widgets.filter(w => w.startsWith('combobox'))).toEqual([]);
      expect(widgets.some(w => w.includes('late-calendar'))).toBe(false);
    });

    test('an older failing search does not show its error over newer results (CAC-005)', async ({ page }) => {
      await page.goto('/_tests/composition');
      const input = page.getByPlaceholder('Search ordered items');
      await expect.poll(() => started(page, 'command-ordered')).toBe(true);
      const slowSent = page.waitForRequest(r => r.url().includes('command-items?q=slowfail'));
      await input.fill('slowfail');
      await slowSent;
      await input.fill('fast');
      const list = page.locator('#command-ordered');
      await expect(list).toContainText('Result for fast');
      await page.waitForTimeout(1700);
      await expect(list).toContainText('Result for fast');
      expect(await page.evaluate(() => (window as any).Rizzy.$data('command-ordered').error)).toBeNull();
    });

    test('a command removed while a search is pending sends no request (CAC-005)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'command-ordered')).toBe(true);
      const sent: string[] = [];
      page.on('request', r => { if (r.url().includes('command-items?q=')) sent.push(r.url()); });
      await page.getByPlaceholder('Search ordered items').fill('gone');
      await page.evaluate(() => document.getElementById('command-section')!.remove());
      await page.waitForTimeout(700);
      expect(sent).toEqual([]);
      expect(errors).toEqual([]);
    });

    test('in a dialog the menu works from the keyboard; a vetoed Escape keeps the submenu; each Escape closes one layer (CAC-014)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'menu-dialog')).toBe(true);
      const dialog = await openMenuDialog(page);
      const trigger = dialog.getByRole('button', { name: 'Dialog menu' });
      await trigger.focus();
      await page.keyboard.press('Enter');
      // The menu is teleported to <body>, outside the dialog: it must still be exposed and focusable.
      await expect(page.getByRole('menuitem', { name: 'Copy' })).toBeFocused();
      expect(await page.locator('#dialog-menu-content').getAttribute('aria-hidden')).toBeNull();
      await page.keyboard.press('ArrowDown');
      const share = page.getByRole('menuitem', { name: 'Share' });
      await expect(share).toBeFocused();
      await page.keyboard.press('ArrowRight');
      const email = page.getByRole('menuitem', { name: 'Email' });
      await expect(email).toBeVisible();

      await page.evaluate(() => document.addEventListener('rz:dismiss', e => e.preventDefault(), { once: true }));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      await expect(email).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(email).toBeHidden();
      await expect(share).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(share).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('in a dialog a popover takes keyboard focus and gives it back on Escape', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'menu-dialog')).toBe(true);
      const dialog = await openMenuDialog(page);
      const trigger = dialog.getByRole('button', { name: 'Dialog popover' });
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#popover-action')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.locator('#popover-action')).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(dialog).toBeVisible();
      expect(errors).toEqual([]);
    });

    test('in a dialog a menubar works from the keyboard and Escape closes one layer at a time', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'menu-dialog')).toBe(true);
      const dialog = await openMenuDialog(page);
      const file = dialog.getByRole('menuitem', { name: 'Dialog file' });
      const edit = dialog.getByRole('menuitem', { name: 'Dialog edit' });
      await file.focus();
      await page.keyboard.press('Enter');
      // The menu is teleported to <body>, outside the dialog's focus trap and inert region.
      const newFile = page.getByRole('menuitem', { name: 'New file' });
      await expect(newFile).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('menuitem', { name: 'Open file' })).toBeFocused();
      // APG menubar: ArrowRight in a menu opens the next menubar menu and focuses its first item.
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('menuitem', { name: 'Undo edit' })).toBeFocused();
      await expect(newFile).toBeHidden();
      await page.keyboard.press('ArrowLeft');
      await expect(newFile).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('menuitem', { name: 'Undo edit' })).toBeFocused();

      await page.keyboard.press('Escape');
      await expect(page.getByRole('menuitem', { name: 'Undo edit' })).toBeHidden();
      await expect(edit).toBeFocused();
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('in a dialog Escape closes a showing tooltip first, then the dialog (WCAG 1.4.13)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'menu-dialog')).toBe(true);
      const dialog = await openMenuDialog(page);
      const trigger = dialog.getByRole('button', { name: 'Dialog tooltip' });
      const tip = page.getByRole('tooltip', { name: 'Tooltip in dialog' });
      await trigger.focus();
      await expect(tip).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
      // A closing dialog stays visible during its leave transition: check after it would have ended.
      await page.waitForTimeout(400);
      await expect(dialog).toBeVisible();
      await expect(trigger).toBeFocused();

      // Hovered while focus is elsewhere in the dialog: Escape still dismisses the tooltip first.
      await dialog.getByRole('button', { name: 'Dialog sheet' }).focus();
      await trigger.hover();
      await expect(tip).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
      await page.waitForTimeout(400);
      await expect(dialog).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('in a dialog a sheet takes focus, keeps Tab inside, and Escape closes only the sheet', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'menu-dialog')).toBe(true);
      const dialog = await openMenuDialog(page);
      const trigger = dialog.getByRole('button', { name: 'Dialog sheet' });
      await trigger.focus();
      await page.keyboard.press('Enter');
      const sheet = page.getByRole('dialog', { name: 'Sheet in dialog' });
      await expect(sheet).toBeVisible();
      await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('#dialog-sheet-content, [data-rz-sheet-panel]')))).toBe(true);
      await page.locator('#sheet-first').focus();
      await expect(page.locator('#sheet-first')).toBeFocused();
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-rz-sheet-panel]')))).toBe(true);
      }

      await page.keyboard.press('Escape');
      await expect(sheet).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('a command item without href leaves open dialogs alone; one with href closes them before navigating, even if navigation fails (CAC-013 characterization)', async ({ page }) => {
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'menu-dialog')).toBe(true);
      await expect.poll(() => started(page, 'command-ordered')).toBe(true);
      const dialogOpen = () => page.evaluate(() => (window as any).Rizzy.$data('menu-dialog').modalOpen);
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('composition:open-menu-dialog')));
      await expect.poll(dialogOpen).toBe(true);

      await page.evaluate(() => (window as any).Rizzy.$data('command-ordered').executeItem({ value: 'local' }));
      await page.waitForTimeout(150);
      expect(await dialogOpen()).toBe(true);

      // Intentional (D-29 broadcast before leaving the page): dialogs close before the request. With
      // htmx 4 an error response is swapped into <body> as well, so a failed navigation does not leave
      // the old page behind with closed dialogs; the page scroll lock is released either way.
      const failed = page.waitForResponse(r => r.url().endsWith('/_tests/composition/no-such-page'));
      await page.evaluate(() => (window as any).Rizzy.$data('command-ordered').executeItem({ value: 'away', href: '/_tests/composition/no-such-page' }));
      expect((await failed).status()).toBe(404);
      await expect(page.getByRole('dialog', { name: 'Menu dialog' })).toBeHidden();
      await expect.poll(() => page.evaluate(() => document.body.classList.contains('overflow-hidden'))).toBe(false);
    });

    test('arrow keys in a nested accordion stay within their own accordion (P4c, CAC-001 class)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'outer-accordion')).toBe(true);
      const outerFirst = page.getByRole('button', { name: 'Outer first' });
      await outerFirst.click(); // expand so the inner accordion is visible
      await expect(page.getByRole('button', { name: 'Inner first' })).toBeVisible();
      await outerFirst.focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('button', { name: 'Outer last' })).toBeFocused();
      await page.keyboard.press('Home');
      await expect(outerFirst).toBeFocused();
      await page.keyboard.press('End');
      await expect(page.getByRole('button', { name: 'Outer last' })).toBeFocused();

      await page.getByRole('button', { name: 'Inner first' }).focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('button', { name: 'Inner last' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('button', { name: 'Inner first' })).toBeFocused();
      expect(errors).toEqual([]);
    });

    test('two menubars with the same menu value each open their own menu (P4c, multiple instances)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.goto('/_tests/composition');
      await expect.poll(() => started(page, 'menubar-two')).toBe(true);
      await page.getByRole('menuitem', { name: 'File two' }).focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('menuitem', { name: 'New in two' })).toBeFocused();
      await page.keyboard.press('Escape');
      await page.getByRole('menuitem', { name: 'File one' }).focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('menuitem', { name: 'New in one' })).toBeFocused();
      expect(errors).toEqual([]);
    });
  });
}
