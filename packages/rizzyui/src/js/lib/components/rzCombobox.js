import { require } from '../../runtime/rizzyRequire.js';


export default function rzCombobox() {
    // CAC-012: set by destroy(); an asset load that finishes later must not build a widget.
    let destroyed = false;

    return {
        tomSelect: null,
        _selectAriaHidden: null,
        value: '',
        values: [],
        text: '',
        texts: [],
        // The selection last applied to the select and Tom Select; a write to `value` or `values`
        // that matches it is a no-op (CSC-D2).
        appliedValues: [],

        /**
         * Executes the `init` operation.
         * @returns {any} Returns the result of `init` when applicable.
         */
        init() {
            const assets = JSON.parse(this.$el.dataset.assets || '[]');
            const nonce = this.$el.dataset.nonce;

            // The server-rendered selection is readable before Tom Select loads, and writes made
            // before then go to the native select, which Tom Select reads when it initializes.
            this.syncSelectedState(false);
            this.$watch('value', (next) => this.onSelectionWritten(next));
            this.$watch('values', (next) => this.onSelectionWritten(next));

            if (assets.length > 0 && typeof require === 'function') {
                require(assets, {
                    success: () => { if (!destroyed) this.initTomSelect(); },
                    error: (err) => console.error('RzCombobox: Failed to load assets.', err)
                }, nonce);
            } else if (window.TomSelect) {
                this.initTomSelect();
            }
        },

        /**
         * Executes the `initTomSelect` operation.
         * @returns {any} Returns the result of `initTomSelect` when applicable.
         */
        initTomSelect() {
            if (destroyed || this.tomSelect) return;
            const selectEl = this.$refs.selectInput;
            if (!selectEl) return;

            const configEl = document.getElementById(this.$el.dataset.configId);
            const config = configEl ? JSON.parse(configEl.textContent) : {};

            const render = {};
            
            const createAlpineRow = (templateRef, data) => {
                if (!templateRef) return null;
                
                const div = document.createElement('div');

                let parsedItem = data.item;
                if (typeof parsedItem === 'string') {
                    try {
                        parsedItem = JSON.parse(parsedItem);
                    } catch (e) {
                        // If parsing fails, leave parsedItem as the original string
                    }
                }

                const scope = {
                    ...data,
                    item: parsedItem
                };

                if (Alpine && typeof window.Alpine.addScopeToNode === 'function') {
                    window.Alpine.addScopeToNode(div, scope);
                } else {
                    div._x_dataStack = [scope];
                }
                
                div.innerHTML = templateRef.innerHTML;
                
                return div;
            };

            if (this.$refs.optionTemplate) {
                render.option = (data, escape) => createAlpineRow(this.$refs.optionTemplate, data);
            }
            if (this.$refs.itemTemplate) {
                render.item = (data, escape) => createAlpineRow(this.$refs.itemTemplate, data);
            }

            config.dataAttr = "data-item";

            const alpine = this;

            // SF-046: Tom Select throttles refreshing the option list (300 ms), so a fast Enter picked
            // the option highlighted for the previous query. Local options need no throttle.
            if (!('refreshThrottle' in config) && !config.load) config.refreshThrottle = 0;

            this.tomSelect = new TomSelect(selectEl, {
                ...config,
                render: render,
                onInitialize: function() {
                    // SF-055: checkbox_options renders a checkbox per option; out of the tab order
                    // (the listbox is operated with aria-activedescendant) so Tab leaves the control.
                    this.hook('after', 'refreshOptions', () => {
                        this.dropdown?.querySelectorAll('input.tomselect-checkbox').forEach((box) => {
                            box.tabIndex = -1;
                            box.setAttribute('aria-hidden', 'true');
                        });
                    });
                    this.sync();
                    alpine.syncSelectedState(false);
                    const controlInput = this.control_input;
                    const control = this.control;
                    const dropdown = this.dropdown;

                    if (controlInput) {
                        const selectId = selectEl.id || this.inputId || this.$input?.id || '';
                        if (selectId) {
                            controlInput.id = `${selectId}-ts-input`;
                        }
                        const ariaLabel = selectEl.getAttribute('aria-label');
                        if (ariaLabel) {
                            controlInput.setAttribute('aria-label', ariaLabel);
                        }
                        const ariaLabelledBy = selectEl.getAttribute('aria-labelledby');
                        if (ariaLabelledBy) {
                            controlInput.setAttribute('aria-labelledby', ariaLabelledBy);
                        }
                        const ariaDescribedBy = selectEl.getAttribute('aria-describedby');
                        if (ariaDescribedBy) {
                            controlInput.setAttribute('aria-describedby', ariaDescribedBy);
                        }
                        const ariaInvalid = selectEl.getAttribute('aria-invalid');
                        if (ariaInvalid) {
                            controlInput.setAttribute('aria-invalid', ariaInvalid);
                        }
                        if (selectEl.disabled) {
                            controlInput.setAttribute('aria-disabled', 'true');
                        }
                    }

                    if (control) {
                        const describedBy = selectEl.getAttribute('aria-describedby');
                        if (describedBy) {
                            control.setAttribute('aria-describedby', describedBy);
                        }
                    }

                    if (dropdown && this.dropdown_content?.id) {
                        dropdown.setAttribute('aria-controls', this.dropdown_content.id);
                    }

                    // The original <select> stays in the DOM (visually hidden, tabindex -1) so the form
                    // posts its value. Tom Select moves its <label for> to the control input, which
                    // left a second, unnamed combobox in the accessibility tree; hide it from AT.
                    alpine._selectAriaHidden = selectEl.getAttribute('aria-hidden');
                    selectEl.setAttribute('aria-hidden', 'true');
                },
                onChange: function() {
                    this.sync();
                    alpine.syncSelectedState(true);
                }
            });
        },


        /**
         * Selects the given value (single) or values (multiple) as if the user had picked them:
         * Tom Select, the posted select, `value`/`values`/`text`/`texts` follow and
         * `rz:combobox:change` is dispatched once if the selection changed. A value that is not an
         * available, enabled option rejects the call and leaves the selection as it was.
         * @param {string|string[]} value
         */
        setValue(value) {
            const selectEl = this.$refs.selectInput;
            if (!selectEl) return;

            const available = new Set(this.tomSelect
                ? Object.entries(this.tomSelect.options || {}).filter(([, option]) => !option?.disabled).map(([key]) => key)
                : Array.from(selectEl.options || []).filter((option) => !option.disabled).map((option) => option.value));
            let requested = this.toValueList(value);
            if (!selectEl.multiple) requested = requested.slice(0, 1);

            // A value that is not an available option rejects the write; the state is restored.
            if (requested.some((candidate) => !available.has(candidate))
                || this.sameValues(requested, this.appliedValues)) {
                this.syncSelectedState(false);
                return;
            }

            if (this.tomSelect) {
                // Not silent: the same path as a pick in the list (onChange, the select's change event).
                this.tomSelect.setValue(selectEl.multiple ? requested : (requested[0] ?? ''));
                // Restores the state if Tom Select did not apply the selection.
                this.syncSelectedState(false);
                return;
            }

            Array.from(selectEl.options || []).forEach((option) => {
                option.selected = requested.includes(option.value);
            });
            if (!selectEl.multiple && requested.length === 0) selectEl.value = '';
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            this.syncSelectedState(true);
        },

        /**
         * Applies a write to `value` or `values` from outside the component (x-syncprop,
         * Rizzy.$data) through `setValue()` (CSC-D2, RZUI-065). The component's own updates assign
         * the applied selection, so for them this is a no-op.
         */
        onSelectionWritten(next) {
            if (this.sameValues(this.toValueList(next), this.appliedValues)) return;
            this.setValue(next);
        },

        toValueList(value) {
            const list = Array.isArray(value) ? value : [value];
            return list
                .filter((candidate) => candidate !== null && candidate !== undefined && candidate !== '')
                .map((candidate) => String(candidate));
        },

        sameValues(left, right) {
            return left.length === right.length && left.every((value, index) => value === right[index]);
        },

        syncSelectedState(emit = true) {
            const selectEl = this.$refs.selectInput;
            if (!selectEl) return;

            const rawValue = this.tomSelect ? this.tomSelect.getValue() : Array.from(selectEl.selectedOptions || []).map((option) => option?.value ?? '');

            const normalizedValues = Array.isArray(rawValue)
                ? rawValue.filter((value) => value !== null && value !== undefined && value !== '').map((value) => String(value))
                : (rawValue === null || rawValue === undefined || rawValue === '' ? [] : [String(rawValue)]);

            const normalizedTexts = normalizedValues.map((value) => this.getOptionText(value));

            this.appliedValues = [...normalizedValues];
            this.values = normalizedValues;
            this.value = selectEl.multiple ? [...normalizedValues] : (normalizedValues[0] || '');
            this.texts = normalizedTexts;
            this.text = selectEl.multiple ? normalizedTexts.join(', ') : (normalizedTexts[0] || '');

            if (emit) {
                this.$dispatch('rz:combobox:change', {
                    id: this.$el.id || null,
                    selectId: selectEl.id || null,
                    name: selectEl.name || '',
                    multiple: selectEl.multiple,
                    value: this.value,
                    values: this.values,
                    text: this.text,
                    texts: this.texts
                });
            }
        },

        getOptionText(value) {
            const key = String(value);
            const tomSelectText = this.tomSelect?.options?.[key]?.text;
            if (typeof tomSelectText === 'string' && tomSelectText.length > 0) {
                return tomSelectText;
            }

            const selectEl = this.$refs.selectInput;
            if (selectEl) {
                const option = Array.from(selectEl.options || []).find((candidate) => String(candidate?.value ?? '') === key);
                if (option?.text) {
                    return option.text;
                }
            }

            return key;
        },

        /**
         * Executes the `destroy` operation.
         * @returns {any} Returns the result of `destroy` when applicable.
         */
        destroy() {
            destroyed = true;
            if (this.tomSelect) {
                this.tomSelect.destroy();
                this.tomSelect = null;
                const selectEl = this.$refs.selectInput;
                if (selectEl) {
                    if (this._selectAriaHidden === null || this._selectAriaHidden === undefined) {
                        selectEl.removeAttribute('aria-hidden');
                    } else {
                        selectEl.setAttribute('aria-hidden', this._selectAriaHidden);
                    }
                }
            }
        }
    };
}
