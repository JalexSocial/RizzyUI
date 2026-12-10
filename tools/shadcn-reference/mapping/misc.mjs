// Scroll area, resizable handle and carousel buttons <- shadcn scroll-area, resizable and carousel.
import { simple } from './helpers.mjs';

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
