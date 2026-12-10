// Small display components <- shadcn skeleton, kbd and label.
import { simple } from './helpers.mjs';

export default [
    simple('Feedback/RzSkeleton', 'RzSkeleton', { literal: 'cn-skeleton' }, { description: 'the skeleton' }),
    simple('Typography/RzKbd', 'RzKbd', { literal: 'cn-kbd' }, { description: 'the keyboard key' }),
    simple('Typography/RzKbd', 'RzKbdGroup', { literal: 'cn-kbd-group' }, { description: 'the keyboard key group' }),
    simple('Form/Label', 'Label', { literal: 'cn-label' }, { description: 'the label' }),
];
