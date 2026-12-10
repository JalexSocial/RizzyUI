using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Renders a floating back-to-top control that appears after the page crosses a scroll threshold.
/// </summary>
public partial class RzBackToTop : RzAsChildComponent<RzBackToTop.Slots>
{
    /// <summary>
    /// Gets or sets the scroll threshold, in pixels, before the control becomes visible.
    /// </summary>
    [Parameter]
    public int Threshold { get; set; } = 300;

    /// <summary>
    /// Gets or sets the visual theme variant.
    /// </summary>
    [Parameter]
    public ThemeVariant Variant { get; set; } = ThemeVariant.Default;

    /// <summary>
    /// Gets or sets the size of the floating control.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <summary>
    /// Gets or sets whether outline styling should be applied.
    /// </summary>
    [Parameter]
    public bool Outline { get; set; }

    /// <summary>
    /// Gets or sets the accessible label announced for the control.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets optional child content used as the rendered host or inner content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    private bool IsButtonElement => string.Equals(EffectiveElement, "button", StringComparison.OrdinalIgnoreCase);

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(
            CopyAdditionalAttributes(),
            StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = Id,
            ["class"] = SlotClasses.GetBase(),
            ["data-slot"] = SlotNames.NameOf(SlotTypes.Base),
            ["data-alpine-root"] = Id,
            ["x-data"] = "rzBackToTop",
            ["x-load"] = LoadStrategyOrNull,
            ["data-threshold"] = Threshold,
            ["x-cloak"] = string.Empty,
            ["x-show"] = "visible",
            ["x-transition:enter"] = "transition ease-out duration-300",
            ["x-transition:enter-start"] = "opacity-0 translate-y-2",
            ["x-transition:enter-end"] = "opacity-100 translate-y-0",
            ["x-transition:leave"] = "transition ease-in duration-200",
            ["x-transition:leave-start"] = "opacity-100 translate-y-0",
            ["x-transition:leave-end"] = "opacity-0 translate-y-2",
            ["x-on:click.prevent"] = "scrollToTop",
            ["aria-label"] = EffectiveAriaLabel,
            ["type"] = IsButtonElement ? "button" : null,
            ["role"] = IsButtonElement ? null : "button",
            ["tabindex"] = IsButtonElement ? null : 0
        };

        return attributes;
    }

    /// <summary>The <see cref="AriaLabel"/> parameter, or its localized default.</summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzBackToTop.DefaultAriaLabel"];

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.RzBackToTop;

    /// <summary>
    /// Defines the slots available for styling in the <see cref="RzBackToTop"/> component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets classes for the root element.
        /// </summary>
        [Slot("back-to-top")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets classes for the icon element.
        /// </summary>
        [Slot("icon")]
        public string? Icon { get; set; }
    }
}