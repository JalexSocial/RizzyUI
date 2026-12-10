import assert from 'node:assert/strict';
import test from 'node:test';
import rzAlert from '../rzAlert.js';

function withGlobals(globals, run) {
    const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]));
    Object.assign(globalThis, globals);
    try {
        return run();
    } finally {
        Object.assign(globalThis, previous);
    }
}

test('rzAlert starts open and visible', () => {
    const component = rzAlert();
    assert.equal(component.showAlert, true);
    assert.equal(component.dataState, 'open');
    assert.equal(component.dismissed, false);
});

test('rzAlert dismiss fades out, then hides, without moving focus', () => {
    const focusedElement = { focusCalls: 0, focus() { this.focusCalls += 1; } };
    let pending;
    let delay;

    withGlobals({
        window: { matchMedia: () => ({ matches: false }) },
        document: { activeElement: focusedElement },
        setTimeout: (callback, timeout) => { pending = callback; delay = timeout; return 1; },
    }, () => {
        const component = rzAlert();
        component.dismiss();

        assert.equal(component.showAlert, false);
        assert.equal(component.dataState, 'closed');
        assert.equal(component.dismissed, false, 'still shown while it fades');
        assert.equal(delay, 100);

        pending();
        assert.equal(component.dismissed, true);
        assert.equal(globalThis.document.activeElement, focusedElement);
        assert.equal(focusedElement.focusCalls, 0);
    });
});

test('rzAlert dismiss hides at once when the user prefers reduced motion', () => {
    withGlobals({
        window: { matchMedia: query => ({ matches: query === '(prefers-reduced-motion: reduce)' }) },
        setTimeout: () => { throw new Error('no fade with reduced motion'); },
    }, () => {
        const component = rzAlert();
        component.dismiss();
        assert.equal(component.dismissed, true);
        assert.equal(component.dataState, 'closed');
    });
});

test('rzAlert destroy cancels a pending hide', () => {
    let cleared = null;
    withGlobals({
        window: { matchMedia: () => ({ matches: false }) },
        setTimeout: () => 42,
        clearTimeout: id => { cleared = id; },
    }, () => {
        const component = rzAlert();
        component.dismiss();
        component.destroy();
        assert.equal(cleared, 42);
    });
});
