
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Container for the content displayed when a <see cref="NavigationMenuTrigger"/> is activated. This is a nested component.
/// </summary>
public partial class NavigationMenuContent : RzComponent<NavigationMenuContent.Slots>
{
    /// <summary>
    /// Cascading parent NavigationMenuItem.
    /// </summary>
    [CascadingParameter]
    protected NavigationMenuItem? ParentItem { get; set; }

    /// <summary>
    /// The content to be rendered inside the panel.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// The unique ID of the content panel.
    /// </summary>
    protected string ContentId => $"{ParentItem?.Id}-content";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentItem is null)
        {
            throw new InvalidOperationException($"{nameof(NavigationMenuContent)} must be used within a {nameof(NavigationMenuItem)}.");
        }
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.NavigationMenuContent;

    /// <summary>
    /// Defines the slots available for styling in the NavigationMenuContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }
    }
}