// RizzyUI components shadcn/ui has no counterpart for, styled from the nearest shadcn control so that they change
// with the style: their layout stays RizzyUI's (structure), their look comes from that control's hooks. None has a
// shadcn class string to compare with, so the parity test skips them.
import { simple } from './helpers.mjs';

const derived = options => ({ skipParity: true, ...options });

// The radius a style gives small controls (inputs): rounded-md in Vega, none in Lyra, a pill in Maia.
const controlRadius = { from: 'cn-input', keep: ['rounded'] };

// The radius of the style's cards (rounded-xl in Vega, none in Lyra), for frames; rounded-t or rounded-b for one end.
const cardRadius = { from: 'cn-card', keep: ['rounded'], drop: ['img'] };
const cardRadiusAt = side => ({ ...cardRadius, replace: { rounded: `rounded-${side}` } });

// A button's look: cn-button and its variant and size hooks, as shadcn's Button renders them.
const button = (variant, size) => [{ literal: 'cn-button' }, { literal: `cn-button-variant-${variant}` }, { literal: `cn-button-size-${size}` }];

// RizzyUI's solid buttons hover at 90% for contrast (see button.mjs).
const primary = { from: 'cn-button-variant-default', replace: { 'bg-primary/80': 'bg-primary/90' } };

// A checkbox's look for a box RizzyUI draws next to a hidden native input (the .peer): the size, radius, border, fill
// and focus ring of shadcn's checkbox, keyed to the input's state instead of the box's own.
const peerCheckbox = {
    from: 'cn-checkbox',
    keep: ['size', 'rounded', 'shadow', 'transition', 'ring-ring', 'ring-1', 'ring-2', 'ring-3', 'ring-[', 'border-input', 'border-ring', 'border-primary', 'bg-input', 'bg-primary'],
    drop: ['aria-', 'field'],
    replace: { 'data-checked': 'group-has-[.peer:checked]', 'focus-visible': 'group-has-[.peer:focus-visible]' },
};

export default [
    // Dark mode toggle <- shadcn's outline icon button.
    // Chart <- shadcn chart. Chart.js draws on a canvas; rzChart replaces its canvas tooltip with the Tooltip slots,
    // shadcn's ChartTooltipContent: the hook for the box, its own classes for the rows.
    simple('Display/RzChart', 'RzChart', { structure: 'h-full w-full' }, derived({
        description: 'the chart',
        slotSpecs: {
            // The chart fills a parent with a height; without one, height:100% is auto and the 2:1 aspect ratio
            // (Chart.js's default) applies instead.
            Container: { structure: 'relative aspect-[2/1] h-full w-full' },
            Canvas: { structure: 'h-full w-full' },
            Tooltip: [{ literal: 'cn-chart-tooltip' }, { structure: 'pointer-events-none absolute top-0 left-0 z-10 transition-[opacity,transform] duration-100' }],
            TooltipLabel: { structure: 'font-medium' },
            TooltipItem: { structure: 'flex w-full items-center gap-2' },
            TooltipIndicator: { structure: 'size-2.5 shrink-0 rounded-[2px]' },
            TooltipItemLabel: { structure: 'text-muted-foreground' },
            TooltipItemValue: { structure: 'text-foreground ml-auto font-mono font-medium tabular-nums' },
        },
    })),
    simple('Theme/RzDarkMode', 'RzDarkModeToggle', button('outline', 'icon'), derived({
        description: 'the dark mode toggle',
        slotSpecs: { Icon: { structure: 'size-5 transition-transform duration-300 ease-out' } },
    })),

    // Search button <- shadcn's outline button, laid out like a search field.
    simple('Layout/RzSearchButton', 'RzSearchButton', [
        ...button('outline', 'default'),
        { structure: 'w-full cursor-pointer justify-between' },
        { classes: 'font-normal text-muted-foreground' },
    ], derived({
        description: 'the search button',
        slotSpecs: { InnerContainer: { structure: 'flex items-center gap-2' }, IconSpan: { structure: 'inline-flex' } },
    })),

    // Back to top <- shadcn's icon button, fixed to the corner, in RizzyUI's variants and sizes.
    simple('Utility/RzBackToTop', 'RzBackToTop', [
        { literal: 'cn-button' },
        { structure: 'fixed right-8 bottom-8 z-50 cursor-pointer shadow-md hover:shadow-lg' },
    ], derived({
        description: 'the back to top button',
        owner: 'RzAsChildComponent<RzBackToTop.Slots>',
        slotSpecs: { Icon: { structure: 'shrink-0' } },
        variants: [
            {
                accessor: 'c => ((RzBackToTop)c).Variant',
                type: 'ThemeVariant',
                values: {
                    Default: primary,
                    Secondary: { literal: 'cn-button-variant-secondary' },
                    Ghost: [{ literal: 'cn-button-variant-ghost' }, { structure: 'shadow-none hover:shadow-none' }],
                },
            },
            {
                accessor: 'c => ((RzBackToTop)c).Size',
                type: 'Size',
                values: {
                    Small: { slots: { Base: 'cn-button-size-icon-sm', Icon: { structure: 'size-4' } } },
                    Medium: { slots: { Base: 'cn-button-size-icon', Icon: { structure: 'size-5' } } },
                    Large: { slots: { Base: 'cn-button-size-icon-lg', Icon: { structure: 'size-6' } } },
                },
            },
        ],
        compounds: [
            { when: 'c => ((RzBackToTop)c).Outline', value: [{ literal: 'cn-button-variant-outline' }, { classes: 'text-foreground' }] },
        ],
    })),

    // Data table selection checkboxes (native inputs) <- shadcn checkbox: its size, radius and focus ring, with the
    // primary color for the check.
    ...['DataTableRowSelectCheckbox', 'DataTableSelectAllCheckbox'].map(type =>
        simple('DataTable/RzDataTable', type, [
            { structure: 'shrink-0 align-middle accent-primary outline-none' },
            { from: 'cn-checkbox', keep: ['size', 'rounded', 'ring-ring', 'ring-1', 'ring-2', 'ring-3', 'ring-['], drop: ['aria-', 'field'] },
        ], derived({ description: type === 'DataTableRowSelectCheckbox' ? 'a row selection checkbox' : 'the select all checkbox' }))),

    // Checkbox group item box <- shadcn checkbox, checked through the item's hidden input.
    {
        property: 'CheckboxGroupItemIndicator',
        type: 'CheckboxGroupItemIndicatorStyles',
        description: 'a checkbox group item\'s box',
        file: 'src/RizzyUI/Components/Form/RzCheckboxGroup/Styling/CheckboxGroupItemIndicatorStyles.Default.g.cs',
        declaration: 'public static partial class CheckboxGroupItemIndicatorStyles',
        slots: 'CheckboxGroupItemIndicator.Slots',
        owner: 'RzComponent<CheckboxGroupItemIndicator.Slots>',
        base: [{ structure: 'relative flex shrink-0 items-center justify-center border' }, peerCheckbox],
        slotSpecs: {
            Icon: { structure: 'pointer-events-none size-3.5 text-primary-foreground opacity-0 transition-opacity group-has-[.peer:checked]:opacity-100' },
            CustomContentWrapper: { structure: 'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity group-has-[.peer:checked]:opacity-100' },
        },
        skipParity: true,
    },

    // Checkbox group <- its legend is shadcn's field legend in its label variant.
    {
        property: 'RzCheckboxGroup',
        type: 'RzCheckboxGroupStyles',
        description: 'the checkbox group',
        file: 'src/RizzyUI/Components/Form/RzCheckboxGroup/Styling/RzCheckboxGroupStyles.Default.g.cs',
        declaration: 'public static partial class RzCheckboxGroupStyles',
        slots: 'RzCheckboxGroupSlots',
        owner: 'RzComponent<RzCheckboxGroupSlots>',
        base: { structure: 'gap-2' },
        slotSpecs: { Legend: [{ structure: 'leading-none' }, 'cn-field-legend'] },
        variants: [{
            accessor: 'c => ((IHasCheckboxGroupStylingProperties)c).Orientation',
            type: 'Orientation',
            values: {
                Horizontal: { structure: 'flex flex-row space-x-4' },
                Vertical: { structure: 'grid' },
            },
        }],
        skipParity: true,
    },

    // Form section <- its title and description are shadcn's field legend and description.
    simple('Form/RzFormSection', 'RzFormSection', null, derived({
        description: 'the form section',
        slotSpecs: {
            Title: [{ structure: 'text-foreground' }, 'cn-field-legend'],
            Description: { literal: 'cn-field-description' },
        },
        variants: [{
            accessor: 's => ((RzFormSection)s).Layout',
            type: 'SectionLayout',
            values: {
                TwoColumn: {
                    slots: {
                        Base: { structure: 'md:flex md:space-x-5' },
                        DescriptionContainer: { structure: 'md:w-1/3 md:flex-none' },
                        ContentContainer: { structure: 'space-y-6 md:w-1/2' },
                    },
                },
                Stacked: {
                    slots: {
                        Base: { structure: 'mb-5' },
                        DescriptionContainer: { structure: 'mb-10 border-b border-outline pb-5' },
                    },
                },
            },
        }],
    })),

    // Date edit <- its input is shadcn's input.
    simple('Form/RzDateEdit', 'RzDateEdit', { structure: 'w-full' }, derived({
        description: 'the date edit',
        slotSpecs: {
            InputWrapper: { structure: 'relative' },
            PrependElement: { structure: 'pointer-events-none absolute inset-y-0 left-0 flex items-center pr-2 pl-3 text-muted-foreground' },
            PrependIconContainer: { structure: 'size-4' },
            Input: { literal: 'cn-input', add: 'flex appearance-none flatpickr-input' },
        },
    })),

    // Color swatch <- the radius of the style's controls.
    simple('Form/RzColorSwatch', 'RzColorSwatch', { structure: 'inline-flex align-middle' }, derived({
        description: 'the color swatch',
        slotSpecs: {
            Swatch: [
                { structure: 'box-border border border-border [background-clip:padding-box] forced-color-adjust-none' },
                { from: 'cn-input', keep: ['rounded', 'shadow'] },
            ],
        },
        variants: [
            {
                accessor: 'c => ((RzColorSwatch)c).Size',
                type: 'ColorSwatchSize',
                values: {
                    Default: { slots: { Swatch: { structure: 'size-8' } } },
                    Small: { slots: { Swatch: { structure: 'size-6' } } },
                    Large: { slots: { Swatch: { structure: 'size-12' } } },
                },
            },
            {
                accessor: 'c => ((RzColorSwatch)c).Disabled',
                type: 'bool',
                values: { true: { slots: { Swatch: { structure: 'pointer-events-none opacity-50' } } } },
            },
        ],
    })),

    // Color input <- its thumbnail takes the style's control radius.
    simple('Form/RzInputColor', 'RzInputColor', { structure: 'w-full' }, derived({
        description: 'the color input',
        slotSpecs: {
            InputGroup: { structure: 'w-full' },
            ThumbnailContainer: { structure: 'p-0' },
            Thumbnail: [{ structure: 'size-8 border border-border shadow-sm ring-offset-background' }, controlRadius],
        },
    })),

    // File input <- its trigger is shadcn's outline button (a dashed panel as a dropzone), its remove button the
    // ghost icon button, and its file rows take the style's control radius.
    simple('Form/RzFileInput', 'RzFileInput', { structure: 'w-full' }, derived({
        description: 'the file input',
        slotSpecs: {
            Container: { structure: 'w-full space-y-3' },
            NativeInput: { structure: 'sr-only' },
            Description: { structure: 'sr-only' },
            Trigger: [...button('outline', 'default'), { structure: 'cursor-pointer' }],
            TriggerContent: { structure: 'leading-none' },
            List: { structure: 'mt-2 space-y-2' },
            Item: [{ structure: 'flex items-center gap-3 border border-border bg-background p-2' }, controlRadius],
            PreviewImage: [{ structure: 'size-10 border border-border object-cover' }, controlRadius],
            Info: { structure: 'min-w-0 flex-1' },
            FileName: { structure: 'block truncate text-sm font-medium' },
            FileSize: { structure: 'block text-xs text-muted-foreground' },
            RemoveButton: [...button('ghost', 'icon-sm'), { classes: 'text-muted-foreground' }],
            Status: { structure: 'sr-only' },
        },
        variants: [
            {
                accessor: 'c => ((RzFileInput)c).Variant',
                type: 'FileInputVariant',
                values: {
                    Default: { slots: { Trigger: { structure: 'w-auto' } } },
                    Button: { slots: { Trigger: { structure: 'w-auto' } } },
                    Dropzone: {
                        slots: {
                            Trigger: [
                                { structure: 'flex min-h-36 w-full flex-col justify-center px-6 py-6 text-center whitespace-normal' },
                                { classes: 'h-auto border-2 border-dashed border-border bg-muted/20 hover:bg-muted/50 data-[dragging=true]:border-primary data-[dragging=true]:bg-accent' },
                            ],
                        },
                    },
                },
            },
            {
                accessor: 'c => ((RzFileInput)c).Disabled',
                type: 'bool',
                values: { true: { slots: { Trigger: { structure: 'cursor-not-allowed opacity-50' } } } },
            },
            {
                accessor: 'c => ((RzFileInput)c).IsInvalid',
                type: 'bool',
                values: { true: { slots: { Trigger: { classes: 'border-destructive ring-1 ring-destructive/40' } } } },
            },
        ],
    })),

    // Event viewer <- a card frame, ghost icon buttons, badge-shaped labels and item-shaped rows.
    simple('Document/RzEventViewer', 'RzEventViewer', [
        { structure: 'mt-4 overflow-hidden border border-outline bg-card text-card-foreground' },
        cardRadius,
    ], derived({
        description: 'the event viewer',
        slotSpecs: {
            Container: { structure: 'flex flex-col' },
            Header: { structure: 'flex items-center justify-between gap-3 border-b border-outline/70 bg-secondary px-3 py-2 text-sm text-secondary-foreground' },
            Title: { structure: 'font-medium text-foreground' },
            Controls: { structure: 'flex items-center gap-1.5 py-0.5' },
            IconButton: [...button('ghost', 'icon-sm'), { structure: 'my-auto' }],
            ActionIcon: { structure: 'size-5 cursor-pointer font-bold text-foreground' },
            StatusBadge: [
                { structure: 'border border-outline/70 bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground' },
                { from: 'cn-badge', keep: ['rounded'] },
            ],
            EntryCount: [
                { structure: 'bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground' },
                { from: 'cn-badge', keep: ['rounded'] },
            ],
            Error: { structure: 'border-b border-destructive/30 bg-destructive/10 px-4 py-2 font-mono text-xs text-destructive' },
            Console: { structure: 'h-64 w-full overflow-y-auto bg-background p-2' },
            Entry: { structure: 'border-b border-outline/50 py-1.5 text-foreground last:border-b-0' },
            RowHeader: [
                { structure: 'grid w-full grid-cols-[minmax(0,18rem)_minmax(0,1fr)_auto] items-center gap-2 px-2 py-1.5 text-left text-sm outline-none hover:bg-accent/30 focus-visible:ring-2 focus-visible:ring-primary' },
                { from: 'cn-item', keep: ['rounded'] },
            ],
            RowMeta: { structure: 'flex min-w-0 items-center gap-2' },
            RowPreview: { structure: 'truncate text-xs text-muted-foreground' },
            RowToggle: { structure: 'relative inline-flex size-6 items-center justify-center rounded transition-transform duration-150' },
            RowExpanded: [
                { structure: 'mx-2 mt-1 border border-outline/70 bg-muted/30 p-2' },
                { from: 'cn-item', keep: ['rounded'] },
            ],
            PayloadPre: { structure: 'm-0 overflow-x-auto font-mono text-xs whitespace-pre text-foreground' },
            Timestamp: { structure: 'shrink-0 text-xs text-muted-foreground' },
            EventName: [
                { structure: 'truncate border border-outline/70 bg-card px-2 py-0.5 text-xs font-semibold text-foreground' },
                { from: 'cn-badge', keep: ['rounded'] },
            ],
            EntryBody: { structure: 'hidden' },
        },
    })),

    // Browser frame <- a card frame.
    simple('Document/RzBrowser', 'RzBrowser', [
        { structure: 'card mt-2 overflow-hidden border border-outline p-0' },
        cardRadius,
    ], derived({
        description: 'the browser frame',
        slotSpecs: {
            TopBar: { structure: 'flex w-full items-center justify-between border-b bg-secondary px-4 py-3 pr-0 lg:py-1.5' },
            TrafficLightsContainer: { structure: 'flex gap-1.5' },
            TrafficLightRed: { structure: 'size-3 rounded-full bg-red-500' },
            TrafficLightYellow: { structure: 'size-3 rounded-full bg-yellow-500' },
            TrafficLightGreen: { structure: 'size-3 rounded-full bg-green-500' },
            ScreenSizeControlsContainer: { structure: 'hidden items-center justify-center gap-4 text-foreground lg:flex' },
            ScreenSizeButtonGroup: { structure: 'flex items-center gap-1 rounded-full border-outline bg-secondary px-4' },
            ScreenSizeButton: { structure: 'rounded-full p-1 transition hover:bg-secondary/10 focus:outline-none focus-visible:bg-secondary/10 dark:hover:bg-background/10 dark:focus-visible:bg-background/10' },
            ContentArea: { structure: 'grid-pattern flex justify-center bg-background' },
            PreviewContainer: { structure: 'relative w-full overflow-hidden border-outline bg-background transition-all' },
        },
    })),

    // Code viewer <- a card frame: its header takes the card's top corners and its expand button the bottom ones; its
    // copy button is the ghost icon button.
    simple('Document/RzCodeViewer', 'RzCodeViewer', [
        { structure: 'card mt-2 overflow-auto p-0' },
        cardRadius,
    ], derived({
        description: 'the code viewer',
        slotSpecs: {
            Header: [
                { structure: 'flex flex-row items-center justify-between gap-2 border border-b-0 border-outline bg-secondary px-4 py-1 text-sm text-secondary-foreground' },
                cardRadiusAt('t'),
            ],
            HeaderTitle: { structure: 'text-foreground' },
            CodeContainer: { structure: 'w-full overflow-y-auto border border-outline transition-all' },
            CopyButtonContainer: { structure: 'flex justify-between' },
            CopyButton: [...button('ghost', 'icon-sm'), { structure: 'my-auto mr-2 ml-auto overflow-hidden' }],
            CopyIconDefault: { structure: 'size-5 cursor-pointer font-bold text-foreground' },
            CopyIconCopied: { structure: 'size-5 text-success' },
            PreWrapper: { structure: 'relative overflow-y-auto' },
            PreElement: { structure: 'not-prose m-0 overflow-x-auto border-none p-8 text-sm' },
            ExpandButton: [
                { structure: 'flex w-full items-center justify-center gap-2 border border-t-0 border-outline bg-secondary p-2 text-foreground focus:outline-none focus-visible:border-2 focus-visible:border-primary dark:focus-visible:border-primary' },
                cardRadiusAt('b'),
            ],
            ExpandIcon: { structure: 'h-5 w-5 rotate-0 transition' },
        },
    })),

    // Sidebar input <- shadcn sidebar-input, which adds its classes to the input's. RzTheme.SidebarInput extends the
    // theme's RzInput with these (SidebarInputAdditions), so it follows both the input and the style.
    {
        property: 'SidebarInputAdditions',
        type: 'SidebarInput',
        memberPrefix: 'Additions',
        structureRef: 'SidebarInput.AdditionsStructureDescriptor',
        defaultRef: 'SidebarInput.AdditionsDefaultDescriptor',
        description: 'the classes the sidebar input adds to the input',
        file: 'src/RizzyUI/Components/Navigation/RzSidebar/SidebarInput.Default.g.cs',
        declaration: 'public partial class SidebarInput',
        slots: 'SidebarInput.Slots',
        owner: 'RzComponent<SidebarInput.Slots>',
        base: 'cn-sidebar-input',
        skipParity: true,
    },
];
