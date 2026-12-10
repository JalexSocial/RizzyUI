using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// An interactive element that opens its parent <see cref="RzDrawer"/>.
/// It can be rendered as a button or merge its behavior into a child element.
/// </summary>
public partial class DrawerTrigger : RzAsChildComponent<DrawerTrigger.Slots>
{
    /// <summary>
    /// Defines the default styling for the DrawerTrigger component.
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
            throw new InvalidOperationException($"{nameof(DrawerTrigger)} must be used within an {nameof(RzDrawer)}.");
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
            ["x-on:click"] = "show",
            ["data-slot"] = "drawer-trigger"
        };
        return attributes;
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.DrawerTrigger;

    /// <summary>
    /// Defines the slots available for styling in the DrawerTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("drawer-trigger")]
        public string? Base { get; set; }
    }
}