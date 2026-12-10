using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents the floating content panel for a <see cref="MenubarMenu"/>.
/// </summary>
public partial class MenubarContent : RzComponent<MenubarContent.Slots>
{
    /// <summary>
    /// Gets or sets content.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets the parent menu.
    /// </summary>
    [CascadingParameter]
    protected MenubarMenu? ParentMenu { get; set; }

    /// <summary>
    /// Gets the menubar the menu belongs to. Its id goes on the teleported content, so a menubar finds
    /// its own content when another menubar uses the same menu values.
    /// </summary>
    [CascadingParameter]
    protected RzMenubar? ParentMenubar { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentMenu is null)
            throw new InvalidOperationException($"{nameof(MenubarContent)} must be used within {nameof(MenubarMenu)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MenubarContent;

    /// <summary>
    /// Defines slots for <see cref="MenubarContent"/>.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Base slot.
        /// </summary>
        [Slot("menubar-content")]
        public string? Base { get; set; }

        /// <summary>
        /// Inner container slot.
        /// </summary>
        [Slot("inner-container")]
        public string? InnerContainer { get; set; }
    }
}
