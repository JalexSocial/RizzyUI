import { simple, styled } from './helpers.mjs';

// The Field family (shadcn/ui field.tsx). shadcn's FieldLabel is its Label with the field-label classes added, so
// RizzyUI's FieldLabel takes both.
export default [
    styled('Form/Field', 'Field', { literal: 'cn-field' }, {
        description: 'a field: its label, control, description and error',
        variants: [
            {
                accessor: 'c => ((IHasFieldStylingProperties)c).Orientation',
                type: 'FieldOrientation',
                param: 'Orientation',
                values: {
                    Vertical: { literal: 'cn-field-orientation-vertical' },
                    Horizontal: {
                        literal: 'cn-field-orientation-horizontal',
                        add: 'has-[>[data-slot=field-content]]:[&>[data-slot=checkbox-wrapper]]:mt-px',
                    },
                    Responsive: {
                        literal: 'cn-field-orientation-responsive',
                        add: '@md/field-group:has-[>[data-slot=field-content]]:[&>[data-slot=checkbox-wrapper]]:mt-px',
                    },
                },
            },
        ],
    }),
    styled('Form/Field', 'FieldLabel', [{ literal: 'cn-label' }, { literal: 'cn-field-label' }], {
        description: 'a field\'s label',
        parity: { type: 'RizzyUI.FieldLabel`1', typeArguments: ['System.String'] },
    }),
    simple('Form/Field', 'FieldContent', { literal: 'cn-field-content' }, { description: 'a field\'s label and description, beside its control' }),
    // The style's text-sm would merge away shadcn's leading-normal, which comes first: it is added again after it.
    simple('Form/Field', 'FieldDescription', [
        { literal: 'cn-field-description', add: '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary' },
        { from: 'cn-field-description', add: 'leading-normal' },
    ], { description: 'a field\'s description' }),
    simple('Form/Field', 'FieldError', { literal: 'cn-field-error' }, { description: 'a field\'s validation error' }),
    simple('Form/Field', 'FieldLegend', { literal: 'cn-field-legend' }, { description: 'a field set\'s legend' }),
    simple('Form/Field', 'FieldTitle', { literal: 'cn-field-title' }, { description: 'a field\'s title, when it has no label' }),
    simple('Form/Field', 'FieldSeparator', { literal: 'cn-field-separator' }, {
        description: 'a separator between fields, with optional text',
        slotSpecs: {
            Separator: { structure: 'absolute inset-0 top-1/2' },
            Content: { literal: 'cn-field-separator-content' },
        },
    }),
    simple('Form/Field', 'RzFieldGroup', { literal: 'cn-field-group' }, { property: 'FieldGroup', description: 'a group of fields' }),
    simple('Form/Field', 'RzFieldSet', { literal: 'cn-field-set' }, { description: 'a set of related fields' }),
];
