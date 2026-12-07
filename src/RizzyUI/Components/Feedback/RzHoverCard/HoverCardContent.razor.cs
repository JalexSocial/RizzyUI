using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The card an <see cref="RzHoverCard"/> shows. It is moved to <c>&lt;body&gt;</c> so no ancestor's overflow
/// clips it, and it is positioned next to the trigger on <see cref="Side"/>, aligned by <see cref="Align"/>.
/// </summary>
public partial class HoverCardContent : RzComponent<HoverCardContent.Slots>
{
    /// <summary>
    /// Defines the default styling for the HoverCardContent component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "absolute top-0 left-0 z-50 w-64 origin-(--rz-hover-card-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
    );

    [CascadingParameter]
    private RzHoverCard? Parent { get; set; }

    /// <summary>
    /// Gets or sets the card's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the side of the trigger the card opens on. Defaults to <see cref="FloatingSide.Bottom"/>.
    /// </summary>
    [Parameter]
    public FloatingSide Side { get; set; } = FloatingSide.Bottom;

    /// <summary>
    /// Gets or sets how the card lines up with the trigger along that side. Defaults to
    /// <see cref="RizzyUI.Align.Center"/>.
    /// </summary>
    [Parameter]
    public Align Align { get; set; } = Align.Center;

    /// <summary>
    /// Gets or sets the distance, in pixels, between the trigger and the card. Defaults to 4.
    /// </summary>
    [Parameter]
    public int SideOffset { get; set; } = 4;

    /// <summary>
    /// Gets or sets an offset, in pixels, along the alignment axis. Defaults to 0.
    /// </summary>
    [Parameter]
    public int AlignOffset { get; set; }

    /// <summary>
    /// Gets or sets whether the card flips to the other side and shifts to stay in view. Defaults to true.
    /// </summary>
    [Parameter]
    public bool AvoidCollisions { get; set; } = true;

    /// <summary>
    /// Gets or sets the distance, in pixels, the card keeps from the viewport edges. Defaults to 0.
    /// </summary>
    [Parameter]
    public int CollisionPadding { get; set; }

    /// <summary>The content id derived from the hover card's id.</summary>
    protected string ContentId => Parent!.ContentId;

    /// <summary>The kebab-case side.</summary>
    protected string SideName => Side.ToString().ToLowerInvariant();

    /// <summary>The kebab-case alignment.</summary>
    protected string AlignName => Align.ToString().ToLowerInvariant();

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Parent is null)
            throw new InvalidOperationException($"{nameof(HoverCardContent)} must be used within an {nameof(RzHoverCard)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.HoverCardContent;

    /// <summary>
    /// Defines the slots available for styling in the HoverCardContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the card.
        /// </summary>
        [Slot("hover-card-content")]
        public string? Base { get; set; }
    }
}
