using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A heading for a section of a <see cref="ContextMenuContent"/>. It is not focusable.
/// </summary>
public partial class ContextMenuLabel : RzComponent<ContextMenuLabel.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether the label is indented to line up with checkbox and radio items.
    /// </summary>
    [Parameter]
    public bool Inset { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuLabel;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuLabel component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("context-menu-label")]
        public string? Base { get; set; }
    }
}
