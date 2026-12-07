// Segment styles for the "Segment Styling" example on the line chart page (an external script, so it
// also runs under the docs site's Content Security Policy; SF-083).
window.myLineSegmentStyles = {
    borderColor: (ctx) => (ctx.p0.skip || ctx.p1.skip ? "var(--chart-2)" : "var(--chart-1)"),
    borderDash: (ctx) => (ctx.p0.skip || ctx.p1.skip ? [6, 6] : undefined)
};

document.addEventListener('alpine:init', () => {

    // The Alpine fundamentals examples, registered for the CSP build (inline methods are not allowed there).
    Alpine.data('fundamentalsCounter', () => ({ count: 0, increment() { this.count++; } }));
    Alpine.data('fundamentalsRefs', () => ({ updateMessage() { this.$refs.output.innerText = 'Updated Directly!'; } }));
    Alpine.data('fundamentalsSave', () => ({
        isSaved: false,
        save() { this.isSaved = true; setTimeout(() => (this.isSaved = false), 2000); },
    }));

    // The Message Scroller example: appends a question (a scroll anchor) and, a moment later, an answer,
    // cloned from <template> elements, so the page shows how the scroller follows new content.
    Alpine.data('messageScrollerDemo', () => {
        let root = null;
        let timer = null;
        return {
            count: 0,
            init() { root = this.$el; },
            send() {
                this.count++;
                this.append('[data-demo-question]');
                clearTimeout(timer);
                timer = setTimeout(() => this.append('[data-demo-answer]'), 600);
            },
            append(selector) {
                const template = root.querySelector(selector);
                const content = root.querySelector('[data-message-scroller-content]');
                if (!template || !content) return;
                const fragment = template.content.cloneNode(true);
                fragment.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
                fragment.querySelectorAll('[data-demo-count]').forEach((el) => { el.textContent = String(this.count); });
                content.insertBefore(fragment, content.querySelector('[data-message-scroller-spacer]'));
            },
            destroy() { clearTimeout(timer); },
        };
    });

    // The Questionnaire example: shows the submitted answers instead of leaving the page.
    Alpine.data('questionnaireDemo', () => ({
        summary: '',
        onSubmit(event) {
            if (event.defaultPrevented) return;
            event.preventDefault();
            const answers = new Map();
            new FormData(event.target).forEach((value, name) => {
                answers.set(name, [...(answers.get(name) ?? []), value]);
            });
            this.summary = answers.size
                ? Array.from(answers, ([name, values]) => `${name}: ${values.join(', ')}`).join(' · ')
                : 'Nothing answered.';
        },
        onReset() { this.summary = ''; },
    }));

    Alpine.data('docSearch', () => ({

        init() {
            docsearch({
                container: '#docsearch',
                appId: '4NNHPLPB1Z',
                indexName: 'RizzyUI Documentation',
                apiKey: '52ed9e7932048b8906b7babc7739551b',
                askAi: '', // TODO: Replace with your Algolia Assistant ID
            });
        }
    }));

    Alpine.data('demoTest', () => ({
        tabRef: null,
        init() {
            this.tabRef = document.getElementById("tabDemo");
        },
        handleButtonClick() {
            var data = Alpine.$data(this.tabRef); // This is how to get data for an element

            console.log(data.buttonRef);
        },
        destroy() {

        }
    }));



    Alpine.data('comboboxBasicDemo', () => ({
        selectedFruit: 'None',

        init() {
            this.selectedFruit = this.$el.dataset.initialSelected || 'None';
        },

        handleComboboxChange(event) {
            this.selectedFruit = event.detail?.text || 'None';
        }
    }));

    Alpine.data('modalPageController', () => ({
        // Dispatch function for basic modal
        showBasicModal() {
            console.log("Dispatching show-basic-modal"); // Debug log
            window.dispatchEvent(new CustomEvent('show-basic-modal'));
        },

        // Dispatch function for small modal
        showSmallModal() {
            console.log("Dispatching show-small-modal"); // Debug log
            window.dispatchEvent(new CustomEvent('show-small-modal'));
        },

        // Dispatch function for custom title modal
        showCustomTitleModal() {
            console.log("Dispatching show-custom-title-modal"); // Debug log
            window.dispatchEvent(new CustomEvent('show-custom-title-modal'));
        },

        // Dispatch function for HTMX load example modal
        showHtmxLoadModal() {
            console.log("Dispatching show-htmx-load-modal"); // Debug log
            window.dispatchEvent(new CustomEvent('show-htmx-load-modal'));
            // Note: The HTMX request itself is still handled by hx-get on the button
        },

        // Dispatch function for HTMX close example modal
        showHtmxCloseModal() {
            console.log("Dispatching show-htmx-close-modal"); // Debug log
            window.dispatchEvent(new CustomEvent('show-htmx-close-modal'));
        }
    }));    
});

(function registerToastProviderDemos() {
    if (globalThis.__rizzyDocsToastProviderDemosRegistered) {
        return;
    }

    globalThis.__rizzyDocsToastProviderDemosRegistered = true;

    function getToastRuntime() {
        const toast = globalThis.Rizzy && globalThis.Rizzy.toast;
        if (!toast) {
            console.warn('[RizzyUI Docs] Rizzy.toast is unavailable. Ensure the RizzyUI runtime and RzToastProvider are loaded.');
            return null;
        }

        return toast;
    }

    function showDefault(toast) {
        toast.show({
            title: 'Notification',
            description: 'The background check completed.',
        });
    }

    function showTitleDescription(toast) {
        toast.info('The report is being generated. You can continue working.', 'Report started');
    }

    function showSuccess(toast) {
        toast.success('Project settings saved.', 'Saved');
    }

    function showInfo(toast) {
        toast.info('Build started. You can continue working while it runs.', 'Build started');
    }

    function showWarning(toast) {
        toast.warning('Your session expires in 2 minutes.', 'Session expiring');
    }

    function showError(toast) {
        toast.error('Unable to upload image. Check the file type and try again.', 'Upload failed');
    }

    function showAction(toast) {
        toast.success('Message archived.', 'Archived', {
            action: {
                label: 'Undo',
                dismissOnClick: true,
                onClick: toastHandle => {
                    const runtime = getToastRuntime();
                    if (runtime) {
                        runtime.info('The message was restored.', 'Undo complete');
                    }

                    toastHandle.dismiss();
                },
            },
        });
    }

    function showPersistent(toast) {
        toast.info('Waiting for the background worker to respond.', 'Still working', {
            autoclose: false,
            progress: false,
        });
    }

    function showDuration(toast) {
        toast.success('Export completed and is ready to download.', 'Export ready', {
            duration: 7000,
        });
    }

    function showPosition(toast, demo) {
        if (demo === 'position-top-right') {
            toast.info('This toast appears in the top-right stack.', 'Top right', {
                position: 'top-right',
            });
            return;
        }

        if (demo === 'position-bottom-left') {
            toast.info('This toast uses the Simple Notify alias bottom left.', 'Bottom left', {
                position: 'bottom left',
            });
            return;
        }

        if (demo === 'position-center') {
            toast.info('This toast appears in the center stack.', 'Center', {
                position: 'center',
            });
            return;
        }

        toast.info('This toast uses the Simple Notify alias right y-center.', 'Right center', {
            position: 'right y-center',
        });
    }

    function runLoadingDemo(toast) {
        toast.loading('Uploading changes...', 'Syncing', {
            id: 'docs-loading-demo',
        });

        window.setTimeout(() => {
            const runtime = getToastRuntime();
            if (!runtime) {
                return;
            }

            runtime.update('docs-loading-demo', {
                status: 'success',
                title: 'Synced',
                text: 'All changes are online.',
                autoclose: true,
                duration: 3000,
                progress: true,
            });
        }, 1500);
    }

    function showDismissible(toast) {
        toast.info('This toast can be dismissed by id.', 'Tracked toast', {
            id: 'docs-dismiss-demo',
            autoclose: false,
            progress: false,
        });
    }

    function dispatchToastEvent() {
        window.dispatchEvent(new CustomEvent('rz:toast', {
            detail: {
                id: 'docs-event-demo',
                status: 'success',
                title: 'Saved',
                description: 'The event API created this toast.',
            },
        }));
    }

    function showDedupe(toast) {
        toast.show({
            dedupeKey: 'docs-storage-warning',
            status: 'warning',
            title: 'Storage warning',
            text: 'Storage is still almost full.',
            incrementCount: true,
        });
    }

    function createStack(toast) {
        for (let index = 1; index <= 7; index += 1) {
            toast.info(`Stacked notification ${index}`, 'Stack demo', {
                position: 'bottom-right',
                duration: 8000,
            });
        }
    }

    document.addEventListener('click', event => {
        const trigger = event.target.closest('[data-rz-toast-demo]');
        if (!trigger) {
            return;
        }

        const demo = trigger.dataset.rzToastDemo;
        if (!demo) {
            return;
        }

        if (demo === 'event') {
            dispatchToastEvent();
            return;
        }

        const toast = getToastRuntime();
        if (!toast) {
            return;
        }

        switch (demo) {
            case 'default':
                showDefault(toast);
                break;
            case 'title-description':
                showTitleDescription(toast);
                break;
            case 'success':
                showSuccess(toast);
                break;
            case 'info':
                showInfo(toast);
                break;
            case 'warning':
                showWarning(toast);
                break;
            case 'error':
                showError(toast);
                break;
            case 'action':
                showAction(toast);
                break;
            case 'persistent':
                showPersistent(toast);
                break;
            case 'duration':
                showDuration(toast);
                break;
            case 'position-top-right':
            case 'position-bottom-left':
            case 'position-center':
            case 'position-right-center':
                showPosition(toast, demo);
                break;
            case 'loading':
                runLoadingDemo(toast);
                break;
            case 'dismiss-show':
                showDismissible(toast);
                break;
            case 'dismiss-id':
                toast.dismiss('docs-dismiss-demo');
                break;
            case 'clear':
                toast.clear();
                break;
            case 'dedupe':
                showDedupe(toast);
                break;
            case 'stack':
                createStack(toast);
                break;
            default:
                console.warn(`[RizzyUI Docs] Unknown toast demo '${demo}'.`);
                break;
        }
    });
}());

// Sidebar: mark the link for the current page with aria-current="page" (and data-active, which
// styles it). The server sets it for the page it renders; boosted navigation swaps only #content,
// so update the sidebar after every navigation. Paths are compared without ".html" (the static
// site) and without a trailing slash.
(() => {
    const normalize = path => {
        let p = path.replace(/\.html$/i, '').replace(/\/+$/, '');
        if (p === '' || p.toLowerCase() === '/index') p = '/';
        return p.toLowerCase();
    };

    const markCurrentSidebarLink = () => {
        const current = normalize(location.pathname);
        document.querySelectorAll('[data-sidebar="menu-button"][href]').forEach(link => {
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#') || /^[a-z]+:/i.test(href)) return;
            const active = normalize(new URL(href, location.href).pathname) === current;
            link.setAttribute('data-active', active ? 'true' : 'false');
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    };

    for (const event of ['htmx:after:history:update', 'htmx:after:history:push', 'htmx:after:history:replace', 'popstate']) {
        (event === 'popstate' ? window : document).addEventListener(event, markCurrentSidebarLink);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markCurrentSidebarLink, { once: true });
    else markCurrentSidebarLink();
})();
