// Chat surfaces <- shadcn's bubble, message, marker and message scroller.
import { simple } from './helpers.mjs';

const asChild = type => ({ owner: `RzAsChildComponent<${type}.Slots>` });

export default [
    simple('Chat/RzBubble', 'RzBubble', { literal: 'cn-bubble' }, {
        description: 'a chat bubble',
        variants: [
            {
                accessor: 'c => ((RzBubble)c).Variant',
                type: 'BubbleVariant',
                param: 'Variant',
                values: {
                    Default: 'cn-bubble-variant-default',
                    Secondary: 'cn-bubble-variant-secondary',
                    Muted: 'cn-bubble-variant-muted',
                    Tinted: 'cn-bubble-variant-tinted',
                    Outline: 'cn-bubble-variant-outline',
                    Ghost: 'cn-bubble-variant-ghost',
                    Destructive: 'cn-bubble-variant-destructive',
                },
            },
        ],
    }),
    simple('Chat/RzBubble', 'BubbleContent', { literal: 'cn-bubble-content' }, { description: 'a chat bubble\'s content', ...asChild('BubbleContent') }),
    simple('Chat/RzBubble', 'BubbleGroup', { literal: 'cn-bubble-group' }, { description: 'a group of chat bubbles' }),
    simple('Chat/RzBubble', 'BubbleReactions', { literal: 'cn-bubble-reactions' }, {
        description: 'a chat bubble\'s reactions',
        variants: [
            {
                accessor: 'c => ((BubbleReactions)c).Side',
                type: 'BubbleReactionsSide',
                param: 'Side',
                values: { Top: 'cn-bubble-reactions-side-top', Bottom: 'cn-bubble-reactions-side-bottom' },
            },
            {
                accessor: 'c => ((BubbleReactions)c).Align',
                type: 'MessageAlign',
                param: 'Align',
                values: { Start: 'cn-bubble-reactions-align-start', End: 'cn-bubble-reactions-align-end' },
            },
        ],
    }),
    simple('Chat/RzMessage', 'RzMessage', { literal: 'cn-message' }, { description: 'a chat message' }),
    simple('Chat/RzMessage', 'MessageAvatar', { literal: 'cn-message-avatar' }, { description: 'a chat message\'s avatar' }),
    simple('Chat/RzMessage', 'MessageContent', { literal: 'cn-message-content' }, { description: 'a chat message\'s content' }),
    simple('Chat/RzMessage', 'MessageHeader', { literal: 'cn-message-header' }, { description: 'a chat message\'s header' }),
    simple('Chat/RzMessage', 'MessageFooter', { literal: 'cn-message-footer' }, { description: 'a chat message\'s footer' }),
    simple('Chat/RzMessage', 'MessageGroup', { literal: 'cn-message-group' }, { description: 'a group of chat messages' }),
    simple('Chat/RzMarker', 'RzMarker', { literal: 'cn-marker' }, {
        description: 'a chat marker',
        ...asChild('RzMarker'),
        variants: [
            {
                accessor: 'c => ((RzMarker)c).Variant',
                type: 'MarkerVariant',
                param: 'Variant',
                values: { Default: 'cn-marker-variant-default', Separator: 'cn-marker-variant-separator', Border: 'cn-marker-variant-border' },
            },
        ],
    }),
    simple('Chat/RzMarker', 'MarkerContent', { literal: 'cn-marker-content' }, { description: 'a chat marker\'s content' }),
    simple('Chat/RzMarker', 'MarkerIcon', { literal: 'cn-marker-icon' }, { description: 'a chat marker\'s icon' }),
    simple('Chat/RzMessageScroller', 'MessageScrollerContent', { literal: 'cn-message-scroller-content' }, {
        description: 'the message scroller\'s content',
        slotSpecs: { Spacer: { structure: 'shrink-0' } },
    }),
];
