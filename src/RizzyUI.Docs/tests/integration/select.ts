import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { collectCspViolations, collectPageErrors } from './helpers';

// RzSelect on a real page (/_tests/select, Components/IntegrationTests/SelectHarness.razor),
// under the standard runtime and under rizzyui-csp.js with a Content Security Policy.

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function openHarness(page: Page) {
  await page.goto('/_tests/select');
  await expect.poll(() => page.evaluate(() =>
    ['fruit', 'size'].every(id => Boolean((document.getElementById(id) as any)?._x_dataStack)))).toBe(true);
}

async function formValue(page: Page, name: string) {
  return page.evaluate(field => new FormData(document.getElementById('select-form') as HTMLFormElement).get(field), name);
}

export function defineSelectSpecs(runtime: string) {
  test.describe(`RzSelect (${runtime})`, () => {
    test('keyboard: opens, moves past disabled items, types to search, selects and keeps focus', async ({ page }) => {
      const errors = collectPageErrors(page);
      const violations = await collectCspViolations(page);
      await openHarness(page);

      const trigger = page.getByRole('combobox', { name: 'Fruit' });
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveAttribute('data-placeholder', '');
      await trigger.focus();

      await page.keyboard.press('ArrowDown');
      const list = page.locator('#fruit-content');
      await expect(list).toBeVisible();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(trigger).toHaveAttribute('aria-activedescendant', await page.getByRole('option', { name: 'Apple', exact: true }).getAttribute('id') ?? '');

      await page.keyboard.press('End');
      await expect(page.getByRole('option', { name: 'Pineapple', exact: true })).toHaveAttribute('data-highlighted', '');
      await page.keyboard.press('ArrowUp');
      await expect(page.getByRole('option', { name: 'Blueberry', exact: true })).toHaveAttribute('data-highlighted', '');

      await page.keyboard.press('b');
      await page.keyboard.press('a');
      await expect(page.getByRole('option', { name: 'Banana', exact: true })).toHaveAttribute('data-highlighted', '');

      const changes = await page.evaluate(() => {
        (window as any).__selectChanges = [];
        document.addEventListener('rz:select:change', e => (window as any).__selectChanges.push((e as CustomEvent).detail));
        document.getElementById('fruit')!.addEventListener('change', () => (window as any).__selectChanges.push('change'));
        return true;
      });
      expect(changes).toBe(true);

      await page.keyboard.press('Enter');
      await expect(list).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).not.toHaveAttribute('data-placeholder', /.*/);
      await expect(trigger).toContainText('Banana');
      expect(await formValue(page, 'Fruit')).toBe('banana');
      expect(await page.evaluate(() => (window as any).__selectChanges)).toEqual(['change', { id: 'fruit', value: 'banana' }]);

      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('option', { name: 'Banana', exact: true })).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('option', { name: 'Banana', exact: true })).toHaveAttribute('data-highlighted', '');
      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(await formValue(page, 'Fruit')).toBe('banana');

      expect(errors).toEqual([]);
      expect(await violations()).toEqual([]);
    });

    test('pointer: opens under the trigger at its width, selects an item, closes on an outside click', async ({ page }) => {
      const errors = collectPageErrors(page);
      await openHarness(page);

      const trigger = page.getByRole('combobox', { name: 'Size' });
      await expect(trigger).toContainText('Medium');
      await trigger.click();
      const list = page.locator('#size-content');
      await expect(list).toBeVisible();
      // Measured once the open animation (fade, zoom and slide) has finished.
      await expect.poll(async () => {
        const t = (await trigger.boundingBox())!;
        const l = (await list.boundingBox())!;
        return [Math.round(l.y - (t.y + t.height)), Math.round(l.width) >= Math.round(t.width)];
      }).toEqual([4, true]);

      await page.getByRole('option', { name: 'Large', exact: true }).click();
      await expect(list).toBeHidden();
      await expect(trigger).toContainText('Large');
      await expect(trigger).toBeFocused();
      expect(await page.locator('#size input[name="Size"]').inputValue()).toBe('l');

      await trigger.click();
      await expect(list).toBeVisible();
      await page.locator('h1').click();
      await expect(list).toBeHidden();
      await expect(trigger).toContainText('Large');

      expect(errors).toEqual([]);
    });

    test('two selects keep their own state, and the page has no axe violations open or closed', async ({ page }) => {
      await openHarness(page);
      const fruit = page.getByRole('combobox', { name: 'Fruit' });
      const size = page.getByRole('combobox', { name: 'Size' });

      let results = await new AxeBuilder({ page }).include('main').withTags(wcagTags).analyze();
      expect(results.violations.map(v => v.id)).toEqual([]);

      await fruit.click();
      await expect(page.locator('#fruit-content')).toBeVisible();
      await expect(page.locator('#size-content')).toBeHidden();
      await expect(size).toHaveAttribute('aria-expanded', 'false');
      results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
      expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);

      await page.getByRole('option', { name: 'Apple', exact: true }).click();
      await expect(fruit).toContainText('Apple');
      await expect(size).toContainText('Medium');
    });
  });
}
