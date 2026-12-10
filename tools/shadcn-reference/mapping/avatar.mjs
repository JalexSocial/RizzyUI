// Avatar and breadcrumb <- shadcn avatar and breadcrumb. RzAvatar renders data-size in shadcn's terms (sm, default,
// lg), plus xs and xl for RizzyUI's extra sizes; square avatars and the border are RizzyUI's own.
import { simple } from './helpers.mjs';

const avatar = 'Display/RzAvatar';
const breadcrumb = 'Navigation/RzBreadcrumb';
const square = 'rounded-lg after:rounded-lg';

export default [
    simple(avatar, 'RzAvatar', { literal: 'cn-avatar' }, {
        description: 'the avatar',
        slotSpecs: {
            Image: { literal: 'cn-avatar-image' },
            InitialsContainer: { literal: 'cn-avatar-fallback' },
            PlaceholderContainer: { literal: 'cn-avatar-fallback' },
            PlaceholderIcon: { structure: 'size-3/5' },
        },
        variants: [
            {
                accessor: 'a => ((RzAvatar)a).Shape',
                type: 'AvatarShape',
                param: 'Shape',
                values: {
                    Square: { slots: { Base: { classes: square }, Image: { classes: 'rounded-lg' }, InitialsContainer: { classes: 'rounded-lg' }, PlaceholderContainer: { classes: 'rounded-lg' } } },
                },
            },
            {
                accessor: 'a => ((RzAvatar)a).Size',
                type: 'Size',
                param: 'Size',
                values: {
                    ExtraSmall: { slots: { Base: { classes: 'size-5' }, InitialsContainer: { classes: 'text-xs' } } },
                    ExtraLarge: { slots: { Base: { classes: 'size-12' }, InitialsContainer: { classes: 'text-base' } } },
                },
            },
            {
                accessor: 'a => ((RzAvatar)a).Border',
                type: 'bool',
                values: { true: { classes: 'border-2 border-background ring-2 ring-border' } },
            },
        ],
    }),
    simple(avatar, 'AvatarBadge', {
        literal: 'cn-avatar-badge',
        add: 'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden '
            + 'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2 '
            + 'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2 '
            + 'group-data-[size=xs]/avatar:size-2 group-data-[size=xs]/avatar:[&>svg]:hidden '
            + 'group-data-[size=xl]/avatar:size-3.5 group-data-[size=xl]/avatar:[&>svg]:size-2.5',
    }, { description: 'the avatar badge' }),
    simple(avatar, 'AvatarGroup', { literal: 'cn-avatar-group' }, { description: 'the avatar group' }),
    simple(avatar, 'AvatarGroupCount', { literal: 'cn-avatar-group-count' }, { description: 'the avatar group count' }),

    simple(breadcrumb, 'RzBreadcrumb', { literal: 'cn-breadcrumb' }, { description: 'the breadcrumb' }),
    simple(breadcrumb, 'BreadcrumbList', { literal: 'cn-breadcrumb-list' }, { description: 'the breadcrumb list' }),
    simple(breadcrumb, 'BreadcrumbItem', { literal: 'cn-breadcrumb-item' }, { description: 'a breadcrumb item' }),
    simple(breadcrumb, 'BreadcrumbLink', { literal: 'cn-breadcrumb-link' }, { description: 'a breadcrumb link' }),
    simple(breadcrumb, 'BreadcrumbPage', { literal: 'cn-breadcrumb-page' }, { description: 'the current page' }),
    simple(breadcrumb, 'BreadcrumbSeparator', { literal: 'cn-breadcrumb-separator' }, {
        description: 'a breadcrumb separator', slotSpecs: { Icon: { structure: '' } },
    }),
    simple(breadcrumb, 'BreadcrumbEllipsis', { literal: 'cn-breadcrumb-ellipsis' }, {
        description: 'the breadcrumb ellipsis', slotSpecs: { Icon: { structure: '' } },
    }),
];
