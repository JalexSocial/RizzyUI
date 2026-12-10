using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Renders a small status badge anchored to the corner of an <see cref="RzAvatar"/>.
/// </summary>
public partial class AvatarBadge : RzComponent<AvatarBadge.Slots>
{
    /// <summary>
    /// Gets or sets the content rendered inside the badge.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the size used for badge sizing variants.
    /// </summary>
    [Parameter]
    public Size? BadgeSize { get; set; }

    /// <summary>
    /// Gets or sets the parent <see cref="RzAvatar"/> component.
    /// </summary>
    [CascadingParameter]
    public RzAvatar? ParentAvatar { get; set; }

    private Size AvatarSize => BadgeSize ?? ParentAvatar?.Size ?? RizzyUI.Size.Medium;

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AvatarBadge;

    /// <summary>
    /// Defines the slots available for styling in the AvatarBadge component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the badge element.
        /// </summary>
        [Slot("avatar-badge")]
        public string? Base { get; set; }
    }
}
