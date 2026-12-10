import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount } from './helpers/mountAlpine.mjs';

const { default: rzSlider } = await import('../src/js/lib/components/rzSlider.js');

// Markup as RzSlider renders it, trimmed to what rzSlider reads.
function html(values, { orientation = 'horizontal', inverted = false } = {}) {
    const thumbs = values.map((value, index) =>
        `<div data-slot="slider-thumb" data-thumb-index="${index}" x-ref="thumbs" role="slider" tabindex="0" aria-valuenow="${value}"></div>`).join('');
    return `<div x-data="rzSlider" data-min="0" data-max="100" data-step="1" data-orientation="${orientation}"
        data-disabled="false" data-inverted="${inverted}" data-min-steps-between-thumbs="0" data-use-indexed-names="false"
        data-values='${JSON.stringify(values)}' data-thumb-count="${values.length}">
        <div data-slot="slider-track" x-ref="track"><div data-slot="slider-range" x-ref="range"></div></div>
        ${thumbs}
    </div>`;
}

const range = root => root.querySelector('[data-slot=slider-range]').style;

test('one thumb fills the range from the start to the thumb', async () => {
    const { root, destroy } = await mount('rzSlider', rzSlider, html([35]));
    assert.equal(range(root).left, '0%');
    assert.equal(range(root).width, '35%');
    destroy();
});

test('one thumb on an inverted slider fills the range from the thumb to the end', async () => {
    const { root, destroy } = await mount('rzSlider', rzSlider, html([35], { inverted: true }));
    assert.equal(range(root).left, '65%');
    assert.equal(range(root).width, '35%');
    destroy();
});

test('two thumbs fill the range between them', async () => {
    const { root, destroy } = await mount('rzSlider', rzSlider, html([20, 80]));
    assert.equal(range(root).left, '20%');
    assert.equal(range(root).width, '60%');
    destroy();
});

test('a vertical slider fills the range from the bottom', async () => {
    const { root, destroy } = await mount('rzSlider', rzSlider, html([60], { orientation: 'vertical' }));
    assert.equal(range(root).bottom, '0%');
    assert.equal(range(root).height, '60%');
    destroy();
});
