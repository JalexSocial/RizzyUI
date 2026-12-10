
using Blazicons;
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
///     Represents an inline alert or status component that displays a message with optional icon, variant, and dismiss functionality.
///     Styling is handled by the active theme. Urgent alerts use assertive live-region semantics by default, while
///     nonurgent updates can opt into polite status semantics with <see cref="LiveRegionMode"/>.
/// </summary>
public partial class RzAlert : RzComponent<RzAlert.Slots>
{
    /// <summary> Gets or sets the variant of the alert. Defaults to <see cref="ThemeVariant.Default"/>. </summary>
    [Parameter]
    public ThemeVariant Variant { get; set; } = ThemeVariant.Default;

    /// <summary> Gets or sets the icon displayed in the alert. If null, a default icon based on the variant may be shown. </summary>
    [Parameter]
    public SvgIcon? Icon { get; set; }

    /// <summary> Gets or sets a value indicating whether the alert can be dismissed via a close button. </summary>
    [Parameter]
    public bool Dismissable { get; set; }

    /// <summary>
    /// Gets or sets the live-region semantics used by assistive technologies.
    /// Use <see cref="RzAlertLiveRegionMode.Alert"/> for urgent updates that should be announced assertively and
    /// <see cref="RzAlertLiveRegionMode.Status"/> for nonurgent updates that should be announced politely.
    /// </summary>
    [Parameter]
    public RzAlertLiveRegionMode LiveRegionMode { get; set; } = RzAlertLiveRegionMode.Alert;

    /// <summary> Gets or sets the content to be displayed inside the alert, typically including <see cref="AlertTitle"/> and <see cref="AlertDescription"/>. </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets the variant name rendered as <c>data-variant</c>: <c>default</c> for <see cref="ThemeVariant.Default"/>,
    /// otherwise the variant's lowercase name.
    /// </summary>
    public string DataVariant => Variant.ToString().ToLowerInvariant();

    /// <summary> Gets or sets whether to display a pulsing animation behind the icon for emphasis. </summary>
    [Parameter]
    public bool Pulse { get; set; }

    /// <summary>
    /// Gets the ARIA role emitted on the root live region.
    /// </summary>
    protected string? LiveRegionRole => LiveRegionMode switch
    {
        RzAlertLiveRegionMode.Status => "status",
        RzAlertLiveRegionMode.None => null,
        _ => "alert",
    };

    /// <summary>
    /// Gets the aria-live politeness value emitted on the root live region.
    /// </summary>
    protected string? AriaLivePoliteness => LiveRegionMode switch
    {
        RzAlertLiveRegionMode.Status => "polite",
        RzAlertLiveRegionMode.None => null,
        _ => "assertive",
    };

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        SetDefaultIcon();
    }

    /// <inheritdoc />
    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        SetDefaultIcon();
    }

    private void SetDefaultIcon()
    {
        if (Icon == null)
            Icon = Variant switch
            {
                ThemeVariant.Information => Lucide.Info,
                ThemeVariant.Success => Lucide.CircleCheck,
                ThemeVariant.Warning => Lucide.CircleExclamationPoint,
                ThemeVariant.Destructive => Lucide.CircleX,
                // Default icons for other variants if desired
                ThemeVariant.Default => Lucide.Info,
                ThemeVariant.Inverse => Lucide.Info,
                ThemeVariant.Primary => Lucide.Info,
                ThemeVariant.Secondary => Lucide.Info,
                ThemeVariant.Accent => Lucide.Info,
                ThemeVariant.Ghost => null,
                _ => null
            };
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzAlert;

    /// <summary>
    /// Defines the slots available for styling in the RzAlert component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("alert")]
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the icon container.
        /// </summary>
        [Slot("alert-icon-container")]
        public string? IconContainer { get; set; }
        /// <summary>
        /// The slot for the pulsing animation element behind the icon.
        /// </summary>
        [Slot("alert-icon-pulse")]
        public string? IconPulse { get; set; }
        /// <summary>
        /// The slot for the close button.
        /// </summary>
        [Slot("alert-close-button")]
        public string? CloseButton { get; set; }
        /// <summary>
        /// The slot for the icon inside the close button.
        /// </summary>
        [Slot("alert-close-button-icon")]
        public string? CloseButtonIcon { get; set; }
    }
}

/// <summary>
/// Defines the live-region behavior for an <see cref="RzAlert"/>.
/// </summary>
public enum RzAlertLiveRegionMode
{
    /// <summary>
    /// Uses role="alert" and aria-live="assertive" for urgent messages that require immediate attention.
    /// </summary>
    Alert,

    /// <summary>
    /// Uses role="status" and aria-live="polite" for nonurgent messages that should not interrupt the current task.
    /// </summary>
    Status,

    /// <summary>
    /// No live region: a static callout that is part of the page when it loads (Summit SF-022). Screen
    /// readers read it with the rest of the content instead of announcing it as an alert.
    /// </summary>
    None
}
