import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, key, collect } from './helpers/mountAlpine.mjs';

const { default: rzResizablePanelGroup } = await import('../src/js/lib/components/rzResizablePanelGroup.js');

// Markup as RzResizablePanelGroup renders it (ResizableInfo "Limits and Collapsing").
function html(autoSaveId = '') {
    return `<div id="group" data-slot="resizable-panel-group" x-data="rzResizablePanelGroup" data-orientation="horizontal" data-auto-save-id="${autoSaveId}" data-keyboard-step="10">
        <div data-slot="resizable-panel" id="nav" data-resizable-panel data-default-size="30" data-min-size="20" data-max-size="50" data-collapsible="true" data-collapsed-size="6">Nav</div>
        <div role="separator" data-slot="resizable-handle" id="handle" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" data-resizable-handle></div>
        <div data-slot="resizable-panel" id="content" data-resizable-panel data-default-size="70" data-min-size="40" data-max-size="100">Content</div>
    </div>`;
}

const sizes = (data) => data.layout.map((size) => Math.round(size));

async function start(autoSaveId) {
    const mounted = await mount('rzResizablePanelGroup', rzResizablePanelGroup, html(autoSaveId));
    return { ...mounted, handle: mounted.root.querySelector('#handle'), nav: mounted.root.querySelector('#nav') };
}

test('applies the default sizes and describes the separator with the panel before it', async (t) => {
    const { data, handle, nav, destroy } = await start();
    t.after(destroy);
    assert.deepEqual(sizes(data), [30, 70]);
    assert.equal(handle.getAttribute('aria-controls'), 'nav');
    assert.equal(handle.getAttribute('aria-valuenow'), '30');
    // A collapsible panel can shrink to its collapsed size, so that is the separator's minimum.
    assert.equal(handle.getAttribute('aria-valuemin'), '6');
    assert.equal(handle.getAttribute('aria-valuemax'), '50');
    assert.match(nav.style.flex, /^30/);
});

test('arrow keys move the handle by the keyboard step within the limits; Home and End go to the limits', async (t) => {
    const { root, data, handle, destroy } = await start();
    t.after(destroy);
    const changes = collect(root, 'rz:resizable:layout-change');
    key(handle, 'ArrowRight');
    assert.deepEqual(sizes(data), [40, 60]);
    key(handle, 'ArrowRight');
    assert.deepEqual(sizes(data), [50, 50], 'MaxSize of the first panel');
    key(handle, 'ArrowRight');
    assert.deepEqual(sizes(data), [50, 50]);
    // Home shrinks as far as possible, which for a collapsible panel is its collapsed size.
    key(handle, 'Home');
    assert.deepEqual(sizes(data), [6, 94]);
    key(handle, 'End');
    assert.deepEqual(sizes(data), [50, 50]);
    assert.equal(handle.getAttribute('aria-valuenow'), '50');
    assert.equal(changes.at(-1).id, 'group');
    assert.deepEqual(changes.at(-1).layout.map(Math.round), [50, 50]);
});

test('Enter collapses a collapsible panel and restores it', async (t) => {
    const { data, handle, nav, destroy } = await start();
    t.after(destroy);
    key(handle, 'Enter');
    assert.deepEqual(sizes(data), [6, 94]);
    assert.equal(nav.dataset.state, 'collapsed');
    key(handle, 'Enter');
    assert.deepEqual(sizes(data), [30, 70]);
    assert.equal(nav.dataset.state, 'expanded');
});

test('AutoSaveId remembers the layout and resetLayout restores the defaults', async () => {
    localStorage.clear();
    const first = await start('test-layout');
    key(first.handle, 'ArrowRight');
    first.destroy();

    const second = await start('test-layout');
    try {
        assert.deepEqual(sizes(second.data), [40, 60]);
        second.data.resetLayout();
        assert.deepEqual(sizes(second.data), [30, 70]);
    } finally {
        second.destroy();
        localStorage.clear();
    }
});
