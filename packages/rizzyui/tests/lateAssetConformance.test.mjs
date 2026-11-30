import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

if (typeof document === 'undefined') GlobalRegistrator.register({ url: 'http://localhost/' });
// The vendor globals the adapters check for once their asset has loaded.
for (const name of ['EmblaCarousel', 'Chart', 'TomSelect', 'Coloris', 'flatpickr']) window[name] ??= function () {};
window.VanillaCalendarPro ??= { Calendar: function () {} };

// Conformance (CAC-004 / CAC-012 defect class): a component that loads third-party assets must not
// set anything up when the load finishes after Alpine destroyed it. Each adapter is loaded from source
// with the asset loader replaced by a controllable stub; the test destroys the instance before the
// asset "arrives", releases it, and checks that the setup step never ran. The same instance released
// while alive must set up, so the check cannot pass vacuously.

const adapters = [
    { file: 'rzCarousel', setup: 'initializeEmbla' },
    { file: 'rzCalendar', setup: 'initCalendar' },
    { file: 'rzCombobox', setup: 'initTomSelect' },
    { file: 'rzChart', setup: 'tryInitializeChart' },
    { file: 'rzConfetti', setup: 'setup' },
    { file: 'rzHighlighter', setup: 'start' },
    { file: 'rzColorPicker', setup: 'initializeColoris', promise: true },
    { file: 'rzColorPickerProvider', setup: 'initializeColoris', promise: true },
];

async function loadFactory(file) {
    const source = await readFile(new URL(`../src/js/lib/components/${file}.js`, import.meta.url), 'utf8');
    const body = source
        .replace(/^import\s+\{\s*require\s*\}\s+from\s+'[^']+';/m, 'const require = (...args) => globalThis.__lateAssetRequire(...args);')
        .replace(/^import\s+(\w+)\s+from\s+'[^']+';/gm, 'const $1 = undefined;')
        .replace(/^import\s+\{[^}]*\}\s+from\s+'[^']+';/gm, '')
        .replace(/export default function (\w+)\(\)/, 'function $1()')
        .replace(/^export\s+/gm, '');
    const name = /function (rz\w+)\(\)\s*\{/.exec(body)[1];
    return new Function(`${body}\nreturn ${name};`)();
}

function fakeElement() {
    const dataset = { assets: '["https://cdn.example/x.js"]', config: '{}', configId: 'cfg', nonce: '' };
    return {
        dataset,
        isConnected: true,
        id: 'late',
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener() {},
        removeEventListener() {},
        getAttribute: () => null,
        hasAttribute: () => false,
        closest: () => null,
    };
}

function withStubbedLoader(promise, run) {
    let release;
    globalThis.__lateAssetRequire = (assets, callbacksOrNonce) => {
        if (promise) return new Promise(resolve => { release = resolve; });
        release = () => callbacksOrNonce.success();
        return Promise.resolve();
    };
    return run(() => release());
}

async function runAdapter({ file, setup, promise }, destroyFirst) {
    const factory = await loadFactory(file);
    const instance = factory();
    Object.assign(instance, {
        $el: fakeElement(),
        $refs: {},
        $nextTick: (fn) => fn?.(),
        $dispatch() {},
        $watch() {},
    });
    let ran = 0;
    instance[setup] = () => { ran++; };
    await withStubbedLoader(promise, async (release) => {
        const warn = console.warn; const error = console.error;
        console.warn = () => {}; console.error = () => {};
        try {
            instance.init();
            if (destroyFirst) instance.destroy?.();
            release();
            await new Promise(resolve => setTimeout(resolve, 0));
        } finally {
            console.warn = warn; console.error = error;
        }
    });
    return ran;
}

for (const adapter of adapters) {
    test(`${adapter.file}: no setup after destroy when the asset arrives late`, async () => {
        assert.equal(await runAdapter(adapter, true), 0);
    });
    test(`${adapter.file}: a live instance still sets up when the asset arrives`, async () => {
        assert.equal(await runAdapter(adapter, false), 1);
    });
}
