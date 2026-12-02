import test from 'node:test';
import assert from 'node:assert/strict';
import { installLazyEventBuffer, takeBufferedEvent, pendingComponents } from '../lazyEvents.js';

function fakeWindow(elements) {
    const listeners = {};
    const doc = {
        body: null,
        querySelectorAll: (selector) => selector === '[data-event-trigger-name]' ? elements.filter(e => e.dataset.eventTriggerName) : elements,
    };
    return {
        document: doc,
        listeners,
        addEventListener: (type, fn) => { listeners[type] = fn; },
        removeEventListener: (type) => { delete listeners[type]; },
    };
}

test('an open event sent before the dialog started is kept and replayed once', () => {
    const dialog = { dataset: { eventTriggerName: 'app:open' } };
    const win = fakeWindow([dialog]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:open']({ detail: { id: 1 } });
    assert.deepEqual(takeBufferedEvent('app:open'), { detail: { id: 1 } });
    assert.equal(takeBufferedEvent('app:open'), null);
    uninstall();
});

test('an event a started dialog handled is not buffered', () => {
    const dialog = { dataset: { eventTriggerName: 'app:open' }, _x_dataStack: [{}] };
    const win = fakeWindow([dialog]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:open']({ detail: null });
    assert.equal(takeBufferedEvent('app:open'), null);
    uninstall();
});

test('pending components are eager x-data elements that have not started', () => {
    const started = { closest: () => null, getAttribute: () => null, _x_dataStack: [{}] };
    const waiting = { closest: () => null, getAttribute: () => null };
    const deferred = { closest: () => null, getAttribute: (name) => (name === 'x-load' ? 'visible' : null) };
    const doc = { querySelectorAll: () => [started, waiting, deferred] };
    assert.deepEqual(pendingComponents(doc), [waiting]);
});

// CAC-007: targeted replay (owner decision CAC-D3).
function sheet(id, { started = false } = {}) {
    const el = { id, dataset: { eventTriggerName: 'app:sheet' } };
    if (started) { el._x_dataStack = [{}]; el.__rzFiltersEventsById = true; }
    return el;
}

test('a targeted event for a deferred sheet is kept although a started sibling shares the name', () => {
    const a = sheet('a', { started: true });
    const b = sheet('b');
    const win = fakeWindow([a, b]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:sheet']({ detail: { id: 'b' } });
    // The started sibling does not take it; b does, once.
    assert.equal(takeBufferedEvent('app:sheet', { element: a, ids: ['a'], filtersById: true }), null);
    assert.deepEqual(takeBufferedEvent('app:sheet', { element: b, ids: ['b'], filtersById: true }), { detail: { id: 'b' } });
    assert.equal(takeBufferedEvent('app:sheet', { element: b, ids: ['b'], filtersById: true }), null);
    uninstall();
});

test('a targeted event the started target handled live is not kept', () => {
    const a = sheet('a', { started: true });
    const win = fakeWindow([a]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:sheet']({ detail: { id: 'a' } });
    assert.equal(takeBufferedEvent('app:sheet', { element: a, ids: ['a'], filtersById: true }), null);
    uninstall();
});

test('the latest event wins per name and target; targets stay separate', () => {
    const b = sheet('b');
    const c = sheet('c');
    const win = fakeWindow([b, c]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:sheet']({ detail: { id: 'b', n: 1 } });
    win.listeners['app:sheet']({ detail: { id: 'c', n: 2 } });
    win.listeners['app:sheet']({ detail: { id: 'b', n: 3 } });
    assert.deepEqual(takeBufferedEvent('app:sheet', { element: b, ids: ['b'] }), { detail: { id: 'b', n: 3 } });
    assert.deepEqual(takeBufferedEvent('app:sheet', { element: c, ids: ['c'] }), { detail: { id: 'c', n: 2 } });
    uninstall();
});

test('an entry bound to a removed element is not replayed to a new element with the same id', () => {
    const original = sheet('b');
    const win = fakeWindow([original]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:sheet']({ detail: { id: 'b' } });
    const replacement = sheet('b');
    assert.equal(takeBufferedEvent('app:sheet', { element: replacement, ids: ['b'] }), null);
    uninstall();
});

test('a targeted event sent before its component is on the page replays to the first one that starts with that id', () => {
    // Another instance makes the name known; the target b is not in the page when the event is sent.
    const other = sheet('x');
    const elements = [other];
    const win = fakeWindow(elements);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:sheet']({ detail: { id: 'b' } });
    const arrived = sheet('b');
    elements.push(arrived);
    assert.equal(takeBufferedEvent('app:sheet', { element: other, ids: ['x'] }), null);
    assert.deepEqual(takeBufferedEvent('app:sheet', { element: arrived, ids: ['b'] }), { detail: { id: 'b' } });
    uninstall();
});

test('entries expire after the replay window', (t) => {
    const b = sheet('b');
    const win = fakeWindow([b]);
    const uninstall = installLazyEventBuffer(win);
    const realNow = Date.now;
    try {
        win.listeners['app:sheet']({ detail: { id: 'b' } });
        win.listeners['app:sheet']({ detail: null });
        Date.now = () => realNow() + 10001;
        assert.equal(takeBufferedEvent('app:sheet', { element: b, ids: ['b'] }), null);
    } finally {
        Date.now = realNow;
        uninstall();
    }
});

test('a dialog (no id filtering) replays an event targeted elsewhere but leaves it for its target', () => {
    const dialog = { id: 'd', dataset: { eventTriggerName: 'app:sheet', modalId: 'd' } };
    const b = sheet('b');
    const win = fakeWindow([dialog, b]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:sheet']({ detail: { id: 'b' } });
    assert.deepEqual(takeBufferedEvent('app:sheet', { element: dialog, ids: ['d'], filtersById: false }), { detail: { id: 'b' } });
    assert.deepEqual(takeBufferedEvent('app:sheet', { element: b, ids: ['b'] }), { detail: { id: 'b' } });
    uninstall();
});

test('an untargeted early event keeps SF-039 semantics: replayed once, by the first to start', () => {
    const b = sheet('b');
    const c = sheet('c');
    const win = fakeWindow([b, c]);
    const uninstall = installLazyEventBuffer(win);
    win.listeners['app:sheet']({ detail: null });
    assert.deepEqual(takeBufferedEvent('app:sheet', { element: b, ids: ['b'] }), { detail: null });
    assert.equal(takeBufferedEvent('app:sheet', { element: c, ids: ['c'] }), null);
    uninstall();
});
