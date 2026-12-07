import { expect, test, type Page } from '@playwright/test';
import { collectPageErrors } from './helpers';

// /_tests/combobox-autofill (Components/IntegrationTests/ComboboxAutofillHarness.razor): browser
// autofill sets several fields' values and fires `input` and `change` on each in one task, without
// focusing them. Two autofilled comboboxes used to open their lists and take focus from each other.

async function openHarness(page: Page) {
  await page.goto('/_tests/combobox-autofill');
  await expect.poll(() => page.evaluate(() => ['company', 'country'].every(id => {
    try { return Boolean((window as any).Rizzy.$data(id).tomSelect); } catch { return false; }
  }))).toBe(true);
}

/** Fills fields the way browser autofill does: value, then `input` and `change`, all in one task. */
async function autofill(page: Page, fields: [selector: string, value: string][]) {
  await page.evaluate(entries => {
    for (const [selector, value] of entries) {
      const field = document.querySelector(selector) as HTMLInputElement | HTMLSelectElement;
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, fields);
}

/** Records the elements that receive focus from now on. */
async function recordFocus(page: Page) {
  await page.evaluate(() => {
    const log: string[] = [];
    (window as any).__focusLog = log;
    document.addEventListener('focusin', event => log.push((event.target as HTMLElement).id || (event.target as HTMLElement).tagName), true);
  });
}

/** Lets Tom Select's timers (refresh, focus) run. */
async function settle(page: Page) {
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 300)));
}

function isOpen(page: Page, id: string) {
  return page.evaluate(componentId => Boolean((window as any).Rizzy.$data(componentId).tomSelect.isOpen), id);
}

function formValue(page: Page, name: string) {
  return page.evaluate(field => new FormData(document.getElementById('autofill-form') as HTMLFormElement).get(field), name);
}

const companyText = '#company input[id$="-ts-input"]';
const countryText = '#country input[id$="-ts-input"]';

export function defineComboboxAutofillSpecs(runtime: string) {
  test.describe(`RzCombobox autofill (${runtime})`, () => {
    test('autofilled text picks the matching option without opening a list or moving focus', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      await page.focus('#full-name');
      await recordFocus(page);

      await autofill(page, [['#full-name', 'Ada Lovelace'], [companyText, 'Analytical Engines'], [countryText, 'germany']]);
      await settle(page);

      expect(await page.evaluate(() => (window as any).__focusLog)).toEqual([]);
      expect(await page.evaluate(() => document.activeElement?.id)).toBe('full-name');
      expect(await isOpen(page, 'company')).toBe(false);
      expect(await isOpen(page, 'country')).toBe(false);
      // Country matches an option (case ignored); Company allows new entries, so the text becomes one.
      expect(await formValue(page, 'Country')).toBe('Germany');
      expect(await formValue(page, 'Company')).toBe('Analytical Engines');
      await expect(page.locator(countryText)).toHaveValue('');
      await expect(page.locator('#combo-changes')).toHaveText('2');
      expect(errors).toEqual([]);
    });

    test('autofilled text that matches no option, where new entries are not allowed, changes nothing', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      await page.focus('#full-name');
      await recordFocus(page);

      await autofill(page, [[countryText, 'Atlantis']]);
      await settle(page);

      expect(await page.evaluate(() => (window as any).__focusLog)).toEqual([]);
      expect(await isOpen(page, 'country')).toBe(false);
      expect(await formValue(page, 'Country')).toBe('');
      await expect(page.locator(countryText)).toHaveValue('');
      await expect(page.locator('#combo-changes')).toHaveText('0');
      expect(errors).toEqual([]);
    });

    test('an autofilled posted select is shown in the combobox', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);
      await page.focus('#full-name');

      await autofill(page, [['#country select', 'Japan']]);
      await settle(page);

      await expect(page.locator('#country .ts-control .item')).toHaveText('Japan');
      expect(await page.evaluate(() => (window as any).Rizzy.$data('country').value)).toBe('Japan');
      expect(await formValue(page, 'Country')).toBe('Japan');
      await expect(page.locator('#combo-changes')).toHaveText('1');
      expect(await isOpen(page, 'country')).toBe(false);
      expect(errors).toEqual([]);
    });

    test('typing in a focused combobox still filters and opens its list', async ({ page }) => {
      await openHarness(page);
      await page.locator(countryText).click();
      await page.keyboard.type('Ger');
      await expect.poll(() => isOpen(page, 'country')).toBe(true);
      await page.keyboard.press('Enter');
      expect(await formValue(page, 'Country')).toBe('Germany');
    });
  });
}
