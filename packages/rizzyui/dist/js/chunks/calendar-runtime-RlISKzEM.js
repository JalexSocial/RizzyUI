import { r as rizzyRequire } from "./bootstrap-DZ2mvx1d.js";
// src/js/lib/components/rzCalendar.js
function rzCalendar() {
	let destroyed = false;
	return {
		calendar: null,
		initialized: false,
		/**
		* Executes the `init` operation.
		* @returns {any} Returns the result of `init` when applicable.
		*/
		init() {
			const assets = JSON.parse(this.$el.dataset.assets || "[]");
			const configId = this.$el.dataset.configId;
			const nonce = this.$el.dataset.nonce;
			if (assets.length === 0) {
				console.warn("RzCalendar: No assets configured.");
				return;
			}
			rizzyRequire(assets, {
				success: () => {
					if (destroyed) return;
					this.initCalendar(configId);
				},
				error: (e) => console.error("RzCalendar: Failed to load assets", e)
			}, nonce);
		},
		/**
		* Executes the `initCalendar` operation.
		* @param {any} configId Input value for this method.
		* @returns {any} Returns the result of `initCalendar` when applicable.
		*/
		initCalendar(configId) {
			if (destroyed || this.calendar) return;
			const configElement = document.getElementById(configId);
			if (!configElement) {
				console.error(`RzCalendar: Config element #${configId} not found.`);
				return;
			}
			let rawConfig = {};
			try {
				rawConfig = JSON.parse(configElement.textContent);
			} catch (e) {
				console.error("RzCalendar: Failed to parse config JSON", e);
				return;
			}
			const eventHandlers = {
				onClickDate: (self, e) => {
					this.dispatchCalendarEvent("click-day", {
						event: e,
						dates: self.context.selectedDates
					});
				},
				onClickWeekNumber: (self, number, year, dateEls, e) => {
					this.dispatchCalendarEvent("click-week-number", {
						event: e,
						number,
						year,
						days: dateEls
					});
				},
				onClickMonth: (self, e) => {
					this.dispatchCalendarEvent("click-month", {
						event: e,
						month: self.context.selectedMonth
					});
				},
				onClickYear: (self, e) => {
					this.dispatchCalendarEvent("click-year", {
						event: e,
						year: self.context.selectedYear
					});
				},
				onClickArrow: (self, e) => {
					this.dispatchCalendarEvent("click-arrow", {
						event: e,
						year: self.context.selectedYear,
						month: self.context.selectedMonth
					});
				},
				onChangeTime: (self, e, isError) => {
					this.dispatchCalendarEvent("change-time", {
						event: e,
						time: self.context.selectedTime,
						hours: self.context.selectedHours,
						minutes: self.context.selectedMinutes,
						keeping: self.context.selectedKeeping,
						isError
					});
				}
			};
			const options = {
				...rawConfig.options,
				styles: rawConfig.styles,
				...eventHandlers
			};
			if (window.VanillaCalendarPro) {
				this.calendar = new VanillaCalendarPro.Calendar(this.$refs.calendarEl, options);
				this.calendar.init();
				this.initialized = true;
				this.dispatchCalendarEvent("init", { instance: this.calendar });
			} else console.error("RzCalendar: VanillaCalendar global not found.");
		},
		/**
		* Executes the `dispatchCalendarEvent` operation.
		* @param {any} eventName Input value for this method.
		* @param {any} detail Input value for this method.
		* @returns {any} Returns the result of `dispatchCalendarEvent` when applicable.
		*/
		dispatchCalendarEvent(eventName, detail) {
			const type = `rz:calendar:${eventName}`;
			const provider = typeof this.rzCalendarProviderElement === "function" ? this.rzCalendarProviderElement() : null;
			const markOwner = (event) => {
				if (provider) Object.defineProperty(event, "rzCalendarProvider", { value: provider });
				return event;
			};
			this.$el.dispatchEvent(markOwner(new CustomEvent(type, {
				detail,
				bubbles: true,
				composed: true,
				cancelable: true
			})));
			if (provider && provider.isConnected && !provider.contains(this.$el)) {
				const event = markOwner(new CustomEvent(type, {
					detail,
					bubbles: true,
					composed: true
				}));
				Object.defineProperty(event, "rzCalendarSource", { value: this.$el });
				provider.dispatchEvent(event);
			}
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			destroyed = true;
			if (this.calendar) {
				this.calendar.destroy();
				this.calendar = null;
				this.initialized = false;
				this.dispatchCalendarEvent("destroy", {});
			}
		}
	};
}
// src/js/lib/components/rzCalendarProvider.js
function rzCalendarProvider() {
	let providerElement = null;
	return {
		/**
		* The provider's element, for a calendar in its scope to dispatch its events on.
		* @returns {HTMLElement|null}
		*/
		rzCalendarProviderElement() {
			return providerElement;
		},
		mode: "single",
		dates: [],
		locale: "en-US",
		formatOptions: {},
		/** 
		* The underlying VanillaCalendarPro instance.
		* Available after the 'rz:calendar:init' event fires.
		* Use this to call VCP methods directly (e.g. showMonth, showYear).
		*/
		calendarApi: null,
		_isUpdatingFromCalendar: false,
		_announcedDates: "[]",
		_lastAppliedState: null,
		_handlers: [],
		get date() {
			return this.dates[0] || "";
		},
		set date(val) {
			if (!val) {
				this.dates = [];
				return;
			}
			if (this._isValidIsoDate(val)) this.dates = this._normalize([val]);
		},
		get startDate() {
			return this.dates[0] || "";
		},
		get endDate() {
			return this.dates[this.dates.length - 1] || "";
		},
		get isRangeComplete() {
			return this.mode === "multiple-ranged" && this.dates.length >= 2;
		},
		get formattedDate() {
			if (!this.date) return "";
			return this._format(this.date);
		},
		get formattedRange() {
			if (!this.startDate) return "";
			const start = this._format(this.startDate);
			if (!this.endDate) return start;
			return `${start} - ${this._format(this.endDate)}`;
		},
		init() {
			providerElement = this.$el;
			this.mode = this.$el.dataset.mode || "single";
			this.locale = this.$el.dataset.locale || "en-US";
			try {
				this.formatOptions = JSON.parse(this.$el.dataset.formatOptions || "{}");
			} catch (e) {}
			try {
				const rawDates = JSON.parse(this.$el.dataset.initialDates || "[]");
				this.dates = this._normalize(rawDates);
			} catch (e) {
				this.dates = [];
			}
			this._announcedDates = JSON.stringify(this.dates);
			const ownEvent = (e) => {
				const owner = e.rzCalendarProvider ?? (typeof e.target?.closest === "function" ? e.target.closest("[x-data=\"rzCalendarProvider\"]") : null);
				return !owner || owner === this.$el;
			};
			const initHandler = (e) => {
				if (!ownEvent(e)) return;
				this.calendarApi = e.detail.instance;
				this.syncToCalendar();
			};
			this.$el.addEventListener("rz:calendar:init", initHandler);
			this._handlers.push({
				type: "rz:calendar:init",
				fn: initHandler
			});
			const destroyHandler = (e) => {
				if (!ownEvent(e)) return;
				this.calendarApi = null;
				this._lastAppliedState = null;
			};
			this.$el.addEventListener("rz:calendar:destroy", destroyHandler);
			this._handlers.push({
				type: "rz:calendar:destroy",
				fn: destroyHandler
			});
			const clickHandler = (e) => {
				if (!ownEvent(e)) return;
				this._isUpdatingFromCalendar = true;
				const wasComplete = this.isRangeComplete;
				this.dates = this._normalize(e.detail.dates || []);
				this.syncInputs(true);
				if (!wasComplete && this.isRangeComplete) {
					const detail = {
						start: this.dates[0],
						end: this.dates[this.dates.length - 1]
					};
					this.$el.dispatchEvent(new CustomEvent("rz:calendar:range-complete", {
						detail,
						bubbles: true,
						composed: true
					}));
					const source = e.rzCalendarSource;
					if (source && source.isConnected && !this.$el.contains(source)) source.dispatchEvent(new CustomEvent("rz:calendar:range-complete", {
						detail,
						bubbles: true,
						composed: true
					}));
				}
				this.$nextTick(() => this._isUpdatingFromCalendar = false);
			};
			this.$el.addEventListener("rz:calendar:click-day", clickHandler);
			this._handlers.push({
				type: "rz:calendar:click-day",
				fn: clickHandler
			});
			this.$watch("dates", () => {
				if (this._isUpdatingFromCalendar) return;
				const current = Array.isArray(this.dates) ? this.dates : [];
				const normalized = this._normalize(current);
				if (!Array.isArray(this.dates) || normalized.length !== this.dates.length || normalized.some((v, i) => v !== this.dates[i])) {
					this.dates = normalized;
					return;
				}
				this.syncToCalendar();
				this.syncInputs(true);
			});
		},
		/**
		* Executes the `destroy` operation.
		* @returns {any} Returns the result of `destroy` when applicable.
		*/
		destroy() {
			providerElement = null;
			this._handlers.forEach((h) => this.$el.removeEventListener(h.type, h.fn));
			this._handlers = [];
		},
		/**
		* Writes the dates into the provider's form fields (Name, or StartName/EndName for ranges) and,
		* with `notify`, dispatches a bubbling `change` once the value is complete and differs from the
		* last announced value, so a form or `hx-trigger="change"` reacts without script (decision
		* D-32, Summit SF-058, CSC-D3).
		* @param {boolean} notify Whether to dispatch `change`.
		*/
		syncInputs(notify) {
			const { name, startName, endName } = this.$el.dataset;
			if (!name && !startName && !endName) return;
			this.$el.querySelectorAll(":scope > input[data-calendar-input]").forEach((input) => input.remove());
			const add = (fieldName, value) => {
				const input = document.createElement("input");
				input.type = "hidden";
				input.name = fieldName;
				input.value = value || "";
				input.setAttribute("data-calendar-input", "");
				this.$el.prepend(input);
			};
			let complete = true;
			if (this.mode === "multiple-ranged") {
				if (endName) add(endName, this.dates.length > 1 ? this.endDate : "");
				if (startName) add(startName, this.startDate);
				complete = this.dates.length === 0 || this.dates.length >= 2;
			} else if (name) (this.mode === "multiple" ? [...this.dates].reverse() : [this.dates[0] || ""]).forEach((value) => add(name, value));
			const key = JSON.stringify(this.dates);
			if (notify && complete && key !== this._announcedDates) {
				this._announcedDates = key;
				this.$el.dispatchEvent(new Event("change", { bubbles: true }));
			}
		},
		/**
		* Executes the `syncToCalendar` operation.
		* @returns {any} Returns the result of `syncToCalendar` when applicable.
		*/
		syncToCalendar() {
			if (!this.calendarApi) return;
			let selectedDates = [...this.dates];
			if (this.mode === "multiple-ranged" && this.dates.length >= 2) selectedDates = [`${this.dates[0]}:${this.dates[this.dates.length - 1]}`];
			let selectedMonth, selectedYear, canFocus = false;
			if (this.dates.length > 0) {
				const target = this.parseIsoLocal(this.dates[0]);
				if (!isNaN(target.getTime())) {
					selectedMonth = target.getMonth();
					selectedYear = target.getFullYear();
					canFocus = true;
				}
			}
			const stateKey = JSON.stringify({
				mode: this.mode,
				dates: selectedDates,
				m: selectedMonth,
				y: selectedYear
			});
			if (this._lastAppliedState === stateKey) return;
			this._lastAppliedState = stateKey;
			const params = { selectedDates };
			if (canFocus) {
				params.selectedMonth = selectedMonth;
				params.selectedYear = selectedYear;
			}
			this.calendarApi.set(params, {
				dates: true,
				month: canFocus,
				year: canFocus,
				holidays: false,
				time: false
			});
		},
		_format(isoDateStr) {
			const date = this.parseIsoLocal(isoDateStr);
			if (isNaN(date.getTime())) return isoDateStr;
			return new Intl.DateTimeFormat(this.locale, this.formatOptions).format(date);
		},
		/**
		* Executes the `_extractIsoDates` operation.
		* @param {any} value Input value for this method.
		* @returns {any} Returns the result of `_extractIsoDates` when applicable.
		*/
		_extractIsoDates(value) {
			if (typeof value !== "string") return [];
			return value.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
		},
		/**
		* Executes the `_isValidIsoDate` operation.
		* @param {any} s Input value for this method.
		* @returns {any} Returns the result of `_isValidIsoDate` when applicable.
		*/
		_isValidIsoDate(s) {
			if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
			const [y, m, d] = s.split("-").map(Number);
			const dt = new Date(Date.UTC(y, m - 1, d));
			return dt.getUTCFullYear() === y && dt.getUTCMonth() + 1 === m && dt.getUTCDate() === d;
		},
		/**
		* Executes the `_normalize` operation.
		* @param {any} input Input value for this method.
		* @returns {any} Returns the result of `_normalize` when applicable.
		*/
		_normalize(input) {
			const iso = (Array.isArray(input) ? input : []).flat(Infinity).flatMap((v) => {
				if (typeof v === "string") return this._extractIsoDates(v);
				return [];
			}).filter((s) => this._isValidIsoDate(s));
			if (this.mode === "single") return [...new Set(iso)].sort().slice(0, 1);
			if (this.mode === "multiple-ranged") {
				const sorted = iso.sort();
				if (sorted.length <= 1) return sorted;
				return [sorted[0], sorted[sorted.length - 1]];
			}
			return [...new Set(iso)].sort();
		},
		/**
		* Executes the `parseIsoLocal` operation.
		* @param {any} s Input value for this method.
		* @returns {any} Returns the result of `parseIsoLocal` when applicable.
		*/
		parseIsoLocal(s) {
			const [y, m, d] = s.split("-").map(Number);
			return new Date(y, m - 1, d);
		},
		/**
		* Executes the `toLocalISO` operation.
		* @param {any} dateObj Input value for this method.
		* @returns {any} Returns the result of `toLocalISO` when applicable.
		*/
		toLocalISO(dateObj) {
			return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
		},
		setToday() {
			this.dates = this._normalize([this.toLocalISO(/* @__PURE__ */ new Date())]);
		},
		/**
		* Executes the `addDays` operation.
		* @param {any} n Input value for this method.
		* @returns {any} Returns the result of `addDays` when applicable.
		*/
		addDays(n) {
			if (this.dates.length === 0) return;
			const current = this.parseIsoLocal(this.dates[0]);
			if (isNaN(current.getTime())) return;
			current.setDate(current.getDate() + n);
			this.dates = this._normalize([this.toLocalISO(current)]);
		},
		/**
		* Executes the `setDate` operation.
		* @param {any} dateStr Input value for this method.
		* @returns {any} Returns the result of `setDate` when applicable.
		*/
		setDate(dateStr) {
			this.dates = this._normalize(dateStr ? [dateStr] : []);
		},
		/**
		* Executes the `clear` operation.
		* @returns {any} Returns the result of `clear` when applicable.
		*/
		clear() {
			this.dates = [];
		},
		/**
		* Executes the `toggleDate` operation.
		* @param {any} dateStr Input value for this method.
		* @returns {any} Returns the result of `toggleDate` when applicable.
		*/
		toggleDate(dateStr) {
			let newDates;
			if (this.dates.includes(dateStr)) newDates = this.dates.filter((d) => d !== dateStr);
			else newDates = [...this.dates, dateStr];
			this.dates = this._normalize(newDates);
		}
	};
}
// src/js/lib/components/rzDateEdit.js
function parseDataJson(value, fallback, name) {
	if (!value) return fallback;
	try {
		return JSON.parse(value) ?? fallback;
	} catch (error) {
		console.error(`[rzDateEdit] Invalid JSON in data-${name}.`, error);
		return fallback;
	}
}
var ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;
function isoToDate(value) {
	const match = typeof value === "string" ? ISO_DATE.exec(value) : null;
	if (!match) return value;
	const [, y, mo, d, h = "0", mi = "0", s = "0"] = match;
	return new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s));
}
function isoToTime(value) {
	const match = typeof value === "string" ? ISO_DATE.exec(value) : null;
	return match && match[4] !== void 0 ? `${match[4]}:${match[5]}` : value;
}
function toDateList(value) {
	if (!Array.isArray(value)) return value;
	return value.map((entry) => entry && typeof entry === "object" && !(entry instanceof Date) ? {
		...entry,
		from: isoToDate(entry.from),
		to: isoToDate(entry.to)
	} : isoToDate(entry));
}
/**
* Returns a copy of the server options with ISO dates converted for Flatpickr.
* @param {Record<string, any>} options
*/
function toFlatpickrOptions(options) {
	const result = { ...options };
	for (const key of ["minDate", "maxDate"]) if (key in result) result[key] = isoToDate(result[key]);
	if ("defaultDate" in result) result.defaultDate = Array.isArray(result.defaultDate) ? toDateList(result.defaultDate) : isoToDate(result.defaultDate);
	for (const key of ["enable", "disable"]) if (key in result) result[key] = toDateList(result[key]);
	for (const key of ["minTime", "maxTime"]) if (key in result) result[key] = isoToTime(result[key]);
	return result;
}
function rzDateEdit() {
	let picker = null;
	let destroyed = false;
	return {
		options: {},
		placeholder: "",
		prependText: "",
		/**
		* Reads the server configuration, loads the Flatpickr assets and creates the picker.
		*/
		init() {
			const config = parseDataJson(this.$el.dataset.config, {}, "config");
			const options = config.options && typeof config.options === "object" ? config.options : {};
			this.options = options;
			this.placeholder = config.placeholder || "";
			this.prependText = config.prependText || "";
			const inputElem = document.getElementById(this.$el.dataset.inputId || this.$el.dataset.uid + "-input");
			const assets = parseDataJson(this.$el.dataset.assets, [], "assets");
			const nonce = this.$el.dataset.nonce;
			const createPicker = () => {
				if (destroyed || picker || !inputElem || typeof window.flatpickr !== "function") return;
				picker = window.flatpickr(inputElem, toFlatpickrOptions(options));
			};
			if (!Array.isArray(assets) || assets.length === 0) {
				createPicker();
				return;
			}
			rizzyRequire(assets, {
				success: createPicker,
				error: () => console.error("Failed to load Flatpickr assets.")
			}, nonce).catch(() => {});
		},
		/**
		* Destroys the Flatpickr instance. Alpine calls this when the element is removed, for
		* example by an htmx swap.
		*/
		destroy() {
			destroyed = true;
			if (picker) {
				picker.destroy();
				picker = null;
			}
		}
	};
}
export { rzCalendar, rzCalendarProvider, rzDateEdit };

//# sourceMappingURL=calendar-runtime-RlISKzEM.js.map