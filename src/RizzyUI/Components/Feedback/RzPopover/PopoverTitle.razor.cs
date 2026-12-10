using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The title of a popover, in a <see cref="PopoverHeader"/>.
/// </summary>
public partial class PopoverTitle : RzComponent<PopoverTitle.Slots>
{
    /// <summary>
    /// Gets or sets the title text.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.PopoverTitle;

    /// <summary>
    /// Defines the slots available for styling in the PopoverTitle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("popover-title")]
        public string? Base { get; set; }
    }
}
