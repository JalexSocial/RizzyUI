
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The interactive button that activates its associated <see cref="TabsContent"/>.
/// Can be rendered as a button or merged onto a child element.
/// </summary>
public partial class TabsTrigger : RzAsChildComponent<TabsTrigger.Slots>
{
    [CascadingParameter]
    private RzTabs? ParentTabs { get; set; }

    /// <summary>
    /// A unique value that associates this trigger with a <see cref="TabsContent"/>. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = string.Empty;

    /// <summary>
    /// If true, the tab will be disabled and cannot be selected.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// The content to be displayed inside the trigger button.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets the unique ID for the trigger element.
    /// </summary>
    protected string TriggerId => $"{ParentTabs?.Id}-{RzTabs.IdSegment(Value)}-trigger";

    /// <summary>
    /// Gets the unique ID for the associated content element.
    /// </summary>
    protected string ContentId => $"{ParentTabs?.Id}-{RzTabs.IdSegment(Value)}-content";

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentTabs == null)
            throw new InvalidOperationException($"{nameof(TabsTrigger)} must be used within an {nameof(RzTabs)} component.");

        // D-26: a child with its own id keeps it, and the panel references it.
        if (AsChild && ChildRootId(ChildContent) is { } childId)
            ParentTabs.SetAsChildTriggerId(Value, childId);

    }

    /// <inheritdoc />
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc />
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(CopyAdditionalAttributes(), StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = TriggerId,
            ["class"] = SlotClasses.GetBase(),
            ["role"] = "tab",
            ["data-value"] = Value,
            ["aria-controls"] = ContentId,
            ["aria-disabled"] = Disabled ? "true" : null,
            ["aria-selected"] = "false",
            ["tabindex"] = "-1",
            ["data-state"] = "inactive",
            ["x-on:click"] = "onTriggerClick",
            ["x-bind:aria-selected"] = "_attrAriaSelected",
            ["x-bind:tabindex"] = "_attrTabIndex",
            ["x-bind:data-state"] = "_attrDataState",
            ["x-bind:disabled"] = "_attrDisabled",
            ["data-slot"] = "tabs-trigger"
        };
        return attributes;
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.TabsTrigger;

    /// <summary>
    /// Defines the slots available for styling in the TabsTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("tabs-trigger")]
        public string? Base { get; set; }
    }
}
