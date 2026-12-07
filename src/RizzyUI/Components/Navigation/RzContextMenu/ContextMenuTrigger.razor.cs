using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The area of an <see cref="RzContextMenu"/> that opens the menu on a right-click, a long press on touch
/// screens, or the ContextMenu key (Shift+F10). Renders a <c>&lt;span&gt;</c>, or merges its behavior onto
/// a child element with <c>AsChild</c>.
/// </summary>
public partial class ContextMenuTrigger : RzAsChildComponent<ContextMenuTrigger.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuTrigger component.
    /// </summary>
    public static readonly TvDescriptor<RzAsChildComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: ""
    );

    [CascadingParameter]
    private RzContextMenu? ParentContextMenu { get; set; }

    /// <summary>
    /// Gets or sets the trigger's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether the trigger ignores right-clicks, so the browser's own context menu shows.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentContextMenu is null)
            throw new InvalidOperationException($"{nameof(ContextMenuTrigger)} must be used within an {nameof(RzContextMenu)}.");

        if (AsChild && ChildRootId(ChildContent) is { } childId)
            ParentContextMenu.AsChildTriggerId = childId;
    }

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase)
        {
            ["data-slot"] = "context-menu-trigger"
        };
        foreach (var (key, value) in CopyAdditionalAttributes())
            attributes[key] = value;

        attributes["id"] = ParentContextMenu!.TriggerId;
        attributes["class"] = AsChild ? null : NullIfEmpty(SlotClasses.GetBase());
        attributes["data-context-menu-trigger"] = "";
        attributes["data-state"] = "closed";
        attributes["data-disabled"] = Disabled ? "" : null;
        return attributes;
    }

    private static string? NullIfEmpty(string? value) => string.IsNullOrWhiteSpace(value) ? null : value;

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuTrigger;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the trigger element.
        /// </summary>
        [Slot("context-menu-trigger")]
        public string? Base { get; set; }
    }
}
