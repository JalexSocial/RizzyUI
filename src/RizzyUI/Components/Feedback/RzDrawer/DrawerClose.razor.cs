using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// An interactive element that closes its parent <see cref="RzDrawer"/>.
/// It can be rendered as a button or merge its behavior into a child element.
/// </summary>
public partial class DrawerClose : RzAsChildComponent<DrawerClose.Slots>
{
    /// <summary>
    /// Defines the default styling for the DrawerClose component.
    /// </summary>
    public static readonly TvDescriptor<RzAsChildComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "inline-flex"
    );

    /// <summary>
    /// Gets the parent <see cref="RzDrawer"/> component.
    /// </summary>
    [CascadingParameter]
    protected RzDrawer? ParentDrawer { get; set; }

    /// <summary>
    /// Gets or sets the content to be rendered as the trigger. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentDrawer == null)
        {
            throw new InvalidOperationException($"{nameof(DrawerClose)} must be used within an {nameof(RzDrawer)}.");
        }
    }

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(CopyAdditionalAttributes(), StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = Id,
            ["class"] = SlotClasses.GetBase(),
            ["x-on:click"] = "close",
            ["data-slot"] = "drawer-close"
        };
        return attributes;
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.DrawerClose;

    /// <summary>
    /// Defines the slots available for styling in the DrawerClose component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("drawer-close")]
        public string? Base { get; set; }
    }
}