using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A line between groups in a <see cref="SelectContent"/>. Hidden from assistive technology.
/// </summary>
public partial class SelectSeparator : RzComponent<SelectSeparator.Slots>
{
    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SelectSeparator;

    /// <summary>
    /// Defines the slots available for styling in the SelectSeparator component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The separator element.
        /// </summary>
        [Slot("select-separator")]
        public string? Base { get; set; }
    }
}
