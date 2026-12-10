
// --------------------------------------------------------------------------------
// window.Alpine.js component: rzEmbeddedPreview
// Manages an iframe preview and keeps its height matched to the content's height.
// It also passes dark mode settings to the iframe via postMessage.
// --------------------------------------------------------------------------------
export default function rzEmbeddedPreview() {
    return {
            // Every field is declared here: Alpine writes a field the data does not declare to the
            // outermost enclosing x-data scope, so previews on one page would share it, and each
            // observer would resize only the preview that initialized last.
            iframe: null,
            onDarkModeToggle: null,
            onLoad: null,
            scheduleResize: null,
            resizeObserver: null,
            contentObserver: null,
            retryTimer: null,
            growStreak: 0,
            /**
             * Executes the `init` operation.
             * @returns {any} Returns the result of `init` when applicable.
             */
            init() {
                try {
                    const iframe = this.$refs.iframe;
                    this.iframe = iframe;
                    if (!iframe) return;
                    this.scheduleResize = this.debounce(() => this.resizeIframe(iframe), 50);

                    // The srcdoc page replaces the iframe's blank document when it loads, so watch the
                    // new document then. It may already have loaded before Alpine reached this component.
                    this.onLoad = () => this.watchContent();
                    iframe.addEventListener?.('load', this.onLoad);
                    this.watchContent();

                    // A change in the iframe's width reflows the content.
                    this.resizeObserver = new ResizeObserver(() => this.scheduleResize());
                    this.resizeObserver.observe(iframe);

                    this.onDarkModeToggle = (event) => {
                        iframe.contentWindow?.postMessage(event.detail, '*');
                    };
                    window.addEventListener('darkModeToggle', this.onDarkModeToggle);
                } catch (error) {
                    console.error('Cannot access iframe content');
                }
            },
            // Resizes now, then follows the content's body: stylesheets, fonts and images that load
            // later, and Alpine revealing content, all change its height after the first measurement.
            watchContent() {
                const iframe = this.iframe;
                this.contentObserver?.disconnect();
                this.contentObserver = null;
                this.resizeIframe(iframe);
                const body = iframe?.contentDocument?.body;
                if (!body) return;
                const Observer = iframe.contentWindow?.ResizeObserver ?? ResizeObserver;
                this.contentObserver = new Observer(() => this.scheduleResize());
                this.contentObserver.observe(body);
            },
            // Sets the iframe's height to its content's height, plus a little room below.
            resizeIframe(iframe) {
                if (iframe) {
                    try {
                        const iframeDocument = iframe.contentDocument || iframe.contentWindow?.document;
                        if (iframeDocument) {
                            const iframeBody = iframeDocument.body;
                            if (!iframeBody) {
                                // One pending retry. This used to start a new setInterval on every
                                // attempt, and none were ever cleared (RZUI-029).
                                if (!this.retryTimer) {
                                    this.retryTimer = setTimeout(() => {
                                        this.retryTimer = null;
                                        this.resizeIframe(iframe);
                                    }, 150);
                                }
                            } else {
                                const content = iframeBody.scrollHeight;
                                const newHeight = content + 15;
                                // The height the iframe is heading to; it animates there (transition-all).
                                const current = parseFloat(iframe.style.height) || iframe.clientHeight || 0;
                                if (Math.abs(newHeight - current) < 1) return;
                                // Content sized to the iframe's viewport (h-screen, 100vh) is exactly as tall
                                // as the iframe and grows each time the iframe does; stop after a few rounds
                                // instead of growing forever. Content that grows on its own is left alone.
                                const fillsViewport = Math.abs(content - (iframe.clientHeight || current)) <= 1;
                                if (newHeight > current && current > 0 && fillsViewport) {
                                    this.growStreak = (this.growStreak || 0) + 1;
                                    if (this.growStreak > 5) return;
                                } else {
                                    this.growStreak = 0;
                                }
                                iframe.style.height = newHeight + 'px';
                            }
                        }
                    } catch (error) {
                        console.error('Error resizing iframe:', error);
                    }
                }
            },
            // Debounce helper to limit function calls
            debounce(func, timeout = 300) {
                let timer;
                return (...args) => {
                    clearTimeout(timer);
                    timer = setTimeout(() => {
                        func.apply(this, args);
                    }, timeout);
                };
            },
            /**
             * Executes the `destroy` operation.
             * @returns {any} Returns the result of `destroy` when applicable.
             */
            destroy() {
                window.removeEventListener('darkModeToggle', this.onDarkModeToggle);
                this.iframe?.removeEventListener?.('load', this.onLoad);
                this.resizeObserver?.disconnect();
                this.resizeObserver = null;
                this.contentObserver?.disconnect();
                this.contentObserver = null;
                clearTimeout(this.retryTimer);
                this.retryTimer = null;
            }
    };
}
