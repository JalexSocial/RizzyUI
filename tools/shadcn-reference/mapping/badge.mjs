// RzBadge <- shadcn badge (bases/radix/ui/badge.tsx).
import { simple } from './helpers.mjs';

// A linked solid badge hovers at /90, not shadcn's /80, for the same contrast as the button (mapping/button.mjs).
const solid = color => ({ from: 'cn-badge-variant-default', replace: { 'bg-primary/80': `bg-${color}/90`, primary: color } });

// Soft badges: a tint of the color. RizzyUI's own, the same in every style.
const soft = {
    Default: 'border-input/50 bg-input/50 text-foreground hover:bg-input/80',
    Primary: 'border-primary/20 bg-primary/10 text-primary hover:bg-primary/20',
    Secondary: 'border-secondary/20 bg-secondary/10 text-secondary-foreground hover:bg-secondary/20',
    Destructive: 'border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20',
    Accent: 'border-accent/20 bg-accent/10 text-accent-foreground hover:bg-accent/20',
    Information: 'border-info/20 bg-info/10 text-info hover:bg-info/20',
    Success: 'border-success/20 bg-success/10 text-success hover:bg-success/20',
    Warning: 'border-warning/20 bg-warning/10 text-warning hover:bg-warning/20',
    Inverse: 'border-foreground/10 bg-foreground/10 text-foreground hover:bg-foreground/20',
};

export default [
    simple('Display/RzBadge', 'RzBadge', { literal: 'cn-badge' }, {
        description: 'the badge',
        variants: [
            {
                accessor: 'b => ((RzBadge)b).Variant',
                type: 'ThemeVariant',
                param: 'Variant',
                values: {
                    Default: 'cn-badge-variant-outline',
                    Primary: { from: 'cn-badge-variant-default', replace: { 'bg-primary/80': 'bg-primary/90' } },
                    Secondary: 'cn-badge-variant-secondary',
                    // shadcn's text-destructive on bg-destructive/10 is 3.98:1; a darker mix of the same token reaches 4.5:1.
                    Destructive: { from: 'cn-badge-variant-destructive', add: 'text-[color:color-mix(in_oklab,var(--destructive)_85%,black)] dark:text-destructive' },
                    Ghost: 'cn-badge-variant-ghost',
                    Link: 'cn-badge-variant-link',
                    Accent: { from: 'cn-badge-variant-secondary', replace: { secondary: 'accent' } },
                    Inverse: { from: 'cn-badge-variant-default', replace: { 'primary-foreground': 'background', primary: 'foreground' } },
                    Information: solid('info'),
                    Warning: solid('warning'),
                    Success: solid('success'),
                },
            },
        ],
        compounds: Object.entries(soft).map(([variant, classes]) => ({
            when: `b => ((RzBadge)b).Soft && ((RzBadge)b).Variant == ThemeVariant.${variant}`,
            value: { classes },
        })),
    }),
];
