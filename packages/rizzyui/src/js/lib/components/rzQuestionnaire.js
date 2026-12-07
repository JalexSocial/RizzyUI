const TEXT_TYPES = new Set(['text', 'email', 'number', 'password', 'search', 'tel', 'url', 'date', 'datetime-local', 'month', 'time', 'week']);

/**
 * Questionnaire (shadcn/ui Questionnaire, @shadcn/react/questionnaire). A native form that shows one
 * question (fieldset) at a time. Next validates the current question and moves on; Previous moves back;
 * Skip passes over an optional question (its answer is left out of the submission); Submit validates
 * every question and, when one is unanswered, jumps back to it instead of submitting. The form submits
 * natively (or through htmx), so the server reads the answers by question name.
 *
 * Keyboard: Ctrl/Cmd+Enter continues (or submits on the last question); ArrowUp/ArrowDown move between
 * answers; ArrowLeft goes back and ArrowRight goes forward once the question is answered (not while
 * typing in a field); Enter on a chosen answer continues; letter or number shortcuts pick an answer.
 */
export default function rzQuestionnaire() {
    let form = null;
    let items = [];
    let active = 0;
    let listeners = [];
    const skipped = new Set();
    const attempted = new Set();
    const statuses = new Map();

    const listen = (target, type, handler, options) => {
        target.addEventListener(type, handler, options);
        listeners.push(() => target.removeEventListener(type, handler, options));
    };
    const owned = (el) => el.closest('[x-data="rzQuestionnaire"]') === form;
    const isTextField = (el) => (el?.tagName === 'INPUT' && TEXT_TYPES.has(el.type)) || el?.tagName === 'TEXTAREA' || el?.tagName === 'SELECT';

    return {
        /** The name of the question on screen (read-only). */
        currentItem: null,

        init() {
            form = this.$el;
            items = Array.from(form.querySelectorAll('[data-questionnaire-item]'))
                .filter((item) => owned(item) && !item.hasAttribute('data-disabled'));
            const initial = items.findIndex((item) => item.hasAttribute('data-active'));
            active = initial >= 0 ? initial : 0;
            items.forEach((item) => statuses.set(item, this.computeStatus(item)));

            listen(form, 'click', (event) => this.onClick(event));
            listen(form, 'change', (event) => this.onAnswer(event));
            listen(form, 'input', (event) => this.onAnswer(event));
            listen(form, 'keydown', (event) => this.onKeyDown(event));
            listen(form, 'submit', (event) => this.onSubmit(event));
            listen(form, 'reset', (event) => this.onReset(event));

            this.render();
        },

        destroy() {
            listeners.forEach((remove) => remove());
            listeners = [];
        },

        /** Validates the current question and moves to the next one, or submits on the last. */
        next() {
            const item = items[active];
            if (!item) return;
            if (!this.isValid(item)) {
                attempted.add(item);
                this.render();
                this.focusAnswer(item);
                return;
            }
            if (active >= items.length - 1) {
                form.requestSubmit(this.submitButton() ?? undefined);
                return;
            }
            this.goTo(active + 1);
        },

        /** Moves to the previous question without validating. */
        previous() {
            if (active > 0) this.goTo(active - 1);
        },

        /** Skips the current optional question. */
        skip() {
            const item = items[active];
            if (!item || item.hasAttribute('data-required')) return;
            this.clearAnswers(item);
            skipped.add(item);
            attempted.delete(item);
            this.setNames(item, false);
            this.updateStatus(item);
            if (active >= items.length - 1) {
                queueMicrotask(() => form.requestSubmit(this.submitButton() ?? undefined));
                this.render();
            } else {
                this.goTo(active + 1);
            }
        },

        goTo(index) {
            active = Math.max(0, Math.min(index, items.length - 1));
            this.render();
            items[active]?.focus({ preventScroll: true });
            form.dispatchEvent(new CustomEvent('rz:questionnaire:item-change', {
                bubbles: true,
                detail: { id: form.id || null, item: items[active]?.dataset.name ?? null, index: active, total: items.length },
            }));
        },

        // --- Events ---------------------------------------------------------------------------------

        onClick(event) {
            const button = event.target.closest?.('[data-questionnaire-action]');
            if (!button || !owned(button) || button.hidden) return;
            const action = button.dataset.questionnaireAction;
            if (action === 'submit') return;
            event.preventDefault();
            if (action === 'next') this.next();
            else if (action === 'previous') this.previous();
            else if (action === 'skip') this.skip();
        },

        onAnswer(event) {
            const item = event.target.closest?.('[data-questionnaire-item]');
            if (!item || !items.includes(item)) return;
            // A server-side error stands only until the answer changes.
            item.removeAttribute('data-invalid-server');
            if (this.hasAnswer(item)) {
                skipped.delete(item);
                this.setNames(item, true);
            }
            this.updateStatus(item);
            this.render();
        },

        onSubmit(event) {
            const invalid = items.findIndex((item) => !this.isValid(item));
            if (invalid < 0) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            attempted.add(items[invalid]);
            active = invalid;
            this.render();
            this.focusAnswer(items[invalid]);
        },

        onReset(event) {
            if (event.defaultPrevented) return;
            // The browser restores the inputs after the reset event; read them once it has.
            setTimeout(() => {
                skipped.clear();
                attempted.clear();
                items.forEach((item) => {
                    this.setNames(item, true);
                    statuses.set(item, this.computeStatus(item));
                });
                const initial = items.findIndex((item) => item.dataset.defaultActive === 'true');
                active = initial >= 0 ? initial : 0;
                this.render();
            });
        },

        onKeyDown(event) {
            if (event.defaultPrevented || event.isComposing) return;
            const target = event.target;
            const item = items[active];
            if (!item || !item.contains(target) && target !== item) {
                if (!(event.key === 'Enter' && (event.ctrlKey || event.metaKey))) return;
            }

            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
                event.preventDefault();
                if (!event.repeat) this.next();
                return;
            }
            if (event.ctrlKey || event.metaKey || event.altKey) return;

            const controls = this.answerControls(item);
            const index = controls.indexOf(target);
            const typing = isTextField(target);

            switch (event.key) {
                case 'ArrowDown':
                case 'ArrowUp': {
                    if (typing && target.value) return;
                    if (!controls.length) return;
                    if (target.type === 'radio' && controls.every((c) => c.type === 'radio')) return;
                    event.preventDefault();
                    const step = event.key === 'ArrowDown' ? 1 : -1;
                    const nextIndex = index < 0 ? (step > 0 ? 0 : controls.length - 1) : (index + step + controls.length) % controls.length;
                    controls[nextIndex].focus();
                    return;
                }
                case 'ArrowLeft':
                    if (typing || target.type === 'radio') return;
                    event.preventDefault();
                    this.previous();
                    return;
                case 'ArrowRight':
                    if (typing || target.type === 'radio') return;
                    if (statuses.get(item) === 'unanswered') return;
                    event.preventDefault();
                    this.next();
                    return;
                case 'Enter':
                    if (controls.includes(target) && (target.checked || (typing && target.value))) {
                        event.preventDefault();
                        this.next();
                    }
                    return;
                default:
                    break;
            }

            if (typing || event.key.length !== 1) return;
            const key = event.key.toUpperCase();
            const choice = Array.from(item.querySelectorAll('[data-questionnaire-choice]'))
                .find((el) => el.dataset.shortcut === key && !el.hasAttribute('data-disabled'));
            const input = choice?.querySelector('input');
            if (input) {
                event.preventDefault();
                input.focus();
                input.click();
            }
        },

        // --- State ----------------------------------------------------------------------------------

        hasAnswer(item) {
            return this.answerControls(item).some((control) =>
                (control.type === 'radio' || control.type === 'checkbox') ? control.checked : control.value.trim() !== '');
        },

        computeStatus(item) {
            if (skipped.has(item)) return 'skipped';
            return this.hasAnswer(item) ? 'answered' : 'unanswered';
        },

        updateStatus(item) {
            const status = this.computeStatus(item);
            if (statuses.get(item) === status) return;
            statuses.set(item, status);
            if (status !== 'unanswered') attempted.delete(item);
            form.dispatchEvent(new CustomEvent('rz:questionnaire:status-change', {
                bubbles: true,
                detail: { id: form.id || null, item: item.dataset.name ?? null, status },
            }));
        },

        isValid(item) {
            if (item.hasAttribute('data-invalid-server')) return false;
            if (skipped.has(item) && !item.hasAttribute('data-required')) return true;
            return this.hasAnswer(item);
        },

        answerControls(item) {
            return Array.from(item.querySelectorAll('input:not([type=hidden]), textarea, select'))
                .filter((control) => control.closest('[data-questionnaire-item]') === item && !control.disabled);
        },

        clearAnswers(item) {
            this.answerControls(item).forEach((control) => {
                if (control.type === 'radio' || control.type === 'checkbox') control.checked = false;
                else control.value = '';
            });
        },

        // A skipped question's controls leave the submission: their name moves to data-name.
        setNames(item, named) {
            item.querySelectorAll('[data-questionnaire-answer]').forEach((control) => {
                if (named && control.dataset.name) control.name = control.dataset.name;
                if (!named) control.removeAttribute('name');
            });
        },

        focusAnswer(item) {
            const controls = this.answerControls(item);
            const text = controls.find((c) => isTextField(c));
            (text ?? controls[0] ?? item).focus({ preventScroll: true });
        },

        submitButton() {
            return Array.from(form.querySelectorAll('[data-questionnaire-action="submit"]')).find(owned) ?? null;
        },

        // --- Rendering ------------------------------------------------------------------------------

        render() {
            const total = items.length;
            const first = active === 0;
            const last = active >= total - 1;
            this.currentItem = items[active]?.dataset.name ?? null;

            items.forEach((item, index) => {
                const isActive = index === active;
                const status = statuses.get(item) ?? 'unanswered';
                const invalid = attempted.has(item) && !this.isValid(item) || item.hasAttribute('data-invalid-server');
                item.hidden = !isActive;
                item.inert = !isActive;
                this.toggle(item, 'data-active', isActive);
                item.dataset.status = status;
                this.toggle(item, 'data-invalid', invalid);
                if (invalid) item.setAttribute('aria-invalid', 'true');
                else item.removeAttribute('aria-invalid');

                const description = item.querySelector('[data-questionnaire-description]');
                const error = item.querySelector('[data-questionnaire-error]');
                if (error) {
                    error.hidden = !invalid;
                    if (invalid) error.setAttribute('role', 'alert');
                    else error.removeAttribute('role');
                }
                const describedBy = [description?.id, invalid ? error?.id : null].filter(Boolean).join(' ');
                if (describedBy) item.setAttribute('aria-describedby', describedBy);
                else item.removeAttribute('aria-describedby');

                const keys = ['Meta+Enter', 'Control+Enter'];
                if (isActive && item.querySelector('[data-questionnaire-choice]')) keys.push('ArrowUp', 'ArrowDown');
                if (isActive && index > 0) keys.push('ArrowLeft');
                if (isActive && !last && status !== 'unanswered') keys.push('ArrowRight');
                item.setAttribute('aria-keyshortcuts', keys.join(' '));

                item.querySelectorAll('[data-questionnaire-choice]').forEach((choice) => {
                    const input = choice.querySelector('input');
                    const checked = !!input?.checked;
                    this.toggle(choice, 'data-checked', checked);
                    this.toggle(choice, 'data-unchecked', !checked);
                    this.toggle(choice, 'data-invalid', invalid);
                    if (input) {
                        if (invalid) input.setAttribute('aria-invalid', 'true');
                        else input.removeAttribute('aria-invalid');
                    }
                });
                item.querySelectorAll('[data-questionnaire-input]').forEach((input) => {
                    const filled = input.value.trim() !== '';
                    this.toggle(input, 'data-filled', filled);
                    this.toggle(input, 'data-empty', !filled);
                    if (invalid) input.setAttribute('aria-invalid', 'true');
                    else input.removeAttribute('aria-invalid');
                });
            });

            const item = items[active];
            const optional = item && !item.hasAttribute('data-required');
            this.setVisible('previous', total > 1 && !first);
            this.setVisible('skip', !!optional);
            this.setVisible('next', total > 1 && !last);
            this.setVisible('submit', last);

            form.dataset.current = String(active + 1);
            form.dataset.total = String(total);
            this.toggle(form, 'data-first', first);
            this.toggle(form, 'data-last', last);

            Array.from(form.querySelectorAll('[data-questionnaire-progress]')).filter(owned).forEach((progress) => {
                const text = (progress.dataset.format || 'Question {current} of {total}')
                    .replace('{current}', String(active + 1))
                    .replace('{total}', String(total));
                progress.setAttribute('aria-valuemin', '1');
                progress.setAttribute('aria-valuemax', String(total));
                progress.setAttribute('aria-valuenow', String(active + 1));
                progress.setAttribute('aria-valuetext', text);
                if (!progress.hasAttribute('data-custom')) progress.textContent = text;
            });
        },

        setVisible(action, visible) {
            Array.from(form.querySelectorAll(`[data-questionnaire-action="${action}"]`)).filter(owned).forEach((button) => {
                button.hidden = !visible;
                button.inert = !visible;
                this.toggle(button, 'data-visible', visible);
                this.toggle(button, 'data-hidden', !visible);
                if (visible) {
                    button.removeAttribute('aria-hidden');
                    button.removeAttribute('tabindex');
                } else {
                    button.setAttribute('aria-hidden', 'true');
                    button.tabIndex = -1;
                }
                if (action === 'next' || action === 'submit') {
                    if (visible) button.setAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter');
                    else button.removeAttribute('aria-keyshortcuts');
                }
            });
        },

        toggle(el, name, on) {
            if (on) el.setAttribute(name, '');
            else el.removeAttribute(name);
        },
    };
}
