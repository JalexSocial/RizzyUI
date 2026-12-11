import { computePosition, offset, flip, shift } from '@floating-ui/dom';
import { focusFirst, getFocusableElements } from '../../runtime/a11y/focusable.js';

export default function rzNavigationMenu() {
    return {
    activeItemId : null,
    open         : false,
    closeTimeout : null,
    prevIndex    : null,
    list         : null,
    isClosing    : false,
    viewport     : null,
    indicator    : null,

    /* ---------- helpers ---------- */
    _topLevelItems() {
      if (!this.list) return [];
      return Array.from(this.list.querySelectorAll('[data-slot="navigation-menu-item"]'))
        .filter(item => item.parentElement === this.list);
    },

    _contentForItem(item) {
      if (!item) return null;
      const child = Array.from(item.children ?? [])
        .find(candidate => candidate.getAttribute?.('data-slot') === 'navigation-menu-content');
      if (child) return child;

      // In viewport mode the open panel lives in the viewport: find it through its trigger.
      const trigger = Array.from(item.children ?? [])
        .find(candidate => candidate.getAttribute?.('data-slot') === 'navigation-menu-trigger');
      const id = trigger?.getAttribute?.('aria-controls');
      return id ? document.getElementById(id) : null;
    },

    _topLevelControlForItem(item) {
      const content = this._contentForItem(item);
      const candidates = Array.from(item.querySelectorAll('[data-slot="navigation-menu-trigger"], [data-slot="navigation-menu-link"]'));
      return candidates.find(candidate => !content?.contains(candidate)) ?? null;
    },

    _topLevelControls() {
      return this._topLevelItems()
        .map(item => this._topLevelControlForItem(item))
        .filter(Boolean);
    },

    _triggerIndex(id) {
      const content = this._contentEl(id);
      if (!content) return -1;
      const control = this._topLevelControlForItem(this._itemForContent(content));
      return this._topLevelControls().findIndex(item => item === control);
    },

    _controlEl(id) {
      const content = this._contentEl(id);
      return this.$refs[`trigger_${id}`] ?? (content ? this._topLevelControlForItem(this._itemForContent(content)) : null);
    },

    // A panel's item: where it sits, or where it came from while it is open in the viewport.
    _itemForContent(content) {
      return content._rzHome ?? content.closest('[data-slot="navigation-menu-item"]');
    },

    _contentEl(id)   { return document.getElementById(`${id}-content`); },

    _isEditableTarget(target) {
      if (!target || target.nodeType !== 1) return false;
      const tagName = target.tagName?.toLowerCase();
      return target.isContentEditable || ['input', 'select', 'textarea'].includes(tagName);
    },

    _contextFromTarget(target) {
      if (!target || !this.list || this._isEditableTarget(target)) return null;
      if (target.closest?.('[data-slot="navigation-menu-content"]')) return null;

      const control = target.closest?.('[data-slot="navigation-menu-trigger"], [data-slot="navigation-menu-link"]');
      if (!control || !this.list.contains(control)) return null;

      const items = this._topLevelItems();
      const item = items.find(candidate => candidate.contains(control));
      if (!item) return null;

      const content = this._contentForItem(item);
      if (content?.contains(control)) return null;

      const controls = this._topLevelControls();
      const index = controls.findIndex(candidate => candidate === control);
      if (index < 0) return null;

      return { control, item, content, controls, index };
    },

    _focusContent(content) {
      if (!content) return;
      const focused = focusFirst(content);
      if (focused) return;

      if (!content.hasAttribute('tabindex')) {
        content.setAttribute('tabindex', '-1');
      }
      content.focus?.();
    },

    /* ---------- lifecycle ---------- */
    init() {
      // Hide all content panels immediately on initialization to prevent them
      // from being visible by default. this.$el is available synchronously.
      const contentEls = this.$el.querySelectorAll('[data-popover]');
      contentEls.forEach(el => {
        el.style.display = 'none';
      });

      // Defer ref assignment until the DOM is fully patched by window.Alpine.
      this.$nextTick(() => {
        this.list = this.$refs.list;
        this.viewport = this.$refs.viewport ?? null;
        this.indicator = this.$refs.indicator ?? null;
      });
    },

    /* ---------- viewport and indicator ---------- */
    _usesViewport() {
      return !!this.viewport;
    },

    // Moves a panel into the viewport, remembering where it came from so closing can put it back.
    _moveToViewport(content) {
      if (!this.viewport || content.parentElement === this.viewport) return;
      if (!content._rzHome) {
        content._rzHome = content.parentElement;
      }
      this.viewport.appendChild(content);
    },

    _returnHome(content) {
      const home = content?._rzHome;
      if (home && content.parentElement !== home) {
        home.appendChild(content);
      }
    },

    // Runs callback once el's exit animation ends. Hiding on animationend, before the next paint, keeps an element
    // that finished animating from showing again at full opacity for a frame; the timer covers an element with no
    // animation (or a reduced-motion setting that removes it).
    _afterExit(el, callback) {
      let finished = false;
      const onEnd = (e) => {
        if (e.target === el) finish();
      };
      const finish = () => {
        if (finished) return;
        finished = true;
        el.removeEventListener?.('animationend', onEnd);
        callback();
      };
      el.addEventListener?.('animationend', onEnd);
      setTimeout(finish, 350);
    },

    // Hides a panel once its closing animation ends, unless it was opened again in the meantime.
    _hideLater(content, id) {
      this._afterExit(content, () => {
        if (this.open && this.activeItemId === id) return;
        content.style.display = 'none';
        this._returnHome(content);
      });
    },

    _sizeViewport(content) {
      if (!this.viewport || !content) return;
      // Measure the panel at its natural width: inside the viewport it would otherwise wrap to the previous panel's width.
      content.style.width = 'max-content';
      this.viewport.style.setProperty('--radix-navigation-menu-viewport-width', `${content.offsetWidth}px`);
      content.style.width = '';
      this.viewport.style.setProperty('--radix-navigation-menu-viewport-height', `${content.offsetHeight}px`);
    },

    _showViewport() {
      if (!this.viewport) return;
      this.viewport.hidden = false;
      this.viewport.dataset.state = 'open';
    },

    _hideViewport() {
      const viewport = this.viewport;
      if (!viewport) return;
      viewport.dataset.state = 'closed';
      this._afterExit(viewport, () => {
        if (!this.open) viewport.hidden = true;
      });
    },

    _placeIndicator(control) {
      const indicator = this.indicator;
      if (!indicator || !control) return;
      const origin = indicator.offsetParent ?? indicator.parentElement;
      const left = control.getBoundingClientRect().left - (origin?.getBoundingClientRect().left ?? 0);
      indicator.style.width = `${control.offsetWidth}px`;
      indicator.style.transform = `translateX(${left}px)`;
      indicator.hidden = false;
      indicator.dataset.state = 'visible';
    },

    _hideIndicator() {
      const indicator = this.indicator;
      if (!indicator) return;
      indicator.dataset.state = 'hidden';
      this._afterExit(indicator, () => {
        if (!this.open) indicator.hidden = true;
      });
    },

    // In viewport mode the open panel sits after the list, so Tab is routed by hand: from an open trigger into its
    // panel, from the end of the panel to the next trigger, and from the start of the panel back to its trigger.
    _handleViewportTab(e) {
      if (!this._usesViewport() || !this.open || !this.activeItemId) return false;
      const content = this._contentEl(this.activeItemId);
      const control = this._controlEl(this.activeItemId);
      if (!content || !control) return false;

      const target = e.target ?? document.activeElement;
      const focusables = getFocusableElements(content);

      if (target === control && !e.shiftKey) {
        if (!focusables.length) return false;
        e.preventDefault();
        focusables[0].focus();
        return true;
      }

      if (!content.contains(target) || !focusables.length) return false;

      if (e.shiftKey && target === focusables[0]) {
        e.preventDefault();
        control.focus();
        return true;
      }

      if (!e.shiftKey && target === focusables[focusables.length - 1]) {
        const controls = this._topLevelControls();
        const next = controls[controls.indexOf(control) + 1];
        if (!next) return false;
        e.preventDefault();
        next.focus();
        this.closeMenu();
        return true;
      }

      return false;
    },

    /* ---------- event handlers (from events with no params) ---------- */
    toggleActive(e) {
      const id = e.currentTarget.getAttribute('x-ref').replace('trigger_', '');
      (this.activeItemId === id && this.open) ? this.closeMenu() : this.openMenu(id);
    },

    handleKeydown(e) {
      if (e?.key === 'Tab') {
        this._handleViewportTab(e);
        return;
      }
      if (!e || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowDown')) return;

      const target = e.target ?? document.activeElement;
      const context = this._contextFromTarget(target);
      if (!context) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const direction = e.key === 'ArrowLeft' ? -1 : 1;
        const nextIndex = (context.index + direction + context.controls.length) % context.controls.length;
        context.controls[nextIndex]?.focus?.();
        return;
      }

      if (!context.content) return;

      const id = context.content.getAttribute('data-item-id');
      if (!id) return;

      e.preventDefault();
      this.openMenu(id);
      this.$nextTick(() => {
        requestAnimationFrame(() => this._focusContent(context.content));
      });
    },

    /**
     * Executes the `handleTriggerEnter` operation.
     * @param {any} e Input value for this method.
     * @returns {any} Returns the result of `handleTriggerEnter` when applicable.
     */
    handleTriggerEnter(e) {
      const id = e.currentTarget.getAttribute('x-ref').replace('trigger_', '');
      this.cancelClose();
      if (this.activeItemId !== id && !this.isClosing) {
        requestAnimationFrame(() => this.openMenu(id));
      }
    },

    /**
     * Executes the `handleItemEnter` operation.
     * @param {any} e Input value for this method.
     * @returns {any} Returns the result of `handleItemEnter` when applicable.
     */
    handleItemEnter(e) {
      const item = e.currentTarget;
      if (!item) return;

      this.cancelClose();

      const trigger = item.querySelector('[x-ref^="trigger_"]');
      if (trigger) {
        const id = trigger.getAttribute('x-ref').replace('trigger_', '');
        if (this.activeItemId !== id && !this.isClosing) {
          requestAnimationFrame(() => this.openMenu(id));
        }
      } else {
        if (this.open && !this.isClosing) {
          this.closeMenu();
        }
      }
    },

    /**
     * Executes the `handleContentEnter` operation.
     * @returns {any} Returns the result of `handleContentEnter` when applicable.
     */
    handleContentEnter() {
      this.cancelClose();
    },

    /**
     * Executes the `scheduleClose` operation.
     * @returns {any} Returns the result of `scheduleClose` when applicable.
     */
    scheduleClose() {
      if (this.isClosing || this.closeTimeout) return;
      this.closeTimeout = setTimeout(() => this.closeMenu(), 150);
    },

    /**
     * Executes the `cancelClose` operation.
     * @returns {any} Returns the result of `cancelClose` when applicable.
     */
    cancelClose() {
      if (this.closeTimeout) {
        clearTimeout(this.closeTimeout);
        this.closeTimeout = null;
      }
      this.isClosing = false;
    },

    /* ---------- open / close logic with direct DOM manipulation ---------- */
    openMenu(id) {
      this.cancelClose();
      this.isClosing = false;

      const newIdx = this._triggerIndex(id);
      const dir = newIdx > (this.prevIndex ?? newIdx) ? 'end' : 'start';
      const isFirstOpen = this.prevIndex === null;

      // --- Handle outgoing content ---
      if (this.open && this.activeItemId && this.activeItemId !== id) {
        const oldTrig = this.$refs[`trigger_${this.activeItemId}`];
        if (oldTrig) {
          oldTrig.setAttribute('aria-expanded', 'false');
          oldTrig.dataset.state = 'closed';
        }

        const oldId = this.activeItemId;
        const oldEl = this._contentEl(oldId);
        if (oldEl) {
          const outgoingDirection = dir === 'end' ? 'start' : 'end';
          oldEl.setAttribute('data-motion', `to-${outgoingDirection}`);
          this._hideLater(oldEl, oldId);
        }
      }

      // --- Handle incoming content ---
      this.activeItemId = id;
      this.open = true;
      this.prevIndex = newIdx;

      const newTrig = this.$refs[`trigger_${id}`];
      const newControl = this._controlEl(id);
      const newContentEl = this._contentEl(id);

      if (!newControl || !newContentEl) return;

      if (this._usesViewport()) {
        // The viewport is the panel's frame: the panel fills it from its top-left corner.
        this._moveToViewport(newContentEl);
        Object.assign(newContentEl.style, { left: '', top: '', visibility: '' });
        newContentEl.style.display = 'block';
        // Show the viewport before measuring: a panel inside a hidden viewport has no size.
        this._showViewport();
        this._sizeViewport(newContentEl);
      } else {
        // Each panel sits under its own trigger, so a panel still closing (one left a moment ago, or closed by
        // moving onto a plain link) would overlap the new one: hide it now.
        // Search from the list: inside a method called from an event, this.$el is the element that fired it.
        this.list?.querySelectorAll?.('[data-slot="navigation-menu-content"]').forEach(panel => {
          if (panel !== newContentEl && panel.style.display !== 'none') panel.style.display = 'none';
        });

        // The panel is laid out (so it can be measured) but kept invisible until it is placed: shown at once, it
        // would flash for a frame wherever it was last opened.
        newContentEl.style.visibility = 'hidden';
        computePosition(newControl, newContentEl, {
          placement: 'bottom-start',
          middleware: [offset(6), flip(), shift({ padding: 8 })],
        }).then(({ x, y }) => {
          Object.assign(newContentEl.style, { left: `${x}px`, top: `${y}px`, visibility: '' });
        }).catch(() => {
          // The menu was removed (an htmx swap) before the panel could be measured: nothing to place.
          newContentEl.style.visibility = '';
        });

        newContentEl.style.display = 'block';
      }
      this._placeIndicator(newControl);
      if (isFirstOpen) {
        newContentEl.setAttribute('data-motion', 'fade-in');
      } else {
        newContentEl.setAttribute('data-motion', `from-${dir}`);
      }

      this.$nextTick(() => {
        // Trigger state
        if (newTrig) {
          newTrig.setAttribute('aria-expanded', 'true');
          newTrig.dataset.state = 'open';
        }
      });
    },

    /**
     * Executes the `closeMenu` operation.
     * @returns {any} Returns the result of `closeMenu` when applicable.
     */
    closeMenu(e = null) {
      if (!this.open || this.isClosing) return;

      this.isClosing = true;
      this.cancelClose();

      const activeId = this.activeItemId;

      const shouldRestoreFocus = !!(e && e.type === 'keydown' && e.key === 'Escape');
      if (!activeId) {
        this.isClosing = false;
        return;
      }

      const trig = this.$refs[`trigger_${activeId}`];
      if (trig) {
        trig.setAttribute('aria-expanded', 'false');
        trig.dataset.state = 'closed';
      }

      const contentEl = this._contentEl(activeId);
      if (contentEl) {
        contentEl.setAttribute('data-motion', 'fade-out');
        this._hideLater(contentEl, activeId);
      }
      this._hideViewport();
      this._hideIndicator();

      if (shouldRestoreFocus && trig && document.activeElement && contentEl && contentEl.contains(document.activeElement)) {
        trig.focus();
      }

      this.open = false;
      this.activeItemId = null;
      this.prevIndex = null;

      // Use timeout to prevent re-opening immediately on mouse-out -> mouse-in
      setTimeout(() => {
        this.isClosing = false;
      }, 150);
    },
  };
}
