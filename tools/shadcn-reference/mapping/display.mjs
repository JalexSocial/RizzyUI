// Small display components <- shadcn skeleton, kbd and label.
import { simple } from './helpers.mjs';

export default [
    simple('Feedback/RzSkeleton', 'RzSkeleton', { literal: 'cn-skeleton' }, { description: 'the skeleton' }),
    simple('Typography/RzKbd', 'RzKbd', { literal: 'cn-kbd' }, { description: 'the keyboard key' }),
    simple('Typography/RzKbd', 'RzKbdGroup', { literal: 'cn-kbd-group' }, { description: 'the keyboard key group' }),
    simple('Form/Label', 'Label', { literal: 'cn-label' }, { description: 'the label' }),
];

// Progress <- shadcn progress. The indicator slides in with a translate (RizzyUI's rzProgress sets it) and runs
// an animation while indeterminate; RizzyUI's status colors replace bg-primary.
export const progress = [
    simple('Display/RzProgress', 'RzProgress', { literal: 'cn-progress' }, { description: 'the progress bar' }),
    // RizzyUI's label sits inside the bar (shadcn's sits beside it): RizzyUI positions it, the style sets its type.
    // leading-none follows the style's classes, whose text size would otherwise set a taller line.
    simple('Display/RzProgress', 'ProgressLabel', [
        { structure: 'pointer-events-none absolute inset-0 flex items-center justify-center text-foreground tabular-nums' },
        'cn-progress-label',
        { classes: 'leading-none' },
    ], { description: 'the label inside the progress bar', skipParity: true }),
    simple('Display/RzProgress', 'ProgressIndicator', {
        literal: 'cn-progress-indicator',
        add: 'h-full w-full -translate-x-full duration-300 ease-out motion-reduce:transition-none '
            + 'in-data-[state=indeterminate]:w-1/3 in-data-[state=indeterminate]:animate-progress-indeterminate in-data-[state=indeterminate]:transition-none '
            + 'motion-reduce:in-data-[state=indeterminate]:animate-none motion-reduce:in-data-[state=indeterminate]:w-full '
            + 'motion-reduce:in-data-[state=indeterminate]:translate-x-0 motion-reduce:in-data-[state=indeterminate]:opacity-60',
    }, {
        description: 'the progress indicator',
        variants: [
            {
                accessor: 'c => ((ProgressIndicator)c).Variant',
                type: 'StatusColor',
                values: {
                    Secondary: { classes: 'bg-secondary-foreground' },
                    Success: { classes: 'bg-success' },
                    Info: { classes: 'bg-info' },
                    Warning: { classes: 'bg-warning' },
                    Destructive: { classes: 'bg-destructive' },
                },
            },
        ],
    }),
];
