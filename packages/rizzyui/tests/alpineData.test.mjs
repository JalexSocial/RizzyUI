import test from 'node:test';
import assert from 'node:assert/strict';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

// CAC-011: Rizzy.$data must return the intended component's data or undefined, never an ancestor's.

if (typeof document === 'undefined') GlobalRegistrator.register({ url: 'http://localhost/' });

const { Alpine, mountCodeBehind } = await import('../testing/index.js');
const { default: $data, waitForRoot } = await import('../src/js/lib/alpineData.js');

await mountCodeBehind(() => ({})); // starts Alpine once

function quiet(fn) {
    const warn = console.warn;
    console.warn = () => {};
    try { return fn(); } finally { console.warn = warn; }
}

test('the wrapper element of a component whose root is an inner element returns that component, not the parent', async () => {
    Alpine.data('cac011Inner', () => ({ kind: 'inner' }));
    const { root } = await mountCodeBehind(() => ({ kind: 'parent' }), {
        html: '<div id="wrapped-tabs"><div x-data="cac011Inner" data-alpine-root="wrapped-tabs" class="contents"></div></div>',
    });
    await Alpine.nextTick();
    assert.equal($data(root.querySelector('#wrapped-tabs')).kind, 'inner');
    assert.equal($data('wrapped-tabs').kind, 'inner');
});

test('an element inside a component that has not started returns undefined, not the parent', async () => {
    const { root } = await mountCodeBehind(() => ({ kind: 'parent' }), {
        html: '<div id="pending-wrap"><div x-data="cac011NotLoaded" data-alpine-root="pending-wrap" x-ignore><button id="pending-button">x</button></div></div>',
    });
    assert.equal(quiet(() => $data(root.querySelector('#pending-button'))), undefined);
    assert.equal(quiet(() => $data(root.querySelector('#pending-wrap'))), undefined);
});

test('waitForRoot waits for a root that has not started instead of resolving with the parent data', async () => {
    const { root } = await mountCodeBehind(() => ({ kind: 'parent' }), {
        html: '<div x-data="cac011Late" data-alpine-root="late-root" x-ignore></div>',
    });
    const result = await waitForRoot('late-root', { timeout: 120, interval: 20 });
    assert.equal(result, null);
    root.remove();
});

test('ordinary lookups keep working: a started root by element or id, and a plain element inside it', async () => {
    Alpine.data('cac011Plain', () => ({ kind: 'plain' }));
    const host = document.createElement('div');
    host.innerHTML = '<div id="plain-root" x-data="cac011Plain" data-alpine-root="plain-root"><span id="plain-child"></span></div>';
    document.body.appendChild(host);
    Alpine.initTree(host);
    await Alpine.nextTick();
    assert.equal($data('plain-root').kind, 'plain');
    assert.equal($data(document.getElementById('plain-root')).kind, 'plain');
    assert.equal($data(document.getElementById('plain-child')).kind, 'plain');
    assert.equal((await waitForRoot('plain-root', { timeout: 200 })).id, 'plain-root');
    host.remove();
});
