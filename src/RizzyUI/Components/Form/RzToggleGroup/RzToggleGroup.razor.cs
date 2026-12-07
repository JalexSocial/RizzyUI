using System.Text.Json;
using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A set of two-state buttons that can be toggled on or off, as one choice (<see cref="ToggleGroupType.Single"/>)
/// or several (<see cref="ToggleGroupType.Multiple"/>). Mirrors shadcn/ui's Toggle Group: items share the
/// group's <see cref="Variant"/>, <see cref="Size"/> and <see cref="Spacing"/>, and arrow keys move focus
/// between them (roving tabindex). The <c>rzToggleGroup</c> Alpine component keeps the pressed values.
/// </summary>
public partial class RzToggleGroup : RzComponent<RzToggleGroup.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzToggleGroup component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/toggle-group flex w-fit items-center rounded-md data-[spacing=default]:data-[variant=outline]:shadow-xs data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        variants: new()
        {
            [c => ((RzToggleGroup)c).SpacingStep] = new Variant<ToggleGroupSpacing, Slots>
            {
                [ToggleGroupSpacing.S0] = "gap-0",
                [ToggleGroupSpacing.S1] = "gap-1",
                [ToggleGroupSpacing.S2] = "gap-2",
                [ToggleGroupSpacing.S3] = "gap-3",
                [ToggleGroupSpacing.S4] = "gap-4",
                [ToggleGroupSpacing.S5] = "gap-5",
                [ToggleGroupSpacing.S6] = "gap-6",
                [ToggleGroupSpacing.S8] = "gap-8"
            }
        }
    );

    /// <summary>
    /// Gets or sets the toggle items.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether one item (<see cref="ToggleGroupType.Single"/>) or several
    /// (<see cref="ToggleGroupType.Multiple"/>) can be pressed at a time. Defaults to single.
    /// </summary>
    [Parameter]
    public ToggleGroupType Type { get; set; } = ToggleGroupType.Single;

    /// <summary>
    /// Gets or sets the visual variant applied to every item.
    /// </summary>
    [Parameter]
    public ToggleVariant Variant { get; set; } = ToggleVariant.Default;

    /// <summary>
    /// Gets or sets the size applied to every item.
    /// </summary>
    [Parameter]
    public ToggleSize Size { get; set; } = ToggleSize.Default;

    /// <summary>
    /// Gets or sets the gap between items, in Tailwind spacing steps (0, 1, 2, 3, 4, 5, 6 or 8). With 0
    /// (the default) the items join into one segmented control.
    /// </summary>
    [Parameter]
    public int Spacing { get; set; }

    /// <summary>
    /// Gets or sets the layout direction, which also decides which arrow keys move focus. Defaults to
    /// horizontal.
    /// </summary>
    [Parameter]
    public Orientation Orientation { get; set; } = Orientation.Horizontal;

    /// <summary>
    /// Gets or sets the value pressed initially in a single group.
    /// </summary>
    [Parameter]
    public string? DefaultValue { get; set; }

    /// <summary>
    /// Gets or sets the values pressed initially in a multiple group.
    /// </summary>
    [Parameter]
    public IEnumerable<string>? DefaultValues { get; set; }

    /// <summary>
    /// Gets or sets whether every item is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets whether arrow keys move focus between items (roving tabindex). When false, every
    /// item is a tab stop. Defaults to true.
    /// </summary>
    [Parameter]
    public bool RovingFocus { get; set; } = true;

    /// <summary>
    /// Gets or sets whether arrow-key focus wraps from the last item to the first. Defaults to true.
    /// </summary>
    [Parameter]
    public bool Loop { get; set; } = true;

    /// <summary>
    /// Gets or sets a form field name. When set, each pressed item posts its value under this name.
    /// </summary>
    [Parameter]
    public string? Name { get; set; }

    /// <summary>
    /// Gets or sets the accessible name of the group.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>The values pressed when the page is rendered.</summary>
    internal IReadOnlyList<string> InitialValues => Type == ToggleGroupType.Single
        ? (string.IsNullOrEmpty(DefaultValue) ? [] : [DefaultValue])
        : (DefaultValues ?? []).Where(value => !string.IsNullOrEmpty(value)).Distinct().ToList();

    /// <summary>Whether <paramref name="value"/> is pressed when the page is rendered.</summary>
    internal bool IsInitiallyPressed(string value) => InitialValues.Contains(value);

    /// <summary>The kebab-case variant, rendered as <c>data-variant</c> on the group and its items.</summary>
    internal string VariantName => Variant == ToggleVariant.Outline ? "outline" : "default";

    /// <summary>The kebab-case size, rendered as <c>data-size</c> on the group and its items.</summary>
    internal string SizeName => Size switch
    {
        ToggleSize.Small => "sm",
        ToggleSize.Large => "lg",
        _ => "default"
    };

    /// <summary>The spacing step used for the gap class.</summary>
    internal ToggleGroupSpacing SpacingStep => Spacing switch
    {
        <= 0 => ToggleGroupSpacing.S0,
        1 => ToggleGroupSpacing.S1,
        2 => ToggleGroupSpacing.S2,
        3 => ToggleGroupSpacing.S3,
        4 => ToggleGroupSpacing.S4,
        5 => ToggleGroupSpacing.S5,
        6 or 7 => ToggleGroupSpacing.S6,
        _ => ToggleGroupSpacing.S8
    };

    /// <summary>The spacing rendered as <c>data-spacing</c> on the group and its items.</summary>
    internal string SpacingValue => Math.Max(0, Spacing).ToString(System.Globalization.CultureInfo.InvariantCulture);

    /// <summary>The initial values, serialized for the Alpine component.</summary>
    protected string DefaultValueJson => JsonSerializer.Serialize(InitialValues);

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzToggleGroup;

    /// <summary>
    /// Defines the slots available for styling in the RzToggleGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the group element.
        /// </summary>
        [Slot("toggle-group")]
        public string? Base { get; set; }
    }
}

/// <summary>
/// Whether a toggle group allows one pressed item or several.
/// </summary>
public enum ToggleGroupType
{
    /// <summary>At most one item is pressed; pressing another releases the first.</summary>
    Single,

    /// <summary>Any number of items can be pressed.</summary>
    Multiple
}

/// <summary>
/// The gap steps a toggle group supports (Tailwind spacing scale).
/// </summary>
public enum ToggleGroupSpacing
{
    /// <summary>No gap: the items join into one segmented control.</summary>
    S0,
    /// <summary><c>gap-1</c>.</summary>
    S1,
    /// <summary><c>gap-2</c>.</summary>
    S2,
    /// <summary><c>gap-3</c>.</summary>
    S3,
    /// <summary><c>gap-4</c>.</summary>
    S4,
    /// <summary><c>gap-5</c>.</summary>
    S5,
    /// <summary><c>gap-6</c>.</summary>
    S6,
    /// <summary><c>gap-8</c>.</summary>
    S8
}
