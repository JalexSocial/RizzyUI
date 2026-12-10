
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents a clickable button with customizable styling, variant, and size. Styling is handled by the active theme.
/// </summary>
public partial class RzButton : RzComponent<RzButton.Slots>
{
    /// <summary>
    /// The button's structure: the layout and behavior classes every style shares. A theme style extends it with its
    /// own look, as <see cref="DefaultDescriptor"/> does with the default style.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> StructureDescriptor = new(
        @base: "group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 cursor-pointer",
        variants: new()
        {
            [b => ((RzButton)b).Animate] = new Variant<bool, Slots>
            {
                [true] = "active:scale-95 motion-reduce:active:scale-100"
            }
        }
    );

    /// <summary>
    /// Defines the default styling for the RzButton component: <see cref="StructureDescriptor"/> with the default
    /// (shadcn/ui Vega) style. Themes use it as the base definition, and it can be overridden.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = CreateDefaultDescriptor(StructureDescriptor);

    /// <summary>
    /// Gets the variant cascaded from a parent RzButtonGroup, if any.
    /// </summary>
    [CascadingParameter(Name = "GroupVariant")]
    protected ThemeVariant? GroupVariant { get; set; }

    /// <summary>
    /// Gets or sets the accessible label for the button (rendered as <c>aria-label</c>).
    /// Leave it unset for buttons with visible text, so the visible text is the accessible name.
    /// Set it for icon-only buttons, which have no text of their own.
    /// </summary>
    /// <remarks>
    /// Earlier versions rendered a generic localized default ("Action Button") when this was not set.
    /// That default replaced the visible text for assistive technology, so it is no longer rendered.
    /// An <c>aria-label</c> passed as an additional attribute is used when this parameter is not set.
    /// </remarks>
    [Parameter]
    public string? AssistiveLabel { get; set; }

    /// <summary>
    /// Gets or sets the visual style variant of the button.
    /// If not set, it falls back to <see cref="GroupVariant"/> or <see cref="ThemeVariant.Default"/>.
    /// </summary>
    [Parameter]
    public ThemeVariant? Variant { get; set; }

    /// <summary>
    /// Gets or sets the size of the button. Defaults to <see cref="Size.Medium"/>.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <summary>
    /// Gets or sets a value indicating whether the button should have an outline style. Defaults to false.
    /// </summary>
    [Parameter]
    public bool Outline { get; set; }

    /// <summary>
    /// Gets or sets the text label displayed on the button. Used if <see cref="ChildContent"/> is not provided.
    /// </summary>
    [Parameter]
    public string Label { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets a value indicating whether the button shrinks slightly while pressed. Defaults to false: every
    /// style already nudges a pressed button down by a pixel.
    /// </summary>
    [Parameter]
    public bool Animate { get; set; }

    /// <summary>
    /// Gets or sets whether the button holds only an icon. It is then square, at the height of its <see cref="Size"/>.
    /// Give it an <see cref="AssistiveLabel"/>, since it has no text of its own.
    /// </summary>
    [Parameter]
    public bool IconOnly { get; set; }

    /// <summary>
    /// Gets or sets the optional content to be rendered inside the button element. Overrides the <see cref="Label"/> property.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets the effective <c>aria-label</c>: <see cref="AssistiveLabel"/>, otherwise an
    /// <c>aria-label</c> supplied through additional attributes, otherwise none (the button's
    /// content provides its accessible name).
    /// </summary>
    protected string? EffectiveAssistiveLabel
    {
        get
        {
            if (!string.IsNullOrWhiteSpace(AssistiveLabel))
                return AssistiveLabel;

            if (AdditionalAttributes is not null)
            {
                foreach (var (key, value) in AdditionalAttributes)
                {
                    if (string.Equals(key, "aria-label", StringComparison.OrdinalIgnoreCase))
                        return value?.ToString();
                }
            }

            return null;
        }
    }

    /// <summary>
    /// Gets the effective variant, prioritizing the explicit Variant parameter, then the GroupVariant, and defaulting to Default.
    /// </summary>
    public ThemeVariant EffectiveVariant => Variant ?? GroupVariant ?? ThemeVariant.Default;

    /// <summary>
    /// Gets the variant name rendered as <c>data-variant</c>, in shadcn/ui's terms: <c>outline</c> for
    /// <see cref="ThemeVariant.Default"/> and outlined buttons, <c>default</c> for <see cref="ThemeVariant.Primary"/>,
    /// and the variant's lowercase name otherwise.
    /// </summary>
    public string DataVariant => Outline ? "outline" : EffectiveVariant switch
    {
        ThemeVariant.Default => "outline",
        ThemeVariant.Primary => "default",
        var variant => variant.ToString().ToLowerInvariant()
    };

    /// <summary>
    /// Gets the size name rendered as <c>data-size</c>, in shadcn/ui's terms: <c>xs</c>, <c>sm</c>, <c>default</c>,
    /// <c>lg</c> or <c>xl</c>, prefixed with <c>icon</c> for an <see cref="IconOnly"/> button (<c>icon</c> for
    /// <see cref="Size.Medium"/>). Styles select the size's classes with it.
    /// </summary>
    public string DataSize => (IconOnly, Size) switch
    {
        (false, Size.ExtraSmall) => "xs",
        (false, Size.Small) => "sm",
        (false, Size.Large) => "lg",
        (false, Size.ExtraLarge) => "xl",
        (false, _) => "default",
        (true, Size.ExtraSmall) => "icon-xs",
        (true, Size.Small) => "icon-sm",
        (true, Size.Large) => "icon-lg",
        (true, Size.ExtraLarge) => "icon-xl",
        (true, _) => "icon"
    };

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <summary>
    /// Gets or sets whether the button renders its single child (for example an <c>&lt;a href&gt;</c>)
    /// instead of a <c>&lt;button&gt;</c>, with the button's classes, <c>data-slot</c>, accessible name
    /// and other attributes merged into it. The child's own attributes win; classes are merged.
    /// </summary>
    [Parameter] public bool AsChild { get; set; }

    /// <summary>Renders the child through <see cref="AsChildHost"/>.</summary>
    private RenderFragment RenderAsChild() => builder =>
    {
        builder.OpenComponent<AsChildHost>(0);
        builder.AddComponentParameter(1, nameof(AsChildHost.Content), ChildContent);
        builder.AddComponentParameter(2, nameof(AsChildHost.Attributes), GetAsChildAttributes());
        builder.CloseComponent();
    };

    /// <summary>The attributes <see cref="AsChild"/> merges into the child.</summary>
    private Dictionary<string, object?> GetAsChildAttributes()
    {
        if (ChildContent is null)
            throw new InvalidOperationException($"{nameof(RzButton)}: AsChild requires ChildContent with exactly one root element.");

        var attributes = CopyAdditionalAttributes();
        attributes["data-slot"] = "button";
        attributes["data-variant"] = DataVariant;
        attributes["data-size"] = DataSize;
        attributes["class"] = SlotClasses.GetBase();
        if (!string.IsNullOrWhiteSpace(EffectiveAssistiveLabel))
            attributes["aria-label"] = EffectiveAssistiveLabel;
        return attributes;
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzButton;

    /// <summary>
    /// Defines the slots available for styling in the RzButton component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element of the button.
        /// </summary>
        [Slot("button")]
        public string? Base { get; set; }
    }
}