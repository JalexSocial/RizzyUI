import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, key, collect, wait } from './helpers/mountAlpine.mjs';

const { default: rzSelect } = await import('../src/js/lib/components/rzSelect.js');

let count = 0;

// Markup as RzSelect renders it (SelectInfo "In a Form"), with an unlabelled second group. The trigger's
// server-rendered aria-expanded="false" is left out: under happy-dom, Alpine's binding does not replace it.
function html(id, { value = '', placeholder = 'Choose a fruit', valueText = null } = {}) {
    const item = (v, text, { disabled = false } = {}) =>
        `<div data-slot="select-item" id="${id}-${v}" role="option" aria-selected="${v === value}"${disabled ? ' aria-disabled="true" data-disabled=""' : ''} data-value="${v}" data-select-item="" x-on:click="selectFromPointer" x-on:pointermove="highlightFromPointer">`
        + `<span data-slot="select-item-indicator"></span><span data-slot="select-item-text">${text}</span></div>`;
    return `<div data-slot="select" id="${id}" x-data="rzSelect" data-alpine-root="${id}" data-value="${value}" data-placeholder-text="${placeholder}" data-content-id="${id}-content">
        <input type="hidden" name="Fruit" value="${value}" data-select-input="" />
        <button type="button" data-slot="select-trigger" id="${id}-trigger" role="combobox" aria-haspopup="listbox" aria-controls="${id}-content" x-bind:aria-expanded="ariaExpanded" data-state="closed" x-bind:data-state="dataState" x-bind:data-placeholder="placeholderState" data-select-trigger="" x-on:click="toggle" x-on:keydown="onTriggerKeydown">
            <span data-slot="select-value" x-text="label">${valueText ?? placeholder}</span>
        </button>
        <template x-teleport="body">
            <div data-slot="select-content" id="${id}-content" role="listbox" aria-labelledby="${id}-trigger" tabindex="-1" x-bind:data-side="side" x-bind:data-state="dataState" x-show="open" x-bind:style="contentStyle" x-on:mousedown="keepTriggerFocus" data-select-content="">
                <div data-slot="select-viewport" role="presentation">
                    <div data-slot="select-group" role="group" id="${id}-g1" aria-labelledby="${id}-g1-label">
                        <div data-slot="select-label" id="${id}-g1-label">Fruits</div>
                        ${item('apple', 'Apple')}${item('banana', 'Banana')}${item('blueberry', 'Blueberry')}
                    </div>
                    <div data-slot="select-separator" aria-hidden="true"></div>
                    <div data-slot="select-group" role="group" id="${id}-g2" aria-labelledby="${id}-g2-label">
                        ${item('grapes', 'Grapes', { disabled: true })}${item('pineapple', 'Pineapple')}
                    </div>
                </div>
            </div>
        </template>
    </div>`;
}

async function start(options) {
    const id = `select-${++count}`;
    const mounted = await mount('rzSelect', rzSelect, html(id, options));
    await wait(10);
    const trigger = mounted.root.querySelector('[data-slot="select-trigger"]');
    const content = document.getElementById(`${id}-content`);
    const option = (value) => document.getElementById(`${id}-${value}`);
    const highlighted = () => content.querySelector('[data-highlighted]')?.dataset.value ?? null;
    trigger.focus();
    return { ...mounted, id, trigger, content, option, highlighted };
}

test('the trigger is a collapsed combobox showing the placeholder', async () => {
    const s = await start();
    assert.equal(s.trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(s.trigger.getAttribute('data-placeholder'), '');
    assert.equal(s.trigger.textContent.trim(), 'Choose a fruit');
    assert.equal(s.trigger.hasAttribute('aria-activedescendant'), false);
    s.destroy();
});

test('Down Arrow opens on the selected item and points aria-activedescendant at it', async () => {
    const s = await start({ value: 'banana', valueText: 'Banana' });
    assert.equal(s.trigger.hasAttribute('data-placeholder'), false);
    key(s.trigger, 'ArrowDown');
    await wait(20);
    assert.equal(s.data.open, true);
    assert.equal(s.trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(s.trigger.getAttribute('aria-activedescendant'), s.option('banana').id);
    assert.equal(s.highlighted(), 'banana');
    assert.equal(document.activeElement, s.trigger);
    s.destroy();
});

test('arrows move the highlight, skip disabled items and stop at the ends; Home and End jump', async () => {
    const s = await start();
    key(s.trigger, 'ArrowDown');
    await wait(20);
    assert.equal(s.highlighted(), 'apple');
    key(s.trigger, 'ArrowUp');
    assert.equal(s.highlighted(), 'apple');
    key(s.trigger, 'ArrowDown');
    key(s.trigger, 'ArrowDown');
    key(s.trigger, 'ArrowDown');
    assert.equal(s.highlighted(), 'pineapple', 'grapes is disabled');
    key(s.trigger, 'ArrowDown');
    assert.equal(s.highlighted(), 'pineapple');
    key(s.trigger, 'Home');
    assert.equal(s.highlighted(), 'apple');
    key(s.trigger, 'End');
    assert.equal(s.highlighted(), 'pineapple');
    s.destroy();
});

test('Enter chooses the highlighted item: value, label, aria-selected, hidden input and events', async () => {
    const s = await start();
    const input = s.root.querySelector('input[name="Fruit"]');
    const changes = collect(s.root, 'rz:select:change');
    const native = [];
    input.addEventListener('change', () => native.push(input.value));

    key(s.trigger, 'ArrowDown');
    await wait(20);
    key(s.trigger, 'ArrowDown');
    key(s.trigger, 'Enter');
    await wait(10);

    assert.equal(s.data.open, false);
    assert.equal(s.trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(s.trigger.hasAttribute('aria-activedescendant'), false);
    assert.equal(s.trigger.textContent.trim(), 'Banana');
    assert.equal(s.trigger.hasAttribute('data-placeholder'), false);
    assert.equal(s.option('banana').getAttribute('aria-selected'), 'true');
    assert.equal(s.option('apple').getAttribute('aria-selected'), 'false');
    assert.equal(input.value, 'banana');
    assert.deepEqual(native, ['banana']);
    assert.deepEqual(changes, [{ id: s.id, value: 'banana' }]);
    assert.equal(document.activeElement, s.trigger);
    s.destroy();
});

test('Escape closes without changing the value', async () => {
    const s = await start({ value: 'apple', valueText: 'Apple' });
    key(s.trigger, 'ArrowDown');
    await wait(20);
    key(s.trigger, 'ArrowDown');
    key(s.trigger, 'Escape');
    await wait(10);
    assert.equal(s.data.open, false);
    assert.equal(s.data.value, 'apple');
    assert.equal(s.trigger.textContent.trim(), 'Apple');
    s.destroy();
});

test('typing opens the list on the first matching item, and the same letter cycles', async () => {
    const s = await start();
    key(s.trigger, 'b');
    await wait(20);
    assert.equal(s.data.open, true);
    assert.equal(s.highlighted(), 'banana');
    await wait(600);
    key(s.trigger, 'b');
    assert.equal(s.highlighted(), 'blueberry');
    s.destroy();
});

test('Tab chooses the highlighted item and lets focus move on', async () => {
    const s = await start();
    key(s.trigger, 'End');
    await wait(20);
    const event = key(s.trigger, 'Tab');
    await wait(10);
    assert.equal(event.defaultPrevented, false);
    assert.equal(s.data.value, 'pineapple');
    assert.equal(s.data.open, false);
    s.destroy();
});

test('clicking the trigger toggles the list, and clicking an item chooses it', async () => {
    const s = await start();
    s.trigger.click();
    await wait(20);
    assert.equal(s.data.open, true);
    s.option('blueberry').click();
    await wait(10);
    assert.equal(s.data.value, 'blueberry');
    assert.equal(s.data.open, false);
    s.trigger.click();
    await wait(20);
    s.trigger.click();
    await wait(10);
    assert.equal(s.data.open, false);
    s.destroy();
});

test('a disabled item cannot be chosen with the pointer', async () => {
    const s = await start();
    s.trigger.click();
    await wait(20);
    s.option('grapes').click();
    await wait(10);
    assert.equal(s.data.value, '');
    s.destroy();
});

test('a group without a label drops its dangling aria-labelledby', async () => {
    const s = await start();
    assert.equal(document.getElementById(`${s.id}-g1`).getAttribute('aria-labelledby'), `${s.id}-g1-label`);
    assert.equal(document.getElementById(`${s.id}-g2`).hasAttribute('aria-labelledby'), false);
    s.destroy();
});

test('the scroll buttons show at the ends a long list can scroll to, and hovering one scrolls it', async () => {
    const s = await start();
    key(s.trigger, 'ArrowDown');
    await wait(20);
    // happy-dom has no layout: give the list a height it overflows.
    Object.defineProperty(s.content, 'scrollHeight', { configurable: true, value: 300 });
    Object.defineProperty(s.content, 'clientHeight', { configurable: true, value: 100 });
    s.content.scrollTop = 0;
    s.data.updateScrollButtons();
    assert.equal(s.data.canScrollUp, false);
    assert.equal(s.data.canScrollDown, true);

    s.data.startScrollDown();
    await wait(130);
    s.data.stopScrolling();
    assert.ok(s.content.scrollTop > 0);
    assert.equal(s.data.canScrollUp, true);

    s.content.scrollTop = 200;
    s.data.updateScrollButtons();
    assert.equal(s.data.canScrollDown, false);

    key(s.trigger, 'Escape');
    await wait(10);
    assert.equal(s.data.canScrollUp, false);
    assert.equal(s.data.canScrollDown, false);
    s.destroy();
});
