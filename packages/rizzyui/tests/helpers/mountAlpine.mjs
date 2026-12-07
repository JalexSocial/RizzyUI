// Mounts server-rendered component markup with the real Alpine and a component's real factory under
// happy-dom, so the tests exercise the same DOM contract the Razor components render.
import { GlobalRegistrator } from '@happy-dom/global-registrator';

if (typeof document === 'undefined') GlobalRegistrator.register({ url: 'http://localhost/' });

const { Alpine } = await import('../../testing/index.js');

let started = false;
const registered = new Set();

export { Alpine };

export const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

export function key(target, name, init = {}) {
    const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
}

export function collect(target, type) {
    const events = [];
    target.addEventListener(type, (event) => events.push(event.detail));
    return events;
}

/**
 * Mounts `html` in a new host element after registering `factory` as `name`.
 * @returns {Promise<{ host: HTMLElement, root: HTMLElement, data: any, destroy: () => void }>}
 */
export async function mount(name, factory, html) {
    if (!started) {
        window.Alpine = Alpine;
        window.Rizzy = window.Rizzy || {};
        Alpine.start();
        started = true;
    }
    if (!registered.has(name)) {
        Alpine.data(name, factory);
        registered.add(name);
    }
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.appendChild(host);
    Alpine.initTree(host);
    await Alpine.nextTick();
    const root = host.querySelector(`[x-data="${name}"]`);
    return {
        host,
        root,
        data: Alpine.$data(root),
        destroy() {
            Alpine.destroyTree(host);
            host.remove();
        },
    };
}
