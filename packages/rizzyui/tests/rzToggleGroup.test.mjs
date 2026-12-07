import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, key, collect } from './helpers/mountAlpine.mjs';

const { default: rzToggleGroup } = await import('../src/js/lib/components/rzToggleGroup.js');

// Markup as RzToggleGroup renders it (ToggleGroupInfo "Single Selection" and "Basic Usage" demos).
function single() {
    return `<div id="align" role="group" data-slot="toggle-group" aria-label="Text alignment" x-data="rzToggleGroup" data-type="single" data-orientation="horizontal" data-default-value='["center"]' data-roving-focus="true" data-loop="true">
        <button id="left" type="button" role="radio" data-slot="toggle-group-item" aria-checked="false" data-state="off" data-value="left">L</button>
        <button id="center" type="button" role="radio" data-slot="toggle-group-item" aria-checked="true" data-state="on" data-value="center">C</button>
        <button id="right" type="button" role="radio" data-slot="toggle-group-item" aria-checked="false" data-state="off" data-value="right">R</button>
    </div>`;
}

function multiple() {
    return `<div id="format" role="group" data-slot="toggle-group" aria-label="Formatting" x-data="rzToggleGroup" data-type="multiple" data-orientation="horizontal" data-default-value="[]" data-roving-focus="true" data-loop="true">
        <button id="bold" type="button" data-slot="toggle-group-item" aria-pressed="false" data-state="off" data-value="bold">B<input type="hidden" data-toggle-group-input name="fmt" value="bold" disabled /></button>
        <button id="italic" type="button" data-slot="toggle-group-item" aria-pressed="false" data-state="off" data-value="italic" disabled data-disabled="">I<input type="hidden" data-toggle-group-input name="fmt" value="italic" disabled /></button>
        <button id="underline" type="button" data-slot="toggle-group-item" aria-pressed="false" data-state="off" data-value="underline">U<input type="hidden" data-toggle-group-input name="fmt" value="underline" disabled /></button>
    </div>`;
}

test('single mode keeps the pressed item as the one tab stop and behaves like a radio group', async () => {
    const { root, data, destroy } = await mount('rzToggleGroup', rzToggleGroup, single());
    const [left, center, right] = root.querySelectorAll('button');
    const changes = collect(root, 'rz:toggle-group:change');

    assert.deepEqual([left.tabIndex, center.tabIndex, right.tabIndex], [-1, 0, -1]);

    left.click();
    assert.equal(left.getAttribute('aria-checked'), 'true');
    assert.equal(center.getAttribute('aria-checked'), 'false');
    assert.equal(left.dataset.state, 'on');
    assert.equal(data.value(), 'left');

    // Clicking the pressed item again clears the selection, as in Radix.
    left.click();
    assert.equal(left.getAttribute('aria-checked'), 'false');
    assert.equal(data.value(), '');
    assert.deepEqual(changes.map((c) => c.value), ['left', '']);
    destroy();
});

test('arrow keys move focus between items and wrap when loop is on; Home and End jump', async () => {
    const { root, destroy } = await mount('rzToggleGroup', rzToggleGroup, single());
    const [left, center, right] = root.querySelectorAll('button');
    center.focus();
    key(center, 'ArrowRight');
    assert.equal(document.activeElement?.id, right.id);
    key(right, 'ArrowRight');
    assert.equal(document.activeElement?.id, left.id);
    key(left, 'End');
    assert.equal(document.activeElement?.id, right.id);
    key(right, 'Home');
    assert.equal(document.activeElement?.id, left.id);
    destroy();
});

test('multiple mode toggles aria-pressed, enables the pressed items\' hidden inputs and skips disabled items', async () => {
    const { root, data, destroy } = await mount('rzToggleGroup', rzToggleGroup, multiple());
    const [bold, italic, underline] = root.querySelectorAll('button');
    const changes = collect(root, 'rz:toggle-group:change');

    bold.click();
    underline.click();
    assert.equal(bold.getAttribute('aria-pressed'), 'true');
    assert.equal(underline.getAttribute('aria-pressed'), 'true');
    assert.deepEqual([...data.values], ['bold', 'underline']);
    assert.equal(bold.querySelector('input').disabled, false);
    assert.equal(italic.querySelector('input').disabled, true);
    assert.deepEqual(changes.at(-1).values, ['bold', 'underline']);

    // The last clicked item is the active one; ArrowLeft from it skips the disabled item.
    underline.focus();
    key(underline, 'ArrowLeft');
    assert.equal(document.activeElement?.id, bold.id, 'focus skips the disabled item');

    data.setValue(['italic', 'underline']);
    assert.deepEqual([...data.values], ['underline'], 'disabled values are dropped');
    destroy();
});
