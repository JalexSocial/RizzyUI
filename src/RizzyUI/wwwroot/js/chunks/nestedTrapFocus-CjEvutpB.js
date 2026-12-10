// src/js/runtime/a11y/nestedTrapFocus.js
/**
* Moves focus into overlay content that is teleported to <body> from inside a modal dialog.
*
* The content sits outside the dialog's focus trap. It holds its own nested trap (`x-trap`) while open,
* which pauses the dialog's trap, but Alpine activates that trap a little later (about 15 ms). Until then
* the dialog's trap pulls any focus that leaves the dialog straight back. This calls `focus` and retries
* until focus stays inside `container` (the nested trap is active), for at most `timeoutMs`.
*
* It stops early when focus is already inside, or when `isOpen` reports the content closed.
*
* @param {object} options
* @param {HTMLElement|(() => HTMLElement|null)} options.container The content focus must end up in.
* @param {() => void} options.focus Moves focus to the element that should receive it.
* @param {() => boolean} [options.isOpen] Whether the content is still open.
* @param {number} [options.timeoutMs=500] How long to keep retrying.
*/
function focusInsideNestedTrap({ container, focus, isOpen = () => true, timeoutMs = 500 }) {
	const deadline = Date.now() + timeoutMs;
	const resolve = () => typeof container === "function" ? container() : container;
	const inside = (el) => !!el && el.contains(el.ownerDocument?.activeElement ?? null);
	const attempt = () => {
		const el = resolve();
		if (!el || !isOpen() || inside(el)) return;
		focus();
		if (!inside(el) && Date.now() < deadline) setTimeout(attempt, 16);
	};
	attempt();
}
export { focusInsideNestedTrap as t };

//# sourceMappingURL=nestedTrapFocus-CjEvutpB.js.map