// Scroll area, resizable handle and carousel buttons <- shadcn scroll-area, resizable and carousel.
import { simple, styled } from './helpers.mjs';

// RzScrollArea draws its own scrollbars, absolute over the viewport, which rzScrollArea shows and hides.
const scrollArea = simple('Navigation/RzScrollArea', 'RzScrollArea', { structure: 'relative overflow-hidden' }, {
    description: 'a scroll area',
    slotSpecs: {
        Viewport: { structure: 'size-full rounded-[inherit] focus-visible:ring-ring/50 transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1' },
        ViewportContent: { structure: 'min-w-full table' },
        Scrollbar: {
            literal: 'cn-scroll-area-scrollbar',
            add: 'absolute transition-opacity duration-200 data-[state=hidden]:opacity-0 data-[state=visible]:opacity-100',
        },
        ScrollbarVertical: { structure: 'top-0 right-0' },
        ScrollbarHorizontal: { structure: 'bottom-0 left-0 w-full' },
        Thumb: { literal: 'cn-scroll-area-thumb' },
        Corner: { structure: 'bg-background absolute right-0 bottom-0' },
    },
    variants: [
        {
            accessor: 's => ((RzScrollArea)s).Orientation',
            type: 'Orientation',
            param: 'Orientation',
            values: {
                Vertical: { slots: { Viewport: { structure: 'overflow-y-scroll overflow-x-hidden' } } },
                Horizontal: { slots: { Viewport: { structure: 'overflow-x-scroll overflow-y-hidden whitespace-nowrap' } } },
            },
        },
    ],
});

// A carousel button is shadcn's small outline icon button, placed beside (or, vertical, above and below) the slides.
const carouselButton = (type, hook, position) => simple('Layout/RzCarousel', type,
    [{ literal: 'cn-button' }, { literal: 'cn-button-variant-outline' }, { literal: 'cn-button-size-icon-sm' }, { literal: hook, add: position }], {
        description: `the carousel's ${type === 'CarouselNext' ? 'next' : 'previous'} button`,
        owner: `RzAsChildComponent<${type}.Slots>`,
        slotSpecs: { ButtonIcon: { structure: '' } },
    });
const vertical = 'group-data-[orientation=vertical]/carousel:left-1/2 group-data-[orientation=vertical]/carousel:-translate-x-1/2 group-data-[orientation=vertical]/carousel:translate-y-0 group-data-[orientation=vertical]/carousel:rotate-90';

export default [
    scrollArea,
    simple('Navigation/RzScrollArea', 'ScrollBar', { literal: 'cn-scroll-area-scrollbar' }, {
        description: 'a scroll area scrollbar',
        slotSpecs: { Thumb: { literal: 'cn-scroll-area-thumb' } },
    }),
    // shadcn's grip is a bar with no icon.
    simple('Layout/RzResizable', 'ResizableHandle', {
        literal: 'cn-resizable-handle',
        add: 'shrink-0 touch-none aria-[orientation=vertical]:cursor-ew-resize aria-[orientation=horizontal]:cursor-ns-resize data-[disabled]:cursor-default',
    }, {
        description: 'a resizable handle',
        slotSpecs: { Grip: { literal: 'cn-resizable-handle-icon' }, GripIcon: { structure: 'hidden' } },
    }),
    carouselButton('CarouselPrevious', 'cn-carousel-previous', `top-1/2 -left-12 -translate-y-1/2 group-data-[orientation=vertical]/carousel:-top-12 ${vertical}`),
    carouselButton('CarouselNext', 'cn-carousel-next', `top-1/2 -right-12 -translate-y-1/2 group-data-[orientation=vertical]/carousel:top-auto group-data-[orientation=vertical]/carousel:-bottom-12 group-data-[orientation=vertical]/carousel:right-auto ${vertical}`),
];

const codeBlock = 'Display/RzCodeBlock';

export const codeBlockMappings = [
    simple(codeBlock, 'RzCodeBlock', { literal: 'cn-code-block' }, {
        description: 'a code block',
        variants: [
            {
                accessor: 'c => ((RzCodeBlock)c).Variant',
                type: 'CodeBlockVariant',
                param: 'Variant',
                values: { Default: 'cn-code-block-variant-default', Destructive: 'cn-code-block-variant-destructive' },
            },
        ],
    }),
    simple(codeBlock, 'CodeBlockHeader', { literal: 'cn-code-block-header' }, { description: 'a code block\'s header' }),
    simple(codeBlock, 'CodeBlockTitle', { literal: 'cn-code-block-title' }, { description: 'a code block\'s title' }),
    simple(codeBlock, 'CodeBlockFooter', { literal: 'cn-code-block-footer' }, { description: 'a code block\'s footer' }),
    simple(codeBlock, 'CodeBlockActions', { literal: 'cn-code-block-actions' }, { description: 'a code block\'s actions' }),
    simple(codeBlock, 'CodeBlockContent', { literal: 'cn-code-block-content', add: '[counter-reset:line]' }, {
        description: 'a code block\'s content',
        slotSpecs: { Code: { literal: 'cn-code-block-code' } },
    }),
    simple(codeBlock, 'CodeBlockLine', { literal: 'cn-code-block-line' }, {
        description: 'a code block line',
        slotSpecs: { Content: { structure: 'min-w-0' } },
        variants: [
            {
                accessor: 'c => ((CodeBlockLine)c).Variant',
                type: 'CodeBlockLineVariant',
                param: 'Variant',
                values: {
                    Default: 'cn-code-block-line-variant-default',
                    Added: 'cn-code-block-line-variant-added',
                    Removed: 'cn-code-block-line-variant-removed',
                    Highlighted: 'cn-code-block-line-variant-highlighted',
                },
            },
        ],
    }),
    // shadcn's copy button is an extra-small ghost icon button.
    simple(codeBlock, 'CodeBlockCopyButton', [{ literal: 'cn-button' }, { literal: 'cn-button-variant-ghost' }, { literal: 'cn-button-size-icon-xs' }, { literal: 'cn-code-block-copy-button' }], {
        description: 'a code block\'s copy button',
        slotSpecs: {
            CopyIcon: { structure: 'in-data-copied:hidden' },
            CopiedIcon: { structure: 'hidden in-data-copied:block' },
            Status: { structure: 'sr-only' },
        },
    }),
];

// Calendar <- shadcn calendar. RzCalendar renders vanilla-calendar-pro, so its parts take the classes of
// shadcn's react-day-picker parts: the root's cell size and radius, ghost navigation buttons, the caption
// label and the day button. Range state comes from the library's data-vc-date-* attributes.
const dayState = [
    'rounded-(--cell-radius) border-0 p-0 text-sm font-normal',
    'group-data-[vc-date-today]:bg-muted group-data-[vc-date-today]:text-foreground',
    "group-data-[vc-date-selected='']:bg-primary! group-data-[vc-date-selected='']:text-primary-foreground!",
    'group-data-[vc-date-month=prev]:text-muted-foreground! group-data-[vc-date-month=next]:text-muted-foreground!',
    'group-data-[vc-date-disabled]:text-muted-foreground group-data-[vc-date-disabled]:opacity-50',
    'group-data-[vc-date-selected=middle]:rounded-none group-data-[vc-date-selected=middle]:bg-muted! group-data-[vc-date-selected=middle]:text-foreground!',
    'group-data-[vc-date-selected=first]:bg-primary! group-data-[vc-date-selected=first]:text-primary-foreground!',
    'group-data-[vc-date-selected=last]:bg-primary! group-data-[vc-date-selected=last]:text-primary-foreground!',
    'group-data-[vc-date-selected=first-and-last]:bg-primary! group-data-[vc-date-selected=first-and-last]:text-primary-foreground!',
].join(' ');
const arrow = side => [
    { literal: 'cn-button' },
    { literal: 'cn-button-variant-ghost' },
    { classes: `absolute top-0 ${side}-0 z-10 size-(--cell-size) p-0 select-none aria-disabled:opacity-50 rizzy-vc-arrow` },
];
const pick = 'flex items-center justify-center rounded-(--cell-radius) p-2 text-sm hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-selected:bg-primary aria-selected:text-primary-foreground';
const timeInput = 'bg-transparent p-1 rounded-md border border-input focus:ring-1 focus:ring-ring text-sm w-8 text-center appearance-none';

export const calendarMappings = [
    simple('Form/RzCalendar', 'RzCalendar', { structure: 'w-fit' }, {
        description: 'the calendar',
        slotSpecs: {
            Root: { literal: 'cn-calendar', add: 'w-fit rounded-lg border text-foreground' },
            Header: { structure: 'relative flex h-(--cell-size) w-full items-center justify-center px-(--cell-size) mb-4' },
            HeaderContent: [{ literal: 'cn-calendar-caption' }, { classes: 'flex items-center justify-center gap-1 text-sm font-medium select-none' }],
            Month: [{ literal: 'cn-calendar-caption-label' }, { classes: 'rounded-(--cell-radius) px-1 text-sm font-medium cursor-pointer transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50' }],
            Year: [{ literal: 'cn-calendar-caption-label' }, { classes: 'rounded-(--cell-radius) px-1 text-sm font-medium cursor-pointer transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50' }],
            ArrowPrev: arrow('left'),
            ArrowNext: arrow('right'),
            Grid: { structure: 'w-full' },
            Weekdays: { structure: 'flex w-full' },
            Weekday: { structure: 'flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground! select-none' },
            Dates: { structure: 'mt-2 grid w-full grid-cols-7 gap-y-2' },
            DayCell: {
                structure: 'group/day group relative aspect-square size-full p-0 text-center select-none focus-within:z-20 data-[vc-date-selected=first]:rounded-l-(--cell-radius) data-[vc-date-selected=first]:bg-muted data-[vc-date-selected=middle]:bg-muted data-[vc-date-selected=last]:rounded-r-(--cell-radius) data-[vc-date-selected=last]:bg-muted data-[vc-date-selected=first-and-last]:bg-transparent',
            },
            DayButton: [{ literal: 'cn-button' }, { literal: 'cn-button-variant-ghost' }, { literal: 'cn-calendar-day-button' }, { classes: dayState }],
            // CaptionLayout dropdowns, which rzCalendar builds: shadcn's dropdowns, dropdown_root, dropdown and the
            // dropdown caption_label. The native list lies transparent over the label, so the platform picker opens.
            Dropdowns: { structure: 'flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium' },
            // shadcn's own utilities on these elements beat the style's hook classes (its radius and text size), so
            // the ones a style also sets follow the hook.
            DropdownRoot: [{ structure: 'relative' }, 'cn-calendar-dropdown-root', { classes: 'rounded-(--cell-radius)' }],
            Dropdown: { structure: 'absolute inset-0 cursor-pointer bg-popover opacity-0' },
            CaptionLabel: [
                { structure: 'flex items-center gap-1 select-none [&>svg]:size-3.5 [&>svg]:text-muted-foreground' },
                'cn-calendar-caption-label',
                { classes: 'rounded-(--cell-radius) text-sm font-medium' },
            ],
            Months: { structure: 'grid grid-cols-3 gap-2 w-full sm:w-64' },
            MonthsMonth: { structure: pick },
            Years: { structure: 'grid grid-cols-4 gap-2 w-full sm:w-64' },
            YearsYear: { structure: pick },
            Time: { structure: 'flex flex-col items-center justify-center border-t border-border mt-3 pt-3 gap-2' },
            TimeContent: { structure: 'flex items-center gap-1' },
            TimeHour: { structure: timeInput },
            TimeMinute: { structure: timeInput },
            TimeKeeping: { structure: 'ml-2 px-2 py-1 rounded-md bg-secondary text-secondary-foreground text-xs font-medium cursor-pointer hover:bg-secondary/80' },
            TimeRanges: { structure: 'w-full space-y-2' },
            TimeRange: { structure: 'w-full accent-primary h-2 bg-secondary rounded-lg appearance-none cursor-pointer' },
        },
    }),
];

// Toast: RzToastProvider keeps its own (hand-written) structure, with status tints shadcn's sonner toasts don't
// have; each style gives the toast shadcn's radius.
export const toast = [
    styled('Feedback/RzToast', 'RzToastProvider', null, {
        description: 'toast providers and toast items',
        handWrittenStructure: true,
        slotSpecs: { Toast: 'cn-toast' },
        // The parity test compares whole slots, and this structure is not shadcn's.
        skipParity: true,
    }),
];
