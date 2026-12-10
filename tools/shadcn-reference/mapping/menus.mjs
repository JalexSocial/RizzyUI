// Dropdown menu <- shadcn dropdown-menu. Radix focuses an item under the pointer, so shadcn highlights with focus:;
// RizzyUI's menu moves focus only with the keyboard, so items also highlight on hover. Floating UI positions the
// panels, which keep RizzyUI's absolute positioning. The check and radio indicators sit on the right, as in shadcn v4.
import { simple } from './helpers.mjs';

const dir = 'Navigation/RzDropdown';
const hover = 'w-full hover:bg-accent hover:text-accent-foreground';
const indicator = { literal: 'cn-dropdown-menu-item-indicator', add: '[[data-state=unchecked]>&]:hidden' };

export default [
    simple(dir, 'DropdownMenuContent', { literal: 'cn-dropdown-menu-content', add: 'absolute mt-1' }, {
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
    simple(dir, 'DropdownMenuSubContent', { literal: 'cn-dropdown-menu-sub-content', add: 'absolute' }, {
        description: 'a submenu panel',
        slotSpecs: { InnerContainer: { structure: '' } },
    }),
];
