import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, key, collect, wait } from './helpers/mountAlpine.mjs';

const { default: rzHoverCard } = await import('../src/js/lib/components/rzHoverCard.js');

// Markup as RzHoverCard renders it (HoverCardInfo "Custom Trigger"), with short delays.
const html = `<div id="hc" data-slot="hover-card" x-data="rzHoverCard" data-content-id="hc-content" data-open-delay="30" data-close-delay="30" data-default-open="false">
    <button data-slot="hover-card-trigger" data-hover-card-trigger data-state="closed" id="hc-trigger">Hover or focus me</button>
    <template x-teleport="body"><div data-slot="hover-card-content" id="hc-content" data-hover-card-content data-state="closed" data-side="bottom" data-align="center" data-side-offset="4" data-align-offset="0" data-avoid-collisions="true" data-collision-padding="0" hidden><p>Card</p></div></template>
</div>`;

const content = () => document.getElementById('hc-content');

test('keyboard focus opens the card after the delay and blur closes it after the delay', async (t) => {
    const { root, data, destroy } = await mount('rzHoverCard', rzHoverCard, html);
    t.after(destroy);
    const changes = collect(root, 'rz:hover-card:open-change');
    const trigger = root.querySelector('#hc-trigger');
    trigger.focus();
    assert.equal(data.open, false, 'waits for the open delay');
    await wait(60);
    assert.equal(data.open, true);
    assert.equal(content().hidden, false);
    assert.equal(trigger.dataset.state, 'open');

    trigger.blur();
    await wait(60);
    assert.equal(data.open, false);
    assert.deepEqual(changes.map((c) => c.open), [true, false]);
});

test('Escape closes the card at once, and moving the pointer onto the card keeps it open', async (t) => {
    const { root, data, destroy } = await mount('rzHoverCard', rzHoverCard, html);
    t.after(destroy);
    const trigger = root.querySelector('#hc-trigger');
    trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    await wait(60);
    assert.equal(data.open, true);

    trigger.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    content().dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    await wait(60);
    assert.equal(data.open, true, 'the pointer is on the card');

    key(document.body, 'Escape');
    assert.equal(data.open, false);
});

test('a touch pointer does not open the card', async (t) => {
    const { root, data, destroy } = await mount('rzHoverCard', rzHoverCard, html);
    t.after(destroy);
    root.querySelector('#hc-trigger').dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
    await wait(60);
    assert.equal(data.open, false);
});
