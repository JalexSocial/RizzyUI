using System.Globalization;
using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A panel in an <see cref="RzResizablePanelGroup"/>. Sizes are percentages of the group; panels without a
/// <see cref="DefaultSize"/> share the space the others leave.
/// </summary>
public partial class ResizablePanel : RzComponent<ResizablePanel.Slots>
{
    /// <summary>
    /// Defines the default styling for the ResizablePanel component. Until the group's script runs, panels
    /// share the space equally.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "min-h-0 min-w-0 flex-1 basis-0 overflow-hidden"
    );

    [CascadingParameter]
    private RzResizablePanelGroup? Group { get; set; }

    /// <summary>
    /// Gets or sets the panel's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the panel's starting size in percent.
    /// </summary>
    [Parameter]
    public double? DefaultSize { get; set; }

    /// <summary>
    /// Gets or sets the smallest size, in percent, the panel can be dragged to. Defaults to 0.
    /// </summary>
    [Parameter]
    public double MinSize { get; set; }

    /// <summary>
    /// Gets or sets the largest size, in percent, the panel can be dragged to. Defaults to 100.
    /// </summary>
    [Parameter]
    public double MaxSize { get; set; } = 100;

    /// <summary>
    /// Gets or sets whether the panel collapses to <see cref="CollapsedSize"/> when it is dragged past half of
    /// <see cref="MinSize"/>.
    /// </summary>
    [Parameter]
    public bool Collapsible { get; set; }

    /// <summary>
    /// Gets or sets the size, in percent, of the panel when it is collapsed. Defaults to 0.
    /// </summary>
    [Parameter]
    public double CollapsedSize { get; set; }

    private static string? Format(double? value) => value?.ToString(CultureInfo.InvariantCulture);

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Group is null)
            throw new InvalidOperationException($"{nameof(ResizablePanel)} must be used within an {nameof(RzResizablePanelGroup)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ResizablePanel;

    /// <summary>
    /// Defines the slots available for styling in the ResizablePanel component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the panel element.
        /// </summary>
        [Slot("resizable-panel")]
        public string? Base { get; set; }
    }
}
