import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, key, collect, wait } from './helpers/mountAlpine.mjs';

const { default: rzMessageScroller } = await import('../src/js/lib/components/rzMessageScroller.js');

// happy-dom has no layout engine, so the tests give the scroller a small fake one: every message is
// ROW pixels tall and stacked from the top of the content, and the viewport is VIEWPORT pixels tall.
const ROW = 100;
const VIEWPORT = 300;

function item(id, anchor = false) {
    return `<div data-slot="message-scroller-item" id="${id}" data-message-scroller-item data-message-id="${id}" data-scroll-anchor="${anchor}">${id}</div>`;
}

// Markup as RzMessageScroller renders it (MessageScrollerInfo "Basic Usage").
function html(count, { autoScroll = true } = {}) {
    const items = Array.from({ length: count }, (_, i) => item(`m${i + 1}`)).join('');
    return `<div id="scroller" data-slot="message-scroller" x-data="rzMessageScroller" data-auto-scroll="${autoScroll}" data-default-scroll-position="end" data-scroll-edge-threshold="8" data-scroll-previous-item-peek="64" data-scroll-margin="0" data-preserve-scroll-on-prepend="true" data-pending-scroll="">
        <div role="region" aria-label="Messages" tabindex="0" data-slot="message-scroller-viewport" id="viewport" data-message-scroller-viewport data-pending-scroll="">
            <div role="log" aria-relevant="additions" data-slot="message-scroller-content" id="content" data-message-scroller-content>${items}<div data-message-scroller-spacer aria-hidden="true" hidden></div></div>
        </div>
        <button type="button" id="to-end" data-slot="message-scroller-button" data-message-scroller-button data-direction="end" data-behavior="auto" data-active="false" tabindex="-1" inert>Scroll to end</button>
    </div>`;
}

function fakeLayout(host) {
    const viewport = host.querySelector('#viewport');
    const content = host.querySelector('#content');
    const spacer = content.querySelector('[data-message-scroller-spacer]');
    let scrollTop = 0;
    const spacerHeight = () => (spacer.hidden ? 0 : parseFloat(spacer.style.height) || 0);
    const rows = () => [...content.children].filter((el) => el.hasAttribute('data-message-scroller-item'));
    const height = () => rows().length * ROW + spacerHeight();
    const maxScroll = () => Math.max(0, height() - VIEWPORT);

    Object.defineProperties(viewport, {
        clientHeight: { configurable: true, get: () => VIEWPORT },
        scrollHeight: { configurable: true, get: () => Math.max(VIEWPORT, height()) },
        scrollTop: { configurable: true, get: () => scrollTop, set: (v) => { scrollTop = Math.max(0, Math.min(v, maxScroll())); } },
    });
    viewport.scrollTo = ({ top }) => {
        viewport.scrollTop = top;
        viewport.dispatchEvent(new Event('scroll'));
    };
    viewport.getBoundingClientRect = () => ({ top: 0, bottom: VIEWPORT, height: VIEWPORT });
    content.getBoundingClientRect = () => ({ top: -scrollTop, bottom: height() - scrollTop });
    Object.defineProperty(spacer, 'offsetHeight', { configurable: true, get: spacerHeight });
    // Rows added later get their geometry from their position at the time they are measured.
    const place = (el) => {
        el.getBoundingClientRect = () => ({ top: rows().indexOf(el) * ROW - scrollTop, height: ROW });
        Object.defineProperty(el, 'offsetHeight', { configurable: true, get: () => ROW });
    };
    rows().forEach(place);
    return { viewport, content, spacer, place, scrollTo: (top) => viewport.scrollTo({ top }), maxScroll };
}

async function start(count, options) {
    const mounted = await mount('rzMessageScroller', rzMessageScroller, html(count, options));
    const layout = fakeLayout(mounted.host);
    mounted.data.layout();
    await wait(20);
    return { ...mounted, ...layout, button: mounted.host.querySelector('#to-end') };
}

test('opens at the end, clears the pending flag and keeps the scroll button out of reach', async (t) => {
    const s = await start(6);
    t.after(s.destroy);
    assert.equal(s.viewport.scrollTop, s.maxScroll());
    assert.equal(s.root.hasAttribute('data-pending-scroll'), false);
    assert.equal(s.viewport.hasAttribute('data-pending-scroll'), false);
    assert.equal(s.data.canScrollStart, true);
    assert.equal(s.data.canScrollEnd, false);
    assert.equal(s.root.dataset.scrollable, 'start');
    assert.equal(s.button.inert, true);
    assert.equal(s.button.tabIndex, -1);
});

test('scrolling up stops following and reveals the button; the button returns to the end', async (t) => {
    const s = await start(6);
    t.after(s.destroy);
    const changes = collect(s.root, 'rz:message-scroller:scrollable-change');
    s.viewport.dispatchEvent(new Event('wheel'));
    s.scrollTo(50);
    assert.equal(s.data.canScrollEnd, true);
    assert.equal(s.button.dataset.active, 'true');
    assert.equal(s.button.inert, false);
    assert.equal(s.button.tabIndex, 0);
    assert.deepEqual(changes.at(-1), { id: 'scroller', start: true, end: true });

    s.button.click();
    assert.equal(s.viewport.scrollTop, s.maxScroll());
    assert.equal(s.data.canScrollEnd, false);
});

test('a scrolling key releases the reader from auto-follow', async (t) => {
    const s = await start(6);
    t.after(s.destroy);
    key(s.viewport, 'PageUp');
    s.scrollTo(0);
    const row = document.createElement('div');
    row.innerHTML = item('m7');
    const added = row.firstElementChild;
    s.place(added);
    s.content.insertBefore(added, s.spacer);
    await wait(30);
    assert.equal(s.viewport.scrollTop, 0, 'new content does not pull the reader down');
});

test('a new anchor is lined up under the top edge with a peek of the previous message', async (t) => {
    const s = await start(6);
    t.after(s.destroy);
    const row = document.createElement('div');
    row.innerHTML = item('q1', true);
    const anchor = row.firstElementChild;
    s.place(anchor);
    // Appended after the spacer, as an htmx beforeend swap would: the spacer moves back to the end.
    s.content.appendChild(anchor);
    await wait(30);
    assert.equal(s.content.lastElementChild, s.spacer);
    assert.equal(s.viewport.scrollTop, 6 * ROW - 64, 'the anchor sits 64px below the top');
    assert.equal(s.spacer.hidden, false, 'the spacer lets a short anchor reach the top');
});

test('scrollToMessage scrolls the item with that id to the top', async (t) => {
    const s = await start(6, { autoScroll: false });
    t.after(s.destroy);
    assert.equal(s.data.scrollToMessage('m2'), true);
    assert.equal(s.viewport.scrollTop, ROW);
    assert.equal(s.data.scrollToMessage('missing'), false);
});
