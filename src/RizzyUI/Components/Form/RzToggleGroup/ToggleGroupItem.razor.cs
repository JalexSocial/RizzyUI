using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// One toggle button inside an <see cref="RzToggleGroup"/>. It takes its variant, size and spacing
/// from the group and reports <see cref="Value"/> when pressed.
/// </summary>
public partial class ToggleGroupItem : RzComponent<ToggleGroupItem.Slots>
{
    private const string ToggleBase = "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium hover:bg-muted hover:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none transition-[color,box-shadow] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive whitespace-nowrap";

    /// <summary>
    /// Defines the default styling for the ToggleGroupItem component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: ToggleBase + " w-auto shrink-0 focus:z-10 focus-visible:z-10 data-[spacing=0]:rounded-none data-[spacing=0]:shadow-none group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:last:rounded-b-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        variants: new()
        {
            [c => ((ToggleGroupItem)c).EffectiveVariant] = new Variant<ToggleVariant, Slots>
            {
                [ToggleVariant.Default] = "bg-transparent",
                [ToggleVariant.Outline] = "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground"
            },
            // The toggle's sizes, then the item's own min-w-0 and px-3 (shadcn adds them after the variants).
            [c => ((ToggleGroupItem)c).EffectiveSize] = new Variant<ToggleSize, Slots>
            {
                [ToggleSize.Default] = "h-9 min-w-0 px-3",
                [ToggleSize.Small] = "h-8 min-w-0 px-3",
                [ToggleSize.Large] = "h-10 min-w-0 px-3"
            }
        }
    );

    [CascadingParameter]
    private RzToggleGroup? Group { get; set; }

    /// <summary>
    /// Gets or sets the value this item stands for. Required and unique within the group.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets whether this item is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets the accessible name, needed when the item shows only an icon.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>The group's variant.</summary>
    internal ToggleVariant EffectiveVariant => Group?.Variant ?? ToggleVariant.Default;

    /// <summary>The group's size.</summary>
    internal ToggleSize EffectiveSize => Group?.Size ?? ToggleSize.Default;

    /// <summary>Whether the item renders pressed.</summary>
    protected bool Pressed => Group?.IsInitiallyPressed(Value) == true;

    /// <summary>Whether the item renders disabled.</summary>
    protected bool IsDisabled => Disabled || Group?.Disabled == true;

    /// <summary>Whether the group allows one pressed item (the item is then a radio).</summary>
    protected bool IsSingle => Group?.Type != ToggleGroupType.Multiple;

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Group is null)
            throw new InvalidOperationException($"{nameof(ToggleGroupItem)} must be used within an {nameof(RzToggleGroup)} component.");
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ToggleGroupItem;

    /// <summary>
    /// Defines the slots available for styling in the ToggleGroupItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item button.
        /// </summary>
        [Slot("toggle-group-item")]
        public string? Base { get; set; }
    }
}
