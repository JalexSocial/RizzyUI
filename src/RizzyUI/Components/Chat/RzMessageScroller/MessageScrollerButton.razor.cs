using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A floating button that scrolls an <see cref="RzMessageScroller"/> to its end (or start). It appears only
/// when there is somewhere to scroll; while hidden it is inert and out of the tab order.
/// </summary>
public partial class MessageScrollerButton : RzComponent<MessageScrollerButton.Slots>
{
    /// <summary>
    /// Gets or sets custom button content. Defaults to an arrow and a visually hidden label.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets which end the button scrolls to. Defaults to <see cref="MessageScrollerDirection.End"/>.
    /// </summary>
    [Parameter]
    public MessageScrollerDirection Direction { get; set; } = MessageScrollerDirection.End;

    /// <summary>
    /// Gets or sets whether the button scrolls smoothly. Defaults to true.
    /// </summary>
    [Parameter]
    public bool Smooth { get; set; } = true;

    /// <summary>
    /// Gets or sets the visually hidden label. Defaults to the localized "Scroll to end" or "Scroll to start".
    /// </summary>
    [Parameter]
    public string? Label { get; set; }

    private string EffectiveLabel => Label ?? (Direction == MessageScrollerDirection.Start
        ? Localizer["MessageScrollerButton.ScrollToStart"]
        : Localizer["MessageScrollerButton.ScrollToEnd"]);

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageScrollerButton;

    /// <summary>
    /// Defines the slots available for styling in the MessageScrollerButton component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the button.
        /// </summary>
        [Slot("message-scroller-button")]
        public string? Base { get; set; }

        /// <summary>
        /// The visually hidden label of the default content.
        /// </summary>
        [Slot("message-scroller-button-label")]
        public string? Label { get; set; }
    }
}
