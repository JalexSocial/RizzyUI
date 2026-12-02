import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// A dropdown that closes (or is replaced by htmx) while Floating UI is still computing its position
// must not write to the cleared content element. Seen in CI as
// "Cannot read properties of null (reading 'style')" in the RZUI-028 overlay replacement spec.

async function loadDropdownFactory() {
    const source = await readFile(new URL('../src/js/lib/components/rzDropdownMenu.js', import.meta.url), 'utf8');
    const stubs = [
        'const computePosition = (...a) => globalThis.__computePosition(...a);',
        'const offset = () => ({}); const flip = () => ({}); const shift = () => ({});',
        'const registerDismissableLayer = () => () => {};',
        'const createRovingFocusGroup = () => ({ destroy() {} });',
        'const linkToTrigger = () => {};',
    ].join('\n');
    const body = stubs + '\n' + source
        .replace(/^import\s+\{[^}]*\}\s+from\s+'[^']+';/gm, '')
        .replace(/export default function rzDropdownMenu\(\)/, 'function rzDropdownMenu()')
        .replace(/^export\s+function\s+/gm, 'function ');
    return new Function(`${body}\nreturn rzDropdownMenu;`)();
}

test('a position that resolves after the menu closed does not touch the cleared content', async () => {
    let resolve;
    globalThis.__computePosition = () => new Promise(r => { resolve = r; });
    const rzDropdownMenu = await loadDropdownFactory();
    const menu = rzDropdownMenu();
    const style = { setProperty() {} };
    menu.triggerEl = { offsetWidth: 40 };
    menu.contentEl = { style };

    menu.updatePosition();
    menu.contentEl = null; // closed (or destroyed) before Floating UI answered
    resolve({ x: 10, y: 20 });
    await new Promise(r => setTimeout(r, 0));
    assert.equal(style.left, undefined);
});

test('a position that resolves while the menu is open is applied', async () => {
    let resolve;
    globalThis.__computePosition = () => new Promise(r => { resolve = r; });
    const rzDropdownMenu = await loadDropdownFactory();
    const menu = rzDropdownMenu();
    const style = { setProperty() {} };
    menu.triggerEl = { offsetWidth: 40 };
    menu.contentEl = { style };

    menu.updatePosition();
    resolve({ x: 10, y: 20 });
    await new Promise(r => setTimeout(r, 0));
    assert.equal(style.left, '10px');
    assert.equal(style.top, '20px');
});
