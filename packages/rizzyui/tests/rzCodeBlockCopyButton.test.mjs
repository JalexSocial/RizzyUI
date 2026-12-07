import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, collect, wait } from './helpers/mountAlpine.mjs';

const { default: rzCodeBlockCopyButton } = await import('../src/js/lib/components/rzCodeBlockCopyButton.js');

// Markup as RzCodeBlock renders it (CodeBlockInfo "Diffs and Highlights", trimmed).
function html(value = '') {
    const copyValue = value ? ` data-copy-value="${value}"` : '';
    return `<div data-slot="code-block">
        <div data-slot="code-block-header"><div data-slot="code-block-actions">
            <button type="button" data-slot="code-block-copy-button" id="copy" aria-label="Copy" x-data="rzCodeBlockCopyButton" data-copy-label="Copy" data-copied-label="Copied" data-feedback-duration="40"${copyValue}>Copy</button><span data-slot="code-block-copy-status" data-code-block-copy-status aria-live="polite"></span>
        </div></div>
        <pre data-slot="code-block-content" tabindex="0"><code data-slot="code-block-code"><span data-slot="code-block-line" data-line="1"><span data-slot="code-block-line-content">{</span></span><span data-slot="code-block-line" data-line="2"><span data-slot="code-block-line-content">  "Theme": "arcadia"</span></span><span data-slot="code-block-line" data-line="3"><span data-slot="code-block-line-content">}</span></span></code></pre>
    </div>`;
}

function stubClipboard(writeText) {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
}

test('copies the lines, announces the copy, swaps the label and then resets', async (t) => {
    const written = [];
    stubClipboard(async (text) => { written.push(text); });
    const { root, destroy } = await mount('rzCodeBlockCopyButton', rzCodeBlockCopyButton, html());
    t.after(destroy);
    const copies = collect(root, 'rz:code-block:copy');
    const status = root.nextElementSibling;

    root.click();
    await wait(5);
    assert.deepEqual(written, ['{\n  "Theme": "arcadia"\n}']);
    assert.ok(root.hasAttribute('data-copied'));
    assert.equal(root.getAttribute('aria-label'), 'Copied');
    assert.equal(status.textContent, 'Copied');
    assert.deepEqual(copies, [{ id: 'copy', length: written[0].length }]);

    await wait(60);
    assert.equal(root.hasAttribute('data-copied'), false);
    assert.equal(root.getAttribute('aria-label'), 'Copy');
    assert.equal(status.textContent, '', 'the live region says nothing outside a copy');
});

test('Value overrides the copied text', async (t) => {
    const written = [];
    stubClipboard(async (text) => { written.push(text); });
    const { root, destroy } = await mount('rzCodeBlockCopyButton', rzCodeBlockCopyButton, html('npm install'));
    t.after(destroy);
    root.click();
    await wait(5);
    assert.deepEqual(written, ['npm install']);
});

test('reports copy-failed when neither the Clipboard API nor the fallback can copy', async (t) => {
    stubClipboard(async () => { throw new Error('denied'); });
    const execCommand = document.execCommand;
    document.execCommand = () => false;
    const { root, destroy } = await mount('rzCodeBlockCopyButton', rzCodeBlockCopyButton, html());
    t.after(() => { destroy(); document.execCommand = execCommand; });
    const failures = collect(root, 'rz:code-block:copy-failed');
    root.click();
    await wait(5);
    assert.deepEqual(failures, [{ id: 'copy', reason: 'denied' }]);
    assert.equal(root.hasAttribute('data-copied'), false);
});

test('falls back to a selected textarea when the Clipboard API is denied, and keeps focus on the button', async (t) => {
    stubClipboard(async () => { throw new Error('denied'); });
    const execCommand = document.execCommand;
    let copied = null;
    document.execCommand = (command) => {
        copied = command === 'copy' ? document.querySelector('textarea')?.value : null;
        return true;
    };
    const { root, destroy } = await mount('rzCodeBlockCopyButton', rzCodeBlockCopyButton, html('dotnet build'));
    t.after(() => { destroy(); document.execCommand = execCommand; });
    root.focus();
    root.click();
    await wait(5);
    assert.equal(copied, 'dotnet build');
    assert.ok(root.hasAttribute('data-copied'));
    assert.equal(document.querySelector('textarea'), null, 'the helper textarea is removed');
    assert.equal(document.activeElement?.id, 'copy');
});
