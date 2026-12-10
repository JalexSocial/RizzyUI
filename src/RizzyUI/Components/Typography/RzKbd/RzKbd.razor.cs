
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A component that renders a keyboard key, typically used to display keyboard shortcuts.
/// </summary>
public partial class RzKbd : RzComponent<RzKbd.Slots>
{
    /// <summary>
    /// Gets or sets the content to be rendered inside the kbd element.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "kbd";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzKbd;

    /// <summary>
    /// Defines the slots available for styling in the RzKbd component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }
    }
}