using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The teleported panel container for <see cref="RzAlertDialog"/> content.
/// </summary>
public partial class AlertDialogContent : RzComponent<AlertDialogContent.Slots>
{
    /// <summary>
    /// Gets or sets the parent <see cref="RzAlertDialog"/> component.
    /// </summary>
    [CascadingParameter]
    protected RzAlertDialog? ParentAlertDialog { get; set; }

    /// <summary>
    /// Gets or sets the content rendered inside the alert dialog panel.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets the alert dialog's maximum width. Leave it unset for the style's own width; <see cref="ModalSize.Small"/>
    /// and <see cref="ModalSize.ExtraSmall"/> also render <c>data-size="sm"</c>, shadcn/ui's small alert dialog, whose
    /// footer buttons share a row.
    /// </summary>
    [Parameter]
    public ModalSize? Size { get; set; }

    /// <summary>
    /// Gets the size name rendered as <c>data-size</c>, in shadcn/ui's terms: <c>sm</c> or <c>default</c>.
    /// </summary>
    public string DataSize => Size is ModalSize.Small or ModalSize.ExtraSmall ? "sm" : "default";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentAlertDialog == null)
            throw new InvalidOperationException($"{nameof(AlertDialogContent)} must be used within an {nameof(RzAlertDialog)}.");
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AlertDialogContent;

    /// <summary>
    /// Defines the slots available for styling in the AlertDialogContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Base slot for the panel element.
        /// </summary>
        [Slot("alert-dialog-content")]
        public string? Base { get; set; }

        /// <summary>
        /// Slot for the backdrop element.
        /// </summary>
        [Slot("alert-dialog-overlay")]
        public string? Backdrop { get; set; }
    }
}
