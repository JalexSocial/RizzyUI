using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The visual style of a <see cref="ContextMenuItem"/>.
/// </summary>
public enum ContextMenuItemVariant
{
    /// <summary>A regular item.</summary>
    Default,

    /// <summary>An item for a destructive action, drawn in the destructive color.</summary>
    Destructive
}

/// <summary>
/// An item in a <see cref="ContextMenuContent"/> or <see cref="ContextMenuSubContent"/>. Choosing it raises
/// <c>rz:context-menu:select</c> on the menu root and closes the menu, unless a listener cancels the event.
/// Render it as a link with <c>Element="a"</c> and an <c>href</c>.
/// </summary>
public partial class ContextMenuItem : RzComponent<ContextMenuItem.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuItem component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground data-[variant=destructive]:*:[svg]:text-destructive!"
    );

    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the value reported in the <c>rz:context-menu:select</c> event. Defaults to the item's text.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <summary>
    /// Gets or sets the text that typeahead matches. Defaults to the item's text content.
    /// </summary>
    [Parameter]
    public string? TextValue { get; set; }

    /// <summary>
    /// Gets or sets whether the item is disabled. A disabled item is skipped by the keyboard and ignores clicks.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets whether the item is indented to line up with checkbox and radio items.
    /// </summary>
    [Parameter]
    public bool Inset { get; set; }

    /// <summary>
    /// Gets or sets the item's visual style. Defaults to <see cref="ContextMenuItemVariant.Default"/>.
    /// </summary>
    [Parameter]
    public ContextMenuItemVariant Variant { get; set; } = ContextMenuItemVariant.Default;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuItem;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item element.
        /// </summary>
        [Slot("context-menu-item")]
        public string? Base { get; set; }
    }
}
