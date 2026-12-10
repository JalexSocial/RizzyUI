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

const questionnaire = 'Form/RzQuestionnaire';
const questionnaireButton = (type, variant, hook) =>
    simple(questionnaire, type, [{ literal: 'cn-button' }, { literal: `cn-button-variant-${variant}` }, { literal: 'cn-button-size-default' }, { literal: hook }], {
        description: `the questionnaire's ${hook.slice('cn-questionnaire-'.length)} button`,
    });

// Questionnaire <- shadcn questionnaire. Its navigation buttons are shadcn buttons.
export const questionnaireMappings = [
    simple(questionnaire, 'RzQuestionnaire', { literal: 'cn-questionnaire' }, { description: 'a questionnaire' }),
    simple(questionnaire, 'QuestionnaireItem', { literal: 'cn-questionnaire-item' }, { description: 'a questionnaire item' }),
    simple(questionnaire, 'QuestionnaireTitle', { literal: 'cn-questionnaire-title' }, { description: 'a questionnaire title' }),
    simple(questionnaire, 'QuestionnaireDescription', { literal: 'cn-questionnaire-description' }, { description: 'a questionnaire description' }),
    simple(questionnaire, 'QuestionnaireError', { literal: 'cn-questionnaire-error' }, { description: 'a questionnaire error' }),
    simple(questionnaire, 'QuestionnaireProgress', { literal: 'cn-questionnaire-progress' }, { description: 'the questionnaire progress' }),
    simple(questionnaire, 'QuestionnaireChoices', { literal: 'cn-questionnaire-choices' }, { description: 'a questionnaire\'s choices' }),
    simple(questionnaire, 'QuestionnaireChoice', { literal: 'cn-questionnaire-choice' }, {
        description: 'a questionnaire choice',
        slotSpecs: {
            Input: { literal: 'cn-questionnaire-choice-input' },
            Indicator: { literal: 'cn-questionnaire-choice-indicator' },
            IndicatorDot: { literal: 'cn-questionnaire-choice-indicator-dot' },
            IndicatorCheck: { literal: 'cn-questionnaire-choice-indicator-check' },
            Label: { literal: 'cn-questionnaire-choice-label' },
            Shortcut: { literal: 'cn-questionnaire-choice-shortcut' },
        },
    }),
    simple(questionnaire, 'QuestionnaireChoiceDescription', { literal: 'cn-questionnaire-choice-description' }, { description: 'a questionnaire choice\'s description' }),
    simple(questionnaire, 'QuestionnaireInput', { literal: 'cn-questionnaire-input' }, {
        description: 'a questionnaire input',
        slotSpecs: { Wrapper: { literal: 'cn-questionnaire-input-wrapper' } },
    }),
    simple(questionnaire, 'QuestionnaireActions', { literal: 'cn-questionnaire-actions' }, { description: 'the questionnaire actions' }),
    questionnaireButton('QuestionnairePrevious', 'outline', 'cn-questionnaire-previous'),
    questionnaireButton('QuestionnaireSkip', 'outline', 'cn-questionnaire-skip'),
    questionnaireButton('QuestionnaireNext', 'default', 'cn-questionnaire-next'),
    questionnaireButton('QuestionnaireSubmit', 'default', 'cn-questionnaire-submit'),
];

// Combobox <- shadcn combobox. RzCombobox renders Tom Select, which takes the class names of its control,
// dropdown, list, options and items; RzCombobox passes these slots to it. The control is shadcn's chips box
// (an input-like box that wraps), and rzCombobox marks the active option data-highlighted.
export const combobox = [
    // Invalid state follows the select's aria-invalid, which server and client validation both set.
    styled('Form/RzCombobox', 'RzCombobox', {
        structure: 'w-full relative group/combobox has-[select[aria-invalid=true]]:[&_.ts-control]:border-destructive has-[select[aria-invalid=true]]:[&_.ts-control]:ring-3 has-[select[aria-invalid=true]]:[&_.ts-control]:ring-destructive/20',
    }, {
        description: 'the combobox',
        parity: { type: 'RizzyUI.RzCombobox`2', typeArguments: ['System.String', 'System.String'] },
        slotSpecs: {
            Select: { structure: 'w-full' },
            Control: [{ literal: 'cn-combobox-chips' }, { classes: 'relative w-full cursor-text in-[.single]:pr-8 in-[.multi]:has-[.item]:px-1.5' }],
            Chip: { literal: 'cn-combobox-chip' },
            Dropdown: ['cn-combobox-content', 'cn-combobox-content-logical', { classes: 'absolute top-[calc(100%+4px)] left-0 z-50 w-full' }],
            List: ['cn-combobox-list', { classes: 'max-h-72 overflow-y-auto overscroll-contain' }],
            Option: { literal: 'cn-combobox-item' },
            // Tom Select marks the selected option .selected; the check shows on it.
            ItemIndicator: [{ literal: 'cn-combobox-item-indicator' }, { classes: 'invisible in-[.selected]:visible' }],
            Label: { literal: 'cn-combobox-label' },
            // rzCombobox puts a separator at the top of each group; the first group has nothing above it.
            Separator: [{ literal: 'cn-combobox-separator' }, { structure: 'in-[.optgroup:first-child]:hidden' }],
            // Tom Select renders the message only when nothing matches, so it shows instead of waiting for data-empty.
            Empty: { from: 'cn-combobox-empty', drop: ['hidden', 'group-data-empty'], add: 'flex' },
            ChipRemove: [{ literal: 'cn-button' }, { literal: 'cn-button-variant-ghost' }, { literal: 'cn-button-size-icon-xs' }, { literal: 'cn-combobox-chip-remove' }],
            // A single combobox's chevron, where shadcn's input group puts its trigger button.
            Trigger: [{ literal: 'cn-combobox-trigger' }, { structure: 'pointer-events-none absolute top-1/2 right-3 z-2 flex -translate-y-1/2 items-center' }],
            TriggerIcon: { literal: 'cn-combobox-trigger-icon' },
        },
    }),
];
