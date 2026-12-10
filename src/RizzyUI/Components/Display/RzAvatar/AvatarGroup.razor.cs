using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Arranges multiple <see cref="RzAvatar"/> components into an overlapping group.
/// </summary>
public partial class AvatarGroup : RzComponent<AvatarGroup.Slots>
{
    /// <summary>
    /// Gets or sets the content of the avatar group.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AvatarGroup;

    /// <summary>
    /// Defines the slots available for styling in the AvatarGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the avatar group container.
        /// </summary>
        [Slot("avatar-group")]
        public string? Base { get; set; }
    }
}
