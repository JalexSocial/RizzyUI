
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents the content area of a <see cref="DropdownMenuSub"/> that appears when its trigger is activated.
/// </summary>
public partial class DropdownMenuSubContent : RzComponent<DropdownMenuSubContent.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="DropdownMenuSub"/> component.
    /// </summary>
    [CascadingParameter]
    protected DropdownMenuSub? ParentSubmenu { get; set; }

    /// <summary>
    /// Gets or sets the content to be rendered inside the sub-menu panel. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets the ID for the sub-menu content element.
    /// </summary>
    protected string SubContentId => $"{ParentSubmenu?.Id}-subcontent";

    /// <summary>
    /// Gets the ID of the sub-menu trigger element that controls this content.
    /// </summary>
    protected string SubTriggerId => $"{ParentSubmenu?.Id}-subtrigger";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentSubmenu == null)
        {
            throw new InvalidOperationException($"{nameof(DropdownMenuSubContent)} must be used within a {nameof(DropdownMenuSub)}.");
        }
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DropdownMenuSubContent;

    /// <summary>
    /// Defines the slots available for styling in the DropdownMenuSubContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the main content panel.
        /// </summary>
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the inner container of the content.
        /// </summary>
        public string? InnerContainer { get; set; }
    }
}