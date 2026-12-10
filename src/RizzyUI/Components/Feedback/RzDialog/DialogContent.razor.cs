
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The main content panel of a <see cref="RzDialog"/> that appears when triggered.
/// </summary>
public partial class DialogContent : RzComponent<DialogContent.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="RzDialog"/> component.
    /// </summary>
    [CascadingParameter]
    protected RzDialog? ParentDialog { get; set; }

    /// <summary>
    /// Gets or sets the content to be rendered inside the dialog panel. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets whether to show the default close button in the top-right corner.
    /// Defaults to true.
    /// </summary>
    [Parameter]
    public bool ShowCloseButton { get; set; } = true;

    /// <summary>
    /// Gets or sets the dialog's maximum width on screens from <c>sm</c> up. Leave it unset for the style's own
    /// width (shadcn/ui's: <c>max-w-md</c> in Vega); set it for a wider or narrower dialog.
    /// </summary>
    [Parameter]
    public ModalSize? Size { get; set; }


    /// <summary>
    /// Gets or sets an explicit accessible name for the dialog when no <see cref="DialogTitle"/> is rendered.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }
    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentDialog == null)
        {
            throw new InvalidOperationException($"{nameof(DialogContent)} must be used within an {nameof(RzDialog)}.");
        }
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DialogContent;

    /// <summary>
    /// Defines the slots available for styling in the DialogContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the main dialog panel.
        /// </summary>
        [Slot("dialog-content")]
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the backdrop overlay.
        /// </summary>
        [Slot("dialog-overlay")]
        public string? Backdrop { get; set; }
        /// <summary>
        /// The slot for the close button.
        /// </summary>
        [Slot("dialog-close")]
        public string? CloseButton { get; set; }
        /// <summary>
        /// The slot for the icon inside the close button.
        /// </summary>
        [Slot("dialog-close-icon")]
        public string? CloseButtonIcon { get; set; }
    }
}