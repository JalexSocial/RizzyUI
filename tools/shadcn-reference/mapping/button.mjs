// RzButton <- shadcn button (bases/radix/ui/button.tsx).
const colors = ['Information:info', 'Warning:warning', 'Success:success'];

// shadcn hovers a solid button at /80 opacity, which assumes a near-black primary: on a mid-tone theme color
// (Summit's violet) the light text falls to 4.37:1. RizzyUI hovers at /90, as it did before (5.4:1 there).
const hover = { 'bg-primary/80': 'bg-primary/90' };

// RizzyUI's extra colors look like shadcn's default (primary) button in their own color.
const solid = Object.fromEntries(colors.map(entry => {
    const [variant, color] = entry.split(':');
    return [variant, { from: 'cn-button-variant-default', replace: { 'bg-primary/80': `bg-${color}/90`, primary: color } }];
}));

// An outlined color button: shadcn's outline button, bordered and lettered in the color.
const outlined = color => ({
    from: 'cn-button-variant-outline',
    add: `border-${color} text-${color} hover:bg-${color}/10 hover:text-${color} dark:border-${color} dark:hover:bg-${color}/10 aria-expanded:bg-${color}/10 aria-expanded:text-${color}`,
});

export default [
    {
        property: 'RzButton',
        type: 'RzButton',
        file: 'src/RizzyUI/Components/Form/RzButton/RzButton.Default.g.cs',
        declaration: 'public partial class RzButton',
        slots: 'RzButton.Slots',
        owner: 'RzComponent<RzButton.Slots>',
        description: 'the button',
        base: [{ literal: 'cn-button' }, { structure: 'cursor-pointer' }],
        variants: [
            {
                accessor: 'b => ((RzButton)b).Animate',
                type: 'bool',
                param: 'Animate',
                values: { true: { structure: 'active:scale-95 motion-reduce:active:scale-100' } },
            },
            {
                accessor: 'b => ((RzButton)b).EffectiveVariant',
                type: 'ThemeVariant',
                param: 'Variant',
                values: {
                    Default: 'cn-button-variant-outline',
                    Primary: { from: 'cn-button-variant-default', replace: hover },
                    Secondary: 'cn-button-variant-secondary',
                    Ghost: 'cn-button-variant-ghost',
                    // shadcn's text-destructive on bg-destructive/10 is 3.98:1; a darker mix of the same token reaches 4.5:1.
                    Destructive: { from: 'cn-button-variant-destructive', add: 'text-[color:color-mix(in_oklab,var(--destructive)_85%,black)] dark:text-destructive' },
                    Link: 'cn-button-variant-link',
                    Accent: { from: 'cn-button-variant-secondary', replace: { secondary: 'accent' } },
                    Inverse: { from: 'cn-button-variant-default', replace: { 'primary-foreground': 'background', primary: 'foreground' } },
                    ...solid,
                },
            },
            {
                accessor: 'b => ((RzButton)b).DataSize',
                type: 'string',
                set: {
                    xs: { Size: 'ExtraSmall' }, sm: { Size: 'Small' }, default: { Size: 'Medium' }, lg: { Size: 'Large' },
                    xl: { Size: 'ExtraLarge' }, 'icon-xs': { Size: 'ExtraSmall', IconOnly: true },
                    'icon-sm': { Size: 'Small', IconOnly: true }, icon: { Size: 'Medium', IconOnly: true },
                    'icon-lg': { Size: 'Large', IconOnly: true }, 'icon-xl': { Size: 'ExtraLarge', IconOnly: true },
                },
                values: {
                    xs: 'cn-button-size-xs',
                    sm: 'cn-button-size-sm',
                    default: 'cn-button-size-default',
                    lg: 'cn-button-size-lg',
                    xl: { from: 'cn-button-size-lg', add: 'h-12 px-8 text-base' },
                    'icon-xs': 'cn-button-size-icon-xs',
                    'icon-sm': 'cn-button-size-icon-sm',
                    icon: 'cn-button-size-icon',
                    'icon-lg': 'cn-button-size-icon-lg',
                    'icon-xl': { from: 'cn-button-size-icon-lg', add: 'size-12' },
                },
            },
        ],
        compounds: [
            ...['Primary:primary', 'Secondary:secondary-foreground', 'Destructive:destructive', 'Accent:accent-foreground',
                'Inverse:foreground', ...colors].map(entry => {
                const [variant, color] = entry.split(':');
                return {
                    when: `b => ((RzButton)b).Outline && ((RzButton)b).EffectiveVariant == ThemeVariant.${variant}`,
                    value: outlined(color),
                };
            }),
        ],
    },
];
