using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A keyboard shortcut hint at the end of a <see cref="ContextMenuItem"/>. It only displays text; wire the shortcut itself in your page.
/// </summary>
public partial class ContextMenuShortcut : RzComponent<ContextMenuShortcut.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuShortcut component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "ml-auto text-xs tracking-widest text-muted-foreground"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuShortcut;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuShortcut component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("context-menu-shortcut")]
        public string? Base { get; set; }
    }
}
