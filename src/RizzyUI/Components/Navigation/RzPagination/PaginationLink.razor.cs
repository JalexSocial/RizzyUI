using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A page link within a pagination control.
/// </summary>
public partial class PaginationLink : RzComponent<PaginationLink.Slots>
{
    /// <summary>
    /// Gets or sets the URL for the pagination link.
    /// </summary>
    [Parameter]
    public string? Href { get; set; }

    /// <summary>
    /// Gets or sets a value indicating whether this link represents the active page.
    /// </summary>
    [Parameter]
    public bool IsActive { get; set; }

    /// <summary>
    /// Gets or sets the ARIA label for the page link.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the content rendered inside the pagination link.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "a";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.PaginationLink;

    /// <summary>
    /// Defines the slots available for styling in the PaginationLink component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the link element.
        /// </summary>
        [Slot("pagination-link")]
        public string? Base { get; set; }
    }
}
