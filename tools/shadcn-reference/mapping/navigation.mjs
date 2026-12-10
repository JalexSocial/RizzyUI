// Tabs <- shadcn tabs. RzTabs renders data-orientation like Radix's Tabs root, and TabsList data-variant, so
// shadcn's group-data-vertical/tabs: and group-data-[variant=line]/tabs-list: classes apply as written.
import { simple } from './helpers.mjs';

const dir = 'Navigation/RzTabs';

export const tabs = [
    simple(dir, 'RzTabs', { literal: 'cn-tabs' }, { description: 'the tabs' }),
    simple(dir, 'TabsList', { literal: 'cn-tabs-list' }, {
        description: 'the tab list',
        variants: [
            {
                accessor: 'c => ((TabsList)c).Variant',
                type: 'TabsListVariant',
                param: 'Variant',
                values: {
                    Default: { literal: 'cn-tabs-list-variant-default' },
                    Line: { literal: 'cn-tabs-list-variant-line' },
                },
            },
        ],
    }),
    simple(dir, 'TabsTrigger', {
        literal: 'cn-tabs-trigger',
        // text-muted-foreground: shadcn's text-foreground/60 is too faint on the list with RizzyUI's softer foreground.
        add: 'cursor-pointer text-muted-foreground group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent '
            + 'data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground '
            + 'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 '
            + 'aria-disabled:pointer-events-none aria-disabled:opacity-50',
    }, { description: 'a tab', owner: 'RzAsChildComponent<TabsTrigger.Slots>' }),
    simple(dir, 'TabsContent', { literal: 'cn-tabs-content' }, { description: 'a tab panel' }),
];

// Accordion <- shadcn accordion. RizzyUI's item has one chevron that turns while the item is open, where shadcn swaps
// a down and an up icon; the content opens with x-collapse, so the item, not the content, carries data-state.
export const accordion = [
    simple('Layout/RzAccordion', 'RzAccordion', { literal: 'cn-accordion' }, { description: 'the accordion' }),
    simple('Layout/RzAccordion', 'AccordionItem', { literal: 'cn-accordion-item' }, {
        description: 'an accordion item',
        slotSpecs: {
            Header: { structure: 'm-0 flex' },
            Button: { literal: 'cn-accordion-trigger', add: 'w-full cursor-pointer' },
            ChevronIcon: ['cn-accordion-trigger-icon', { structure: 'pointer-events-none shrink-0 transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-180' }],
            ChevronIconExpanded: { structure: 'rotate-180' },
            ContentContainerWrapper: { literal: 'cn-accordion-content' },
            ContentContainer: { literal: 'cn-accordion-content-inner', add: 'h-auto' },
        },
    }),
];
