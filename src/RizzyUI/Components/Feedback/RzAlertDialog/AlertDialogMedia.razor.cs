using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A media tile in an <see cref="AlertDialogHeader"/>, such as an icon, shown above the title (beside it in a default-size dialog on wider screens), as in shadcn/ui.
/// </summary>
public partial class AlertDialogMedia : RzComponent<AlertDialogMedia.Slots>
{
    /// <summary>
    /// Gets or sets the media, such as an icon.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AlertDialogMedia;

    /// <summary>
    /// Defines the slots available for styling in the AlertDialogMedia component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("alert-dialog-media")]
        public string? Base { get; set; }
    }
}
