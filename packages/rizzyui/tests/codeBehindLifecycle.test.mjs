import test from 'node:test';
import assert from 'node:assert/strict';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

// CAC-003: a code-behind module's ready() must never run after its component was destroyed,
// whether destruction happens while an async init() is pending or while ready() is still waiting
// for eager children. A replacement with the same id gets exactly one ready() of its own.

if (typeof document === 'undefined') GlobalRegistrator.register({ url: 'http://localhost/' });

const { Alpine, mountCodeBehind } = await import('../testing/index.js');
const { withCodeBehindLifecycle } = await import('../src/js/lib/codeBehindLifecycle.js');

// Ensure Alpine is started by the helper (registers $props, starts Alpine once).
await mountCodeBehind(() => ({}));

let counter = 0;

/** Mounts without waiting for ready(), so a test can destroy the component while it is pending. */
function mountPending(factory, { html = '', id, label } = {}) {
    const name = `cbLifecycle${++counter}`;
    Alpine.data(name, withCodeBehindLifecycle(factory, name));
    const root = document.createElement('div');
    root.setAttribute('x-data', name);
    root.setAttribute('data-rz-props', '{}');
    if (id) root.id = id;
    if (label) root.dataset.label = label;
    root.innerHTML = html;
    document.body.appendChild(root);
    Alpine.initTree(root);
    return {
        root,
        destroy() {
            Alpine.destroyTree(root);
            root.remove();
        },
    };
}

function deferred() {
    let resolve, reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
}

const tick = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

test('destroyed while async init() is pending: ready() never runs, destroy() still does', async () => {
    const gate = deferred();
    const calls = [];
    const { root, destroy } = mountPending(() => ({
        async init() { calls.push('init'); await gate.promise; calls.push('init done'); },
        ready() { calls.push('ready'); },
        destroy() { calls.push('destroy'); },
    }));
    const settled = root._rz_ready;
    assert.ok(settled, '_rz_ready is published while init is pending');

    destroy();
    gate.resolve();
    await settled; // still settles, without calling ready()
    await tick(40);

    assert.deepEqual(calls, ['init', 'destroy', 'init done']);
});

test('destroyed while waiting for an eager child: polling stops and ready() never runs', async () => {
    const calls = [];
    const warn = console.warn;
    const warnings = [];
    console.warn = (...args) => warnings.push(args);
    try {
        const { root, destroy } = mountPending(() => ({
            ready() { calls.push('ready'); },
        }), { html: '<div x-load="eager"></div>' });
        const settled = root._rz_ready;
        await tick(40);
        assert.deepEqual(calls, []);

        const child = root.querySelector('[x-load]');
        destroy();
        const destroyedAt = Date.now();
        // Settles promptly rather than polling until the 3 second timeout.
        await settled;
        assert.ok(Date.now() - destroyedAt < 500, 'stops polling once the owner is destroyed');

        child._x_async = 'loaded';
        await tick(40);
        assert.deepEqual(calls, []);
        assert.equal(warnings.length, 0, 'no child-timeout warning for a destroyed component');
    } finally {
        console.warn = warn;
    }
});

test('a replacement with the same id runs its own ready() exactly once, the removed one none', async () => {
    const gate = deferred();
    const readyFor = [];
    const factory = () => ({
        label: '',
        async init() { this.label = this.$el.dataset.label; await gate.promise; },
        ready() { readyFor.push(this.label); },
    });

    const first = mountPending(factory, { id: 'reused-module', label: 'first' });
    first.destroy();

    const name = `cbLifecycle${++counter}`;
    Alpine.data(name, withCodeBehindLifecycle(factory, name));
    const replacement = document.createElement('div');
    replacement.id = 'reused-module';
    replacement.dataset.label = 'replacement';
    replacement.setAttribute('x-data', name);
    document.body.appendChild(replacement);
    Alpine.initTree(replacement);

    gate.resolve();
    await replacement._rz_ready;
    await first.root._rz_ready;
    await tick(20);

    assert.deepEqual(readyFor, ['replacement']);
    Alpine.destroyTree(replacement);
    replacement.remove();
});

test('a rejected init() still reports the failure and never calls ready()', async () => {
    // Called directly (as Alpine would) so Alpine's own async error reporting stays out of the test.
    const errors = [];
    const error = console.error;
    console.error = (...args) => errors.push(args);
    try {
        let readyCalls = 0;
        const data = withCodeBehindLifecycle(() => ({
            async init() { throw new Error('boom'); },
            ready() { readyCalls++; },
        }), 'rejecting')();
        const root = document.createElement('div');
        data.$el = root;
        await assert.rejects(data.init(), /boom/);
        await root._rz_ready.catch(() => {});
        await tick(10);
        assert.equal(readyCalls, 0);
        assert.ok(errors.some(args => String(args[0]).includes('ready() failed')), 'failure is reported');
    } finally {
        console.error = error;
    }
});

test('a live component without destroy() keeps running ready() once (no behavior change)', async () => {
    let readyCalls = 0;
    const { data, destroy } = await mountCodeBehind(() => ({
        ready() { readyCalls++; },
    }));
    assert.equal(readyCalls, 1);
    assert.equal(typeof data.ready, 'function');
    destroy();
});
