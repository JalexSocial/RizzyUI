
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The main panel of the sheet that slides into view. It contains the sheet's content,
/// header, and footer, along with a default close button.
/// </summary>
public partial class SheetContent : RzComponent<SheetContent.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="RzSheet"/> component.
    /// </summary>
    [CascadingParameter]
    protected RzSheet? ParentSheet { get; set; }

    /// <summary>
    /// Gets or sets the content to be rendered inside the sheet panel. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets the side from which the sheet will appear.
    /// Defaults to <see cref="SheetSide.Right"/>.
    /// </summary>
    [Parameter]
    public SheetSide Side { get; set; } = SheetSide.Right;


    /// <summary>
    /// Gets or sets an explicit accessible name when a <see cref="SheetTitle"/> is not present.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the id of the element that labels the sheet.
    /// </summary>
    [Parameter]
    public string? AriaLabelledBy { get; set; }

    /// <summary>
    /// Gets or sets the id of the element that describes the sheet.
    /// </summary>
    [Parameter]
    public string? AriaDescribedBy { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentSheet == null)
        {
            throw new InvalidOperationException($"{nameof(SheetContent)} must be used within an {nameof(RzSheet)}.");
        }
    }


    /// <inheritdoc/>
    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        AriaLabelledBy ??= ParentSheet?.AriaLabelId;
        AriaDescribedBy ??= ParentSheet?.AriaDescriptionId;
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SheetContent;

    /// <summary>
    /// Defines the slots available for styling in the SheetContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the main sheet panel.
        /// </summary>
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the backdrop overlay.
        /// </summary>
        public string? Overlay { get; set; }
        /// <summary>
        /// The slot for the close button.
        /// </summary>
        public string? CloseButton { get; set; }
        /// <summary>
        /// The slot for the icon inside the close button.
        /// </summary>
        public string? CloseButtonIcon { get; set; }
    }
}