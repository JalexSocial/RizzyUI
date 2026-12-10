
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A container that groups an input with addons like text, icons, or buttons.
/// </summary>
public partial class RzInputGroup : RzComponent<RzInputGroup.Slots>
{
    /// <summary>
    /// Gets or sets the content to be rendered inside the input group.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzInputGroup;

    /// <summary>
    /// Defines the slots available for styling in the RzInputGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("input-group")]
        public string? Base { get; set; }
    }
}