// RzAlert, AlertTitle, AlertDescription <- shadcn alert (bases/radix/ui/alert.tsx).
// RizzyUI's alert also has a pulsing icon (the icon in a container) and a close button.
import { simple } from './helpers.mjs';

const colored = color => ({ from: 'cn-alert-variant-destructive', replace: { destructive: color } });

// Status colors too light for text (warning yellow, for one) tint the alert and color the icon, and keep the text in
// the foreground color so it stays readable.
const tinted = color => ({ from: 'cn-alert-variant-default', add: `border-${color} bg-${color}/10 dark:bg-${color}/15 *:[svg]:text-${color}` });

export default [
    simple('Feedback/RzAlert', 'RzAlert', [
        { literal: 'cn-alert' },
        // not-prose: inside Tailwind Typography (a docs article), prose would style the title (h3) and description (p).
        { structure: 'not-prose has-data-[slot=alert-icon-container]:grid-cols-[auto_1fr] has-data-[slot=alert-icon-container]:gap-x-2.5 has-data-[slot=alert-close-button]:pr-10 transition-opacity duration-100 ease-in data-[state=closed]:opacity-0 motion-reduce:transition-none' },
    ], {
        description: 'the alert',
        slotSpecs: {
            // self-start: a grid item stretches to the rows it spans, which would stretch the pulse into a tall oval.
            IconContainer: { structure: 'relative row-span-2 inline-flex self-start translate-y-0.5 [&>svg]:size-4' },
            IconPulse: { structure: 'absolute inset-0 animate-ping rounded-full bg-current/15 motion-reduce:animate-none' },
            CloseButton: { structure: 'absolute top-2.5 right-3 cursor-pointer rounded-full p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none' },
            CloseButtonIcon: { structure: 'size-4 shrink-0' },
        },
        variants: [
            {
                accessor: 'b => ((RzAlert)b).Variant',
                type: 'ThemeVariant',
                param: 'Variant',
                values: {
                    Default: 'cn-alert-variant-default',
                    Destructive: 'cn-alert-variant-destructive',
                    Primary: colored('primary'),
                    Information: tinted('info'),
                    Success: tinted('success'),
                    Warning: tinted('warning'),
                    Secondary: { from: 'cn-alert-variant-default', replace: { 'card-foreground': 'secondary-foreground', card: 'secondary' } },
                    Accent: { from: 'cn-alert-variant-default', replace: { 'card-foreground': 'accent-foreground', card: 'accent' } },
                    Inverse: {
                        from: 'cn-alert-variant-default',
                        replace: { 'card-foreground': 'background', card: 'foreground' },
                        add: '*:data-[slot=alert-description]:text-background/80',
                    },
                    Ghost: { from: 'cn-alert-variant-default', add: 'border-transparent bg-transparent' },
                },
            },
        ],
    }),
    simple('Feedback/RzAlert', 'AlertTitle', { literal: 'cn-alert-title' }, { description: 'the alert title' }),
    simple('Feedback/RzAlert', 'AlertDescription', { literal: 'cn-alert-description' }, { description: 'the alert description' }),
    simple('Feedback/RzAlert', 'AlertAction', { literal: 'cn-alert-action' }, { description: 'an alert action' }),
];
