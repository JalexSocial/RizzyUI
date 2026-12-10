// Select and drawer <- shadcn select (Radix) and drawer (vaul).
//
// RzSelect is a select-only combobox: focus stays on the trigger, so the highlighted item is marked
// data-highlighted where shadcn's Radix items take focus, and shadcn's focus: classes become data-highlighted:.
// rzSelect sets the Radix custom properties shadcn's classes read (trigger width, available height, origin).
// The item's check is always rendered and shows on the selected item (aria-selected).
//
// RzDrawer uses the sheet's runtime; DrawerContent renders vaul's data-vaul-drawer-direction so shadcn's classes
// apply unchanged, and slides in and out with tw-animate classes where vaul animates with script.
import { simple } from './helpers.mjs';

const select = 'Form/RzSelect';
const drawer = 'Feedback/RzDrawer';

const slide = ['bottom', 'top', 'left', 'right']
    .flatMap(side => [
        `data-[vaul-drawer-direction=${side}]:data-open:slide-in-from-${side}`,
        `data-[vaul-drawer-direction=${side}]:data-closed:slide-out-to-${side}`,
    ])
    .join(' ');

export const selectMappings = [
    simple(select, 'SelectTrigger', { literal: 'cn-select-trigger' }, {
        description: 'the select trigger',
        slotSpecs: { Icon: { literal: 'cn-select-trigger-icon' } },
    }),
    // transition-none: the script positions the panel; see DropdownMenuContent in menus.mjs.
    // scroll-py-6 keeps a highlighted item clear of the sticky scroll buttons when it scrolls into view.
    simple(select, 'SelectContent', { literal: 'cn-select-content', add: 'transition-none scroll-py-6' }, {
        description: 'the select list',
        slotSpecs: {
            Viewport: { structure: 'data-[position=popper]:w-full data-[position=popper]:min-w-(--radix-select-trigger-width)' },
            // Inside the scrolling list, so they stick to its ends instead of being Radix's separate elements.
            ScrollUpButton: { literal: 'cn-select-scroll-up-button', add: 'sticky top-0' },
            ScrollDownButton: { literal: 'cn-select-scroll-down-button', add: 'sticky bottom-0' },
        },
    }),
    simple(select, 'SelectGroup', { literal: 'cn-select-group' }, { description: 'a select group' }),
    simple(select, 'SelectLabel', { literal: 'cn-select-label' }, { description: 'a select group label' }),
    simple(select, 'SelectItem', { from: { literal: 'cn-select-item' }, replace: { focus: 'data-highlighted' } }, {
        description: 'a select item',
        slotSpecs: {
            Indicator: [{ literal: 'cn-select-item-indicator' }, { structure: 'invisible in-aria-selected:visible' }],
            IndicatorIcon: { structure: 'pointer-events-none' },
        },
    }),
    simple(select, 'SelectSeparator', { literal: 'cn-select-separator' }, { description: 'a select separator' }),
];

export const drawerMappings = [
    // Some styles' hook sets position: relative; shadcn's own fixed follows the hook, so it wins.
    simple(drawer, 'DrawerContent', [{
        literal: 'cn-drawer-content',
        add: `outline-none data-open:animate-in data-closed:animate-out duration-300 ${slide}`,
    }, { classes: 'fixed' }], {
        description: 'the drawer panel',
        slotSpecs: {
            Overlay: { literal: 'cn-drawer-overlay', add: 'duration-300' },
            Handle: { literal: 'cn-drawer-handle' },
        },
    }),
    simple(drawer, 'DrawerHeader', { literal: 'cn-drawer-header' }, { description: 'the drawer header' }),
    simple(drawer, 'DrawerFooter', { literal: 'cn-drawer-footer' }, { description: 'the drawer footer' }),
    simple(drawer, 'DrawerTitle', { literal: 'cn-drawer-title' }, { description: 'the drawer title' }),
    simple(drawer, 'DrawerDescription', { literal: 'cn-drawer-description' }, { description: 'the drawer description' }),
];
