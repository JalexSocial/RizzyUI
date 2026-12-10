
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A container component for displaying an avatar. It coordinates child components 
/// <see cref="AvatarImage"/> and <see cref="AvatarFallback"/> to render an image or a fallback representation.
/// It also serves as an anchor for an optional <see cref="RzIndicator"/> child component.
/// Styling for the container (shape, size, border) is determined by its parameters and the active <see cref="RzTheme"/>.
/// </summary>
public partial class RzAvatar : RzComponent<RzAvatar.Slots>
{
    private bool _hasImage;

    /// <summary>
    /// Gets or sets the shape of the avatar. Defaults to <see cref="AvatarShape.Circle"/>.
    /// </summary>
    [Parameter] public AvatarShape Shape { get; set; } = AvatarShape.Circle;

    /// <summary>
    /// Gets or sets the size of the avatar. Defaults to <see cref="Size.Medium"/>.
    /// </summary>
    [Parameter] public Size Size { get; set; } = Size.Medium;

    /// <summary>
    /// Gets the size name rendered as <c>data-size</c>, in shadcn/ui's terms: <c>sm</c>, <c>default</c> and <c>lg</c>
    /// for <see cref="Size.Small"/>, <see cref="Size.Medium"/> and <see cref="Size.Large"/>, and <c>xs</c> and
    /// <c>xl</c> for RizzyUI's extra sizes.
    /// </summary>
    public string DataSize => Size switch
    {
        Size.ExtraSmall => "xs",
        Size.Small => "sm",
        Size.Large => "lg",
        Size.ExtraLarge => "xl",
        _ => "default",
    };

    /// <summary>
    /// Gets or sets a value indicating whether the avatar has a border.
    /// Note: Default themes may not include border styling; custom themes or classes might be needed.
    /// </summary>
    [Parameter] public bool Border { get; set; }

    /// <summary>
    /// Gets or sets the accessible name of the avatar. With it, the avatar is an image with that name
    /// (<c>role="img"</c>). Without it, the avatar has no role and its content speaks for it: the
    /// image's <c>AlternateText</c> or the fallback's text (Summit SF-031).
    /// </summary>
    [Parameter] public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets whether the avatar is decorative (next to the person's name, for example): it is
    /// hidden from assistive technology (<c>aria-hidden="true"</c>).
    /// </summary>
    [Parameter] public bool Decorative { get; set; }

    /// <summary>The root role: an image when the avatar has its own name.</summary>
    protected string? RootRole => !Decorative && !string.IsNullOrWhiteSpace(AriaLabel) ? "img" : null;

    /// <summary>The root label, when the avatar has its own name.</summary>
    protected string? RootAriaLabel => RootRole is null ? null : AriaLabel;

    /// <summary>
    /// Gets or sets the content to be rendered inside the avatar container. 
    /// This typically includes an <see cref="AvatarImage"/>, an <see cref="AvatarFallback"/>,
    /// and optionally an <see cref="RzIndicator"/>.
    /// </summary>
    [Parameter] public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets a value indicating whether a child <see cref="AvatarImage"/> with a valid source is present.
    /// This is used by <see cref="AvatarFallback"/> to determine if it should render.
    /// </summary>
    internal bool HasImage => _hasImage;

    /// <summary>
    /// Gets the effective ARIA label, using the provided <see cref="AriaLabel"/> or a localized default.
    /// </summary>
    internal string EffectiveAriaLabel => AriaLabel ?? Localizer["RzAvatar.DefaultAriaLabel"];

    /// <summary>
    /// Internal method called by <see cref="AvatarImage"/> to update the image status.
    /// </summary>
    /// <param name="hasImage">True if the AvatarImage has a valid source, false otherwise.</param>
    internal void SetImageStatus(bool hasImage)
    {
        if (_hasImage != hasImage)
        {
            _hasImage = hasImage;
            StateHasChanged();
        }
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzAvatar;

    /// <summary>
    /// Defines the slots available for styling in the RzAvatar component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the main avatar container.
        /// </summary>
        [Slot("avatar")]
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the `&lt;img&gt;` element.
        /// </summary>
        [Slot("avatar-image")]
        public string? Image { get; set; }
        /// <summary>
        /// The slot for the container that displays initials.
        /// </summary>
        [Slot("avatar-initials")]
        public string? InitialsContainer { get; set; }
        /// <summary>
        /// The slot for the container of the default placeholder icon.
        /// </summary>
        [Slot("avatar-fallback")]
        public string? PlaceholderContainer { get; set; }
        /// <summary>
        /// The slot for the default placeholder SVG icon.
        /// </summary>
        [Slot("avatar-placeholder-icon")]
        public string? PlaceholderIcon { get; set; }
    }
}