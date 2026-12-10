// --------------------------------------------------------------------------------
// window.Alpine.js component: rzAlert
// Dismisses an alert: it fades out (data-state="closed") and is then hidden. The alert does not use x-show, so an
// application can show and hide it with its own x-show and x-transition.
// --------------------------------------------------------------------------------
const fadeOutMs = 100;

export default function rzAlert() {
    return {
        showAlert: true,
        dataState: 'open',
        dismissed: false,
        _timer: null,

        /**
         * Dismisses the alert: fades it out, then hides it. Focus does not move.
         */
        dismiss() {
            if (!this.showAlert) return;
            this.showAlert = false;
            this.dataState = 'closed';
            const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            if (reduceMotion) {
                this.dismissed = true;
                return;
            }
            this._timer = setTimeout(() => {
                this._timer = null;
                this.dismissed = true;
            }, fadeOutMs);
        },

        destroy() {
            if (this._timer) clearTimeout(this._timer);
            this._timer = null;
        },
    };
}
