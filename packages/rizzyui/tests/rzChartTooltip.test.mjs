import assert from 'node:assert/strict';
import { test } from 'node:test';
import './helpers/mountAlpine.mjs';

const { default: rzChart } = await import('../src/js/lib/components/rzChart.js');

// The Tooltip element as RzChart renders it, with its slot classes as data attributes.
function setup() {
    const container = document.createElement('div');
    const canvas = document.createElement('canvas');
    const tooltip = document.createElement('div');
    tooltip.hidden = true;
    Object.assign(tooltip.dataset, {
        labelClass: 'label',
        itemClass: 'item',
        indicatorClass: 'indicator',
        itemLabelClass: 'item-label',
        itemValueClass: 'item-value',
    });
    container.append(canvas, tooltip);
    document.body.append(container);
    const component = rzChart();
    component.$refs = { tooltip };
    return { component, canvas, tooltip, remove: () => container.remove() };
}

const model = (overrides = {}) => ({
    opacity: 1,
    caretX: 50,
    caretY: 40,
    title: ['January'],
    dataPoints: [
        { dataset: { label: 'Desktop' }, label: 'January', formattedValue: '186' },
        { dataset: { label: 'Mobile' }, label: 'January', formattedValue: '80' },
    ],
    labelColors: [{ backgroundColor: 'rgb(255, 0, 0)' }, { backgroundColor: 'rgb(0, 0, 255)' }],
    body: [{ lines: ['Desktop: 186'] }, { lines: ['Mobile: 80'] }],
    ...overrides,
});

test('the themed tooltip replaces the canvas tooltip and shows the heading, series and values as text', () => {
    const { component, canvas, tooltip, remove } = setup();
    const config = { type: 'bar', options: {} };
    component.useThemedTooltip(config);
    assert.equal(config.options.plugins.tooltip.enabled, false);
    assert.equal(typeof config.options.plugins.tooltip.external, 'function');

    config.options.plugins.tooltip.external({ chart: { canvas, config }, tooltip: model() });
    assert.equal(tooltip.hidden, false);
    assert.equal(tooltip.querySelector('.label').textContent, 'January');
    const rows = [...tooltip.querySelectorAll('.item')];
    assert.equal(rows.length, 2);
    assert.equal(rows[0].querySelector('.item-label').textContent, 'Desktop');
    assert.equal(rows[0].querySelector('.item-value').textContent, '186');
    assert.equal(rows[1].querySelector('.indicator').style.backgroundColor, 'rgb(0, 0, 255)');

    config.options.plugins.tooltip.external({ chart: { canvas, config }, tooltip: model({ opacity: 0 }) });
    assert.equal(tooltip.hidden, true);
    remove();
});

test('a pie names each slice by its label, and text is never parsed as HTML', () => {
    const { component, canvas, tooltip, remove } = setup();
    const config = { type: 'pie' };
    component.useThemedTooltip(config);
    config.options.plugins.tooltip.external({
        chart: { canvas, config },
        tooltip: model({
            title: [],
            dataPoints: [{ dataset: { label: 'Visitors' }, label: '<b>Chrome</b>', formattedValue: '275' }],
        }),
    });
    assert.equal(tooltip.querySelector('.label'), null);
    assert.equal(tooltip.querySelector('.item-label').textContent, '<b>Chrome</b>');
    assert.equal(tooltip.querySelector('b'), null);
    remove();
});

test("an app's label callback decides the row's text", () => {
    const { component, canvas, tooltip, remove } = setup();
    const config = { type: 'bar', options: { plugins: { tooltip: { callbacks: { label: () => 'x' } } } } };
    component.useThemedTooltip(config);
    config.options.plugins.tooltip.external({ chart: { canvas, config }, tooltip: model() });
    const rows = tooltip.querySelectorAll('.item');
    assert.equal(rows[0].querySelector('.item-label').textContent, 'Desktop: 186');
    assert.equal(rows[0].querySelector('.item-value'), null);
    remove();
});

test('tooltips turned off, asked for on the canvas, or drawn by the app, are left alone', () => {
    const { component, remove } = setup();
    const canvas = { options: { plugins: { tooltip: { enabled: true, titleColor: '#fff' } } } };
    component.useThemedTooltip(canvas);
    assert.equal(canvas.options.plugins.tooltip.enabled, true);
    assert.equal(canvas.options.plugins.tooltip.external, undefined);
    const off = { options: { plugins: { tooltip: { enabled: false } } } };
    component.useThemedTooltip(off);
    assert.equal(off.options.plugins.tooltip.external, undefined);
    const own = () => {};
    const custom = { options: { plugins: { tooltip: { external: own } } } };
    component.useThemedTooltip(custom);
    assert.equal(custom.options.plugins.tooltip.external, own);
    assert.equal(custom.options.plugins.tooltip.enabled, undefined);
    remove();
});
