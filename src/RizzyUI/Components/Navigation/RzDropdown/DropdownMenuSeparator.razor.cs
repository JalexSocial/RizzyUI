using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents a visual separator line within a <see cref="DropdownMenuContent"/> or <see cref="DropdownMenuGroup"/>.
/// </summary>
public partial class DropdownMenuSeparator : RzComponent<DropdownMenuSeparator.Slots>
{
    /// <inheritdoc/>
    protected override string DefaultElement => "hr";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DropdownMenuSeparator;

    /// <summary>
    /// Defines the slots available for styling in the DropdownMenuSeparator component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }
    }
}