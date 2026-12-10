using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A panel that slides in from an edge of the screen, from the bottom by default with a handle (shadcn/ui's Drawer).
/// It holds a <see cref="DrawerTrigger"/> and a <see cref="DrawerContent"/>, and shares <see cref="RzSheet"/>'s
/// behavior: a modal drawer traps focus, closes on Escape and on a click outside, and returns focus to the trigger.
/// </summary>
public partial class RzDrawer : RzComponent<RzDrawer.Slots>
{
    /// <summary>
    /// The default styling for the drawer's root, which only provides state: it renders no box of its own.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "contents"
    );

    /// <summary>
    /// Gets the id a <see cref="DrawerTitle"/> takes, which labels the panel.
    /// </summary>
    internal string AriaLabelId => $"{Id}-title";

    /// <summary>
    /// Gets the id a <see cref="DrawerDescription"/> takes, which describes the panel.
    /// </summary>
    internal string AriaDescriptionId => $"{Id}-description";

    /// <summary>
    /// Gets or sets the drawer's parts: a <see cref="DrawerTrigger"/> and a <see cref="DrawerContent"/>. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets the edge the drawer slides in from. Defaults to <see cref="DrawerDirection.Bottom"/>.
    /// </summary>
    [Parameter]
    public DrawerDirection Direction { get; set; } = DrawerDirection.Bottom;

    /// <summary>
    /// Gets or sets whether the drawer is open when the page loads. Defaults to false.
    /// </summary>
    [Parameter]
    public bool DefaultOpen { get; set; }

    /// <summary>
    /// Gets or sets whether the drawer is modal. A modal drawer traps keyboard focus and exposes
    /// <c>aria-modal="true"</c>. Defaults to true.
    /// </summary>
    [Parameter]
    public bool Modal { get; set; } = true;

    /// <summary>
    /// Gets or sets whether a click outside the drawer closes it. Defaults to true.
    /// </summary>
    [Parameter]
    public bool DismissOnOutsideClick { get; set; } = true;

    /// <summary>
    /// Gets or sets a window event that opens the drawer, for example from <c>HX-Trigger</c> or <c>$dispatch</c>.
    /// With <c>{ "id": "..." }</c> in its detail it opens only the drawer with that id.
    /// </summary>
    [Parameter]
    public string? EventTriggerName { get; set; }

    /// <summary>
    /// Gets or sets the window event that closes the drawer. Without a detail it closes every open drawer; with
    /// <c>{ "id": "..." }</c> only this one. Defaults to <c>rz:drawer-close</c>.
    /// </summary>
    [Parameter]
    public string CloseEventName { get; set; } = "rz:drawer-close";

    /// <summary>
    /// Gets or sets a CSS selector, inside the drawer, for the element that takes focus when it opens. Without it,
    /// the first focusable element does.
    /// </summary>
    [Parameter]
    public string? InitialFocus { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzDrawer;

    /// <summary>
    /// Defines the slots available for styling in the RzDrawer component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The root element.
        /// </summary>
        [Slot("drawer")]
        public string? Base { get; set; }
    }
}
