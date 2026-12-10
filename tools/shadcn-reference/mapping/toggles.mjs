// Checkbox and switch <- shadcn checkbox and switch. RizzyUI's are native inputs that take shadcn's classes: the
// data-checked: variant matches :checked (see rizzyui-utilities.css). The check mark and the thumb are the element
// after the input, inside a wrapper that positions them.
import { simple } from './helpers.mjs';

export default [
    // The inputs are native: appearance-none and bg-none drop the browser's and @tailwindcss/forms' own drawing.
    simple('Form/RzCheckboxGroup', 'RzInputCheckbox', { literal: 'cn-checkbox', add: 'appearance-none bg-none cursor-pointer' }, {
        property: 'RzCheckbox',
        description: 'the checkbox',
        slotSpecs: {
            Wrapper: { structure: 'peer relative inline-flex shrink-0 align-middle' },
            Indicator: {
                literal: 'cn-checkbox-indicator',
                add: 'pointer-events-none absolute inset-0 text-primary-foreground invisible data-checked:visible peer-disabled:opacity-50',
            },
        },
    }),
    {
        property: 'RzSwitch',
        type: 'RzSwitchStyles',
        description: 'the switch',
        file: 'src/RizzyUI/Components/Form/RzSwitch/Styling/RzSwitchStyles.Default.g.cs',
        declaration: 'public static partial class RzSwitchStyles',
        slots: 'RzSwitchSlots',
        owner: 'RzComponent<RzSwitchSlots>',
        base: { structure: 'group/switch relative inline-flex shrink-0 items-center align-middle' },
        slotSpecs: {
            Input: { literal: 'cn-switch', add: 'appearance-none bg-none cursor-pointer' },
            Thumb: { literal: 'cn-switch-thumb', add: 'absolute top-1/2 left-px -translate-y-1/2 peer-disabled:opacity-50' },
        },
        parity: { type: 'RizzyUI.RzSwitch' },
    },
];

// Radio group <- shadcn radio-group. A RizzyUI radio item is a label holding a hidden input, the circle (the
// indicator, after the input) and the item's own content; the circle takes shadcn's radio item classes.
export const radio = [
    {
        property: 'RzRadioGroup',
        type: 'RzRadioGroupStyles',
        description: 'the radio group',
        file: 'src/RizzyUI/Components/Form/RzRadioGroup/Styling/RzRadioGroupStyles.Default.g.cs',
        declaration: 'public static partial class RzRadioGroupStyles',
        slots: 'RzRadioGroupSlots',
        owner: 'RzComponent<RzRadioGroupSlots>',
        base: { literal: 'cn-radio-group' },
        variants: [
            {
                accessor: 'c => ((IHasRadioGroupStylingProperties)c).Orientation',
                type: 'Orientation',
                param: 'Orientation',
                values: { Horizontal: { structure: 'flex flex-row flex-wrap' } },
            },
        ],
        parity: { type: 'RizzyUI.RzRadioGroup`1', typeArguments: ['System.String'] },
    },
    simple('Form/RzRadioGroup', 'RadioGroupItemIndicator', {
        literal: 'cn-radio-group-item',
        add: 'items-center justify-center group-has-[input:focus-visible]:border-ring group-has-[input:focus-visible]:ring-3 group-has-[input:focus-visible]:ring-ring/50',
    }, {
        description: 'the radio item\'s circle',
        slotSpecs: {
            Dot: { literal: 'cn-radio-group-indicator-icon', add: 'pointer-events-none invisible group-has-[input:checked]:visible' },
            // Custom indicator content sits where shadcn's indicator does, centered in the circle.
            CustomContentWrapper: [
                { literal: 'cn-radio-group-indicator' },
                { structure: 'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity group-has-[input:checked]:opacity-100' },
            ],
        },
    }),
];
