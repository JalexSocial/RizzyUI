import { r as rizzyRequire } from "./bootstrap-CiXtSsWs.js";
import { i as registerDismissableLayer, n as removeMissingReferences, t as linkToTrigger } from "./triggerReference-DvBOUMly.js";
import { t as createTypeahead } from "./typeahead-kyeWLK4w.js";
import { a as offset, i as flip, n as autoUpdate, o as shift, r as computePosition, s as size } from "./floating-ui.dom-6Ri9DgjP.js";
// src/js/lib/components/rzCombobox.js
function rzCombobox() {
	let destroyed = false;
	let removeSelectListener = null;
	return {
		tomSelect: null,
		_selectAriaHidden: null,
		value: "",
		values: [],
		text: "",
		texts: [],
		appliedValues: [],
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			const assets = JSON.parse(this.$el.dataset.assets || "[]");
			const nonce = this.$el.dataset.nonce;
			this.syncSelectedState(false);
			this.$watch("value", (next) => this.onSelectionWritten(next));
			this.$watch("values", (next) => this.onSelectionWritten(next));
			if (assets.length > 0 && typeof rizzyRequire === "function") rizzyRequire(assets, {
				success: () => {
					if (!destroyed) this.initTomSelect();
				},
				error: (err) => console.error("RzCombobox: Failed to load assets.", err)
			}, nonce);
			else if (window.TomSelect) this.initTomSelect();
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
				const div = document.createElement("div");
				let parsedItem = data.item;
				if (typeof parsedItem === "string") try {
					parsedItem = JSON.parse(parsedItem);
				} catch (e) {}
				const scope = {
					...data,
					item: parsedItem
				};
				if (Alpine && typeof window.Alpine.addScopeToNode === "function") window.Alpine.addScopeToNode(div, scope);
				else div._x_dataStack = [scope];
				div.innerHTML = templateRef.innerHTML;
				return div;
			};
			if (this.$refs.optionTemplate) render.option = (data, escape) => createAlpineRow(this.$refs.optionTemplate, data);
			if (this.$refs.itemTemplate) render.item = (data, escape) => createAlpineRow(this.$refs.itemTemplate, data);
			const { indicatorClass, labelClass, separatorClass, emptyClass, emptyText, removeClass } = this.$el.dataset;
			const checkIcon = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg>";
			const removeIcon = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"pointer-events-none\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/></svg>";
			render.optgroup = (data) => {
				const group = document.createElement("div");
				group.className = "optgroup";
				const separator = document.createElement("div");
				separator.className = separatorClass ?? "";
				separator.setAttribute("aria-hidden", "true");
				separator.dataset.slot = "combobox-separator";
				group.append(separator, data.options);
				return group;
			};
			render.optgroup_header = function(data, escape) {
				return `<div class="optgroup-header ${labelClass ?? ""}" data-slot="combobox-label">${escape(data[this.settings.optgroupLabelField])}</div>`;
			};
			render.no_results = (data, escape) => `<div class="no-results ${emptyClass ?? ""}" data-slot="combobox-empty">${escape(emptyText || "No results found.")}</div>`;
			if (!render.option) render.option = function(data, escape) {
				return `<div>${escape(data[this.settings.labelField])}<span class="${indicatorClass ?? ""}" data-slot="combobox-item-indicator">${checkIcon}</span></div>`;
			};
			config.dataAttr = "data-item";
			const themed = (base, extra) => extra ? `${base} ${extra}` : base;
			const { controlClass, dropdownClass, listClass, optionClass, itemClass } = this.$el.dataset;
			config.controlClass = themed("ts-control", controlClass);
			config.dropdownClass = themed("ts-dropdown", dropdownClass);
			config.dropdownContentClass = themed("ts-dropdown-content", listClass);
			config.optionClass = themed("option", optionClass);
			config.itemClass = themed("item", itemClass);
			if (Array.isArray(config.plugins)) config.plugins = config.plugins.map((plugin) => {
				const name = typeof plugin === "string" ? plugin : plugin?.name;
				if (name !== "remove_button") return plugin;
				const options = { ...typeof plugin === "object" ? plugin.options : null };
				if (!options.className || options.className === "remove") options.className = themed("remove", removeClass);
				if (!options.label || options.label === "&times;") options.label = removeIcon;
				return {
					name,
					options
				};
			});
			const alpine = this;
			if (!("refreshThrottle" in config) && !config.load) config.refreshThrottle = 0;
			this.tomSelect = new TomSelect(selectEl, {
				...config,
				render,
				onInitialize: function() {
					this.hook("after", "refreshOptions", () => {
						this.dropdown?.querySelectorAll("input.tomselect-checkbox").forEach((box) => {
							box.tabIndex = -1;
							box.setAttribute("aria-hidden", "true");
						});
					});
					const markHighlighted = () => {
						this.dropdown_content?.querySelectorAll("[data-highlighted]").forEach((el) => {
							if (el !== this.activeOption) el.removeAttribute("data-highlighted");
						});
						this.activeOption?.setAttribute("data-highlighted", "");
					};
					this.hook("after", "setActiveOption", markHighlighted);
					this.hook("after", "clearActiveOption", markHighlighted);
					this.sync();
					alpine.syncSelectedState(false);
					const controlInput = this.control_input;
					const control = this.control;
					const dropdown = this.dropdown;
					if (controlInput) {
						const selectId = selectEl.id || this.inputId || this.$input?.id || "";
						if (selectId) controlInput.id = `${selectId}-ts-input`;
						const ariaLabel = selectEl.getAttribute("aria-label");
						if (ariaLabel) controlInput.setAttribute("aria-label", ariaLabel);
						const ariaLabelledBy = selectEl.getAttribute("aria-labelledby");
						if (ariaLabelledBy) controlInput.setAttribute("aria-labelledby", ariaLabelledBy);
						const ariaDescribedBy = selectEl.getAttribute("aria-describedby");
						if (ariaDescribedBy) controlInput.setAttribute("aria-describedby", ariaDescribedBy);
						const ariaInvalid = selectEl.getAttribute("aria-invalid");
						if (ariaInvalid) controlInput.setAttribute("aria-invalid", ariaInvalid);
						if (selectEl.disabled) controlInput.setAttribute("aria-disabled", "true");
					}
					if (control) {
						const describedBy = selectEl.getAttribute("aria-describedby");
						if (describedBy) control.setAttribute("aria-describedby", describedBy);
					}
					if (dropdown && this.dropdown_content?.id) dropdown.setAttribute("aria-controls", this.dropdown_content.id);
					alpine._selectAriaHidden = selectEl.getAttribute("aria-hidden");
					selectEl.setAttribute("aria-hidden", "true");
					if (controlInput && this.wrapper) this.wrapper.addEventListener("input", (event) => {
						if (event.target !== controlInput || document.activeElement === controlInput) return;
						event.stopImmediatePropagation();
						alpine.applyFilledText(controlInput.value);
					}, true);
					const onSelectChange = () => alpine.onSelectChanged();
					selectEl.addEventListener("change", onSelectChange);
					removeSelectListener = () => selectEl.removeEventListener("change", onSelectChange);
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
			const available = new Set(this.tomSelect ? Object.entries(this.tomSelect.options || {}).filter(([, option]) => !option?.disabled).map(([key]) => key) : Array.from(selectEl.options || []).filter((option) => !option.disabled).map((option) => option.value));
			let requested = this.toValueList(value);
			if (!selectEl.multiple) requested = requested.slice(0, 1);
			if (requested.some((candidate) => !available.has(candidate)) || this.sameValues(requested, this.appliedValues)) {
				this.syncSelectedState(false);
				return;
			}
			if (this.tomSelect) {
				this.tomSelect.setValue(selectEl.multiple ? requested : requested[0] ?? "");
				this.syncSelectedState(false);
				return;
			}
			Array.from(selectEl.options || []).forEach((option) => {
				option.selected = requested.includes(option.value);
			});
			if (!selectEl.multiple && requested.length === 0) selectEl.value = "";
			selectEl.dispatchEvent(new Event("change", { bubbles: true }));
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
			return (Array.isArray(value) ? value : [value]).filter((candidate) => candidate !== null && candidate !== void 0 && candidate !== "").map((candidate) => String(candidate));
		},
		sameValues(left, right) {
			return left.length === right.length && left.every((value, index) => value === right[index]);
		},
		/**
		* Applies text that was put in the control input without the user typing there (browser
		* autofill): the option whose value or text matches it, ignoring case, is picked; with
		* `Create`, text that matches no option becomes a new entry. Otherwise the selection is kept.
		* The text box is cleared and the list stays closed, so focus does not move.
		*/
		applyFilledText(text) {
			const tomSelect = this.tomSelect;
			const selectEl = this.$refs.selectInput;
			if (!tomSelect || !selectEl) return;
			tomSelect.setTextboxValue("");
			const query = String(text ?? "").trim();
			if (!query) return;
			const wanted = query.toLocaleLowerCase();
			const labelField = tomSelect.settings.labelField;
			const match = Object.entries(tomSelect.options || {}).find(([key, option]) => !option?.disabled && (key.toLocaleLowerCase() === wanted || String(option?.[labelField] ?? "").trim().toLocaleLowerCase() === wanted));
			if (match) this.setValue(selectEl.multiple ? [...this.appliedValues.filter((value) => value !== match[0]), match[0]] : match[0]);
			else if (tomSelect.settings.create) tomSelect.createItem(query);
		},
		/**
		* Shows a selection that was set on the posted select by something other than Tom Select
		* (browser autofill, another script) in Tom Select, with one `rz:combobox:change`.
		*/
		onSelectChanged() {
			const selectEl = this.$refs.selectInput;
			if (!this.tomSelect || !selectEl) return;
			const selected = this.toValueList(Array.from(selectEl.selectedOptions || []).map((option) => option.value));
			if (this.sameValues(selected, this.toValueList(this.tomSelect.getValue()))) return;
			this.setValue(selected);
		},
		syncSelectedState(emit = true) {
			const selectEl = this.$refs.selectInput;
			if (!selectEl) return;
			const rawValue = this.tomSelect ? this.tomSelect.getValue() : Array.from(selectEl.selectedOptions || []).map((option) => option?.value ?? "");
			const normalizedValues = Array.isArray(rawValue) ? rawValue.filter((value) => value !== null && value !== void 0 && value !== "").map((value) => String(value)) : rawValue === null || rawValue === void 0 || rawValue === "" ? [] : [String(rawValue)];
			const normalizedTexts = normalizedValues.map((value) => this.getOptionText(value));
			this.appliedValues = [...normalizedValues];
			this.values = normalizedValues;
			this.value = selectEl.multiple ? [...normalizedValues] : normalizedValues[0] || "";
			this.texts = normalizedTexts;
			this.text = selectEl.multiple ? normalizedTexts.join(", ") : normalizedTexts[0] || "";
			if (emit) this.$dispatch("rz:combobox:change", {
				id: this.$el.id || null,
				selectId: selectEl.id || null,
				name: selectEl.name || "",
				multiple: selectEl.multiple,
				value: this.value,
				values: this.values,
				text: this.text,
				texts: this.texts
			});
		},
		getOptionText(value) {
			const key = String(value);
			const tomSelectText = this.tomSelect?.options?.[key]?.text;
			if (typeof tomSelectText === "string" && tomSelectText.length > 0) return tomSelectText;
			const selectEl = this.$refs.selectInput;
			if (selectEl) {
				const option = Array.from(selectEl.options || []).find((candidate) => String(candidate?.value ?? "") === key);
				if (option?.text) return option.text;
			}
			return key;
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			destroyed = true;
			removeSelectListener?.();
			removeSelectListener = null;
			if (this.tomSelect) {
				this.tomSelect.destroy();
				this.tomSelect = null;
				const selectEl = this.$refs.selectInput;
				if (selectEl) {
					if (this._selectAriaHidden === null || this._selectAriaHidden === void 0) selectEl.removeAttribute("aria-hidden");
					else selectEl.setAttribute("aria-hidden", this._selectAriaHidden);
				}
			}
		}
	};
}
// src/js/lib/components/rzFileInput.js
function rzFileInput() {
	return {
		files: [],
		hasFiles: false,
		isDragging: false,
		draggingState: "false",
		statusText: "",
		removeLabelTemplate: "Remove {0}",
		previewAltTemplate: "Preview of {0}",
		selectedCountTemplate: "{0} file(s) selected",
		removedTemplate: "Removed {0}",
		clearedText: "No files selected",
		init() {
			const dataset = this.$root?.dataset ?? {};
			this.removeLabelTemplate = dataset.removeLabelTemplate || this.removeLabelTemplate;
			this.previewAltTemplate = dataset.previewAltTemplate || this.previewAltTemplate;
			this.selectedCountTemplate = dataset.selectedCountTemplate || this.selectedCountTemplate;
			this.removedTemplate = dataset.removedTemplate || this.removedTemplate;
			this.clearedText = dataset.clearedText || this.clearedText;
			this.syncFromInput({
				announce: false,
				source: "init"
			});
		},
		trigger() {
			const input = this.$refs.input;
			if (!input || input.disabled || this.isDisabled()) return;
			input.click();
		},
		handleFileChange() {
			this.syncFromInput({
				announce: true,
				source: "change"
			});
		},
		handleDragOver() {
			if (this.isDisabled()) return;
			this.isDragging = true;
			this.draggingState = "true";
		},
		handleDragLeave() {
			this.isDragging = false;
			this.draggingState = "false";
		},
		handleDrop(event) {
			this.handleDragLeave();
			const input = this.$refs.input;
			const dropped = event?.dataTransfer?.files;
			if (!input || input.disabled || this.isDisabled() || !dropped || dropped.length === 0) return;
			this.applyDroppedFiles(input, dropped);
			this.syncFromInput({
				announce: true,
				source: "drop"
			});
		},
		removeFileByIndex(event) {
			const input = this.$refs.input;
			if (!input?.files || input.disabled || this.isDisabled()) return;
			const indexRaw = event?.currentTarget?.dataset?.index;
			const index = Number.parseInt(indexRaw ?? "-1", 10);
			if (Number.isNaN(index) || index < 0 || index >= input.files.length) return;
			const removedFile = input.files[index];
			const transfer = new DataTransfer();
			Array.from(input.files).forEach((file, fileIndex) => {
				if (fileIndex !== index) transfer.items.add(file);
			});
			input.files = transfer.files;
			this.syncFromInput({
				announce: true,
				source: "remove",
				removedName: removedFile?.name
			});
		},
		applyDroppedFiles(input, droppedFiles) {
			const transfer = new DataTransfer();
			if (input.multiple && input.files) {
				Array.from(input.files).forEach((file) => transfer.items.add(file));
				Array.from(droppedFiles).forEach((file) => transfer.items.add(file));
			} else if (droppedFiles.length > 0) transfer.items.add(droppedFiles[0]);
			input.files = transfer.files;
		},
		syncFromInput(options = {}) {
			const input = this.$refs.input;
			this.revokePreviews();
			if (!input?.files) {
				this.files = [];
				this.hasFiles = false;
				this.updateStatus(options);
				this.dispatchState(options.source || "sync");
				return;
			}
			this.files = Array.from(input.files).map((file) => {
				const imageFile = file.type.startsWith("image/");
				const previewUrl = imageFile ? URL.createObjectURL(file) : null;
				return {
					name: file.name,
					size: file.size,
					formattedSize: this.formatFileSize(file.size),
					isImage: imageFile,
					previewUrl
				};
			});
			this.hasFiles = this.files.length > 0;
			this.updateStatus(options);
			this.dispatchState(options.source || "sync");
		},
		updateStatus(options = {}) {
			if (!options.announce) {
				this.statusText = "";
				return;
			}
			if (options.source === "remove" && options.removedName) {
				this.statusText = this.interpolate(this.removedTemplate, options.removedName);
				return;
			}
			if (this.files.length === 0) {
				this.statusText = this.clearedText;
				return;
			}
			this.statusText = this.interpolate(this.selectedCountTemplate, this.files.length);
		},
		dispatchState(source) {
			this.$dispatch("rz:file-input:state-change", {
				source,
				count: this.files.length,
				names: this.files.map((file) => file.name)
			});
		},
		getRemoveLabel(file) {
			return this.interpolate(this.removeLabelTemplate, file?.name || "file");
		},
		getPreviewAlt(file) {
			return this.interpolate(this.previewAltTemplate, file?.name || "file");
		},
		interpolate(template, value) {
			return String(template).replaceAll("{0}", String(value));
		},
		isDisabled() {
			return this.$root?.dataset?.disabled === "true";
		},
		formatFileSize(size) {
			if (!Number.isFinite(size) || size <= 0) return "0 B";
			const units = [
				"B",
				"KB",
				"MB",
				"GB",
				"TB"
			];
			const power = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
			const formatted = size / 1024 ** power;
			return `${formatted >= 10 || power === 0 ? Math.round(formatted) : formatted.toFixed(1)} ${units[power]}`;
		},
		revokePreviews() {
			this.files.forEach((file) => {
				if (file.previewUrl) URL.revokeObjectURL(file.previewUrl);
			});
		},
		destroy() {
			this.revokePreviews();
		}
	};
}
// src/js/lib/components/rzInputOTP.js
function rzInputOTP() {
	return {
		value: "",
		length: 0,
		activeIndex: 0,
		isFocused: false,
		isInvalid: false,
		otpType: "numeric",
		textTransform: "none",
		slots: [],
		slotElements: [],
		selectedIndexes: [],
		/**
		* Initializes OTP behavior and hydrates visual slots.
		*/
		init() {
			this.$watch("value", (next) => this.onValueWritten(next));
			if (this.$el.dataset.rzOtpInitialized === "true") {
				this.syncFromInput();
				return;
			}
			this.$el.dataset.rzOtpInitialized = "true";
			this.slotElements = [];
			this.selectedIndexes = [];
			this.length = Number(this.$el.dataset.length || "0");
			this.otpType = this.$el.dataset.otpType || "numeric";
			this.textTransform = this.$el.dataset.textTransform || "none";
			this.isInvalid = this.$el.dataset.invalid === "true";
			this.syncFromInput();
		},
		/**
		* Returns the current OTP value.
		* @returns {string}
		*/
		getValue() {
			return this.value;
		},
		/**
		* Sets the current OTP value.
		* @param {string} newValue
		*/
		setValue(newValue) {
			this.applyValue(newValue, this.value);
		},
		/**
		* Routes a write to `value` from outside the component (x-syncprop, Rizzy.$data) through the
		* `setValue()` path, so the native input, slots and events follow (CSC-D2, RZUI-064). The
		* component's own writes keep the native input equal to `value`, so for them this is a no-op.
		* @param {string} next
		*/
		onValueWritten(next) {
			const input = this.$refs.input;
			if (!input || next === input.value) return;
			this.applyValue(next, input.value);
		},
		applyValue(newValue, previousValue) {
			const nextValue = this.sanitizeValue(newValue == null ? "" : String(newValue));
			this.clearSelection();
			this.value = nextValue;
			this.activeIndex = this.getMaxFocusableIndex();
			this.applyValueToInput();
			this.refreshSlots();
			this.dispatchInputEvent(previousValue);
			this.dispatchChangeEvent(previousValue);
		},
		/**
		* Handles input typing updates.
		* @param {InputEvent} event
		*/
		onInput(event) {
			this.clearSelection();
			this.syncFromInput(event?.target);
		},
		/**
		* Handles paste behavior for OTP values.
		* @param {ClipboardEvent} event
		*/
		onPaste(event) {
			event.preventDefault();
			const text = event.clipboardData ? event.clipboardData.getData("text") : "";
			const filtered = this.sanitizeValue(text);
			const previousValue = this.value;
			this.clearSelection();
			this.value = filtered;
			this.activeIndex = this.getMaxFocusableIndex();
			this.applyValueToInput();
			this.refreshSlots();
			this.dispatchInputEvent(previousValue);
			this.dispatchChangeEvent(previousValue);
		},
		/**
		* Handles keyboard navigation and deletion.
		* @param {KeyboardEvent} event
		*/
		onKeyDown(event) {
			if (this.hasSelection() && (event.key === "Backspace" || event.key === "Delete")) {
				event.preventDefault();
				this.clearAllSlots();
				return;
			}
			if (this.hasSelection() && this.selectedIndexes.length > 1 && this.isAcceptableInputChar(event.key)) {
				event.preventDefault();
				this.replaceSelectionWithKey(event.key);
				return;
			}
			if (this.isAcceptableInputChar(event.key)) {
				event.preventDefault();
				this.replaceActiveSlotWithKey(event.key);
				return;
			}
			if (event.key === "ArrowLeft") {
				event.preventDefault();
				this.clearSelection();
				this.moveLeft();
				return;
			}
			if (event.key === "ArrowRight") {
				event.preventDefault();
				this.clearSelection();
				this.moveRight();
				return;
			}
			if (event.key === "Home") {
				event.preventDefault();
				this.clearSelection();
				this.moveHome();
				return;
			}
			if (event.key === "End") {
				event.preventDefault();
				this.clearSelection();
				this.moveEnd();
				return;
			}
			if (event.key === "Backspace") this.handleBackspace();
		},
		/**
		* Sets focus state to true.
		*/
		onFocus() {
			this.isFocused = true;
			this.setActiveFromCaret();
			this.refreshSlots();
		},
		/**
		* Sets focus state to false.
		*/
		onBlur() {
			this.isFocused = false;
			this.clearSelection();
			this.refreshSlots();
		},
		/**
		* Prevents slot mousedown default so input keeps control.
		* @param {MouseEvent} event
		*/
		preventMouseDown(event) {
			event.preventDefault();
		},
		/**
		* Focuses the native input and updates active slot from clicked index.
		* @param {MouseEvent} event
		*/
		focusSlot(event) {
			const target = event.currentTarget;
			const index = Number(target.dataset.index || "0");
			if (!this.canFocusIndex(index)) return;
			this.clearSelection();
			this.activeIndex = this.normalizeIndex(index);
			this.focusInput();
			this.setCaretToActiveIndex();
			this.refreshSlots();
		},
		/**
		* Selects all currently filled slots from a double click gesture.
		*/
		selectFilledSlots() {
			const filledIndexes = this.slots.map((slot, index) => ({
				slot,
				index
			})).filter(({ slot }) => slot.char !== "").map(({ index }) => index);
			if (filledIndexes.length === 0) {
				this.clearSelection();
				this.refreshSlots();
				return;
			}
			this.selectedIndexes = filledIndexes;
			this.isFocused = true;
			this.focusInput();
			const input = this.$refs.input;
			if (input) input.setSelectionRange(0, this.value.length);
			this.refreshSlots();
		},
		registerSlot() {
			if (!this.$el || this.$el.dataset.inputOtpSlot !== "true") return;
			if (!this.slotElements.includes(this.$el)) {
				this.slotElements.push(this.$el);
				this.slotElements.sort((left, right) => Number(left.dataset.index || "0") - Number(right.dataset.index || "0"));
			}
			this.refreshSlots();
		},
		moveLeft() {
			this.activeIndex = this.normalizeIndex(this.activeIndex - 1);
			this.focusInput();
			this.setCaretToActiveIndex();
			this.refreshSlots();
		},
		moveRight() {
			const nextIndex = this.normalizeIndex(this.activeIndex + 1);
			if (!this.canFocusIndex(nextIndex)) return;
			this.activeIndex = nextIndex;
			this.focusInput();
			this.setCaretToActiveIndex();
			this.refreshSlots();
		},
		moveHome() {
			this.activeIndex = 0;
			this.focusInput();
			this.setCaretToActiveIndex();
			this.refreshSlots();
		},
		moveEnd() {
			this.activeIndex = this.getMaxFocusableIndex();
			this.focusInput();
			this.setCaretToActiveIndex();
			this.refreshSlots();
		},
		handleBackspace() {
			const input = this.$refs.input;
			if (!input) return;
			const start = input.selectionStart || 0;
			if (start !== (input.selectionEnd || 0)) return;
			if (start <= 0) return;
			this.activeIndex = this.normalizeIndex(start - 1);
			this.refreshSlots();
		},
		syncFromInput(sourceInput) {
			const input = sourceInput || this.$refs.input;
			if (!input) return;
			const previousValue = this.value;
			this.value = this.sanitizeValue(input.value || "");
			if (this.value !== input.value) input.value = this.value;
			this.setActiveFromCaret(this.value.length);
			this.refreshSlots();
			this.dispatchInputEvent(previousValue);
			this.dispatchChangeEvent(previousValue);
		},
		sanitizeValue(raw) {
			if (!raw) return "";
			const pattern = this.otpType === "alphanumeric" ? /[^a-zA-Z0-9]/g : /[^0-9]/g;
			const cleaned = raw.replace(pattern, "").slice(0, this.length);
			return this.applyTextTransform(cleaned);
		},
		applyTextTransform(raw) {
			if (!raw) return "";
			if (this.textTransform === "to-lower") return raw.toLowerCase();
			if (this.textTransform === "to-upper") return raw.toUpperCase();
			return raw;
		},
		applyValueToInput() {
			const input = this.$refs.input;
			if (!input) return;
			input.value = this.value;
			this.setCaretToActiveIndex();
		},
		setActiveFromCaret(fallbackIndex) {
			const input = this.$refs.input;
			if (!input) {
				this.activeIndex = this.getMaxFocusableIndex(fallbackIndex ?? 0);
				return;
			}
			const selectionStart = input.selectionStart;
			const caret = selectionStart == null ? Number.isFinite(fallbackIndex) ? Number(fallbackIndex) : 0 : Number(selectionStart);
			const normalizedCaret = this.normalizeIndex(caret);
			if (this.canFocusIndex(normalizedCaret)) {
				this.activeIndex = normalizedCaret;
				return;
			}
			this.activeIndex = this.getMaxFocusableIndex();
		},
		setCaretToActiveIndex() {
			const input = this.$refs.input;
			if (!input) return;
			const index = this.normalizeIndex(this.activeIndex);
			input.setSelectionRange(index, index);
		},
		focusInput() {
			const input = this.$refs.input;
			if (!input) return;
			input.focus();
		},
		hasSelection() {
			return this.selectedIndexes.length > 0;
		},
		clearSelection() {
			this.selectedIndexes = [];
		},
		clearAllSlots() {
			const previousValue = this.value;
			this.clearSelection();
			this.value = "";
			this.activeIndex = 0;
			this.applyValueToInput();
			this.refreshSlots();
			this.dispatchInputEvent(previousValue);
		},
		replaceSelectionWithKey(key) {
			const nextChar = this.sanitizeValue(key).charAt(0);
			if (!nextChar) return;
			const previousValue = this.value;
			this.value = nextChar;
			this.clearSelection();
			this.activeIndex = this.getMaxFocusableIndex();
			this.applyValueToInput();
			this.refreshSlots();
			this.dispatchInputEvent(previousValue);
		},
		replaceActiveSlotWithKey(key) {
			const nextChar = this.sanitizeValue(key).charAt(0);
			if (!nextChar) return;
			const index = this.canFocusIndex(this.activeIndex) ? this.normalizeIndex(this.activeIndex) : this.getMaxFocusableIndex();
			const chars = this.value.split("");
			while (chars.length < index) chars.push("");
			chars[index] = nextChar;
			const previousValue = this.value;
			this.value = this.applyTextTransform(chars.join("").slice(0, this.length));
			this.clearSelection();
			this.activeIndex = this.getMaxFocusableIndex(index + 1);
			this.applyValueToInput();
			this.refreshSlots();
			this.dispatchInputEvent(previousValue);
			this.dispatchChangeEvent(previousValue);
		},
		isAcceptableInputChar(key) {
			if (!key || key.length !== 1) return false;
			if (this.otpType === "alphanumeric") return /^[a-zA-Z0-9]$/.test(key);
			return /^[0-9]$/.test(key);
		},
		getNextFillIndex() {
			if (this.length <= 0) return 0;
			return Math.min(this.value.length, this.length - 1);
		},
		getMaxFocusableIndex(fallbackIndex) {
			const safeFallback = Number.isFinite(fallbackIndex) ? this.normalizeIndex(Number(fallbackIndex)) : this.getNextFillIndex();
			return this.canFocusIndex(safeFallback) ? safeFallback : this.getNextFillIndex();
		},
		canFocusIndex(index) {
			const normalizedIndex = this.normalizeIndex(index);
			if (this.value.charAt(normalizedIndex) !== "") return true;
			return normalizedIndex === this.getNextFillIndex();
		},
		dispatchInputEvent(previousValue) {
			if (this.value === previousValue) return;
			this.$dispatch("rz:inputotp:oninput", {
				value: this.value,
				previousValue,
				activeIndex: this.activeIndex,
				isComplete: this.value.length === this.length,
				length: this.length,
				otpType: this.otpType,
				textTransform: this.textTransform
			});
		},
		dispatchChangeEvent(previousValue) {
			if (this.value === previousValue) return;
			if (this.value.length !== this.length) return;
			this.$dispatch("rz:inputotp:onchange", {
				value: this.value,
				previousValue,
				activeIndex: this.activeIndex,
				length: this.length,
				otpType: this.otpType,
				textTransform: this.textTransform
			});
		},
		refreshSlots() {
			this.buildSlotsState();
			this.updateSlotDom();
		},
		buildSlotsState() {
			const next = [];
			let i = 0;
			while (i < this.length) {
				const char = this.value.charAt(i) || "";
				const isSelected = this.selectedIndexes.includes(i);
				const isActive = this.isFocused && !this.hasSelection() && i === this.activeIndex;
				const hasFakeCaret = this.isFocused && !this.hasSelection() && isActive && char === "";
				next.push({
					char,
					isActive,
					hasFakeCaret,
					isSelected
				});
				i += 1;
			}
			this.slots = next;
		},
		updateSlotDom() {
			const fallbackRoot = this.$el?.closest("[data-alpine-root]") || this.$el;
			(this.slotElements.length > 0 ? this.slotElements : fallbackRoot.querySelectorAll("[data-input-otp-slot=\"true\"]")).forEach((slotElement) => {
				const index = Number(slotElement.dataset.index || "0");
				const state = this.slots[index] || {
					char: "",
					isActive: false,
					hasFakeCaret: false,
					isSelected: false
				};
				slotElement.dataset.active = state.isActive || this.isFocused && state.isSelected ? "true" : "false";
				slotElement.dataset.focused = this.isFocused ? "true" : "false";
				slotElement.dataset.selected = state.isSelected ? "true" : "false";
				slotElement.dataset.focusable = this.canFocusIndex(index) ? "true" : "false";
				if (this.isInvalid) slotElement.setAttribute("aria-invalid", "true");
				else slotElement.removeAttribute("aria-invalid");
				const charElement = slotElement.querySelector("[data-input-otp-char=\"true\"]");
				if (charElement) charElement.textContent = state.char;
				const caretWrapper = slotElement.querySelector("[data-input-otp-caret=\"true\"]");
				if (caretWrapper) {
					if (state.hasFakeCaret) caretWrapper.classList.remove("hidden");
					else caretWrapper.classList.add("hidden");
				}
			});
		},
		normalizeIndex(index) {
			if (this.length <= 0) return 0;
			if (index < 0) return 0;
			if (index > this.length - 1) return this.length - 1;
			return index;
		}
	};
}
// src/js/lib/components/rzScrollArea.js
function rzScrollArea() {
	return {
		hideTimer: null,
		type: "hover",
		orientation: "vertical",
		scrollHideDelay: 600,
		_roViewport: null,
		_roContent: null,
		_dragAxis: null,
		_dragPointerOffset: 0,
		_viewport: null,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			this.type = this.$el.dataset.type || "hover";
			this.orientation = this.$el.dataset.orientation || "vertical";
			this.scrollHideDelay = Number(this.$el.dataset.scrollHideDelay || 600);
			const viewport = this.$refs.viewport;
			if (!viewport) return;
			this._viewport = viewport;
			this.onScroll = this.onScroll.bind(this);
			this.onPointerMove = this.onPointerMove.bind(this);
			this.onPointerUp = this.onPointerUp.bind(this);
			viewport.addEventListener("scroll", this.onScroll, { passive: true });
			const update = () => this.update();
			this._roViewport = new ResizeObserver(update);
			this._roContent = new ResizeObserver(update);
			this._roViewport.observe(viewport);
			if (this.$refs.content) this._roContent.observe(this.$refs.content);
			this.setState(this.type === "always" ? "visible" : "hidden");
			this.update();
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			if (this._viewport) this._viewport.removeEventListener("scroll", this.onScroll);
			window.removeEventListener("pointermove", this.onPointerMove);
			window.removeEventListener("pointerup", this.onPointerUp);
			this._roViewport?.disconnect();
			this._roContent?.disconnect();
			if (this.hideTimer) window.clearTimeout(this.hideTimer);
		},
		/**
		* Executes the `setState` operation.
		* @param {any} state Input value for this method.
		* @returns {any} Returns the result of `setState` when applicable.
		*/
		setState(state) {
			if (this.$refs.scrollbarX) this.$refs.scrollbarX.dataset.state = state;
			if (this.$refs.scrollbarY) this.$refs.scrollbarY.dataset.state = state;
		},
		/**
		* Executes the `setBarMounted` operation.
		* @param {any} axis Input value for this method.
		* @param {any} mounted Input value for this method.
		* @returns {any} Returns the result of `setBarMounted` when applicable.
		*/
		setBarMounted(axis, mounted) {
			const bar = this.$refs[`scrollbar${axis === "vertical" ? "Y" : "X"}`];
			if (!bar) return;
			bar.hidden = !mounted;
		},
		/**
		* Executes the `update` operation.
		* @returns {any} Returns the result of `update` when applicable.
		*/
		update() {
			const viewport = this.$refs.viewport;
			if (!viewport) return;
			this._viewport = viewport;
			const showX = viewport.scrollWidth > viewport.clientWidth;
			const showY = viewport.scrollHeight > viewport.clientHeight;
			this.setBarMounted("horizontal", showX);
			this.setBarMounted("vertical", showY);
			this.updateThumbSizes();
			this.updateThumbPositions();
			this.updateCorner();
			if (this.type === "always") this.setState("visible");
			if (this.type === "auto") this.setState(showX || showY ? "visible" : "hidden");
		},
		/**
		* Executes the `updateThumbSizes` operation.
		* @returns {any} Returns the result of `updateThumbSizes` when applicable.
		*/
		updateThumbSizes() {
			const viewport = this.$refs.viewport;
			if (!viewport) return;
			this._viewport = viewport;
			if (this.$refs.thumbY && this.$refs.scrollbarY && viewport.scrollHeight > 0) {
				const ratio = viewport.clientHeight / viewport.scrollHeight;
				const size = Math.max(this.$refs.scrollbarY.clientHeight * ratio, 18);
				this.$refs.thumbY.style.height = `${size}px`;
			}
			if (this.$refs.thumbX && this.$refs.scrollbarX && viewport.scrollWidth > 0) {
				const ratio = viewport.clientWidth / viewport.scrollWidth;
				const size = Math.max(this.$refs.scrollbarX.clientWidth * ratio, 18);
				this.$refs.thumbX.style.width = `${size}px`;
			}
		},
		/**
		* Executes the `updateThumbPositions` operation.
		* @returns {any} Returns the result of `updateThumbPositions` when applicable.
		*/
		updateThumbPositions() {
			const viewport = this.$refs.viewport;
			if (!viewport) return;
			this._viewport = viewport;
			if (this.$refs.thumbY && this.$refs.scrollbarY && viewport.scrollHeight > viewport.clientHeight) {
				const maxScroll = viewport.scrollHeight - viewport.clientHeight;
				const track = this.$refs.scrollbarY.clientHeight - this.$refs.thumbY.offsetHeight;
				const pos = viewport.scrollTop / maxScroll * Math.max(track, 0);
				this.$refs.thumbY.style.transform = `translate3d(0, ${pos}px, 0)`;
			}
			if (this.$refs.thumbX && this.$refs.scrollbarX && viewport.scrollWidth > viewport.clientWidth) {
				const maxScroll = viewport.scrollWidth - viewport.clientWidth;
				const track = this.$refs.scrollbarX.clientWidth - this.$refs.thumbX.offsetWidth;
				const pos = viewport.scrollLeft / maxScroll * Math.max(track, 0);
				this.$refs.thumbX.style.transform = `translate3d(${pos}px, 0, 0)`;
			}
		},
		/**
		* Executes the `updateCorner` operation.
		* @returns {any} Returns the result of `updateCorner` when applicable.
		*/
		updateCorner() {
			if (!this.$refs.corner) return;
			if (!this.$refs.scrollbarX?.hidden && !this.$refs.scrollbarY?.hidden) {
				this.$refs.corner.hidden = false;
				this.$refs.corner.style.width = `${this.$refs.scrollbarY?.offsetWidth || 0}px`;
				this.$refs.corner.style.height = `${this.$refs.scrollbarX?.offsetHeight || 0}px`;
			} else this.$refs.corner.hidden = true;
		},
		/**
		* Executes the `onScroll` operation.
		* @returns {any} Returns the result of `onScroll` when applicable.
		*/
		onScroll() {
			this.updateThumbPositions();
			if (this.type === "scroll") {
				this.setState("visible");
				if (this.hideTimer) window.clearTimeout(this.hideTimer);
				this.hideTimer = window.setTimeout(() => this.setState("hidden"), this.scrollHideDelay);
			}
		},
		/**
		* Executes the `onPointerEnter` operation.
		* @returns {any} Returns the result of `onPointerEnter` when applicable.
		*/
		onPointerEnter() {
			if (this.type === "hover") {
				if (this.hideTimer) window.clearTimeout(this.hideTimer);
				this.setState("visible");
			}
		},
		/**
		* Executes the `onPointerLeave` operation.
		* @returns {any} Returns the result of `onPointerLeave` when applicable.
		*/
		onPointerLeave() {
			if (this.type === "hover") {
				if (this.hideTimer) window.clearTimeout(this.hideTimer);
				this.hideTimer = window.setTimeout(() => this.setState("hidden"), this.scrollHideDelay);
			}
		},
		/**
		* Executes the `onTrackPointerDown` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `onTrackPointerDown` when applicable.
		*/
		onTrackPointerDown(event) {
			const axis = event.currentTarget?.dataset.orientation || "vertical";
			const scrollbar = this.$refs[`scrollbar${axis === "vertical" ? "Y" : "X"}`];
			if (!scrollbar || scrollbar.hidden) return;
			if (event.target === this.$refs[`thumb${axis === "vertical" ? "Y" : "X"}`]) return;
			const viewport = this.$refs.viewport;
			const thumb = this.$refs[`thumb${axis === "vertical" ? "Y" : "X"}`];
			if (!viewport || !thumb) return;
			const rect = scrollbar.getBoundingClientRect();
			if (axis === "vertical") {
				const clickPos = event.clientY - rect.top - thumb.offsetHeight / 2;
				const track = scrollbar.clientHeight - thumb.offsetHeight;
				const maxScroll = viewport.scrollHeight - viewport.clientHeight;
				viewport.scrollTop = clickPos / Math.max(track, 1) * maxScroll;
			} else {
				const clickPos = event.clientX - rect.left - thumb.offsetWidth / 2;
				const track = scrollbar.clientWidth - thumb.offsetWidth;
				const maxScroll = viewport.scrollWidth - viewport.clientWidth;
				viewport.scrollLeft = clickPos / Math.max(track, 1) * maxScroll;
			}
		},
		/**
		* Executes the `onThumbPointerDown` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `onThumbPointerDown` when applicable.
		*/
		onThumbPointerDown(event) {
			const axis = event.currentTarget?.dataset.orientation || "vertical";
			const thumb = this.$refs[`thumb${axis === "vertical" ? "Y" : "X"}`];
			const scrollbar = this.$refs[`scrollbar${axis === "vertical" ? "Y" : "X"}`];
			if (!thumb || !scrollbar || scrollbar.hidden) return;
			const rect = thumb.getBoundingClientRect();
			this._dragAxis = axis;
			this._dragPointerOffset = axis === "vertical" ? event.clientY - rect.top : event.clientX - rect.left;
			window.addEventListener("pointermove", this.onPointerMove);
			window.addEventListener("pointerup", this.onPointerUp, { once: true });
		},
		/**
		* Executes the `onPointerMove` operation.
		* @param {any} event Input value for this method.
		* @returns {any} Returns the result of `onPointerMove` when applicable.
		*/
		onPointerMove(event) {
			const axis = this._dragAxis;
			const viewport = this.$refs.viewport;
			const scrollbar = this.$refs[`scrollbar${axis === "vertical" ? "Y" : "X"}`];
			const thumb = this.$refs[`thumb${axis === "vertical" ? "Y" : "X"}`];
			if (!axis || !viewport || !scrollbar || !thumb || scrollbar.hidden) return;
			const rect = scrollbar.getBoundingClientRect();
			if (axis === "vertical") {
				const pointer = event.clientY - rect.top;
				const track = scrollbar.clientHeight - thumb.offsetHeight;
				const maxScroll = viewport.scrollHeight - viewport.clientHeight;
				viewport.scrollTop = (pointer - this._dragPointerOffset) / Math.max(track, 1) * maxScroll;
			} else {
				const pointer = event.clientX - rect.left;
				const track = scrollbar.clientWidth - thumb.offsetWidth;
				const maxScroll = viewport.scrollWidth - viewport.clientWidth;
				viewport.scrollLeft = (pointer - this._dragPointerOffset) / Math.max(track, 1) * maxScroll;
			}
		},
		/**
		* Executes the `onPointerUp` operation.
		* @returns {any} Returns the result of `onPointerUp` when applicable.
		*/
		onPointerUp() {
			this._dragAxis = null;
			window.removeEventListener("pointermove", this.onPointerMove);
		}
	};
}
// src/js/lib/components/rzSlider.js
function rzSlider() {
	return {
		min: 0,
		max: 100,
		step: 1,
		orientation: "horizontal",
		disabled: false,
		inverted: false,
		minStepsBetweenThumbs: 0,
		values: [],
		activeThumbIndex: null,
		dragging: false,
		trackEl: null,
		thumbEls: [],
		inputEls: [],
		committedValues: [],
		init() {
			const dataset = this.$el.dataset;
			const assets = this.parseJson(dataset.assets, []);
			const nonce = dataset.nonce;
			this.min = this.parseNumber(dataset.min, 0);
			this.max = this.parseNumber(dataset.max, 100);
			this.step = Math.max(this.parseNumber(dataset.step, 1), Number.EPSILON);
			this.orientation = dataset.orientation || "horizontal";
			this.disabled = this.parseBoolean(dataset.disabled, false);
			this.inverted = this.parseBoolean(dataset.inverted, false);
			this.minStepsBetweenThumbs = Math.max(this.parseNumber(dataset.minStepsBetweenThumbs, 0), 0);
			this.values = this.parseJson(dataset.values, []).map((value) => this.parseNumber(value, this.min));
			this.trackEl = this.$refs.track;
			this.thumbEls = this.$el.querySelectorAll("[data-thumb-index]");
			this.inputEls = this.$el.querySelectorAll("[data-slider-input]");
			this.values = this.applyConstraints(this.values, -1, null);
			this.committedValues = [...this.values];
			this.syncDom();
			this.syncHiddenInputs();
			this.$watch("values", () => this.onValuesChanged());
			if (assets.length > 0) rizzyRequire(assets, nonce);
		},
		handlePointerDown(event) {
			if (this.disabled) return;
			const thumbIndex = this.parseThumbIndex(event.currentTarget);
			if (thumbIndex < 0) return;
			this.activeThumbIndex = thumbIndex;
			this.dragging = true;
			event.currentTarget.focus();
			event.preventDefault();
		},
		handlePointerMove(event) {
			if (this.disabled || !this.dragging || this.activeThumbIndex === null) return;
			const value = this.getPointerValue(event);
			this.values[this.activeThumbIndex] = value;
			this.values = this.applyConstraints(this.values, this.activeThumbIndex, value);
			this.syncDom();
			this.syncHiddenInputs();
		},
		handlePointerUp() {
			const wasDragging = this.dragging;
			this.dragging = false;
			this.activeThumbIndex = null;
			if (wasDragging) this.commitValues();
		},
		handleTrackPointerDown(event) {
			if (this.disabled) return;
			const value = this.getPointerValue(event);
			const thumbIndex = this.getNearestThumbIndex(value);
			if (thumbIndex < 0) return;
			this.activeThumbIndex = thumbIndex;
			this.values[thumbIndex] = value;
			this.values = this.applyConstraints(this.values, thumbIndex, value);
			this.syncDom();
			this.syncHiddenInputs();
			this.commitValues();
			this.focusThumb(thumbIndex);
			event.preventDefault();
		},
		handleThumbKeyDown(event) {
			if (this.disabled) return;
			const thumbIndex = this.parseThumbIndex(event.currentTarget);
			if (thumbIndex < 0) return;
			const largeStep = this.step * 10;
			const current = this.values[thumbIndex] ?? this.min;
			let nextValue = current;
			if (event.key === "ArrowRight" || event.key === "ArrowUp") nextValue = current + this.step;
			else if (event.key === "ArrowLeft" || event.key === "ArrowDown") nextValue = current - this.step;
			else if (event.key === "PageUp") nextValue = current + largeStep;
			else if (event.key === "PageDown") nextValue = current - largeStep;
			else if (event.key === "Home") nextValue = this.min;
			else if (event.key === "End") nextValue = this.max;
			else return;
			this.values[thumbIndex] = nextValue;
			this.values = this.applyConstraints(this.values, thumbIndex, nextValue);
			this.syncDom();
			this.syncHiddenInputs();
			this.commitValues();
			event.preventDefault();
		},
		/**
		* Applies a write to `values` from outside the slider (x-syncprop, Rizzy.$data): the values are
		* normalized to one finite number per thumb and constrained like user input, then the thumbs,
		* ARIA and hidden inputs follow and `change` is dispatched once (CSC-D2, RZUI-063). The
		* slider's own handlers have already synchronized, so for them this is a no-op.
		*/
		onValuesChanged() {
			const normalized = this.normalizeValues(this.values);
			if (!this.sameValues(normalized, this.values)) {
				this.values = normalized;
				return;
			}
			this.syncDom();
			this.syncHiddenInputs();
			if (!this.dragging) this.commitValues();
		},
		/**
		* Dispatches a bubbling `change` on the slider when its values differ from the last committed
		* values: once per key press, track press or completed drag, and once per outside write,
		* never for drag moves or the initial value (CSC-D3).
		*/
		commitValues() {
			if (this.sameValues(this.values, this.committedValues)) return;
			this.committedValues = [...this.values];
			this.$el.dispatchEvent(new Event("change", { bubbles: true }));
		},
		normalizeValues(next) {
			const source = Array.isArray(next) ? next : [next];
			const count = this.thumbEls.length || source.length;
			const values = [];
			for (let index = 0; index < count; index += 1) {
				const parsed = Number(source[index]);
				values.push(source[index] !== null && source[index] !== "" && Number.isFinite(parsed) ? parsed : this.committedValues[index] ?? this.min);
			}
			return this.applyConstraints(values, -1, null);
		},
		sameValues(left, right) {
			if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
			return left.every((value, index) => value === right[index]);
		},
		syncDom() {
			const normalized = this.values.map((value) => this.valueToPercent(value));
			if (normalized.length === 1) normalized.push(this.inverted ? 100 : 0);
			const minPercent = Math.min(...normalized);
			const maxPercent = Math.max(...normalized);
			if (this.trackEl) this.trackEl.dataset.orientation = this.orientation;
			const rangeEl = this.$refs.range;
			if (rangeEl) {
				rangeEl.dataset.orientation = this.orientation;
				if (this.orientation === "vertical") {
					rangeEl.style.bottom = `${minPercent}%`;
					rangeEl.style.height = `${Math.max(maxPercent - minPercent, 0)}%`;
					rangeEl.style.left = "0";
					rangeEl.style.right = "0";
					rangeEl.style.width = "100%";
				} else {
					rangeEl.style.left = `${minPercent}%`;
					rangeEl.style.width = `${Math.max(maxPercent - minPercent, 0)}%`;
					rangeEl.style.top = "0";
					rangeEl.style.bottom = "0";
					rangeEl.style.height = "100%";
				}
			}
			this.thumbEls.forEach((thumbEl) => {
				const index = this.parseThumbIndex(thumbEl);
				const value = this.values[index] ?? this.min;
				const percent = this.valueToPercent(value);
				thumbEl.dataset.orientation = this.orientation;
				thumbEl.setAttribute("aria-valuenow", `${value}`);
				thumbEl.style.position = "absolute";
				if (this.orientation === "vertical") {
					thumbEl.style.left = "50%";
					thumbEl.style.bottom = `${percent}%`;
					thumbEl.style.transform = "translate(-50%, 50%)";
				} else {
					thumbEl.style.top = "50%";
					thumbEl.style.left = `${percent}%`;
					thumbEl.style.transform = "translate(-50%, -50%)";
				}
			});
		},
		syncHiddenInputs() {
			this.inputEls.forEach((inputEl) => {
				const index = this.parseNumber(inputEl.dataset.inputIndex, 0);
				inputEl.value = `${this.values[index] ?? this.min}`;
			});
		},
		applyConstraints(values, changedIndex, requestedValue) {
			const count = values.length;
			if (count === 0) return [this.min];
			let constrained = values.map((value) => this.snapValue(value));
			constrained = constrained.map((value) => this.clampValue(value));
			if (changedIndex >= 0 && changedIndex < count) {
				constrained[changedIndex] = this.snapValue(requestedValue ?? constrained[changedIndex]);
				constrained[changedIndex] = this.clampValue(constrained[changedIndex]);
			} else constrained = [...constrained].sort((a, b) => a - b);
			const gap = this.minStepsBetweenThumbs;
			for (let index = 1; index < count; index += 1) {
				const minimum = constrained[index - 1] + gap;
				if (constrained[index] < minimum) constrained[index] = this.clampValue(this.snapValue(minimum));
			}
			for (let index = count - 2; index >= 0; index -= 1) {
				const maximum = constrained[index + 1] - gap;
				if (constrained[index] > maximum) constrained[index] = this.clampValue(this.snapValue(maximum));
			}
			return constrained;
		},
		snapValue(value) {
			const snapped = this.min + Math.round((value - this.min) / this.step) * this.step;
			return Number(snapped.toFixed(6));
		},
		getNearestThumbIndex(value) {
			if (this.values.length === 0) return -1;
			let nearestIndex = 0;
			let nearestDistance = Number.MAX_VALUE;
			this.values.forEach((current, index) => {
				const distance = Math.abs(current - value);
				if (distance < nearestDistance) {
					nearestDistance = distance;
					nearestIndex = index;
				}
			});
			return nearestIndex;
		},
		getPointerValue(event) {
			if (!this.trackEl) return this.min;
			const rect = this.trackEl.getBoundingClientRect();
			const denominator = this.orientation === "vertical" ? rect.height : rect.width;
			if (denominator <= 0) return this.min;
			let ratio;
			if (this.orientation === "vertical") ratio = (rect.bottom - event.clientY) / denominator;
			else ratio = (event.clientX - rect.left) / denominator;
			ratio = Math.min(Math.max(ratio, 0), 1);
			if (this.inverted) ratio = 1 - ratio;
			const value = this.min + ratio * (this.max - this.min);
			return this.snapValue(this.clampValue(value));
		},
		valueToPercent(value) {
			const range = this.max - this.min;
			if (range <= 0) return 0;
			const normalized = (value - this.min) / range;
			const ratio = this.inverted ? 1 - normalized : normalized;
			return Math.min(Math.max(ratio * 100, 0), 100);
		},
		clampValue(value) {
			return Math.min(Math.max(value, this.min), this.max);
		},
		focusThumb(index) {
			const thumb = this.$el.querySelector(`[data-thumb-index="${index}"]`);
			if (thumb) thumb.focus();
		},
		parseThumbIndex(element) {
			if (!element) return -1;
			return this.parseNumber(element.dataset.thumbIndex, -1);
		},
		parseBoolean(value, fallback) {
			if (value === "true") return true;
			if (value === "false") return false;
			return fallback;
		},
		parseNumber(value, fallback) {
			const parsed = Number(value);
			return Number.isFinite(parsed) ? parsed : fallback;
		},
		parseJson(value, fallback) {
			try {
				return JSON.parse(value || "null") ?? fallback;
			} catch {
				return fallback;
			}
		}
	};
}
// src/js/lib/components/rzQuestionnaire.js
var TEXT_TYPES = /* @__PURE__ */ new Set([
	"text",
	"email",
	"number",
	"password",
	"search",
	"tel",
	"url",
	"date",
	"datetime-local",
	"month",
	"time",
	"week"
]);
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
function rzQuestionnaire() {
	let form = null;
	let items = [];
	let active = 0;
	let listeners = [];
	const skipped = /* @__PURE__ */ new Set();
	const attempted = /* @__PURE__ */ new Set();
	const statuses = /* @__PURE__ */ new Map();
	const listen = (target, type, handler, options) => {
		target.addEventListener(type, handler, options);
		listeners.push(() => target.removeEventListener(type, handler, options));
	};
	const owned = (el) => el.closest("[x-data=\"rzQuestionnaire\"]") === form;
	const isTextField = (el) => el?.tagName === "INPUT" && TEXT_TYPES.has(el.type) || el?.tagName === "TEXTAREA" || el?.tagName === "SELECT";
	return {
		/** The name of the question on screen (read-only). */
		currentItem: null,
		init() {
			form = this.$el;
			items = Array.from(form.querySelectorAll("[data-questionnaire-item]")).filter((item) => owned(item) && !item.hasAttribute("data-disabled"));
			const initial = items.findIndex((item) => item.hasAttribute("data-active"));
			active = initial >= 0 ? initial : 0;
			items.forEach((item) => statuses.set(item, this.computeStatus(item)));
			listen(form, "click", (event) => this.onClick(event));
			listen(form, "change", (event) => this.onAnswer(event));
			listen(form, "input", (event) => this.onAnswer(event));
			listen(form, "keydown", (event) => this.onKeyDown(event));
			listen(form, "submit", (event) => this.onSubmit(event));
			listen(form, "reset", (event) => this.onReset(event));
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
				form.requestSubmit(this.submitButton() ?? void 0);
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
			if (!item || item.hasAttribute("data-required")) return;
			this.clearAnswers(item);
			skipped.add(item);
			attempted.delete(item);
			this.setNames(item, false);
			this.updateStatus(item);
			if (active >= items.length - 1) {
				queueMicrotask(() => form.requestSubmit(this.submitButton() ?? void 0));
				this.render();
			} else this.goTo(active + 1);
		},
		goTo(index) {
			active = Math.max(0, Math.min(index, items.length - 1));
			this.render();
			items[active]?.focus({ preventScroll: true });
			form.dispatchEvent(new CustomEvent("rz:questionnaire:item-change", {
				bubbles: true,
				detail: {
					id: form.id || null,
					item: items[active]?.dataset.name ?? null,
					index: active,
					total: items.length
				}
			}));
		},
		onClick(event) {
			const button = event.target.closest?.("[data-questionnaire-action]");
			if (!button || !owned(button) || button.hidden) return;
			const action = button.dataset.questionnaireAction;
			if (action === "submit") return;
			event.preventDefault();
			if (action === "next") this.next();
			else if (action === "previous") this.previous();
			else if (action === "skip") this.skip();
		},
		onAnswer(event) {
			const item = event.target.closest?.("[data-questionnaire-item]");
			if (!item || !items.includes(item)) return;
			item.removeAttribute("data-invalid-server");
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
			setTimeout(() => {
				skipped.clear();
				attempted.clear();
				items.forEach((item) => {
					this.setNames(item, true);
					statuses.set(item, this.computeStatus(item));
				});
				const initial = items.findIndex((item) => item.dataset.defaultActive === "true");
				active = initial >= 0 ? initial : 0;
				this.render();
			});
		},
		onKeyDown(event) {
			if (event.defaultPrevented || event.isComposing) return;
			const target = event.target;
			const item = items[active];
			if (!item || !item.contains(target) && target !== item) {
				if (!(event.key === "Enter" && (event.ctrlKey || event.metaKey))) return;
			}
			if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
				event.preventDefault();
				if (!event.repeat) this.next();
				return;
			}
			if (event.ctrlKey || event.metaKey || event.altKey) return;
			const controls = this.answerControls(item);
			const index = controls.indexOf(target);
			const typing = isTextField(target);
			switch (event.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (typing && target.value) return;
					if (!controls.length) return;
					if (target.type === "radio" && controls.every((c) => c.type === "radio")) return;
					event.preventDefault();
					const step = event.key === "ArrowDown" ? 1 : -1;
					controls[index < 0 ? step > 0 ? 0 : controls.length - 1 : (index + step + controls.length) % controls.length].focus();
					return;
				}
				case "ArrowLeft":
					if (typing || target.type === "radio") return;
					event.preventDefault();
					this.previous();
					return;
				case "ArrowRight":
					if (typing || target.type === "radio") return;
					if (statuses.get(item) === "unanswered") return;
					event.preventDefault();
					this.next();
					return;
				case "Enter":
					if (controls.includes(target) && (target.checked || typing && target.value)) {
						event.preventDefault();
						this.next();
					}
					return;
			}
			if (typing || event.key.length !== 1) return;
			const key = event.key.toUpperCase();
			const input = Array.from(item.querySelectorAll("[data-questionnaire-choice]")).find((el) => el.dataset.shortcut === key && !el.hasAttribute("data-disabled"))?.querySelector("input");
			if (input) {
				event.preventDefault();
				input.focus();
				input.click();
			}
		},
		hasAnswer(item) {
			return this.answerControls(item).some((control) => control.type === "radio" || control.type === "checkbox" ? control.checked : control.value.trim() !== "");
		},
		computeStatus(item) {
			if (skipped.has(item)) return "skipped";
			return this.hasAnswer(item) ? "answered" : "unanswered";
		},
		updateStatus(item) {
			const status = this.computeStatus(item);
			if (statuses.get(item) === status) return;
			statuses.set(item, status);
			if (status !== "unanswered") attempted.delete(item);
			form.dispatchEvent(new CustomEvent("rz:questionnaire:status-change", {
				bubbles: true,
				detail: {
					id: form.id || null,
					item: item.dataset.name ?? null,
					status
				}
			}));
		},
		isValid(item) {
			if (item.hasAttribute("data-invalid-server")) return false;
			if (skipped.has(item) && !item.hasAttribute("data-required")) return true;
			return this.hasAnswer(item);
		},
		answerControls(item) {
			return Array.from(item.querySelectorAll("input:not([type=hidden]), textarea, select")).filter((control) => control.closest("[data-questionnaire-item]") === item && !control.disabled);
		},
		clearAnswers(item) {
			this.answerControls(item).forEach((control) => {
				if (control.type === "radio" || control.type === "checkbox") control.checked = false;
				else control.value = "";
			});
		},
		setNames(item, named) {
			item.querySelectorAll("[data-questionnaire-answer]").forEach((control) => {
				if (named && control.dataset.name) control.name = control.dataset.name;
				if (!named) control.removeAttribute("name");
			});
		},
		focusAnswer(item) {
			const controls = this.answerControls(item);
			(controls.find((c) => isTextField(c)) ?? controls[0] ?? item).focus({ preventScroll: true });
		},
		submitButton() {
			return Array.from(form.querySelectorAll("[data-questionnaire-action=\"submit\"]")).find(owned) ?? null;
		},
		render() {
			const total = items.length;
			const first = active === 0;
			const last = active >= total - 1;
			this.currentItem = items[active]?.dataset.name ?? null;
			items.forEach((item, index) => {
				const isActive = index === active;
				const status = statuses.get(item) ?? "unanswered";
				const invalid = attempted.has(item) && !this.isValid(item) || item.hasAttribute("data-invalid-server");
				item.hidden = !isActive;
				item.inert = !isActive;
				this.toggle(item, "data-active", isActive);
				item.dataset.status = status;
				this.toggle(item, "data-invalid", invalid);
				if (invalid) item.setAttribute("aria-invalid", "true");
				else item.removeAttribute("aria-invalid");
				const description = item.querySelector("[data-questionnaire-description]");
				const error = item.querySelector("[data-questionnaire-error]");
				if (error) {
					error.hidden = !invalid;
					if (invalid) error.setAttribute("role", "alert");
					else error.removeAttribute("role");
				}
				const describedBy = [description?.id, invalid ? error?.id : null].filter(Boolean).join(" ");
				if (describedBy) item.setAttribute("aria-describedby", describedBy);
				else item.removeAttribute("aria-describedby");
				const keys = ["Meta+Enter", "Control+Enter"];
				if (isActive && item.querySelector("[data-questionnaire-choice]")) keys.push("ArrowUp", "ArrowDown");
				if (isActive && index > 0) keys.push("ArrowLeft");
				if (isActive && !last && status !== "unanswered") keys.push("ArrowRight");
				item.setAttribute("aria-keyshortcuts", keys.join(" "));
				item.querySelectorAll("[data-questionnaire-choice]").forEach((choice) => {
					const input = choice.querySelector("input");
					const checked = !!input?.checked;
					this.toggle(choice, "data-checked", checked);
					this.toggle(choice, "data-unchecked", !checked);
					this.toggle(choice, "data-invalid", invalid);
					if (input) {
						if (invalid) input.setAttribute("aria-invalid", "true");
						else input.removeAttribute("aria-invalid");
					}
				});
				item.querySelectorAll("[data-questionnaire-input]").forEach((input) => {
					const filled = input.value.trim() !== "";
					this.toggle(input, "data-filled", filled);
					this.toggle(input, "data-empty", !filled);
					if (invalid) input.setAttribute("aria-invalid", "true");
					else input.removeAttribute("aria-invalid");
				});
			});
			const item = items[active];
			const optional = item && !item.hasAttribute("data-required");
			this.setVisible("previous", total > 1 && !first);
			this.setVisible("skip", !!optional);
			this.setVisible("next", total > 1 && !last);
			this.setVisible("submit", last);
			form.dataset.current = String(active + 1);
			form.dataset.total = String(total);
			this.toggle(form, "data-first", first);
			this.toggle(form, "data-last", last);
			Array.from(form.querySelectorAll("[data-questionnaire-progress]")).filter(owned).forEach((progress) => {
				const text = (progress.dataset.format || "Question {current} of {total}").replace("{current}", String(active + 1)).replace("{total}", String(total));
				progress.setAttribute("aria-valuemin", "1");
				progress.setAttribute("aria-valuemax", String(total));
				progress.setAttribute("aria-valuenow", String(active + 1));
				progress.setAttribute("aria-valuetext", text);
				if (!progress.hasAttribute("data-custom")) progress.textContent = text;
			});
		},
		setVisible(action, visible) {
			Array.from(form.querySelectorAll(`[data-questionnaire-action="${action}"]`)).filter(owned).forEach((button) => {
				button.hidden = !visible;
				button.inert = !visible;
				this.toggle(button, "data-visible", visible);
				this.toggle(button, "data-hidden", !visible);
				if (visible) {
					button.removeAttribute("aria-hidden");
					button.removeAttribute("tabindex");
				} else {
					button.setAttribute("aria-hidden", "true");
					button.tabIndex = -1;
				}
				if (action === "next" || action === "submit") {
					if (visible) button.setAttribute("aria-keyshortcuts", "Control+Enter Meta+Enter");
					else button.removeAttribute("aria-keyshortcuts");
				}
			});
		},
		toggle(el, name, on) {
			if (on) el.setAttribute(name, "");
			else el.removeAttribute(name);
		}
	};
}
// src/js/runtime/a11y/activeDescendant.js
var NAV_PREV_KEYS = /* @__PURE__ */ new Set(["ArrowUp", "ArrowLeft"]);
var NAV_NEXT_KEYS = /* @__PURE__ */ new Set(["ArrowDown", "ArrowRight"]);
function normalizeOptions(options) {
	return {
		wrap: options.wrap ?? false,
		orientation: options.orientation ?? "vertical",
		typeahead: options.typeahead ?? null,
		scrollBehavior: options.scrollBehavior ?? "auto",
		scrollBlock: options.scrollBlock ?? "nearest",
		getOptionId: options.getOptionId ?? ((option) => option?.id ?? "")
	};
}
function resolveContainer(controller, options) {
	return options.container ?? controller.closest?.("[role=\"listbox\"],[data-active-descendant-container]") ?? controller.parentElement ?? null;
}
function isVisibleOption(option) {
	if (!option || option.getAttribute?.("aria-hidden") === "true") return false;
	if ("hidden" in option && option.hidden) return false;
	return true;
}
function clampIndex(index, count) {
	if (count <= 0) return -1;
	return Math.max(0, Math.min(index, count - 1));
}
function findByTypeahead(options, search) {
	if (!search || typeof options.typeahead !== "function") return -1;
	const index = options.typeahead(search);
	return Number.isInteger(index) ? index : -1;
}
function createActiveDescendant(controller, initialOptions = [], userOptions = {}) {
	if (!controller || typeof controller.setAttribute !== "function") throw new Error("createActiveDescendant requires a valid controlling element.");
	const options = normalizeOptions(userOptions);
	const container = resolveContainer(controller, userOptions);
	let optionElements = [];
	let activeIndex = -1;
	function getOptions() {
		return optionElements.slice();
	}
	function getActiveIndex() {
		return activeIndex;
	}
	function getActiveOption() {
		return activeIndex >= 0 ? optionElements[activeIndex] ?? null : null;
	}
	function clear() {
		activeIndex = -1;
		controller.removeAttribute("aria-activedescendant");
	}
	function validateOptions(elements) {
		const seenIds = /* @__PURE__ */ new Set();
		return elements.filter((option) => {
			if (!option || !isVisibleOption(option)) return false;
			const id = options.getOptionId(option);
			if (!id) throw new Error("Each active descendant option must have a unique id.");
			if (seenIds.has(id)) throw new Error(`Duplicate active descendant option id detected: ${id}`);
			seenIds.add(id);
			return true;
		});
	}
	function scrollActiveOptionIntoView() {
		const activeOption = getActiveOption();
		if (!activeOption || typeof activeOption.scrollIntoView !== "function") return;
		activeOption.scrollIntoView({
			behavior: options.scrollBehavior,
			block: options.scrollBlock,
			inline: "nearest"
		});
	}
	function applyActiveDescendant() {
		const activeOption = getActiveOption();
		if (!activeOption) {
			controller.removeAttribute("aria-activedescendant");
			return null;
		}
		const id = options.getOptionId(activeOption);
		controller.setAttribute("aria-activedescendant", id);
		scrollActiveOptionIntoView();
		return activeOption;
	}
	function setActiveIndex(index) {
		activeIndex = clampIndex(index, optionElements.length);
		return applyActiveDescendant();
	}
	function setActiveOption(option) {
		const index = optionElements.indexOf(option);
		if (index < 0) return null;
		return setActiveIndex(index);
	}
	function move(step) {
		if (!optionElements.length) {
			clear();
			return null;
		}
		if (activeIndex < 0) return setActiveIndex(step > 0 ? 0 : optionElements.length - 1);
		let nextIndex = activeIndex + step;
		if (nextIndex < 0 || nextIndex >= optionElements.length) {
			if (!options.wrap) return null;
			nextIndex = nextIndex < 0 ? optionElements.length - 1 : 0;
		}
		return setActiveIndex(nextIndex);
	}
	function first() {
		return setActiveIndex(0);
	}
	function last() {
		return setActiveIndex(optionElements.length - 1);
	}
	function updateOptions(nextOptions = []) {
		const activeId = controller.getAttribute("aria-activedescendant");
		optionElements = validateOptions(Array.from(nextOptions));
		if (!optionElements.length) {
			clear();
			return [];
		}
		if (!activeId) {
			activeIndex = activeIndex < 0 ? -1 : clampIndex(activeIndex, optionElements.length);
			applyActiveDescendant();
			return getOptions();
		}
		const nextIndex = optionElements.findIndex((option) => options.getOptionId(option) === activeId);
		if (nextIndex < 0) clear();
		else {
			activeIndex = nextIndex;
			applyActiveDescendant();
		}
		return getOptions();
	}
	function isSupportedOrientationKey(key, isPrev) {
		if (options.orientation === "vertical") return isPrev ? key === "ArrowUp" : key === "ArrowDown";
		if (options.orientation === "horizontal") return isPrev ? key === "ArrowLeft" : key === "ArrowRight";
		return isPrev ? NAV_PREV_KEYS.has(key) : NAV_NEXT_KEYS.has(key);
	}
	function onKeydown(event) {
		if (!event) return null;
		if (isSupportedOrientationKey(event.key, true)) {
			event.preventDefault?.();
			return move(-1);
		}
		if (isSupportedOrientationKey(event.key, false)) {
			event.preventDefault?.();
			return move(1);
		}
		if (event.key === "Home") {
			event.preventDefault?.();
			return first();
		}
		if (event.key === "End") {
			event.preventDefault?.();
			return last();
		}
		if (event.key?.length === 1) {
			const typeaheadIndex = findByTypeahead(options, event.key);
			if (typeaheadIndex >= 0) {
				event.preventDefault?.();
				return setActiveIndex(typeaheadIndex);
			}
		}
		return null;
	}
	updateOptions(initialOptions);
	if (container?.addEventListener) container.addEventListener("keydown", onKeydown);
	return {
		destroy() {
			container?.removeEventListener?.("keydown", onKeydown);
		},
		clear,
		reset: clear,
		updateOptions,
		onKeydown,
		move,
		first,
		last,
		setActiveIndex,
		setActiveOption,
		getOptions,
		getActiveIndex,
		getActiveOption
	};
}
// src/js/lib/components/rzSelect.js
var PAGE_STEP = 10;
var ORIGINS = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
};
function itemLabel(item) {
	if (!item) return "";
	return item.dataset.label || item.querySelector("[data-slot=\"select-item-text\"]")?.textContent?.trim() || "";
}
function isDisabledItem(item) {
	return item.getAttribute("aria-disabled") === "true";
}
/**
* RzSelect: a select-only combobox (WAI-ARIA APG). The trigger keeps focus and points at the highlighted
* option with aria-activedescendant; the list is teleported to <body> and placed with Floating UI.
*/
function rzSelect() {
	return {
		open: false,
		value: "",
		label: "",
		placeholder: "",
		placeholderState: null,
		ariaExpanded: "false",
		dataState: "closed",
		side: "bottom",
		contentStyle: {},
		canScrollUp: false,
		canScrollDown: false,
		_scrollTimer: null,
		_root: null,
		_trigger: null,
		_content: null,
		_input: null,
		_active: null,
		_typeahead: null,
		_cleanupAutoUpdate: null,
		_unregisterLayer: null,
		init() {
			this._root = this.$el;
			this.value = this.$el.dataset.value ?? "";
			this.placeholder = this.$el.dataset.placeholderText ?? "";
			this.label = this.$el.querySelector("[data-slot=\"select-value\"]")?.textContent?.trim() ?? "";
			this.placeholderState = this.value ? null : "";
			this._trigger = this.$el.querySelector("[data-select-trigger]");
			this._input = this.$el.querySelector("[data-select-input]");
			this._typeahead = createTypeahead({
				getText: (item) => itemLabel(item),
				getActiveIndex: () => this._active?.getActiveIndex() ?? -1
			});
			this.$nextTick(() => this.syncFromItems());
		},
		destroy() {
			this.teardown();
		},
		getContent() {
			const id = this._root?.dataset.contentId;
			return id ? document.getElementById(id) : null;
		},
		getItems() {
			const content = this._content ?? this.getContent();
			return content ? Array.from(content.querySelectorAll("[data-select-item]")) : [];
		},
		getEnabledItems() {
			return this.getItems().filter((item) => !isDisabledItem(item));
		},
		syncFromItems() {
			const items = this.getItems();
			let selected = null;
			for (const item of items) {
				const isSelected = this.value !== "" && item.dataset.value === this.value;
				item.setAttribute("aria-selected", isSelected ? "true" : "false");
				if (isSelected) selected = item;
			}
			if (selected) {
				this.label = itemLabel(selected);
				this.placeholderState = null;
			} else if (this.value === "") {
				this.label = this.placeholder;
				this.placeholderState = "";
			}
			this.getContent()?.querySelectorAll("[data-slot=\"select-group\"]").forEach((group) => removeMissingReferences(group, ["aria-labelledby"]));
		},
		isDisabled() {
			return !this._trigger || this._trigger.disabled;
		},
		toggle() {
			if (this.open) {
				this.hide();
				return;
			}
			this.show("selected");
		},
		async show(target = "selected") {
			if (this.open || this.isDisabled()) return;
			this.open = true;
			this.ariaExpanded = "true";
			this.dataState = "open";
			this.contentStyle = {
				position: "absolute",
				left: "0px",
				top: "0px",
				visibility: "hidden"
			};
			await this.$nextTick();
			const content = this.getContent();
			if (!content || !this.open) return;
			this._content = content;
			linkToTrigger(this._trigger, content);
			this.registerLayer();
			await this.updatePosition();
			this.startAutoUpdate();
			this.updateScrollButtons();
			this._active?.destroy();
			this._active = createActiveDescendant(this._trigger, this.getEnabledItems(), {
				container: content,
				getOptionId: (option) => option.id
			});
			const items = this._active.getOptions();
			let item = null;
			if (target === "first") item = items[0];
			else if (target === "last") item = items[items.length - 1];
			else item = items.find((option) => option.dataset.value === this.value) ?? items[0];
			this.highlight(item ?? null);
		},
		hide() {
			if (!this.open) return;
			this.open = false;
			this.ariaExpanded = "false";
			this.dataState = "closed";
			this.teardown();
		},
		teardown() {
			this.stopScrolling();
			this.canScrollUp = false;
			this.canScrollDown = false;
			this.teardownAutoUpdate();
			this.unregisterLayer();
			for (const item of this.getItems()) item.removeAttribute("data-highlighted");
			if (this._active) {
				this._active.clear();
				this._active.destroy();
				this._active = null;
			}
		},
		updateScrollButtons() {
			const content = this._content;
			if (!content || !this.open) return;
			const max = content.scrollHeight - content.clientHeight;
			this.canScrollUp = content.scrollTop > 0;
			this.canScrollDown = Math.ceil(content.scrollTop) < max - 1;
			if (!this.canScrollUp && !this.canScrollDown) this.stopScrolling();
		},
		startScrollUp() {
			this.startScrolling(-1);
		},
		startScrollDown() {
			this.startScrolling(1);
		},
		startScrolling(direction) {
			this.stopScrolling();
			const content = this._content;
			if (!content) return;
			const step = this.getItems()[0]?.offsetHeight || 32;
			this._scrollTimer = setInterval(() => {
				content.scrollTop += direction * step;
				this.updateScrollButtons();
				if (direction < 0 && !this.canScrollUp || direction > 0 && !this.canScrollDown) this.stopScrolling();
			}, 50);
		},
		stopScrolling() {
			if (this._scrollTimer) {
				clearInterval(this._scrollTimer);
				this._scrollTimer = null;
			}
		},
		highlight(item) {
			if (!this._active) return;
			if (item) this._active.setActiveOption(item);
			else this._active.clear();
			this.markHighlighted();
		},
		markHighlighted() {
			const active = this._active?.getActiveOption() ?? null;
			for (const item of this.getItems()) if (item === active) item.setAttribute("data-highlighted", "");
			else item.removeAttribute("data-highlighted");
		},
		select(item) {
			if (!item || isDisabledItem(item)) return;
			const value = item.dataset.value ?? "";
			const changed = value !== this.value;
			this.value = value;
			this.label = itemLabel(item);
			this.placeholderState = null;
			for (const option of this.getItems()) option.setAttribute("aria-selected", option === item ? "true" : "false");
			this.hide();
			this._trigger?.focus();
			if (!changed) return;
			if (this._input) {
				this._input.value = value;
				this._input.dispatchEvent(new Event("input", { bubbles: true }));
				this._input.dispatchEvent(new Event("change", { bubbles: true }));
			}
			this._root?.dispatchEvent(new CustomEvent("rz:select:change", {
				bubbles: true,
				detail: {
					id: this._root?.id,
					value
				}
			}));
		},
		selectActive() {
			this.select(this._active?.getActiveOption() ?? null);
		},
		async onTriggerKeydown(event) {
			const key = event.key;
			if (!this.open) {
				if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
					event.preventDefault();
					await this.show("selected");
				} else if (key === "Home" || key === "End") {
					event.preventDefault();
					await this.show(key === "Home" ? "first" : "last");
				} else if (this.isTypeaheadKey(event)) {
					event.preventDefault();
					await this.show("selected");
					this.typeahead(key);
				}
				return;
			}
			switch (key) {
				case "ArrowDown":
					event.preventDefault();
					if (!event.altKey) this.move(1);
					return;
				case "ArrowUp":
					event.preventDefault();
					if (event.altKey) this.selectActive();
					else this.move(-1);
					return;
				case "Home":
					event.preventDefault();
					this._active?.first();
					this.markHighlighted();
					return;
				case "End":
					event.preventDefault();
					this._active?.last();
					this.markHighlighted();
					return;
				case "PageDown":
					event.preventDefault();
					this.move(PAGE_STEP);
					return;
				case "PageUp":
					event.preventDefault();
					this.move(-10);
					return;
				case "Enter":
					event.preventDefault();
					this.selectActive();
					return;
				case "Tab":
					this.selectActive();
					return;
				case "Escape":
					event.preventDefault();
					this.hide();
					return;
				case " ":
					event.preventDefault();
					if (this._typeahead.getBuffer()) this.typeahead(key);
					else this.selectActive();
					return;
				default: if (this.isTypeaheadKey(event)) {
					event.preventDefault();
					this.typeahead(key);
				}
			}
		},
		isTypeaheadKey(event) {
			return event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey;
		},
		move(step) {
			if (!this._active) return;
			const items = this._active.getOptions();
			if (!items.length) return;
			const current = this._active.getActiveIndex();
			const next = current < 0 ? step > 0 ? 0 : items.length - 1 : Math.max(0, Math.min(items.length - 1, current + step));
			this._active.setActiveIndex(next);
			this.markHighlighted();
		},
		typeahead(key) {
			if (!this._active) return;
			const items = this._active.getOptions();
			const index = this._typeahead.search(key, items);
			if (index >= 0) {
				this._active.setActiveIndex(index);
				this.markHighlighted();
			}
		},
		highlightFromPointer(event) {
			const item = event.currentTarget;
			if (!item || isDisabledItem(item) || this._active?.getActiveOption() === item) return;
			this.highlight(item);
		},
		selectFromPointer(event) {
			this.select(event.currentTarget);
		},
		keepTriggerFocus(event) {
			event.preventDefault();
		},
		registerLayer() {
			this.unregisterLayer();
			if (!this._content) return;
			this._unregisterLayer = registerDismissableLayer({
				id: this._root?.id || void 0,
				root: this._content,
				onOutsidePointer: (event) => {
					if (this._trigger?.contains(event.target)) event.preventDefault();
				},
				onDismiss: () => this.hide()
			});
		},
		unregisterLayer() {
			if (this._unregisterLayer) {
				this._unregisterLayer();
				this._unregisterLayer = null;
			}
		},
		startAutoUpdate() {
			this.teardownAutoUpdate();
			if (!this._trigger || !this._content) return;
			this._cleanupAutoUpdate = autoUpdate(this._trigger, this._content, () => {
				this.updatePosition();
			});
		},
		teardownAutoUpdate() {
			if (this._cleanupAutoUpdate) {
				this._cleanupAutoUpdate();
				this._cleanupAutoUpdate = null;
			}
		},
		async updatePosition() {
			if (!this._trigger || !this._content || !this.open) return;
			let availableHeight = 0;
			let triggerWidth = 0;
			const { x, y, placement } = await computePosition(this._trigger, this._content, {
				placement: "bottom-start",
				strategy: "absolute",
				middleware: [
					offset(4),
					flip({ padding: 8 }),
					shift({ padding: 8 }),
					size({
						padding: 8,
						apply({ availableHeight: height, rects }) {
							availableHeight = height;
							triggerWidth = rects.reference.width;
						}
					})
				]
			});
			const side = placement.split("-")[0];
			this.side = side;
			this.contentStyle = {
				position: "absolute",
				left: `${x}px`,
				top: `${y}px`,
				"--radix-select-trigger-width": `${triggerWidth}px`,
				"--radix-select-content-available-height": `${Math.max(0, Math.floor(availableHeight))}px`,
				"--radix-select-content-transform-origin": ORIGINS[side] ?? "top"
			};
		}
	};
}
export { rzCombobox, rzFileInput, rzInputOTP, rzQuestionnaire, rzScrollArea, rzSelect, rzSlider };

//# sourceMappingURL=advanced-input-runtime-DL1643qd.js.map