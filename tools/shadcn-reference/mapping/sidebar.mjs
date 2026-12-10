// Sidebar <- shadcn sidebar. RzSidebar keeps its own layout (the gap, the fixed container, the mobile sheet) and
// rzSidebar's state attributes; the parts take shadcn's classes. The sidebar input follows the theme's input.
import { simple } from './helpers.mjs';

const dir = 'Navigation/RzSidebar';
const asChild = type => ({ owner: `RzAsChildComponent<${type}.Slots>` });
const icon = 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]';
const iconPadded = 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem+2px)]';

export default [
    simple(dir, 'Sidebar', { structure: 'group peer text-sidebar-foreground hidden md:block' }, {
        description: 'the sidebar',
        slotSpecs: {
            Gap: { literal: 'cn-sidebar-gap', add: 'group-data-[collapsible=offcanvas]:w-0 group-data-[side=right]:rotate-180' },
            DesktopContainer: { structure: 'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex' },
            DesktopInner: { literal: 'cn-sidebar-inner' },
        },
        variants: [
            {
                accessor: 's => ((Sidebar)s).Variant',
                type: 'SidebarVariant',
                param: 'Variant',
                values: {
                    Floating: { slots: { Gap: { structure: icon }, DesktopContainer: { structure: iconPadded } } },
                    Inset: { slots: { Gap: { structure: icon }, DesktopContainer: { structure: iconPadded } } },
                    Sidebar: {
                        slots: {
                            Gap: { structure: 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)' },
                            DesktopContainer: { structure: 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)' },
                        },
                    },
                },
            },
            {
                accessor: 's => ((Sidebar)s).Side',
                type: 'SidebarSide',
                param: 'Side',
                values: {
                    Left: {
                        slots: {
                            DesktopContainer: { structure: 'left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]' },
                            DesktopInner: { structure: 'group-data-[variant=sidebar]:border-r' },
                        },
                    },
                    Right: {
                        slots: {
                            Gap: { structure: 'order-last' },
                            DesktopContainer: { structure: 'right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]' },
                            DesktopInner: { structure: 'group-data-[variant=sidebar]:border-l' },
                        },
                    },
                },
            },
        ],
    }),
    simple(dir, 'SidebarInset', { literal: 'cn-sidebar-inset', add: 'min-w-0' }, { description: 'the main content beside the sidebar' }),
    simple(dir, 'SidebarHeader', { literal: 'cn-sidebar-header', add: 'shrink-0' }, { description: 'the sidebar header' }),
    simple(dir, 'SidebarFooter', { literal: 'cn-sidebar-footer', add: 'shrink-0' }, { description: 'the sidebar footer' }),
    simple(dir, 'SidebarSeparator', { literal: 'cn-sidebar-separator' }, { description: 'a sidebar separator' }),
    simple(dir, 'SidebarContent', { literal: 'cn-sidebar-content' }, { description: 'the sidebar content' }),
    simple(dir, 'SidebarGroup', { literal: 'cn-sidebar-group' }, { description: 'a sidebar group' }),
    simple(dir, 'SidebarGroupLabel', { literal: 'cn-sidebar-group-label' }, { description: 'a sidebar group label', ...asChild('SidebarGroupLabel') }),
    simple(dir, 'SidebarGroupAction', { literal: 'cn-sidebar-group-action' }, { description: 'a sidebar group action', ...asChild('SidebarGroupAction') }),
    simple(dir, 'SidebarGroupContent', { literal: 'cn-sidebar-group-content' }, { description: 'a sidebar group content' }),
    simple(dir, 'SidebarMenu', { literal: 'cn-sidebar-menu' }, { description: 'a sidebar menu' }),
    simple(dir, 'SidebarMenuButton', { literal: 'cn-sidebar-menu-button' }, {
        description: 'a sidebar menu button',
        ...asChild('SidebarMenuButton'),
        variants: [
            {
                accessor: 'b => ((SidebarMenuButton)b).Variant',
                type: 'SidebarMenuButtonVariant',
                param: 'Variant',
                values: { Default: 'cn-sidebar-menu-button-variant-default', Outline: 'cn-sidebar-menu-button-variant-outline' },
            },
            {
                accessor: 'b => ((SidebarMenuButton)b).Size',
                type: 'Size',
                param: 'Size',
                values: {
                    Small: 'cn-sidebar-menu-button-size-sm',
                    Medium: 'cn-sidebar-menu-button-size-default',
                    Large: 'cn-sidebar-menu-button-size-lg',
                },
            },
        ],
    }),
    // 24px instead of shadcn's 20px (w-5), for the WCAG 2.2 minimum target size, centered in each button size.
    simple(dir, 'SidebarMenuAction', {
        from: { literal: 'cn-sidebar-menu-action' },
        add: 'w-6 top-1 peer-data-[size=default]/menu-button:top-1 peer-data-[size=sm]/menu-button:top-0.5 peer-data-[size=lg]/menu-button:top-3',
    }, {
        description: 'a sidebar menu action',
        ...asChild('SidebarMenuAction'),
        variants: [
            {
                accessor: 'c => ((SidebarMenuAction)c).ShowOnHover',
                type: 'bool',
                param: 'ShowOnHover',
                values: {
                    true: { structure: 'peer-data-active/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 aria-expanded:opacity-100 md:opacity-0' },
                },
            },
        ],
    }),
    simple(dir, 'SidebarMenuBadge', { literal: 'cn-sidebar-menu-badge' }, { description: 'a sidebar menu badge' }),
    simple(dir, 'SidebarMenuSkeleton', { literal: 'cn-sidebar-menu-skeleton' }, {
        description: 'a sidebar menu skeleton',
        slotSpecs: {
            Icon: { literal: 'cn-sidebar-menu-skeleton-icon' },
            Text: { literal: 'cn-sidebar-menu-skeleton-text' },
        },
    }),
    simple(dir, 'SidebarMenuSub', { literal: 'cn-sidebar-menu-sub' }, { description: 'a sidebar submenu' }),
    simple(dir, 'SidebarMenuSubButton', { literal: 'cn-sidebar-menu-sub-button' }, { description: 'a sidebar submenu button', ...asChild('SidebarMenuSubButton') }),
    simple(dir, 'SidebarRail', {
        literal: 'cn-sidebar-rail',
        add: 'in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize [[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full [[data-side=left][data-collapsible=offcanvas]_&]:-right-2 [[data-side=right][data-collapsible=offcanvas]_&]:-left-2',
    }, { description: 'the sidebar rail' }),
    // shadcn's trigger is a small ghost icon button.
    simple(dir, 'SidebarTrigger', [{ literal: 'cn-button' }, { literal: 'cn-button-variant-ghost' }, { literal: 'cn-button-size-icon-sm' }, { literal: 'cn-sidebar-trigger' }], {
        description: 'the sidebar trigger',
    }),
];
