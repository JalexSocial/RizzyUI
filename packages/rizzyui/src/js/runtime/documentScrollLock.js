/**
 * @file Ownership of the page's scroll lock (CAC-002).
 *
 * A modal dialog stops the page behind it from scrolling by adding `overflow-hidden` to `<body>` and
 * compensating for the scrollbar with `--page-scrollbar-width`. Several dialogs can be open at once,
 * and a closed dialog can be destroyed (an htmx swap removed it) while another is open, so the lock
 * is counted per owner: the first owner saves the body's own class and property and applies the
 * lock, the last owner to release it restores what the page had before. An owner that never
 * acquired the lock releases nothing.
 *
 * Internal runtime module, not a public API. State is shared through `globalThis` because component
 * bundles may carry their own copy of this module.
 */

const state = (globalThis.__rzScrollLock ??= { owners: new Set(), saved: null });

const LOCK_CLASS = 'overflow-hidden';
const WIDTH_PROPERTY = '--page-scrollbar-width';

/**
 * Locks page scrolling on behalf of `owner`. Acquiring twice with the same owner counts once.
 * @param {object} owner Any object that identifies the instance (keep the same reference to release).
 */
export function acquireScrollLock(owner) {
    const body = globalThis.document?.body;
    if (!owner || !body || state.owners.has(owner)) return;

    if (state.owners.size === 0) {
        state.saved = {
            hadClass: body.classList.contains(LOCK_CLASS),
            width: body.style.getPropertyValue(WIDTH_PROPERTY),
        };
        const widthBefore = body.offsetWidth;
        body.classList.add(LOCK_CLASS);
        if (!state.saved.hadClass) {
            body.style.setProperty(WIDTH_PROPERTY, `${body.offsetWidth - widthBefore}px`);
        }
    }
    state.owners.add(owner);
}

/**
 * Releases `owner`'s lock. When the last owner releases, the body's class and scrollbar property go
 * back to what they were before the first owner acquired the lock. Safe to call when `owner` holds
 * no lock (a closed dialog being destroyed).
 * @param {object} owner The reference passed to {@link acquireScrollLock}.
 */
export function releaseScrollLock(owner) {
    if (!owner || !state.owners.delete(owner) || state.owners.size > 0) return;
    const body = globalThis.document?.body;
    const saved = state.saved;
    state.saved = null;
    if (!body || !saved) return;

    if (!saved.hadClass) body.classList.remove(LOCK_CLASS);
    if (saved.width) body.style.setProperty(WIDTH_PROPERTY, saved.width);
    else body.style.removeProperty(WIDTH_PROPERTY);
}

/** Whether `owner` currently holds the lock (for tests and diagnostics). */
export function holdsScrollLock(owner) {
    return state.owners.has(owner);
}
