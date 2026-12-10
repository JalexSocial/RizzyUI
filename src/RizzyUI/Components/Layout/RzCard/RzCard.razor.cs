
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <xmldoc>
///     A flexible container component for displaying content in a card format.
///     Styling is determined by the active <see cref="RzTheme" />.
/// </xmldoc>
public partial class RzCard : RzComponent<RzCard.Slots>
{
    /// <summary> The content to be rendered inside the card. </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the card's size. <see cref="Size.Small"/> and <see cref="Size.ExtraSmall"/> make a compact card
    /// with less padding and spacing (rendered as <c>data-size="sm"</c>); every other size is the default card.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <summary>
    /// Gets the size name rendered as <c>data-size</c>, in shadcn/ui's terms: <c>sm</c> or <c>default</c>.
    /// The card's styles select its spacing with it, through the <c>--card-spacing</c> variable.
    /// </summary>
    public string DataSize => Size is Size.Small or Size.ExtraSmall ? "sm" : "default";

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzCard;

    /// <summary>
    /// Defines the slots available for styling in the RzCard component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }
    }
}