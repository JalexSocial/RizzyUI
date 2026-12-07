import { expect, test, type Page } from '@playwright/test';
import { collectPageErrors } from './helpers';

// Decisions CSC-D2 and CSC-D3 on /_tests/state-contract (Components/IntegrationTests/StateContractHarness.razor):
// a write from application code (x-syncprop, Rizzy.$data) to a writable property updates everything
// the component owns, including the posted value, and dispatches the change event once; the
// server-rendered initial value and no-op writes dispatch nothing.

const componentIds = ['volume-slider', 'range-slider', 'otp', 'tabs', 'fruit', 'skills', 'pinned-toggle', 'bold-toggle', 'when', 'accent', 'panel', 'more'];

async function openHarness(page: Page, ids: string[] = componentIds) {
  // Not waiting for `load`: one test holds back Tom Select, which the load event would wait for.
  await page.goto('/_tests/state-contract', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(list => list.every(id => {
    try { return Boolean((window as any).Rizzy.$data(id)); } catch { return false; }
  }), ids)).toBe(true);
}

/** Runs `code` with `app` bound to the harness's application state (the x-syncprop parent). */
async function app(page: Page, code: string) {
  await page.evaluate(source => {
    const state = (window as any).Alpine.$data(document.querySelector('#harness-main > div'));
    new Function('app', source)(state);
  }, code);
}

/** Runs `code` with `c` bound to the state of the component with the given id (Rizzy.$data). */
async function component(page: Page, id: string, code: string) {
  return page.evaluate(([componentId, source]) => {
    const state = (window as any).Rizzy.$data(componentId);
    return new Function('c', source)(state);
  }, [id, code] as const);
}

function formValues(page: Page, formId: string, name: string) {
  return page.evaluate(([id, field]) => new FormData(document.getElementById(id) as HTMLFormElement).getAll(field), [formId, name] as const);
}

/** Settles Alpine's watchers and x-syncprop effects (microtasks and a frame). */
async function settle(page: Page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0))));
}

export function defineStateContractSpecs(runtime: string) {
  test.describe(`Writable component state (${runtime})`, () => {
    test('RzSlider: an application write moves the thumb, ARIA and posted value, with one change (RZUI-063, RZUI-069)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      const thumb = page.locator('#volume-slider [role="slider"]');
      const changes = page.locator('#slider-changes');

      await settle(page);
      await expect(changes).toHaveText('0');
      expect(await formValues(page, 'slider-form', 'volume[0]')).toEqual(['30']);

      await app(page, 'app.volume = [55]');
      await expect(thumb).toHaveAttribute('aria-valuenow', '55');
      expect(await formValues(page, 'slider-form', 'volume[0]')).toEqual(['55']);
      await expect(changes).toHaveText('1');

      // In place, off-step: snapped to the step and the normalized value flows back to the app.
      await app(page, 'app.volume[0] = 72');
      await expect(thumb).toHaveAttribute('aria-valuenow', '70');
      await expect(page.locator('#app-volume')).toHaveText('70');
      await expect(changes).toHaveText('2');

      // Out of range: clamped.
      await app(page, 'app.volume = [150]');
      await expect(thumb).toHaveAttribute('aria-valuenow', '100');
      expect(await formValues(page, 'slider-form', 'volume[0]')).toEqual(['100']);
      await expect(changes).toHaveText('3');

      // A no-op and an invalid value send nothing; the invalid value is replaced by the current one.
      await app(page, 'app.volume = [100]');
      await app(page, "app.volume = ['loud']");
      await settle(page);
      await expect(page.locator('#app-volume')).toHaveText('100');
      await expect(thumb).toHaveAttribute('aria-valuenow', '100');
      await expect(changes).toHaveText('3');

      // Rizzy.$data is the same contract.
      await component(page, 'volume-slider', 'c.values = [20]');
      await expect(thumb).toHaveAttribute('aria-valuenow', '20');
      await expect(page.locator('#app-volume')).toHaveText('20');
      await expect(changes).toHaveText('4');

      // A range keeps its thumbs ordered.
      await app(page, 'app.range = [90, 10]');
      const rangeThumbs = page.locator('#range-slider [role="slider"]');
      await expect(rangeThumbs.nth(0)).toHaveAttribute('aria-valuenow', '10');
      await expect(rangeThumbs.nth(1)).toHaveAttribute('aria-valuenow', '90');
      expect(await formValues(page, 'slider-form', 'range[0]')).toEqual(['10']);
      expect(await formValues(page, 'slider-form', 'range[1]')).toEqual(['90']);
      await expect(changes).toHaveText('5');
      expect(errors).toEqual([]);
    });

    test('RzSlider: one change per key press and per completed drag, none for drag moves (RZUI-069)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      const thumb = page.locator('#volume-slider [role="slider"]');
      const changes = page.locator('#slider-changes');
      await settle(page);

      await thumb.focus();
      await page.keyboard.press('ArrowRight');
      await expect(thumb).toHaveAttribute('aria-valuenow', '35');
      await expect(page.locator('#app-volume')).toHaveText('35');
      await expect(changes).toHaveText('1');

      const track = await page.locator('#volume-slider [data-slot="slider-track"]').boundingBox();
      const box = await thumb.boundingBox();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await page.mouse.down();
      for (const ratio of [0.5, 0.6, 0.7, 0.8]) {
        await page.mouse.move(track!.x + track!.width * ratio, track!.y + track!.height / 2);
      }
      await settle(page);
      await expect(changes).toHaveText('1');
      await page.mouse.up();
      await expect(thumb).toHaveAttribute('aria-valuenow', '80');
      await expect(changes).toHaveText('2');
      expect(await formValues(page, 'slider-form', 'volume[0]')).toEqual(['80']);
      expect(errors).toEqual([]);
    });

    test('RzInputOTP: an application write goes through setValue (RZUI-064)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      await page.evaluate(() => {
        (window as any).__otpInputs = [];
        document.getElementById('otp-form')!.addEventListener('rz:inputotp:oninput', (e: any) => (window as any).__otpInputs.push(e.detail.value));
      });
      const changes = page.locator('#otp-changes');
      const slotChars = () => page.locator('#otp [data-input-otp-char="true"]').allTextContents();
      await settle(page);
      await expect(changes).toHaveText('0');

      await app(page, "app.code = '12a345x6'");
      await expect(page.locator('#otp input[data-otp-input]')).toHaveValue('123456');
      await expect(page.locator('#app-code')).toHaveText('123456');
      expect(await slotChars()).toEqual(['1', '2', '3', '4', '5', '6']);
      expect(await formValues(page, 'otp-form', 'code')).toEqual(['123456']);
      await expect(changes).toHaveText('1');

      // Incomplete: oninput only.
      await app(page, "app.code = '12'");
      await expect(page.locator('#otp input[data-otp-input]')).toHaveValue('12');
      expect(await slotChars()).toEqual(['1', '2', '', '', '', '']);
      await settle(page);
      await expect(changes).toHaveText('1');

      // setValue itself flows back to the app and sends each event once.
      await component(page, 'otp', "c.setValue('654321')");
      await expect(page.locator('#app-code')).toHaveText('654321');
      await settle(page);
      await expect(changes).toHaveText('2');
      expect(await page.evaluate(() => (window as any).__otpInputs)).toEqual(['123456', '12', '654321']);
      expect(errors).toEqual([]);
    });

    test('RzTabs: an application write selects an enabled tab once and rejects others (RZUI-066)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      const changes = page.locator('#tab-changes');
      await settle(page);
      await expect(changes).toHaveText('0');

      await app(page, "app.tab = 'password'");
      await expect(page.locator('#tabs-password-trigger')).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#tabs-password-trigger')).toHaveAttribute('tabindex', '0');
      await expect(page.locator('#panel-password')).toBeVisible();
      await expect(changes).toHaveText('1');

      for (const rejected of ['billing', 'missing']) {
        await app(page, `app.tab = '${rejected}'`);
        await expect(page.locator('#app-tab')).toHaveText('password');
      }
      await expect(page.locator('#tabs-password-trigger')).toHaveAttribute('aria-selected', 'true');
      await expect(changes).toHaveText('1');

      await page.locator('#tabs-account-trigger').click();
      await expect(page.locator('#app-tab')).toHaveText('account');
      await expect(changes).toHaveText('2');
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#app-tab')).toHaveText('password');
      await settle(page);
      await expect(changes).toHaveText('3');
      expect(errors).toEqual([]);
    });

    test('RzCombobox: value, values and setValue select options as a pick does (RZUI-065)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      await expect.poll(() => component(page, 'fruit', 'return Boolean(c.tomSelect)')).toBe(true);
      await expect.poll(() => component(page, 'skills', 'return Boolean(c.tomSelect)')).toBe(true);
      const changes = page.locator('#combo-changes');
      const fruitSelect = page.locator('#fruit select');
      await settle(page);
      await expect(changes).toHaveText('0');
      expect(await component(page, 'fruit', 'return c.value')).toBe('Apple');

      await component(page, 'fruit', "c.value = 'Cherry'");
      await expect.poll(() => component(page, 'fruit', 'return c.tomSelect.getValue()')).toBe('Cherry');
      await expect(fruitSelect).toHaveValue('Cherry');
      expect(await component(page, 'fruit', 'return c.text')).toBe('Cherry');
      await expect(changes).toHaveText('1');

      // Not an option: ignored, and the state goes back to the selection.
      await component(page, 'fruit', "c.value = 'Durian'");
      await expect.poll(() => component(page, 'fruit', 'return c.value')).toBe('Cherry');
      await expect(fruitSelect).toHaveValue('Cherry');
      await expect(changes).toHaveText('1');

      await component(page, 'fruit', "c.setValue('Banana')");
      await expect(fruitSelect).toHaveValue('Banana');
      expect(await component(page, 'fruit', 'return c.tomSelect.getValue()')).toBe('Banana');
      await expect(changes).toHaveText('2');

      await component(page, 'skills', "c.values = ['SQL', 'C#']");
      await expect.poll(() => component(page, 'skills', 'return c.tomSelect.getValue()')).toEqual(['SQL', 'C#']);
      expect(await page.locator('#skills select').evaluate(select => Array.from((select as HTMLSelectElement).selectedOptions).map(option => option.value).sort())).toEqual(['C#', 'SQL']);
      expect(await component(page, 'skills', 'return c.texts')).toEqual(['SQL', 'C#']);
      await expect(changes).toHaveText('3');

      await component(page, 'skills', "c.values = ['SQL', 'C#']");
      await settle(page);
      await expect(changes).toHaveText('3');
      expect(errors).toEqual([]);
    });

    test('RzCombobox: a write before Tom Select loads goes to the select and Tom Select starts from it (RZUI-065)', async ({ page }) => {
      const errors = collectPageErrors(page);
      let release!: () => void;
      const gate = new Promise<void>(resolve => { release = resolve; });
      await page.route(/tom-select[^/]*\.js/i, async route => {
        await gate;
        await route.continue();
      });
      await openHarness(page, ['fruit']);
      expect(await component(page, 'fruit', 'return c.tomSelect')).toBeNull();
      expect(await component(page, 'fruit', 'return c.value')).toBe('Apple');

      await component(page, 'fruit', "c.value = 'Banana'");
      await expect(page.locator('#fruit select')).toHaveValue('Banana');
      await expect(page.locator('#combo-changes')).toHaveText('1');

      release();
      await expect.poll(() => component(page, 'fruit', 'return Boolean(c.tomSelect)')).toBe(true);
      expect(await component(page, 'fruit', 'return c.tomSelect.getValue()')).toBe('Banana');
      expect(await component(page, 'fruit', 'return c.value')).toBe('Banana');
      await settle(page);
      await expect(page.locator('#combo-changes')).toHaveText('1');
      expect(errors).toEqual([]);
    });

    test('RzToggle: an application write to pressed updates ARIA and the posted value, with one change (CSC-D2)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      const toggle = page.locator('#bold-toggle');
      const changes = page.locator('#toggle-changes');
      await settle(page);

      await app(page, 'app.bold = true');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      expect(await formValues(page, 'toggle-form', 'bold')).toEqual(['yes']);
      await expect(changes).toHaveText('1');

      await app(page, 'app.bold = true');
      await settle(page);
      await expect(changes).toHaveText('1');

      await component(page, 'bold-toggle', 'c.pressed = false');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await expect(page.locator('#app-bold')).toHaveText('false');
      expect(await formValues(page, 'toggle-form', 'bold')).toEqual([]);
      await expect(changes).toHaveText('2');
      expect(errors).toEqual([]);
    });

    test('RzCalendarProvider: an application write to dates updates the calendar and the posted value, with one change (CSC-D2, D-32)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      const changes = page.locator('#date-changes');
      await expect(page.locator('#app-when')).toHaveText('2026-03-10');
      await settle(page);
      await expect(changes).toHaveText('0');
      expect(await formValues(page, 'date-form', 'When')).toEqual(['2026-03-10']);

      await app(page, "app.when = ['2026-03-12']");
      await expect.poll(() => formValues(page, 'date-form', 'When')).toEqual(['2026-03-12']);
      await expect(page.locator('#when-calendar [data-vc-date="2026-03-12"]')).toHaveAttribute('data-vc-date-selected', /.*/);
      await expect(page.locator('#when-calendar [data-vc-date="2026-03-10"]')).not.toHaveAttribute('data-vc-date-selected', /.*/);
      await expect(changes).toHaveText('1');

      // The date accessor is the same contract; a partial date is ignored.
      await component(page, 'when', "c.date = '2026-03-15'");
      await expect(page.locator('#app-when')).toHaveText('2026-03-15');
      expect(await formValues(page, 'date-form', 'When')).toEqual(['2026-03-15']);
      await expect(changes).toHaveText('2');
      await component(page, 'when', "c.date = '2026-03'");
      await settle(page);
      await expect(page.locator('#app-when')).toHaveText('2026-03-15');
      await expect(changes).toHaveText('2');

      // An invalid date is dropped, which clears the selection: the field posts empty and the clear
      // is announced once.
      await app(page, "app.when = ['not a date']");
      await expect(page.locator('#app-when')).toHaveText('');
      expect(await formValues(page, 'date-form', 'When')).toEqual(['']);
      await expect(changes).toHaveText('3');
      await app(page, 'app.when = []');
      await settle(page);
      await expect(changes).toHaveText('3');
      expect(errors).toEqual([]);
    });

    test('RzColorPickerProvider: an application write to colorPicker.value updates the input and swatch, with one change (CSC-D2)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      const changes = page.locator('#color-changes');
      await settle(page);
      await expect(changes).toHaveText('0');

      await component(page, 'accent', "c.colorPicker.value = '#ff0000'");
      await expect(page.locator('#accent input[x-ref="input"], #accent [data-slot] input').first()).toHaveValue('#ff0000');
      await expect.poll(() => component(page, 'accent-swatch', 'return c.getValue()')).toBe('#ff0000');
      await settle(page);
      await expect(changes).toHaveText('1');

      await component(page, 'accent', "c.colorPicker.value = '#ff0000'");
      await settle(page);
      await expect(changes).toHaveText('1');
      expect(errors).toEqual([]);
    });

    test('RzSheet: an application write to open opens and closes the sheet with one event each (CSC-D4)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      await settle(page);
      await app(page, 'app.panelOpen = true');
      await expect(page.locator('#panel-body')).toBeVisible();
      await expect(page.locator('#sheet-opens')).toHaveText('1');

      await app(page, 'app.panelOpen = false');
      await expect(page.locator('#panel-body')).toBeHidden();
      await expect(page.locator('#sheet-closes')).toHaveText('1');
      await expect(page.locator('#sheet-opens')).toHaveText('1');
      expect(errors).toEqual([]);
    });

    test('RzCollapsible: an application write to isOpen shows the content and updates the trigger (CSC-D4)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      const trigger = page.locator('#more-trigger');
      await expect(page.locator('#more-body')).toBeHidden();

      await app(page, 'app.moreOpen = true');
      await expect(page.locator('#more-body')).toBeVisible();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await trigger.click();
      await expect(page.locator('#more-body')).toBeHidden();
      await expect(page.locator('#app-more')).toHaveText('false');
      expect(errors).toEqual([]);
    });

    test('RzToggle: a toggle pressed by default sends no change on load (CSC-D3)', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      await settle(page);
      await expect(page.locator('#toggle-changes')).toHaveText('0');
      await expect(page.locator('#pinned-toggle')).toHaveAttribute('aria-pressed', 'true');

      await page.locator('#pinned-toggle').click();
      await expect(page.locator('#pinned-toggle')).toHaveAttribute('aria-pressed', 'false');
      await expect(page.locator('#toggle-changes')).toHaveText('1');
      expect(errors).toEqual([]);
    });
  });
}
