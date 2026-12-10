using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The description of a popover, in a <see cref="PopoverHeader"/>, in muted text.
/// </summary>
public partial class PopoverDescription : RzComponent<PopoverDescription.Slots>
{
    /// <summary>
    /// Gets or sets the description text.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "p";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.PopoverDescription;

    /// <summary>
    /// Defines the slots available for styling in the PopoverDescription component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("popover-description")]
        public string? Base { get; set; }
    }
}
