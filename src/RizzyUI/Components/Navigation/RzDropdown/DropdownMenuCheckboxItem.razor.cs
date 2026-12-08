using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A menu item that toggles a checked state, shown with a check mark. Choosing it flips
/// <c>aria-checked</c>, raises <c>rz:dropdown-menu:checked-change</c> and closes the menu.
/// </summary>
public partial class DropdownMenuCheckboxItem : RzComponent<DropdownMenuCheckboxItem.Slots>
{
    /// <summary>
    /// Defines the default styling for the DropdownMenuCheckboxItem component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        slots: new()
        {
            [s => s.Indicator] = "pointer-events-none absolute left-2 flex size-3.5 items-center justify-center [[data-state=unchecked]>&]:hidden",
            [s => s.Icon] = "size-4"
        }
    );

    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether the item starts checked.
    /// </summary>
    [Parameter]
    public bool Checked { get; set; }

    /// <summary>
    /// Gets or sets the value reported in the item's events.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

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

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DropdownMenuCheckboxItem;

    /// <summary>
    /// Defines the slots available for styling in the DropdownMenuCheckboxItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item element.
        /// </summary>
        [Slot("dropdown-menu-checkbox-item")]
        public string? Base { get; set; }

        /// <summary>
        /// The box that holds the check mark.
        /// </summary>
        [Slot("dropdown-menu-item-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The check mark icon.
        /// </summary>
        [Slot("dropdown-menu-item-indicator-icon")]
        public string? Icon { get; set; }
    }
}
