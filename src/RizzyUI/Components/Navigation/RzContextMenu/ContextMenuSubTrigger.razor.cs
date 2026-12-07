using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The item that opens a <see cref="ContextMenuSub"/>'s submenu. It shows a chevron and stays highlighted
/// while its submenu is open.
/// </summary>
public partial class ContextMenuSubTrigger : RzComponent<ContextMenuSubTrigger.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuSubTrigger component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        slots: new()
        {
            [s => s.Chevron] = "ml-auto"
        }
    );

    [CascadingParameter]
    internal ContextMenuSub? Sub { get; set; }

    /// <summary>
    /// Gets or sets the trigger's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the text that typeahead matches. Defaults to the item's text content.
    /// </summary>
    [Parameter]
    public string? TextValue { get; set; }

    /// <summary>
    /// Gets or sets whether the trigger is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets whether the trigger is indented to line up with checkbox and radio items.
    /// </summary>
    [Parameter]
    public bool Inset { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Sub is null)
            throw new InvalidOperationException($"{nameof(ContextMenuSubTrigger)} must be used within a {nameof(ContextMenuSub)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuSubTrigger;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuSubTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the trigger element.
        /// </summary>
        [Slot("context-menu-sub-trigger")]
        public string? Base { get; set; }

        /// <summary>
        /// The chevron icon.
        /// </summary>
        [Slot("context-menu-sub-trigger-chevron")]
        public string? Chevron { get; set; }
    }
}
