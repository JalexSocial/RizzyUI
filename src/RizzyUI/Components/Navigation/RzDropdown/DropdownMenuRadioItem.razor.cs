using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A menu item in a <see cref="DropdownMenuRadioGroup"/>, shown with a dot when it is the group's checked item.
/// </summary>
public partial class DropdownMenuRadioItem : RzComponent<DropdownMenuRadioItem.Slots>
{
    /// <summary>
    /// Defines the default styling for the DropdownMenuRadioItem component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        slots: new()
        {
            [s => s.Indicator] = "pointer-events-none absolute left-2 flex size-3.5 items-center justify-center [[data-state=unchecked]>&]:hidden",
            [s => s.Icon] = "size-2 fill-current"
        }
    );

    [CascadingParameter]
    private DropdownMenuRadioGroup? Group { get; set; }

    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the item's value. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = default!;

    /// <summary>
    /// Gets or sets the text that typeahead matches. Defaults to the item's text content.
    /// </summary>
    [Parameter]
    public string? TextValue { get; set; }

    /// <summary>
    /// Gets or sets whether the item is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    private bool IsChecked => Group?.Value is { } value && string.Equals(value, Value, StringComparison.Ordinal);

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Group is null)
            throw new InvalidOperationException($"{nameof(DropdownMenuRadioItem)} must be used within a {nameof(DropdownMenuRadioGroup)}.");
    }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DropdownMenuRadioItem;

    /// <summary>
    /// Defines the slots available for styling in the DropdownMenuRadioItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item element.
        /// </summary>
        [Slot("dropdown-menu-radio-item")]
        public string? Base { get; set; }

        /// <summary>
        /// The box that holds the dot.
        /// </summary>
        [Slot("dropdown-menu-item-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The dot icon.
        /// </summary>
        [Slot("dropdown-menu-item-indicator-icon")]
        public string? Icon { get; set; }
    }
}
