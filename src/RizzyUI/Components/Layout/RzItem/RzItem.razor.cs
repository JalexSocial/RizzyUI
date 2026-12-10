
using Microsoft.AspNetCore.Components;
using RizzyUI.Extensions;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A flexible container for displaying content in a list item format, with support for various styles and sizes.
/// </summary>
public partial class RzItem : RzAsChildComponent<RzItem.Slots>
{
    /// <summary>
    /// Gets or sets the content to be rendered inside the item.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the visual variant of the item.
    /// Defaults to <see cref="ItemVariant.Default"/>.
    /// </summary>
    [Parameter]
    public ItemVariant Variant { get; set; } = ItemVariant.Default;

    /// <summary>
    /// Gets or sets the size of the item, affecting padding and gap.
    /// Defaults to <see cref="Size.Medium"/>.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <summary>The enclosing <see cref="RzItemGroup"/>, if any.</summary>
    [CascadingParameter] private RzItemGroup? ParentGroup { get; set; }

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(CopyAdditionalAttributes(), StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = Id,
            ["class"] = SlotClasses.GetBase(),
            ["data-slot"] = "item",
            ["data-variant"] = Variant.ToString().ToKebabCase(),
            ["data-size"] = Size switch { Size.ExtraSmall => "xs", Size.Small => "sm", _ => "default" }
        };
        // SF-038: an item in an RzItemGroup (role="list") is a list item, unless the caller set a role.
        if (ParentGroup is not null && !attributes.ContainsKey("role"))
            attributes["role"] = "listitem";
        return attributes;
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.RzItem;

    /// <summary>
    /// Defines the slots available for styling in the RzItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }
    }
}