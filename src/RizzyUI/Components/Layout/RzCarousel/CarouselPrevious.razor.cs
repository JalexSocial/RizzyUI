
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A button to navigate to the previous slide in the carousel.
/// </summary>
public partial class CarouselPrevious : RzAsChildComponent<CarouselPrevious.Slots>
{
    /// <summary>
    /// Gets or sets the content of the button. If not provided, a default icon is used.
    /// This is also the content that will be merged when AsChild is true.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the ARIA label for the button, providing an accessible name.
    /// If not set, a default localized label will be applied.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc />
    protected override bool ChildButtonIsTypeButton => true;

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(CopyAdditionalAttributes(), StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = Id,
            ["class"] = SlotClasses.GetBase(),
            ["aria-label"] = EffectiveAriaLabel,
            ["x-on:click"] = "scrollPrev",
            [":disabled"] = "cannotScrollPrev"
        };
        return attributes;
    }

    /// <summary>The <see cref="AriaLabel"/> parameter, or its localized default.</summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzCarousel.PreviousButtonAriaLabel"];

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.CarouselPrevious;

    /// <summary>
    /// Defines the slots available for styling in the CarouselPrevious component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the button element.
        /// </summary>
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the icon inside the button.
        /// </summary>
        public string? ButtonIcon { get; set; }
    }
}