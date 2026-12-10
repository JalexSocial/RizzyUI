// The card parts <- shadcn card (bases/radix/ui/card.tsx). Sizes come from data-size="sm" and --card-spacing.
import { simple } from './helpers.mjs';

const dir = 'Layout/RzCard';

export default [
    simple(dir, 'RzCard', { literal: 'cn-card' }, { description: 'the card' }),
    simple(dir, 'CardHeader', { literal: 'cn-card-header' }, { description: 'the card header' }),
    simple(dir, 'CardTitle', { literal: 'cn-card-title' }, { description: 'the card title' }),
    simple(dir, 'CardDescription', { literal: 'cn-card-description' }, { description: 'the card description' }),
    simple(dir, 'CardAction', { literal: 'cn-card-action' }, { description: 'the card action' }),
    simple(dir, 'CardContent', { literal: 'cn-card-content' }, { description: 'the card content' }),
    simple(dir, 'CardFooter', { literal: 'cn-card-footer' }, { description: 'the card footer' }),
];
