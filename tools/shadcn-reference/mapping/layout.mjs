import { simple } from './helpers.mjs';

// Empty, Item and Pagination (shadcn/ui empty.tsx, item.tsx, pagination.tsx).
const button = (variant, size) => [{ literal: 'cn-button' }, `cn-button-variant-${variant}`, `cn-button-size-${size}`];
const itemSizes = {
    ExtraSmall: 'cn-item-size-xs',
    Small: 'cn-item-size-sm',
    Medium: 'cn-item-size-default',
    Large: 'cn-item-size-default',
    ExtraLarge: 'cn-item-size-default',
};

export const empty = [
    simple('Feedback/RzEmpty', 'RzEmpty', { literal: 'cn-empty' }, { description: 'an empty state' }),
    simple('Feedback/RzEmpty', 'EmptyHeader', { literal: 'cn-empty-header' }, { description: 'an empty state\'s media, title and description' }),
    simple('Feedback/RzEmpty', 'EmptyMedia', { literal: 'cn-empty-media' }, {
        description: 'an empty state\'s icon or image',
        variants: [
            {
                accessor: 'c => ((EmptyMedia)c).Variant',
                type: 'EmptyMediaVariant',
                param: 'Variant',
                values: { Default: 'cn-empty-media-default', Icon: 'cn-empty-media-icon' },
            },
        ],
    }),
    simple('Feedback/RzEmpty', 'EmptyTitle', { literal: 'cn-empty-title' }, { description: 'an empty state\'s title' }),
    simple('Feedback/RzEmpty', 'EmptyDescription', { literal: 'cn-empty-description' }, { description: 'an empty state\'s description' }),
    simple('Feedback/RzEmpty', 'EmptyContent', { literal: 'cn-empty-content' }, { description: 'an empty state\'s actions' }),
];

export const item = [
    simple('Layout/RzItem', 'RzItem', { literal: 'cn-item' }, {
        description: 'an item: media, content and actions in a row',
        owner: 'RzAsChildComponent<RzItem.Slots>',
        variants: [
            {
                accessor: 'i => ((RzItem)i).Variant',
                type: 'ItemVariant',
                param: 'Variant',
                values: { Default: 'cn-item-variant-default', Outline: 'cn-item-variant-outline', Muted: 'cn-item-variant-muted' },
            },
            { accessor: 'i => ((RzItem)i).Size', type: 'Size', param: 'Size', values: itemSizes },
        ],
    }),
    simple('Layout/RzItem', 'RzItemGroup', { literal: 'cn-item-group' }, { description: 'a list of items' }),
    simple('Layout/RzItem', 'RzItemSeparator', { literal: 'cn-item-separator' }, { description: 'a separator between items' }),
    simple('Layout/RzItem', 'ItemMedia', { literal: 'cn-item-media' }, {
        description: 'an item\'s icon or image',
        variants: [
            {
                accessor: 'm => ((ItemMedia)m).Variant',
                type: 'ItemMediaVariant',
                param: 'Variant',
                values: { Default: 'cn-item-media-variant-default', Icon: 'cn-item-media-variant-icon', Image: 'cn-item-media-variant-image' },
            },
        ],
    }),
    simple('Layout/RzItem', 'ItemContent', { literal: 'cn-item-content' }, { description: 'an item\'s title and description' }),
    simple('Layout/RzItem', 'ItemTitle', { literal: 'cn-item-title' }, { description: 'an item\'s title' }),
    simple('Layout/RzItem', 'ItemDescription', { literal: 'cn-item-description' }, { description: 'an item\'s description' }),
    simple('Layout/RzItem', 'ItemActions', { literal: 'cn-item-actions' }, { description: 'an item\'s actions' }),
    simple('Layout/RzItem', 'ItemHeader', { literal: 'cn-item-header' }, { description: 'a row above an item\'s content' }),
    simple('Layout/RzItem', 'ItemFooter', { literal: 'cn-item-footer' }, { description: 'a row below an item\'s content' }),
];

// Pagination links are buttons: ghost, or outline for the current page; icon-sized, or default-sized with text for
// Previous and Next.
export const pagination = [
    // not-prose: inside Tailwind Typography, prose would add list padding and markers to the pagination list.
    simple('Navigation/RzPagination', 'RzPagination', { literal: 'cn-pagination', add: 'not-prose' }, { description: 'pagination' }),
    simple('Navigation/RzPagination', 'PaginationList', { literal: 'cn-pagination-content' }, { description: 'the list of pagination items' }),
    simple('Navigation/RzPagination', 'PaginationItem', { structure: '' }, { description: 'a pagination item' }),
    simple('Navigation/RzPagination', 'PaginationLink', [{ literal: 'cn-button' }, 'cn-button-size-icon', { literal: 'cn-pagination-link' }], {
        description: 'a page link',
        variants: [
            {
                accessor: 'c => ((PaginationLink)c).IsActive',
                type: 'bool',
                param: 'IsActive',
                values: { true: 'cn-button-variant-outline', false: 'cn-button-variant-ghost' },
            },
        ],
    }),
    simple('Navigation/RzPagination', 'PaginationPrevious', [...button('ghost', 'default'), { literal: 'cn-pagination-previous' }], {
        description: 'the link to the previous page',
        slotSpecs: { Icon: { structure: '' }, Label: { literal: 'cn-pagination-previous-text' } },
    }),
    simple('Navigation/RzPagination', 'PaginationNext', [...button('ghost', 'default'), { literal: 'cn-pagination-next' }], {
        description: 'the link to the next page',
        slotSpecs: { Icon: { structure: '' }, Label: { literal: 'cn-pagination-next-text' } },
    }),
    simple('Navigation/RzPagination', 'PaginationEllipsis', { literal: 'cn-pagination-ellipsis' }, {
        description: 'an ellipsis for skipped pages',
        slotSpecs: { Icon: { structure: '' }, SrOnly: { structure: 'sr-only' } },
    }),
];

export default [...empty, ...item, ...pagination];
