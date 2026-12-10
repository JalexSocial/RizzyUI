import { simple, styled } from './helpers.mjs';

// InputGroup (shadcn/ui input-group.tsx). The input, textarea and button are RizzyUI's own input, textarea and
// button, so they already have those classes: the group's classes are added to them.
export default [
    simple('Form/InputGroup', 'RzInputGroup', { literal: 'cn-input-group' }, { description: 'an input with addons' }),
    styled('Form/InputGroup', 'InputGroupAddon', { literal: 'cn-input-group-addon' }, {
        description: 'an input group\'s addon: text, an icon or a button',
        variants: [
            {
                accessor: 'c => ((IHasInputGroupAddonStylingProperties)c).Align',
                type: 'InputGroupAddonAlign',
                param: 'Align',
                values: {
                    InlineStart: { literal: 'cn-input-group-addon-align-inline-start' },
                    InlineEnd: { literal: 'cn-input-group-addon-align-inline-end' },
                    BlockStart: { literal: 'cn-input-group-addon-align-block-start' },
                    BlockEnd: { literal: 'cn-input-group-addon-align-block-end' },
                },
            },
        ],
    }),
    // shrink-0: a button in a narrow input group keeps its size (an icon button squeezed to 14 px failed target-size).
    styled('Form/InputGroup', 'InputGroupButton', { literal: 'cn-input-group-button', add: 'shrink-0' }, {
        description: 'a button in an input group',
        variants: [
            {
                accessor: 'c => ((IHasInputGroupButtonStylingProperties)c).Size',
                type: 'InputGroupButtonSize',
                param: 'Size',
                values: {
                    ExtraSmall: 'cn-input-group-button-size-xs',
                    Small: 'cn-input-group-button-size-sm',
                    IconExtraSmall: 'cn-input-group-button-size-icon-xs',
                    IconSmall: 'cn-input-group-button-size-icon-sm',
                },
            },
        ],
    }),
    simple('Form/InputGroup', 'InputGroupText', { literal: 'cn-input-group-text' }, { description: 'text in an input group addon' }),
    simple('Form/InputGroup', 'InputGroupInput', { literal: 'cn-input-group-input' }, { description: 'an input group\'s input' }),
    simple('Form/InputGroup', 'InputGroupTextarea', { literal: 'cn-input-group-textarea' }, { description: 'an input group\'s textarea' }),
];

// InputOTP (shadcn/ui input-otp.tsx). The native input is visually hidden by classes, as a strict style-src blocks
// an inline style.
export const otp = [
    simple('Form/RzInputOTP', 'RzInputOTP', { literal: 'cn-input-otp', add: 'relative' }, {
        description: 'a one-time password input',
        slotSpecs: {
            Control: { structure: 'contents' },
            Input: { literal: 'cn-input-otp-input', add: 'pointer-events-none absolute size-px border-0 p-0 opacity-0' },
        },
    }),
    simple('Form/RzInputOTP', 'InputOTPGroup', { literal: 'cn-input-otp-group' }, { description: 'a group of OTP slots' }),
    simple('Form/RzInputOTP', 'InputOTPSlot', { literal: 'cn-input-otp-slot' }, {
        description: 'one character of an OTP',
        slotSpecs: {
            Character: { structure: '' },
            CaretWrapper: { literal: 'cn-input-otp-caret' },
            Caret: { literal: 'cn-input-otp-caret-line' },
        },
    }),
    simple('Form/RzInputOTP', 'InputOTPSeparator', { literal: 'cn-input-otp-separator' }, {
        description: 'a separator between OTP groups',
        slotSpecs: { Icon: { structure: '' } },
    }),
];

// Slider (shadcn/ui slider.tsx). The track, range and thumb carry data-orientation, as Radix's do; rzSlider positions
// the range and thumbs.
export const slider = [
    simple('Form/RzSlider', 'RzSlider', { literal: 'cn-slider', add: 'data-[disabled=true]:pointer-events-none' }, {
        description: 'a slider with one or more thumbs',
        slotSpecs: {
            Track: { literal: 'cn-slider-track' },
            Range: { literal: 'cn-slider-range' },
            Thumb: { literal: 'cn-slider-thumb', add: 'aria-disabled:pointer-events-none' },
            Input: { structure: 'hidden' },
        },
    }),
];
