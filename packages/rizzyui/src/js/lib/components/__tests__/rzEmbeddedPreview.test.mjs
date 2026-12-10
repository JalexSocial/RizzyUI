import { test } from 'node:test';
import assert from 'node:assert/strict';
import rzEmbeddedPreview from '../rzEmbeddedPreview.js';

// The preview's height must follow its content after the first measurement: stylesheets, fonts and
// Alpine change the content's height later, and the docs examples were cut off when it did not.

function setup() {
  const observers = [];
  class Observer {
    constructor(callback) { this.callback = callback; this.targets = []; this.disconnected = false; observers.push(this); }
    observe(target) { this.targets.push(target); }
    disconnect() { this.disconnected = true; }
  }
  const listeners = {};
  const body = { scrollHeight: 100 };
  const iframe = {
    style: {},
    get clientHeight() { return parseFloat(this.style.height) || 150; },
    contentDocument: { body },
    contentWindow: { ResizeObserver: Observer },
    addEventListener(type, handler) { listeners[type] = handler; },
    removeEventListener(type) { delete listeners[type]; },
  };
  const previous = { ResizeObserver: globalThis.ResizeObserver, window: globalThis.window };
  globalThis.ResizeObserver = Observer;
  globalThis.window = { addEventListener() {}, removeEventListener() {} };
  const component = rzEmbeddedPreview();
  component.$refs = { iframe };
  const restore = () => { globalThis.ResizeObserver = previous.ResizeObserver; globalThis.window = previous.window; };
  return { component, iframe, body, observers, listeners, restore };
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

test('rzEmbeddedPreview follows the content as it grows after the first measurement', async () => {
  const { component, iframe, body, observers, restore } = setup();
  try {
    component.init();
    assert.equal(iframe.style.height, '115px');

    const contentObserver = observers.find(o => o.targets.includes(body));
    assert.ok(contentObserver, 'the content body is observed');

    body.scrollHeight = 400;
    contentObserver.callback();
    await wait(80);
    assert.equal(iframe.style.height, '415px');

    component.destroy();
    assert.ok(observers.every(o => o.disconnected));
  } finally {
    restore();
  }
});

test('rzEmbeddedPreview watches the new document when the srcdoc page loads', () => {
  const { component, iframe, observers, listeners, restore } = setup();
  try {
    component.init();
    const loaded = { scrollHeight: 300 };
    iframe.contentDocument = { body: loaded };
    listeners.load();
    assert.equal(iframe.style.height, '315px');
    assert.ok(observers.some(o => o.targets.includes(loaded) && !o.disconnected));
    component.destroy();
    assert.equal(listeners.load, undefined);
  } finally {
    restore();
  }
});

test('rzEmbeddedPreview keeps following content that grows in many steps', () => {
  const { component, iframe, body, restore } = setup();
  try {
    component.init();
    // A calendar, for one, renders in several passes, each taller than the iframe.
    for (let height = 200; height <= 1200; height += 100) {
      body.scrollHeight = height;
      component.resizeIframe(iframe);
    }
    assert.equal(iframe.style.height, '1215px');
    component.destroy();
  } finally {
    restore();
  }
});

test('rzEmbeddedPreview stops growing content that sizes itself to the iframe', async () => {
  const { component, iframe, body, observers, restore } = setup();
  try {
    // Content as tall as the iframe's viewport, which is what h-screen gives.
    Object.defineProperty(body, 'scrollHeight', { get: () => iframe.clientHeight });
    component.init();
    const observer = observers.find(o => o.targets.includes(iframe));
    for (let i = 0; i < 20; i++) component.resizeIframe(iframe);
    assert.ok(parseFloat(iframe.style.height) <= 150 + 15 * 6, iframe.style.height);
    component.destroy();
    assert.ok(observer.disconnected);
  } finally {
    restore();
  }
});
