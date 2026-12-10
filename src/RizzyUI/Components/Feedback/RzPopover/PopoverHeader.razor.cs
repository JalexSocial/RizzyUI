using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The header of a <see cref="PopoverContent"/>: holds a <see cref="PopoverTitle"/> and a <see cref="PopoverDescription"/>, stacked.
/// </summary>
public partial class PopoverHeader : RzComponent<PopoverHeader.Slots>
{
    /// <summary>
    /// Gets or sets the content of the header.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.PopoverHeader;

    /// <summary>
    /// Defines the slots available for styling in the PopoverHeader component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("popover-header")]
        public string? Base { get; set; }
    }
}
