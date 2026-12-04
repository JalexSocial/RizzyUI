const layerStack = [];

let listenersAttached = false;

function getTopLayer() {
  return layerStack[layerStack.length - 1] ?? null;
}

// Outside pointer and focus go to the top layer that is not transient: a transient layer (a tooltip)
// takes Escape only, so clicking a dialog's backdrop while a tooltip shows still reaches the dialog.
function getTopInteractiveLayer() {
  for (let i = layerStack.length - 1; i >= 0; i--) {
    if (!layerStack[i].transient) return layerStack[i];
  }
  return null;
}

function isNode(value) {
  return !!value && typeof value === 'object' && value.nodeType === 1;
}

function getEventPath(event) {
  if (typeof event.composedPath === 'function') {
    return event.composedPath();
  }

  const path = [];
  let current = event.target ?? null;

  while (current) {
    path.push(current);
    current = current.parentElement ?? null;
  }

  const doc = event.target?.ownerDocument ?? document;
  path.push(doc);
  path.push(doc.defaultView ?? window);

  return path;
}

function isEventOutsideLayer(event, layer) {
  const root = layer.root;
  if (!root || !isNode(root)) {
    return true;
  }

  const path = getEventPath(event);
  if (path.includes(root)) {
    return false;
  }

  return !root.contains(event.target);
}

function emitDismissEvent(layer, reason, originalEvent) {
  const dismissEvent = new CustomEvent('rz:dismiss', {
    bubbles: true,
    cancelable: true,
    detail: {
      reason,
      layerId: layer.id,
      originalEvent
    }
  });

  layer.root.dispatchEvent(dismissEvent);
  return dismissEvent;
}

function runDismiss(layer, reason, originalEvent) {
  const dismissEvent = emitDismissEvent(layer, reason, originalEvent);

  if (dismissEvent.defaultPrevented || originalEvent.defaultPrevented) {
    return;
  }

  layer.onDismiss({ reason, originalEvent, dismissEvent });
}

function onDocumentKeyDown(event) {
  if (event.key !== 'Escape' || event.defaultPrevented) {
    return;
  }

  const layer = getTopLayer();
  if (!layer) {
    return;
  }

  if (typeof layer.onEscape === 'function') {
    layer.onEscape(event);
  }

  if (event.defaultPrevented) {
    return;
  }

  runDismiss(layer, 'escape', event);
}

function onDocumentPointerDown(event) {
  const layer = getTopInteractiveLayer();
  if (!layer || event.defaultPrevented) {
    return;
  }

  if (!isEventOutsideLayer(event, layer)) {
    return;
  }

  if (typeof layer.onOutsidePointer === 'function') {
    layer.onOutsidePointer(event);
  }

  if (event.defaultPrevented) {
    return;
  }

  runDismiss(layer, 'outside-pointer', event);
}

function onDocumentFocusIn(event) {
  const layer = getTopInteractiveLayer();
  if (!layer || !layer.dismissOnOutsideFocus || event.defaultPrevented) {
    return;
  }

  if (!isEventOutsideLayer(event, layer)) {
    return;
  }

  if (typeof layer.onOutsideFocus === 'function') {
    layer.onOutsideFocus(event);
  }

  if (event.defaultPrevented) {
    return;
  }

  runDismiss(layer, 'outside-focus', event);
}

function attachListeners() {
  if (listenersAttached || typeof document === 'undefined') {
    return;
  }

  document.addEventListener('keydown', onDocumentKeyDown, true);
  document.addEventListener('pointerdown', onDocumentPointerDown, true);
  document.addEventListener('focusin', onDocumentFocusIn, true);

  listenersAttached = true;
}

function detachListeners() {
  if (!listenersAttached || typeof document === 'undefined') {
    return;
  }

  document.removeEventListener('keydown', onDocumentKeyDown, true);
  document.removeEventListener('pointerdown', onDocumentPointerDown, true);
  document.removeEventListener('focusin', onDocumentFocusIn, true);

  listenersAttached = false;
}

/**
 * Registers a dismissable overlay layer in a shared stack.
 * Only the top-most layer receives escape/outside dismissal interactions.
 *
 * @param {object} options Registration options.
 * @param {HTMLElement} options.root Root element for the layer.
 * @param {(context: { reason: string, originalEvent: Event, dismissEvent: CustomEvent }) => void} options.onDismiss Called when dismissal is confirmed.
 * @param {(event: KeyboardEvent) => void} [options.onEscape] Optional hook before escape dismissal.
 * @param {(event: PointerEvent) => void} [options.onOutsidePointer] Optional hook before outside pointer dismissal.
 * @param {(event: FocusEvent) => void} [options.onOutsideFocus] Optional hook before outside focus dismissal.
 * @param {boolean} [options.dismissOnOutsideFocus=false] Whether outside focus should dismiss the top layer.
 * @param {string} [options.id] Stable optional layer identifier emitted in rz:dismiss details.
 * @param {boolean} [options.transient=false] A transient layer (a tooltip) takes Escape only: outside
 *   pointer and focus events go to the layer below it, and its root's hidden ancestors are not exposed.
 * @returns {() => void} Unregister function.
 */
export function registerDismissableLayer(options) {
  if (!options || !isNode(options.root)) {
    throw new Error('registerDismissableLayer requires a valid root element.');
  }

  if (typeof options.onDismiss !== 'function') {
    throw new Error('registerDismissableLayer requires an onDismiss callback.');
  }

  const layer = {
    id: options.id ?? `layer-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    root: options.root,
    onDismiss: options.onDismiss,
    onEscape: options.onEscape,
    onOutsidePointer: options.onOutsidePointer,
    onOutsideFocus: options.onOutsideFocus,
    dismissOnOutsideFocus: options.dismissOnOutsideFocus === true,
    transient: options.transient === true
  };

  layerStack.push(layer);
  attachListeners();

  // An open layer must be reachable by assistive technology. A layer teleported to <body> from inside
  // a modal dialog is hidden by the dialog's inert trap (x-trap.inert sets aria-hidden on <body>'s
  // other children, including this layer when it existed before the dialog opened). Expose it while
  // it is open; the trap's own cleanup or the layer's x-show takes over afterwards. The trap hides the
  // child of <body> that holds the layer, which can be a wrapper (a Sheet's overlay wrapper, a Menubar's
  // menu portal), so clear the root and its ancestors up to that child.
  for (let el = layer.transient ? null : layer.root; isNode(el) && el.tagName !== 'BODY' && el.tagName !== 'HTML'; el = el.parentElement) {
    if (el.getAttribute?.('aria-hidden') === 'true') {
      el.removeAttribute('aria-hidden');
    }
  }

  let unregistered = false;

  return function unregisterDismissableLayer() {
    if (unregistered) {
      return;
    }

    unregistered = true;

    const index = layerStack.lastIndexOf(layer);
    if (index !== -1) {
      layerStack.splice(index, 1);
    }

    if (layerStack.length === 0) {
      detachListeners();
    }
  };
}

/**
 * Creates a dismissable-layer manager API bound to the shared module stack.
 *
 * @returns {{ registerLayer: typeof registerDismissableLayer }}
 */
export function createDismissableLayer() {
  return {
    registerLayer: registerDismissableLayer
  };
}
