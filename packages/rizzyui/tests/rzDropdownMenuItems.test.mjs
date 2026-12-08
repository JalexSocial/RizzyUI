import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, collect, wait } from './helpers/mountAlpine.mjs';

const { default: rzDropdownMenu } = await import('../src/js/lib/components/rzDropdownMenu.js');

// Markup as RzDropdownMenu renders it with a DropdownMenuRadioGroup and a DropdownMenuCheckboxItem.
const html = `<div data-slot="dropdown-menu" id="dd" x-data="rzDropdownMenu" data-offset="4" data-anchor="bottom" data-modal="true">
    <button type="button" id="dd-trigger" x-ref="trigger" aria-haspopup="menu" aria-controls="dd-content" x-bind:aria-expanded="ariaExpanded" x-on:click="toggle">GPT-5</button>
    <template x-teleport="body"><div role="menu" data-slot="dropdown-menu-content" id="dd-content" x-show="open">
        <div role="group" data-slot="dropdown-menu-radio-group" id="models" data-dropdown-menu-radio-group data-name="model" data-value="gpt-5">
            <button type="button" role="menuitemradio" data-slot="dropdown-menu-radio-item" id="gpt-5" tabindex="-1" aria-checked="true" data-state="checked" data-value="gpt-5" x-on:click="handleItemClick">GPT-5</button>
            <button type="button" role="menuitemradio" data-slot="dropdown-menu-radio-item" id="sonnet" tabindex="-1" aria-checked="false" data-state="unchecked" data-value="claude-sonnet" x-on:click="handleItemClick"><span aria-hidden="true"></span>
                Claude   Sonnet</button>
        </div>
        <button type="button" role="menuitemcheckbox" data-slot="dropdown-menu-checkbox-item" id="search" tabindex="-1" aria-checked="false" data-state="unchecked" data-value="web-search" x-on:click="handleItemClick">Web Search</button>
    </div></template>
</div>`;

const byId = (id) => document.getElementById(id);

test('choosing a radio item checks it, unchecks its siblings, reports the change from the root and closes', async (t) => {
    const { root, data, destroy } = await mount('rzDropdownMenu', rzDropdownMenu, html);
    t.after(destroy);
    const changes = collect(root, 'rz:dropdown-menu:value-change');
    data.open = true;
    await wait(10);

    byId('sonnet').click();
    await wait(10);

    assert.equal(byId('sonnet').getAttribute('aria-checked'), 'true');
    assert.equal(byId('sonnet').dataset.state, 'checked');
    assert.equal(byId('gpt-5').getAttribute('aria-checked'), 'false');
    assert.equal(byId('models').dataset.value, 'claude-sonnet');
    assert.deepEqual(changes, [{ group: 'model', value: 'claude-sonnet', text: 'Claude Sonnet' }]);
    assert.equal(data.open, false);
});

test('choosing the radio item that is already checked reports nothing', async (t) => {
    const { root, data, destroy } = await mount('rzDropdownMenu', rzDropdownMenu, html);
    t.after(destroy);
    const changes = collect(root, 'rz:dropdown-menu:value-change');
    data.open = true;
    await wait(10);

    byId('gpt-5').click();
    await wait(10);

    assert.equal(byId('gpt-5').getAttribute('aria-checked'), 'true');
    assert.deepEqual(changes, []);
});

test('choosing a checkbox item toggles it and reports the new state', async (t) => {
    const { root, data, destroy } = await mount('rzDropdownMenu', rzDropdownMenu, html);
    t.after(destroy);
    const changes = collect(root, 'rz:dropdown-menu:checked-change');

    data.open = true;
    await wait(10);
    byId('search').click();
    await wait(10);
    assert.equal(byId('search').getAttribute('aria-checked'), 'true');

    data.open = true;
    await wait(10);
    byId('search').click();
    await wait(10);
    assert.equal(byId('search').dataset.state, 'unchecked');

    assert.deepEqual(changes, [
        { itemId: 'search', value: 'web-search', checked: true },
        { itemId: 'search', value: 'web-search', checked: false },
    ]);
});
