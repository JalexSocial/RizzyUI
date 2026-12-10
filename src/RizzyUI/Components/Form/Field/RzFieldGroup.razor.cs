
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A container for grouping multiple `Field` components together, providing consistent spacing.
/// </summary>
public partial class RzFieldGroup : RzComponent<RzFieldGroup.Slots>
{
    /// <summary>
    /// Gets or sets the content to be rendered inside the group, typically one or more `Field` components.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.FieldGroup;

    /// <summary>
    /// Defines the slots available for styling in the RzFieldGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("field-group")]
        public string? Base { get; set; }
    }
}