using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A floating button that scrolls an <see cref="RzMessageScroller"/> to its end (or start). It appears only
/// when there is somewhere to scroll; while hidden it is inert and out of the tab order.
/// </summary>
public partial class MessageScrollerButton : RzComponent<MessageScrollerButton.Slots>
{
    /// <summary>
    /// Defines the default styling for the MessageScrollerButton component (a secondary, small icon button).
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "absolute inset-s-1/2 inline-flex size-8 shrink-0 -translate-x-1/2 items-center justify-center gap-2 rounded-md border-border bg-background text-sm font-medium whitespace-nowrap text-foreground shadow-xs outline-none transition-[translate,scale,opacity] duration-200 hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0 data-[active=false]:duration-400 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[direction=end]:bottom-4 data-[direction=end]:data-[active=false]:translate-y-full data-[direction=start]:top-4 data-[direction=start]:data-[active=false]:-translate-y-full rtl:translate-x-1/2 data-[direction=start]:[&_svg]:rotate-180 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        slots: new()
        {
            [s => s.Label] = "sr-only"
        }
    );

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
