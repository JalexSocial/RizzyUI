/**
 * Copy button for a code block (shadcn/ui Code Block). Copies the button's `data-copy-value`, or the
 * text of the nearest code block's code: one line per `[data-slot=code-block-line]` when the code is
 * split into lines, otherwise the `<code>` element's text. After a successful copy the button gets
 * `data-copied` (which swaps the icon through CSS), its label changes to the copied label, and the
 * live region next to it announces the copy, until the feedback duration ends.
 */
export default function rzCodeBlockCopyButton() {
    let button = null;
    let timer = null;
    let destroyed = false;

    const onClick = () => { void copyText(); };

    async function copyText() {
        const text = textToCopy();
        if (!text) return;
        try {
            if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
            await navigator.clipboard.writeText(text);
        } catch (error) {
            if (fallbackCopy(text)) return succeed(text);
            button.dispatchEvent(new CustomEvent('rz:code-block:copy-failed', {
                bubbles: true,
                detail: { id: button.id || null, reason: error?.message || 'copy-failed' },
            }));
            return;
        }
        succeed(text);
    }

    function succeed(text) {
        if (destroyed) return;
        setCopied(true);
        button.dispatchEvent(new CustomEvent('rz:code-block:copy', {
            bubbles: true,
            detail: { id: button.id || null, length: text.length },
        }));
        clearTimeout(timer);
        timer = setTimeout(() => setCopied(false), Number(button.dataset.feedbackDuration) || 2000);
    }

    // For pages where the async Clipboard API is unavailable or denied (insecure origins, some frames).
    function fallbackCopy(text) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '0';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } catch {
            copied = false;
        }
        area.remove();
        button.focus({ preventScroll: true });
        return copied;
    }

    function textToCopy() {
        if (button.dataset.copyValue) return button.dataset.copyValue;
        const block = button.closest('[data-slot="code-block"]');
        const code = block?.querySelector('[data-slot="code-block-code"]');
        if (!code) return '';
        const lines = Array.from(code.querySelectorAll('[data-slot="code-block-line-content"]'))
            .filter((line) => line.closest('[data-slot="code-block-code"]') === code);
        if (lines.length) return lines.map((line) => line.textContent.replace(/\n$/, '')).join('\n');
        return code.textContent ?? '';
    }

    function setCopied(copied) {
        const status = button.nextElementSibling?.hasAttribute('data-code-block-copy-status') ? button.nextElementSibling : null;
        if (copied) {
            button.dataset.copied = '';
        } else {
            delete button.dataset.copied;
        }
        const label = copied ? button.dataset.copiedLabel : button.dataset.copyLabel;
        if (label) button.setAttribute('aria-label', label);
        if (status) status.textContent = copied ? (button.dataset.copiedLabel || '') : '';
    }

    return {
        init() {
            button = this.$el;
            button.addEventListener('click', onClick);
        },

        destroy() {
            destroyed = true;
            clearTimeout(timer);
            button?.removeEventListener('click', onClick);
        },
    };
}
