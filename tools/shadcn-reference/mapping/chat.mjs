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

const attachment = 'Chat/RzAttachment';
const trace = 'Chat/RzTrace';

export const attachmentAndTrace = [
    simple(attachment, 'RzAttachment', { literal: 'cn-attachment' }, {
        description: 'an attachment',
        variants: [
            {
                accessor: 'c => ((RzAttachment)c).Size',
                type: 'AttachmentSize',
                param: 'Size',
                values: { Default: 'cn-attachment-size-default', Small: 'cn-attachment-size-sm', ExtraSmall: 'cn-attachment-size-xs' },
            },
            {
                accessor: 'c => ((RzAttachment)c).Orientation',
                type: 'Orientation',
                param: 'Orientation',
                values: { Horizontal: 'cn-attachment-orientation-horizontal', Vertical: 'cn-attachment-orientation-vertical' },
            },
        ],
    }),
    simple(attachment, 'AttachmentMedia', { literal: 'cn-attachment-media' }, {
        description: 'an attachment\'s media',
        variants: [
            {
                accessor: 'c => ((AttachmentMedia)c).Variant',
                type: 'AttachmentMediaVariant',
                param: 'Variant',
                values: { Icon: 'cn-attachment-media-variant-icon', Image: 'cn-attachment-media-variant-image' },
            },
        ],
    }),
    simple(attachment, 'AttachmentContent', { literal: 'cn-attachment-content' }, { description: 'an attachment\'s content' }),
    simple(attachment, 'AttachmentTitle', { literal: 'cn-attachment-title' }, { description: 'an attachment\'s title' }),
    simple(attachment, 'AttachmentDescription', { literal: 'cn-attachment-description' }, { description: 'an attachment\'s description' }),
    simple(attachment, 'AttachmentActions', { literal: 'cn-attachment-actions' }, { description: 'an attachment\'s actions' }),
    // shadcn's AttachmentAction is its ghost icon-xs button with the cn-attachment-action hook.
    simple(attachment, 'AttachmentAction', [
        { literal: 'cn-button' }, { literal: 'cn-button-variant-ghost' }, { literal: 'cn-button-size-icon-xs' }, { literal: 'cn-attachment-action' },
    ], { description: 'an attachment action' }),
    simple(attachment, 'AttachmentGroup', { literal: 'cn-attachment-group' }, { description: 'a group of attachments' }),
    simple(attachment, 'AttachmentTrigger', { literal: 'cn-attachment-trigger' }, { description: 'an attachment\'s trigger', owner: 'RzAsChildComponent<AttachmentTrigger.Slots>' }),
    simple(trace, 'RzTrace', { literal: 'cn-trace' }, { description: 'a trace' }),
    // A pending step fades its icon, not its text: shadcn's opacity-60 on the line puts the title at 2.5:1.
    simple(trace, 'TraceLine', {
        literal: 'cn-trace-line',
        add: 'data-[status=pending]:opacity-100 data-[status=pending]:**:data-[slot=trace-icon]:opacity-60',
    }, { description: 'a trace line' }),
    simple(trace, 'TraceIcon', { literal: 'cn-trace-icon' }, { description: 'a trace icon' }),
    simple(trace, 'TraceTitle', { literal: 'cn-trace-title' }, { description: 'a trace title' }),
    // text-muted-foreground: shadcn's text-muted-foreground/70 is below 4.5:1 on the background.
    simple(trace, 'TraceDescription', { literal: 'cn-trace-description', add: 'text-muted-foreground' }, { description: 'a trace description' }),
    simple(trace, 'TraceCollapsible', { literal: 'cn-trace-collapsible' }, { description: 'a collapsible trace' }),
    simple(trace, 'TraceCollapsibleTrigger', { literal: 'cn-trace-collapsible-trigger' }, {
        description: 'a collapsible trace\'s trigger',
        slotSpecs: { Chevron: { structure: 'transition-transform group-aria-expanded/trace-collapsible-trigger:rotate-90' } },
    }),
    simple(trace, 'TraceCollapsibleContent', { literal: 'cn-trace-collapsible-content-inner' }, {
        description: 'a collapsible trace\'s content',
        slotSpecs: { Content: { literal: 'cn-trace-collapsible-content' } },
    }),
];

const scroller = 'Chat/RzMessageScroller';

// Message scroller <- shadcn message-scroller. Its button is shadcn's secondary icon-sm button with the scroller's
// own classes after it.
export const messageScroller = [
    simple(scroller, 'RzMessageScroller', { literal: 'cn-message-scroller' }, { description: 'the message scroller' }),
    // RizzyUI's viewport takes keyboard focus, so it shows a focus ring; scrollbar-none hides the scrollbar while it
    // scrolls itself (shadcn's scrollbar-thumb-transparent utilities are not RizzyUI's).
    simple(scroller, 'MessageScrollerViewport', {
        literal: 'cn-message-scroller-viewport',
        add: 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-autoscrolling:scrollbar-none',
    }, { description: 'the message scroller viewport' }),
    simple(scroller, 'MessageScrollerItem', { literal: 'cn-message-scroller-item' }, { description: 'a message scroller item' }),
    simple(scroller, 'MessageScrollerButton', [
        { literal: 'cn-button' }, { literal: 'cn-button-variant-secondary' }, { literal: 'cn-button-size-icon-sm' }, { literal: 'cn-message-scroller-button' },
        // shadcn's own classes beat the secondary variant's (they follow its hook); repeated after the style layer.
        { classes: 'border-border bg-background text-foreground hover:bg-muted hover:text-foreground' },
    ], {
        description: 'the message scroller\'s jump button',
        slotSpecs: { Label: { structure: 'sr-only' } },
    }),
];
