import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, wait } from './helpers/mountAlpine.mjs';

const { default: rzAlert } = await import('../src/js/lib/components/rzAlert.js');

// Markup as RzAlert renders it with Dismissable, inside an application scope that shows it with its own x-show.
// The server-rendered data-state="open" is left out: under happy-dom, the binding does not replace it.
const markup = `
<div x-data="{ visible: true }">
  <div id="flash" role="alert" data-slot="alert" x-show="visible" x-data="rzAlert"
       x-bind:data-state="dataState" x-bind:hidden="dismissed" data-alpine-root="flash">
    Saved
    <button type="button" data-slot="alert-close-button" x-on:click="dismiss">Close</button>
  </div>
</div>`;

test('dismiss fades the alert out, then hides it, without moving focus', async () => {
    const m = await mount('rzAlert', rzAlert, markup);
    const alert = document.getElementById('flash');
    const close = alert.querySelector('button');
    close.focus();

    close.click();
    await wait(0);
    assert.equal(alert.getAttribute('data-state'), 'closed');
    assert.equal(alert.hasAttribute('hidden'), false, 'still visible while it fades');

    await wait(150);
    assert.equal(alert.hasAttribute('hidden'), true);
    assert.equal(document.activeElement, close);
    m.destroy?.();
});

test("the application's x-show still shows and hides the alert", async () => {
    const m = await mount('rzAlert', rzAlert, markup);
    const alert = document.getElementById('flash');
    const scope = window.Alpine.$data(alert.parentElement);

    scope.visible = false;
    await wait(0);
    assert.equal(alert.style.display, 'none');
    scope.visible = true;
    await wait(0);
    assert.notEqual(alert.style.display, 'none');
    assert.equal(alert.hasAttribute('hidden'), false);
    m.destroy?.();
});
