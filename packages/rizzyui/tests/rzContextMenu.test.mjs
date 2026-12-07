import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, key, collect, wait } from './helpers/mountAlpine.mjs';

const { default: rzContextMenu } = await import('../src/js/lib/components/rzContextMenu.js');

// Markup as RzContextMenu renders it (ContextMenuInfo "Basic Usage", trimmed).
const html = `<div id="cm" data-slot="context-menu" x-data="rzContextMenu" data-content-id="cm-content">
    <span data-slot="context-menu-trigger" id="cm-trigger" data-context-menu-trigger tabindex="0" data-state="closed">Right click here</span>
    <template x-teleport="body"><div role="menu" data-slot="context-menu-content" id="cm-content" tabindex="-1" aria-labelledby="cm-trigger" data-context-menu-content data-owner="cm" data-state="closed" hidden>
        <div role="menuitem" data-slot="context-menu-item" id="back" tabindex="-1">Back <span data-slot="context-menu-shortcut">⌘[</span></div>
        <div role="menuitem" data-slot="context-menu-item" id="forward" tabindex="-1" aria-disabled="true" data-disabled="">Forward</div>
        <div role="menuitem" data-slot="context-menu-item" id="reload" tabindex="-1" data-value="reload">Reload</div>
        <div data-slot="context-menu-sub" id="tools">
            <div role="menuitem" data-slot="context-menu-sub-trigger" id="tools-trigger" tabindex="-1" aria-haspopup="menu" aria-expanded="false" aria-controls="tools-content" data-state="closed">More Tools</div>
            <template x-teleport="body"><div role="menu" data-slot="context-menu-sub-content" id="tools-content" tabindex="-1" aria-labelledby="tools-trigger" data-context-menu-sub-content data-owner="cm" data-state="closed" hidden>
                <div role="menuitem" data-slot="context-menu-item" id="save" tabindex="-1">Save Page</div>
                <div role="menuitem" data-slot="context-menu-item" id="devtools" tabindex="-1">Developer Tools</div>
            </div></template>
        </div>
        <div role="menuitemcheckbox" data-slot="context-menu-checkbox-item" id="bookmarks" tabindex="-1" aria-checked="true" data-state="checked">Show Bookmarks</div>
        <div role="group" data-slot="context-menu-radio-group" data-context-menu-radio-group data-name="person" data-value="pedro">
            <div role="menuitemradio" data-slot="context-menu-radio-item" id="pedro" tabindex="-1" aria-checked="true" data-state="checked" data-value="pedro">Pedro Duarte</div>
            <div role="menuitemradio" data-slot="context-menu-radio-item" id="colm" tabindex="-1" aria-checked="false" data-state="unchecked" data-value="colm">Colm Tuite</div>
        </div>
    </div></template>
</div>`;

const menu = () => document.getElementById('cm-content');
const focused = () => document.activeElement?.id;

async function open(root) {
    const trigger = root.querySelector('[data-context-menu-trigger]');
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 20, clientY: 20 });
    trigger.dispatchEvent(event);
    await wait(10);
    return event;
}

test('right-click opens the menu at the pointer, cancels the native menu and focuses the menu', async () => {
    const { root, data, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    const changes = collect(root, 'rz:context-menu:open-change');
    const event = await open(root);
    assert.equal(event.defaultPrevented, true);
    assert.equal(data.open, true);
    assert.equal(menu().hidden, false);
    assert.equal(menu().dataset.state, 'open');
    assert.equal(root.querySelector('[data-context-menu-trigger]').dataset.state, 'open');
    assert.equal(focused(), 'cm-content');
    assert.deepEqual(changes, [{ id: 'cm', open: true }]);
    data.hide();
    assert.equal(data.open, false);
    destroy();
});

test('arrow keys skip disabled items, do not loop, and Home/End jump', async () => {
    const { root, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    await open(root);
    key(menu(), 'ArrowDown');
    assert.equal(focused(), 'back');
    key(document.activeElement, 'ArrowDown');
    assert.equal(focused(), 'reload', 'the disabled item is skipped');
    key(document.activeElement, 'End');
    assert.equal(focused(), 'colm');
    key(document.activeElement, 'ArrowDown');
    assert.equal(focused(), 'colm', 'focus does not wrap, as in Radix');
    key(document.activeElement, 'Home');
    assert.equal(focused(), 'back');
    destroy();
});

test('Enter chooses an item: select carries the value (text without the shortcut) and the menu closes', async () => {
    const { root, data, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    const selects = collect(root, 'rz:context-menu:select');
    await open(root);
    key(menu(), 'ArrowDown');
    key(document.activeElement, 'Enter');
    assert.deepEqual(selects, [{ id: 'cm', itemId: 'back', value: 'Back' }]);
    assert.equal(data.open, false);
    destroy();
});

test('a canceled select keeps the menu open', async () => {
    const { root, data, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    root.addEventListener('rz:context-menu:select', (event) => event.preventDefault());
    await open(root);
    document.getElementById('reload').click();
    assert.equal(data.open, true);
    data.hide();
    destroy();
});

test('checkbox and radio items update aria-checked and report the change', async () => {
    const { root, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    const checked = collect(root, 'rz:context-menu:checked-change');
    const values = collect(root, 'rz:context-menu:value-change');
    await open(root);
    document.getElementById('bookmarks').click();
    assert.equal(document.getElementById('bookmarks').getAttribute('aria-checked'), 'false');
    assert.equal(checked.at(-1).checked, false);

    await open(root);
    document.getElementById('colm').click();
    assert.equal(document.getElementById('colm').getAttribute('aria-checked'), 'true');
    assert.equal(document.getElementById('pedro').getAttribute('aria-checked'), 'false');
    assert.deepEqual(values.at(-1), { id: 'cm', group: 'person', value: 'colm' });
    destroy();
});

test('ArrowRight opens a submenu and focuses its first item; ArrowLeft returns to the sub trigger', async () => {
    const { root, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    await open(root);
    const subTrigger = document.getElementById('tools-trigger');
    subTrigger.focus();
    key(subTrigger, 'ArrowRight');
    await wait(10);
    assert.equal(subTrigger.getAttribute('aria-expanded'), 'true');
    assert.equal(document.getElementById('tools-content').hidden, false);
    assert.equal(focused(), 'save');
    key(document.activeElement, 'ArrowLeft');
    await wait(10);
    assert.equal(subTrigger.getAttribute('aria-expanded'), 'false');
    assert.equal(focused(), 'tools-trigger');
    destroy();
});

test('Escape closes every open menu and returns focus to the element that had it', async () => {
    const { root, data, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    const trigger = root.querySelector('[data-context-menu-trigger]');
    trigger.focus();
    await open(root);
    const subTrigger = document.getElementById('tools-trigger');
    subTrigger.focus();
    key(subTrigger, 'ArrowRight');
    await wait(10);
    key(document.activeElement, 'Escape');
    await wait(10);
    assert.equal(data.open, false);
    assert.equal(document.getElementById('tools-content').hidden, true);
    assert.equal(focused(), 'cm-trigger');
    destroy();
});

test('typeahead moves focus to the next item whose text starts with the typed letter', async () => {
    const { root, destroy } = await mount('rzContextMenu', rzContextMenu, html);
    await open(root);
    key(menu(), 'c');
    assert.equal(focused(), 'colm');
    destroy();
});
