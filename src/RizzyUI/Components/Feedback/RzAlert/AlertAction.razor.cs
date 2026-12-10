using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// An action placed in the top-right corner of an <see cref="RzAlert"/>, such as a dismiss or undo button, as in shadcn/ui. The alert pads its content to make room for it.
/// </summary>
public partial class AlertAction : RzComponent<AlertAction.Slots>
{
    /// <summary>
    /// Gets or sets the action, such as a button.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AlertAction;

    /// <summary>
    /// Defines the slots available for styling in the AlertAction component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("alert-action")]
        public string? Base { get; set; }
    }
}
