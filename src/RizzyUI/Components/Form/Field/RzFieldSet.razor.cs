
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A component that groups a set of related form fields, typically within a form. It renders as a `fieldset` element.
/// </summary>
public partial class RzFieldSet : RzComponent<RzFieldSet.Slots>
{
    /// <summary>
    /// Gets or sets the content to be rendered inside the fieldset, which can include a `FieldLegend` and multiple `RzFieldGroup` or `Field` components.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "fieldset";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzFieldSet;

    /// <summary>
    /// Defines the slots available for styling in the RzFieldSet component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("field-set")]
        public string? Base { get; set; }
    }
}