import { expect, test } from '@playwright/test';
import { collectPageErrors } from './helpers';

// Decision D-29 and Summit SF-002, SF-003, SF-032 on /_tests/overlay-events
// (Components/IntegrationTests/OverlayEventsHarness.razor).

export function defineOverlayEventSpecs(runtime: string) {
  test.describe(`Overlay events (${runtime})`, () => {
    const fire = (page: import('@playwright/test').Page, name: string, detail?: unknown) =>
      page.evaluate(([n, d]) => window.dispatchEvent(new CustomEvent(n as string, { detail: d })), [name, detail] as const);

    test.beforeEach(async ({ page }) => {
      await page.goto('/_tests/overlay-events');
      await expect.poll(() => page.evaluate(() => Boolean((document.getElementById('sheet-a') as any)?._x_dataStack))).toBe(true);
    });

    test('rz:dialog-close with an id closes only that dialog; without one it closes all (D-29)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await fire(page, 'harness:open-a');
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();
      await fire(page, 'rz:dialog-close', { id: 'dialog-b' });
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();
      await fire(page, 'rz:dialog-close', { id: 'dialog-a' });
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeHidden();

      await fire(page, 'harness:open-a');
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();
      await fire(page, 'rz:dialog-close');
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('an open event sent as the page loads, before the dialog started, still opens it (SF-039)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => window.dispatchEvent(new CustomEvent('harness:open-a')));
        document.addEventListener('rz:ready', () => ((window as any).__rzReady = true));
      });
      await page.goto('/_tests/overlay-events');
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();
      await expect.poll(() => page.evaluate(() => (window as any).__rzReady === true)).toBe(true);
      expect(await page.evaluate(() => (window as any).Rizzy.componentsReady())).toBe(true);
      expect(errors).toEqual([]);
    });

    test('InitialFocus moves focus to the selected element when a dialog opens (SF-032)', async ({ page }) => {
      await fire(page, 'harness:open-b');
      await expect(page.locator('#b-second')).toBeFocused();
    });

    test('a sheet opens and closes from window events and reports both (SF-002, SF-032)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await fire(page, 'harness:open-sheet');
      await expect(page.getByRole('dialog', { name: 'Sheet A' })).toBeVisible();
      await expect(page.locator('#sheet-save')).toBeFocused();
      await fire(page, 'rz:sheet-close', { id: 'another-sheet' });
      await expect(page.getByRole('dialog', { name: 'Sheet A' })).toBeVisible();
      await fire(page, 'rz:sheet-close', { id: 'sheet-a' });
      await expect(page.getByRole('dialog', { name: 'Sheet A' })).toBeHidden();
      await expect(page.locator('#sheet-events')).toHaveText('open:sheet-a,close:sheet-a');
      expect(errors).toEqual([]);
    });

    const isLocked = (page: import('@playwright/test').Page) =>
      page.evaluate(() => document.body.classList.contains('overflow-hidden'));

    test('removing a closed dialog keeps the page lock another open dialog holds (CAC-002)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await fire(page, 'harness:open-a');
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();
      expect(await isLocked(page)).toBe(true);

      // The orphan observer disposes closed dialog C; it never held the lock.
      await page.evaluate(() => document.getElementById('dialog-c-wrapper')!.remove());
      await page.waitForTimeout(100);
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();
      expect(await isLocked(page)).toBe(true);

      await fire(page, 'rz:dialog-close', { id: 'dialog-a' });
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeHidden();
      expect(await isLocked(page)).toBe(false);
      expect(errors).toEqual([]);
    });

    test('two open dialogs: the lock lasts until the last one closes, in either order (CAC-002)', async ({ page }) => {
      for (const [first, second] of [['dialog-a', 'dialog-b'], ['dialog-b', 'dialog-a']]) {
        await fire(page, 'harness:open-a');
        await fire(page, 'harness:open-b');
        // A modal dialog hides the rest of the page from the accessibility tree, so check state.
        await expect.poll(() => page.evaluate(() => ['dialog-a', 'dialog-b'].map(id => (window as any).Rizzy.$data(id).modalOpen))).toEqual([true, true]);
        await fire(page, 'rz:dialog-close', { id: first });
        await expect.poll(() => page.evaluate(id => (window as any).Rizzy.$data(id).modalOpen, first)).toBe(false);
        expect(await isLocked(page)).toBe(true);
        await fire(page, 'rz:dialog-close', { id: second });
        await expect.poll(() => isLocked(page)).toBe(false);
      }
    });

    test('a vetoed close keeps the lock; page styling set before opening is restored (CAC-002)', async ({ page }) => {
      await page.evaluate(() => {
        document.body.classList.add('overflow-hidden');
        document.body.style.setProperty('--page-scrollbar-width', '7px');
      });
      await fire(page, 'harness:open-a');
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();

      await page.evaluate(() => document.getElementById('dialog-a')!.addEventListener('rz:modal-before-close', e => e.preventDefault(), { once: true }));
      await fire(page, 'rz:dialog-close', { id: 'dialog-a' });
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();

      await fire(page, 'rz:dialog-close', { id: 'dialog-a' });
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeHidden();
      // The page had its own overflow-hidden and scrollbar width before any dialog: both stay.
      expect(await isLocked(page)).toBe(true);
      expect(await page.evaluate(() => document.body.style.getPropertyValue('--page-scrollbar-width'))).toBe('7px');
    });

    const started = (page: import('@playwright/test').Page, id: string) =>
      page.evaluate(i => Boolean((document.getElementById(i) as any)?._x_dataStack), id);

    test('a targeted open for a sheet that starts later reaches it although a sibling shares the event (CAC-007)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await expect.poll(() => started(page, 'replay-a')).toBe(true);
      expect(await started(page, 'replay-b')).toBe(false);

      await fire(page, 'harness:sheet-request', { id: 'replay-b' });
      await expect(page.getByRole('dialog', { name: 'Replay A' })).toBeHidden();
      await fire(page, 'harness:start-b');
      await expect(page.getByRole('dialog', { name: 'Replay B' })).toBeVisible();
      await expect(page.getByRole('dialog', { name: 'Replay A' })).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('a targeted open for another id is not replayed; a live untargeted open reaches every started sheet (CAC-007)', async ({ page }) => {
      await expect.poll(() => started(page, 'replay-a')).toBe(true);
      await fire(page, 'harness:sheet-request', { id: 'nobody' });
      await fire(page, 'harness:start-b');
      await expect.poll(() => started(page, 'replay-b')).toBe(true);
      await page.waitForTimeout(100);
      await expect(page.getByRole('dialog', { name: 'Replay B' })).toBeHidden();

      // D-29 live broadcast: both started sheets open.
      await fire(page, 'harness:sheet-request');
      await expect(page.getByRole('dialog', { name: 'Replay A' })).toBeVisible();
      await expect(page.getByRole('dialog', { name: 'Replay B' })).toBeVisible();
    });

    test('a targeted open is not replayed to a sheet removed before it started (CAC-007)', async ({ page }) => {
      await expect.poll(() => started(page, 'replay-a')).toBe(true);
      await fire(page, 'harness:sheet-request', { id: 'replay-b' });
      // The pending target is removed, then a new sheet with the same id arrives and starts.
      const markup = await page.evaluate(() => {
        const wrapper = document.getElementById('replay-b-wrapper')!;
        const html = wrapper.innerHTML;
        wrapper.innerHTML = '';
        return html;
      });
      await page.waitForTimeout(50);
      await page.evaluate(html => { document.getElementById('replay-b-wrapper')!.innerHTML = html; }, markup);
      await fire(page, 'harness:start-b');
      await expect.poll(() => started(page, 'replay-b')).toBe(true);
      await page.waitForTimeout(150);
      await expect(page.getByRole('dialog', { name: 'Replay B' })).toBeHidden();
    });

    test('the public C# Dialog lifecycle constants name the events dialogs raise, and before-open can veto (CAC-015)', async ({ page }) => {
      const names = await page.evaluate(() => ({ ...(document.getElementById('dialog-event-constants') as HTMLElement).dataset }));
      await page.addInitScript((list: string[]) => {
        (window as any).__dialogEvents = [];
        for (const name of list) document.addEventListener(name, e => (window as any).__dialogEvents.push(`${name}:${(e as CustomEvent).detail?.modalId}`));
      }, Object.values(names) as string[]);
      await page.goto('/_tests/overlay-events');
      const forA = () => page.evaluate(() => (window as any).__dialogEvents.filter((e: string) => e.endsWith(':dialog-a')));
      await expect.poll(async () => (await forA()).length).toBe(1);

      await fire(page, 'harness:open-a');
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeVisible();
      // after-open is dispatched a tick after the dialog shows; wait for it before closing.
      await expect.poll(async () => (await forA()).length).toBe(3);
      await fire(page, 'rz:dialog-close', { id: 'dialog-a' });
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeHidden();
      await expect.poll(async () => (await forA()).length).toBe(5);
      expect(await forA()).toEqual([names.initialized, names.beforeOpen, names.afterOpen, names.beforeClose, names.afterClose].map(n => `${n}:dialog-a`));

      await page.evaluate(n => document.addEventListener(n, e => e.preventDefault(), { once: true }), names.beforeOpen!);
      await fire(page, 'harness:open-a');
      await page.waitForTimeout(100);
      await expect(page.getByRole('dialog', { name: 'Dialog A' })).toBeHidden();
    });
  });
}
