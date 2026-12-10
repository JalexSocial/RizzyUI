import { simple } from './helpers.mjs';

const toggleVariants = {
    Default: 'cn-toggle-variant-default',
    Outline: 'cn-toggle-variant-outline',
};
const toggleSizes = {
    Default: 'cn-toggle-size-default',
    Small: 'cn-toggle-size-sm',
    Large: 'cn-toggle-size-lg',
};
const spacing = Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 8].map(step => [`S${step}`, { classes: `gap-${step}` }]));

// Toggle, ToggleGroup and ButtonGroup (shadcn/ui toggle.tsx, toggle-group.tsx, button-group.tsx).
export default [
    simple('Form/RzToggle', 'RzToggle', { literal: 'cn-toggle' }, {
        description: 'a two-state button',
        variants: [
            { accessor: 'c => ((RzToggle)c).Variant', type: 'ToggleVariant', param: 'Variant', values: toggleVariants },
            { accessor: 'c => ((RzToggle)c).Size', type: 'ToggleSize', param: 'Size', values: toggleSizes },
        ],
    }),
    // The gap is RizzyUI's spacing step, in place of shadcn's --gap variable.
    simple('Form/RzToggleGroup', 'RzToggleGroup', { literal: 'cn-toggle-group' }, {
        description: 'a group of toggles',
        variants: [
            { accessor: 'c => ((RzToggleGroup)c).SpacingStep', type: 'ToggleGroupSpacing', values: spacing },
        ],
    }),
    // An item is a toggle, in the group's variant and size, with the item's classes.
    simple('Form/RzToggleGroup', 'ToggleGroupItem', [{ literal: 'cn-toggle' }, { literal: 'cn-toggle-group-item' }], {
        description: 'a toggle in a toggle group',
        variants: [
            { accessor: 'c => ((ToggleGroupItem)c).EffectiveVariant', type: 'ToggleVariant', values: toggleVariants },
            { accessor: 'c => ((ToggleGroupItem)c).EffectiveSize', type: 'ToggleSize', values: toggleSizes },
        ],
        skipParity: true,
    }),
    simple('Form/RzButtonGroup', 'RzButtonGroup', { literal: 'cn-button-group' }, {
        description: 'a group of buttons and inputs joined together',
        variants: [
            {
                accessor: 'c => ((RzButtonGroup)c).Orientation',
                type: 'Orientation',
                param: 'Orientation',
                values: {
                    Horizontal: { literal: 'cn-button-group-orientation-horizontal' },
                    Vertical: { literal: 'cn-button-group-orientation-vertical' },
                },
            },
        ],
    }),
    // Rendered by an RzSeparator: m-0 and border-0 replace its own margins and borders with shadcn's 1px line.
    simple('Form/RzButtonGroup', 'ButtonGroupSeparator', {
        literal: 'cn-button-group-separator',
        add: 'm-0 shrink-0 border-0 data-horizontal:h-px data-vertical:w-px',
    }, { description: 'a separator between a button group\'s items' }),
    simple('Form/RzButtonGroup', 'ButtonGroupText', { literal: 'cn-button-group-text' }, {
        description: 'text or an icon in a button group',
        owner: 'RzAsChildComponent<ButtonGroupText.Slots>',
    }),
];
