// Dropdown menu <- shadcn dropdown-menu. Radix focuses an item under the pointer, so shadcn highlights with focus:;
// RizzyUI's menu moves focus only with the keyboard, so items also highlight on hover. Floating UI positions the
// panels, which keep RizzyUI's absolute positioning. The check and radio indicators sit on the right, as in shadcn v4.
import { simple } from './helpers.mjs';

const dir = 'Navigation/RzDropdown';
const hover = 'w-full hover:bg-accent hover:text-accent-foreground';
const indicator = { literal: 'cn-dropdown-menu-item-indicator', add: '[[data-state=unchecked]>&]:hidden' };

export default [
    // transition-none: the script sets left/top on a panel that also has a duration-* class, and CSS's initial
    // transition-property is all, so without it the panel slides from its default position on the first open.
    simple(dir, 'DropdownMenuContent', { literal: 'cn-dropdown-menu-content', add: 'absolute mt-1 transition-none' }, {
        description: 'the dropdown menu panel',
        slotSpecs: { InnerContainer: { structure: '' } },
    }),
    simple(dir, 'DropdownMenuItem', {
        literal: 'cn-dropdown-menu-item',
        add: `${hover} data-[variant=destructive]:hover:bg-destructive/10 data-[variant=destructive]:hover:text-destructive`,
    }, {
        description: 'a dropdown menu item',
        slotSpecs: { Icon: { structure: 'inline-flex shrink-0' } },
    }),
    simple(dir, 'DropdownMenuCheckboxItem', { literal: 'cn-dropdown-menu-checkbox-item', add: hover }, {
        description: 'a dropdown menu checkbox item',
        slotSpecs: { Indicator: indicator, Icon: { structure: '' } },
    }),
    simple(dir, 'DropdownMenuRadioItem', { literal: 'cn-dropdown-menu-radio-item', add: hover }, {
        description: 'a dropdown menu radio item',
        slotSpecs: { Indicator: indicator, Icon: { structure: '' } },
    }),
    simple(dir, 'DropdownMenuLabel', { literal: 'cn-dropdown-menu-label' }, { description: 'a dropdown menu label' }),
    simple(dir, 'DropdownMenuSeparator', { literal: 'cn-dropdown-menu-separator' }, { description: 'a dropdown menu separator' }),
    simple(dir, 'DropdownMenuShortcut', { literal: 'cn-dropdown-menu-shortcut' }, { description: 'a dropdown menu shortcut' }),
    simple(dir, 'DropdownMenuSubTrigger', { literal: 'cn-dropdown-menu-sub-trigger', add: hover }, {
        description: 'a submenu trigger',
        slotSpecs: { Icon: { structure: 'inline-flex shrink-0' }, Chevron: { structure: 'ml-auto' } },
    }),
    simple(dir, 'DropdownMenuSubContent', { literal: 'cn-dropdown-menu-sub-content', add: 'absolute transition-none' }, {
        description: 'a submenu panel',
        slotSpecs: { InnerContainer: { structure: '' } },
    }),
];

// Context menu <- shadcn context-menu. rzContextMenu focuses an item under the pointer, as Radix does, and sets its own
// --rz-context-menu-content-* variables on the fixed panels.
const cm = 'Navigation/RzContextMenu';
const cmPanel = 'transition-none fixed top-0 left-0 max-h-(--rz-context-menu-content-available-height) origin-(--rz-context-menu-content-transform-origin) overflow-y-auto outline-hidden';
const cmIndicator = { literal: 'cn-context-menu-item-indicator', add: 'flex items-center justify-center [[data-state=unchecked]>&]:hidden' };

export const contextMenu = [
    simple(cm, 'ContextMenuTrigger', { literal: 'cn-context-menu-trigger' }, { description: 'the context menu trigger area', owner: 'RzAsChildComponent<ContextMenuTrigger.Slots>' }),
    simple(cm, 'ContextMenuContent', { literal: 'cn-context-menu-content', add: cmPanel }, { description: 'the context menu panel' }),
    simple(cm, 'ContextMenuSubContent', { literal: 'cn-context-menu-sub-content', add: cmPanel }, { description: 'a context submenu panel' }),
    simple(cm, 'ContextMenuItem', { literal: 'cn-context-menu-item' }, { description: 'a context menu item' }),
    simple(cm, 'ContextMenuCheckboxItem', { literal: 'cn-context-menu-checkbox-item' }, {
        description: 'a context menu checkbox item',
        slotSpecs: { Indicator: cmIndicator, Icon: { structure: '' } },
    }),
    simple(cm, 'ContextMenuRadioItem', { literal: 'cn-context-menu-radio-item' }, {
        description: 'a context menu radio item',
        slotSpecs: { Indicator: cmIndicator, Icon: { structure: 'size-2 fill-current' } },
    }),
    simple(cm, 'ContextMenuLabel', { literal: 'cn-context-menu-label' }, { description: 'a context menu label' }),
    simple(cm, 'ContextMenuSeparator', { literal: 'cn-context-menu-separator' }, { description: 'a context menu separator' }),
    simple(cm, 'ContextMenuShortcut', { literal: 'cn-context-menu-shortcut' }, { description: 'a context menu shortcut' }),
    simple(cm, 'ContextMenuSubTrigger', { literal: 'cn-context-menu-sub-trigger', add: 'data-disabled:pointer-events-none data-disabled:opacity-50' }, {
        description: 'a context submenu trigger',
        slotSpecs: { Chevron: { structure: 'ml-auto' } },
    }),
];

// Menubar <- shadcn menubar. rzMenubar focuses an item under the pointer, and Floating UI positions the panels, which
// keep RizzyUI's absolute positioning; a panel shows its submenus, so it does not clip them.
const mb = 'Navigation/RzMenubar';
const mbIndicator = hook => ({ literal: hook, add: '[[data-state=unchecked]>&]:hidden' });

export const menubar = [
    simple(mb, 'RzMenubar', { literal: 'cn-menubar' }, { description: 'a menubar' }),
    simple(mb, 'MenubarTrigger', { literal: 'cn-menubar-trigger' }, { description: 'a menubar trigger', owner: 'RzAsChildComponent<MenubarTrigger.Slots>' }),
    simple(mb, 'MenubarContent', { literal: 'cn-menubar-content', add: 'absolute overflow-visible transition-none' }, {
        description: 'a menubar panel',
        slotSpecs: { InnerContainer: { structure: '' } },
    }),
    simple(mb, 'MenubarSubContent', { literal: 'cn-menubar-sub-content', add: 'absolute top-0 left-full transition-none' }, { description: 'a menubar submenu panel' }),
    simple(mb, 'MenubarItem', { literal: 'cn-menubar-item', add: 'w-full' }, {
        description: 'a menubar item',
        slotSpecs: { Icon: { structure: '' } },
    }),
    simple(mb, 'MenubarCheckboxItem', { literal: 'cn-menubar-checkbox-item', add: 'w-full data-disabled:opacity-50' }, {
        description: 'a menubar checkbox item',
        slotSpecs: { Indicator: mbIndicator('cn-menubar-checkbox-item-indicator') },
    }),
    simple(mb, 'MenubarRadioItem', { literal: 'cn-menubar-radio-item', add: 'w-full' }, {
        description: 'a menubar radio item',
        slotSpecs: { Indicator: mbIndicator('cn-menubar-radio-item-indicator') },
    }),
    simple(mb, 'MenubarLabel', { literal: 'cn-menubar-label' }, { description: 'a menubar label' }),
    // The literal's margins follow the hook, so they win over a style's own, as in shadcn.
    simple(mb, 'MenubarSeparator', [{ literal: 'cn-menubar-separator' }, { from: 'cn-menubar-separator', add: '-mx-1 my-1' }], { description: 'a menubar separator' }),
    simple(mb, 'MenubarShortcut', { literal: 'cn-menubar-shortcut' }, { description: 'a menubar shortcut' }),
    simple(mb, 'MenubarSubTrigger', { literal: 'cn-menubar-sub-trigger', add: 'w-full' }, {
        description: 'a menubar submenu trigger',
        slotSpecs: { Icon: { structure: '' }, Chevron: { structure: 'ml-auto' } },
    }),
];

// Command <- shadcn command (cmdk). The input is framed as shadcn's InputGroup, with the search icon in an inline-start
// addon; group headings carry cmdk's attribute so the group's heading classes apply. rzCommandList renders the groups
// and items, copying the group's classes onto each rendered group.
const cmd = 'Navigation/RzCommand';
const commandItem = { literal: 'cn-command-item', add: 'aria-disabled:pointer-events-none aria-disabled:opacity-50' };
const focusRing = 'has-[[data-slot=command-input]:focus-visible]:border-ring has-[[data-slot=command-input]:focus-visible]:ring-3 has-[[data-slot=command-input]:focus-visible]:ring-ring/50';

export const command = [
    simple(cmd, 'RzCommand', { literal: 'cn-command' }, { description: 'a command palette' }),
    simple(cmd, 'CommandInput', { literal: 'cn-command-input-wrapper' }, {
        description: 'the command search input',
        slotSpecs: {
            Group: [{ literal: 'cn-input-group', add: focusRing }, { literal: 'cn-command-input-group' }],
            Addon: [{ literal: 'cn-input-group-addon' }, { literal: 'cn-input-group-addon-align-inline-start', add: 'pl-2!' }],
            Icon: { literal: 'cn-command-input-icon' },
            Input: [{ literal: 'cn-input' }, { literal: 'cn-input-group-input' }, { literal: 'cn-command-input', add: 'placeholder:text-muted-foreground' }],
        },
    }),
    simple(cmd, 'CommandList', { literal: 'cn-command-list' }, { description: 'the command result list' }),
    simple(cmd, 'CommandEmpty', { literal: 'cn-command-empty' }, { description: 'the command empty state' }),
    simple(cmd, 'CommandGroup', { literal: 'cn-command-group' }, {
        description: 'a command group',
        slotSpecs: { Heading: { structure: '' } },
    }),
    simple(cmd, 'CommandItem', commandItem, { description: 'a command item' }),
    simple(cmd, 'CommandItemTemplate', commandItem, { description: 'a command item template' }),
    simple(cmd, 'CommandSeparator', { literal: 'cn-command-separator' }, { description: 'a command separator' }),
    simple(cmd, 'CommandShortcut', { literal: 'cn-command-shortcut' }, { description: 'a command shortcut' }),
    simple(cmd, 'RzCommandDialog', { literal: 'cn-command-dialog' }, {
        description: 'a command palette in a dialog',
        slotSpecs: { Command: { structure: '' } },
    }),
];

// Navigation menu <- shadcn navigation-menu. Without a viewport (the default, shadcn's viewport={false}) rzNavigationMenu
// places each panel under its trigger with Floating UI, which sets the offset, so a panel stays absolute with no margin
// of its own. With Viewport, rzNavigationMenu moves the open panel into the viewport and sizes it to the panel.
const nav = 'Navigation/RzNavigationMenu';

export const navigationMenu = [
    simple(nav, 'RzNavigationMenu', { literal: 'cn-navigation-menu' }, {
        description: 'a navigation menu',
        slotSpecs: {
            // On narrow screens a panel fills the menu's width, as the viewport there is w-full.
            ViewportWrapper: { literal: 'cn-navigation-menu-viewport-wrapper', add: 'max-md:w-full' },
            Viewport: { literal: 'cn-navigation-menu-viewport' },
            // rzNavigationMenu sets the strip's width and offset to the open panel's trigger.
            Indicator: { literal: 'cn-navigation-menu-indicator', add: 'absolute left-0' },
            IndicatorArrow: { literal: 'cn-navigation-menu-indicator-arrow' },
        },
    }),
    simple(nav, 'NavigationMenuList', { literal: 'cn-navigation-menu-list' }, { description: 'the navigation menu list' }),
    simple(nav, 'NavigationMenuItem', { literal: 'cn-navigation-menu-item' }, { description: 'a navigation menu item' }),
    simple(nav, 'NavigationMenuTrigger', { literal: 'cn-navigation-menu-trigger' }, {
        description: 'a navigation menu trigger',
        slotSpecs: { Icon: { literal: 'cn-navigation-menu-trigger-icon' } },
    }),
    simple(nav, 'NavigationMenuContent', {
        literal: 'cn-navigation-menu-content',
        add: 'absolute z-50 w-auto min-w-[8rem] group-data-[viewport=false]/navigation-menu:mt-0 transition-none',
    }, { description: 'a navigation menu panel' }),
    simple(nav, 'NavigationMenuLink', { literal: 'cn-navigation-menu-link' }, {
        description: 'a navigation menu link',
        owner: 'RzAsChildComponent<NavigationMenuLink.Slots>',
    }),
];
