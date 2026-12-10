// Dialog, alert dialog and sheet <- shadcn dialog, alert-dialog and sheet. RizzyUI's modals open with Alpine
// transitions, so shadcn's data-open: animations stay inert on the dialogs; the sheet binds data-state and animates.
// The close buttons and the alert dialog's action and cancel are shadcn Buttons, composed from the button's hooks.
import { simple } from './helpers.mjs';

const button = (variant, size, hook) => [{ literal: 'cn-button' }, { structure: 'cursor-pointer' }, `cn-button-variant-${variant}`, `cn-button-size-${size}`, hook];
const widths = {
    ExtraSmall: 'sm:max-w-xs', Small: 'sm:max-w-sm', Medium: 'sm:max-w-md', Large: 'sm:max-w-lg', ExtraLarge: 'sm:max-w-xl',
    TwoXL: 'sm:max-w-2xl', ThreeXL: 'sm:max-w-3xl', FourXL: 'sm:max-w-4xl', FiveXL: 'sm:max-w-5xl', SixXL: 'sm:max-w-6xl', SevenXL: 'sm:max-w-7xl',
};
// Size is optional: unset, the style's own width applies. Set, RizzyUI's width wins over it.
const sizeVariant = owner => ({
    accessor: `c => ((${owner})c).Size`,
    type: 'ModalSize',
    values: Object.fromEntries(Object.entries(widths).map(([size, width]) => [size, { classes: width }])),
});

const dialog = 'Feedback/RzDialog';
const alert = 'Feedback/RzAlertDialog';
const sheet = 'Feedback/RzSheet';

export default [
    simple(dialog, 'DialogContent', { literal: 'cn-dialog-content' }, {
        description: 'the dialog panel',
        slotSpecs: {
            Backdrop: { literal: 'cn-dialog-overlay' },
            CloseButton: button('ghost', 'icon-sm', 'cn-dialog-close'),
            CloseButtonIcon: { structure: 'pointer-events-none shrink-0' },
        },
        variants: [sizeVariant('DialogContent')],
    }),
    simple(dialog, 'DialogHeader', { literal: 'cn-dialog-header' }, { description: 'the dialog header' }),
    simple(dialog, 'DialogFooter', { literal: 'cn-dialog-footer' }, { description: 'the dialog footer' }),
    simple(dialog, 'DialogTitle', { literal: 'cn-dialog-title' }, { description: 'the dialog title' }),
    simple(dialog, 'DialogDescription', { literal: 'cn-dialog-description' }, { description: 'the dialog description' }),

    simple(alert, 'AlertDialogContent', { literal: 'cn-alert-dialog-content' }, {
        description: 'the alert dialog panel',
        slotSpecs: { Backdrop: { literal: 'cn-alert-dialog-overlay' } },
        variants: [sizeVariant('AlertDialogContent')],
    }),
    simple(alert, 'AlertDialogHeader', { literal: 'cn-alert-dialog-header' }, { description: 'the alert dialog header' }),
    simple(alert, 'AlertDialogMedia', { literal: 'cn-alert-dialog-media' }, { description: 'an alert dialog media tile' }),
    simple(alert, 'AlertDialogFooter', { literal: 'cn-alert-dialog-footer' }, { description: 'the alert dialog footer' }),
    simple(alert, 'AlertDialogTitle', { literal: 'cn-alert-dialog-title' }, { description: 'the alert dialog title' }),
    simple(alert, 'AlertDialogDescription', { literal: 'cn-alert-dialog-description' }, { description: 'the alert dialog description' }),
    simple(alert, 'AlertDialogAction', button('default', 'default', 'cn-alert-dialog-action'), {
        description: 'the alert dialog action', owner: 'RzAsChildComponent<AlertDialogAction.Slots>',
    }),
    simple(alert, 'AlertDialogCancel', button('outline', 'default', 'cn-alert-dialog-cancel'), {
        description: 'the alert dialog cancel button', owner: 'RzAsChildComponent<AlertDialogCancel.Slots>',
    }),

    simple(sheet, 'SheetContent', { literal: 'cn-sheet-content' }, {
        description: 'the sheet panel',
        slotSpecs: {
            Overlay: { literal: 'cn-sheet-overlay' },
            CloseButton: button('ghost', 'icon-sm', 'cn-sheet-close'),
            CloseButtonIcon: { structure: 'pointer-events-none shrink-0' },
        },
    }),
    simple(sheet, 'SheetHeader', { literal: 'cn-sheet-header' }, { description: 'the sheet header' }),
    simple(sheet, 'SheetFooter', { literal: 'cn-sheet-footer' }, { description: 'the sheet footer' }),
    simple(sheet, 'SheetTitle', { literal: 'cn-sheet-title' }, { description: 'the sheet title' }),
    simple(sheet, 'SheetDescription', { literal: 'cn-sheet-description' }, { description: 'the sheet description' }),
];

// Popover, tooltip and hover card <- shadcn popover, tooltip and hover-card. Floating UI positions them, so they
// keep RizzyUI's absolute positioning; the tooltip's arrow is a rotated square on the edge, placed by rzTooltip.
export const popups = [
    // transition-none: the script positions the panel; see DropdownMenuContent in menus.mjs.
    simple('Feedback/RzPopover', 'PopoverContent', { literal: 'cn-popover-content', add: 'transition-none' }, { description: 'the popover panel' }),
    simple('Feedback/RzPopover', 'PopoverHeader', { literal: 'cn-popover-header' }, { description: 'a popover header' }),
    simple('Feedback/RzPopover', 'PopoverTitle', { literal: 'cn-popover-title' }, { description: 'a popover title' }),
    simple('Feedback/RzPopover', 'PopoverDescription', { literal: 'cn-popover-description' }, { description: 'a popover description' }),
    simple('Feedback/RzTooltip', 'TooltipContent', { literal: 'cn-tooltip-content', add: 'absolute data-[state=closed]:hidden' }, {
        description: 'the tooltip',
        slotSpecs: {
            Arrow: [{ structure: 'absolute bg-foreground fill-foreground' }, { from: 'cn-tooltip-arrow', add: 'translate-y-0' }],
        },
    }),
    simple('Feedback/RzHoverCard', 'HoverCardContent', {
        literal: 'cn-hover-card-content',
        add: 'absolute top-0 left-0 origin-(--rz-hover-card-transform-origin) transition-none',
    }, { description: 'the hover card' }),
];
