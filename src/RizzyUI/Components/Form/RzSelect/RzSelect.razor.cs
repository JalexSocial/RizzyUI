using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A select that shows a list of options in a popup and posts the chosen value (shadcn/ui's Select). It follows
/// the WAI-ARIA select-only combobox pattern: <see cref="SelectTrigger"/> keeps focus and points at the highlighted
/// <see cref="SelectItem"/> with <c>aria-activedescendant</c>. With <see cref="Name"/> a hidden input carries the
/// value in form posts. Use <see cref="RzNativeSelect{TValue}"/> when a native select is enough.
/// </summary>
public partial class RzSelect : RzComponent<RzSelect.Slots>
{
    /// <summary>
    /// The default styling for the select's root, which only provides state: it renders no box of its own.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "contents"
    );

    /// <summary>
    /// Gets or sets the select's parts: a <see cref="SelectTrigger"/> and a <see cref="SelectContent"/>.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets the form field name. When set, a hidden input with this name carries the value.
    /// </summary>
    [Parameter]
    public string? Name { get; set; }

    /// <summary>
    /// Gets or sets the selected value: the <see cref="SelectItem.Value"/> of the selected item.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <summary>
    /// Gets or sets the text <see cref="SelectValue"/> shows while nothing is selected.
    /// </summary>
    [Parameter]
    public string? Placeholder { get; set; }

    /// <summary>
    /// Gets or sets whether the select is disabled. A disabled select's value is not posted.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets whether a value is required. The trigger exposes <c>aria-required</c>; validate on the server.
    /// </summary>
    [Parameter]
    public bool Required { get; set; }

    /// <summary>
    /// Gets or sets whether the value is invalid. The trigger exposes <c>aria-invalid</c>, which the styles show.
    /// </summary>
    [Parameter]
    public bool Invalid { get; set; }

    /// <summary>
    /// Gets whether a value is selected.
    /// </summary>
    internal bool HasValue => !string.IsNullOrEmpty(Value);

    /// <summary>
    /// Gets the id of the trigger, which labels the list.
    /// </summary>
    internal string TriggerId => $"{Id}-trigger";

    /// <summary>
    /// Gets the id of the list (<see cref="SelectContent"/>), which the trigger controls.
    /// </summary>
    internal string ContentId => $"{Id}-content";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzSelect;

    /// <summary>
    /// Defines the slots available for styling in the RzSelect component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The root element.
        /// </summary>
        [Slot("select")]
        public string? Base { get; set; }
    }
}
