// Text inputs <- shadcn input, textarea and native-select.
import { simple } from './helpers.mjs';

export default [
    {
        property: 'RzInput',
        type: 'FormInputStyles',
        description: 'form inputs',
        file: 'src/RizzyUI/Components/Form/Styling/FormInputStyles.Default.g.cs',
        declaration: 'public static partial class FormInputStyles',
        slots: 'FormInputSlots',
        owner: 'RzComponent<FormInputSlots>',
        base: { literal: 'cn-input' },
        // Checked through RzInputText, which the theme derives from RzInput.
        parity: { property: 'RzInputText', type: 'RizzyUI.RzInputText', slotsType: 'RizzyUI.RzInputText+Slots' },
    },
    simple('Form/RzInputTextArea', 'RzInputTextArea', { literal: 'cn-textarea' }, { description: 'the textarea' }),
    {
        property: 'RzNativeSelect',
        type: 'RzNativeSelectStyles',
        description: 'the native select',
        file: 'src/RizzyUI/Components/Form/RzNativeSelect/Styling/RzNativeSelectStyles.Default.g.cs',
        declaration: 'public static partial class RzNativeSelectStyles',
        slots: 'RzNativeSelectSlots',
        owner: 'RzComponent<RzNativeSelectSlots>',
        base: { literal: 'cn-native-select-wrapper' },
        slotSpecs: {
            // bg-none: @tailwindcss/forms draws its own chevron, and the component has one.
            Select: { literal: 'cn-native-select', add: 'bg-none' },
            Icon: { literal: 'cn-native-select-icon' },
        },
        parity: { type: 'RizzyUI.RzNativeSelect`1', typeArguments: ['System.String'] },
    },
];
