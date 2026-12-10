using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Options;
using System.Text.Json;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Renders a compact, scrollable event console that listens for one or more JavaScript events and prints each event payload.
/// </summary>
public partial class RzEventViewer : RzComponent<RzEventViewer.Slots>
{
    private string _assets = "[]";

    /// <summary>
    /// Gets or sets the event name to subscribe to.
    /// </summary>
    [Parameter] public string EventName { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets additional event names as a JSON array string or CSV value.
    /// </summary>
    [Parameter] public string EventNames { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the binding target for event listeners. Supported values are window, document, or a CSS selector.
    /// </summary>
    [Parameter] public string Target { get; set; } = "window";

    /// <summary>
    /// Gets or sets the maximum number of entries retained in the console.
    /// </summary>
    [Parameter] public int MaxEntries { get; set; } = 50;

    /// <summary>
    /// Gets or sets a value indicating whether the console should auto-scroll after each append.
    /// </summary>
    [Parameter] public bool AutoScroll { get; set; } = true;

    /// <summary>
    /// Gets or sets a value indicating whether object payloads should be pretty printed.
    /// </summary>
    [Parameter] public bool Pretty { get; set; } = true;

    /// <summary>
    /// Gets or sets a value indicating whether a timestamp prefix should be included in each entry.
    /// </summary>
    [Parameter] public bool ShowTimestamp { get; set; } = true;

    /// <summary>
    /// Gets or sets a value indicating whether event metadata should be included in each entry.
    /// </summary>
    [Parameter] public bool ShowEventMeta { get; set; }

    /// <summary>
    /// Gets or sets an optional log level label for entry output.
    /// </summary>
    [Parameter] public string Level { get; set; } = "info";

    /// <summary>
    /// Gets or sets an optional dot-path filter applied to each event detail payload.
    /// </summary>
    [Parameter] public string Filter { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the visible title for the event viewer header.
    /// </summary>
    [Parameter] public string? ViewerTitle { get; set; }

    /// <summary>
    /// Gets or sets the clear button text.
    /// </summary>
    [Parameter] public string? ClearButtonText { get; set; }

    /// <summary>
    /// Gets or sets the copy button text.
    /// </summary>
    [Parameter] public string? CopyButtonText { get; set; }

    /// <summary>
    /// Gets the copy tooltip title before content is copied.
    /// </summary>
    protected string CopyButtonTitle => Localizer["RzEventViewer.CopyButtonTitleCopy"];

    /// <summary>
    /// Gets the copy tooltip title after content is copied.
    /// </summary>
    protected string CopiedButtonTitle => Localizer["RzEventViewer.CopyButtonTitleCopied"];

    /// <summary>
    /// Gets or sets the pause button text.
    /// </summary>
    [Parameter] public string? PauseButtonText { get; set; }

    /// <summary>
    /// Gets or sets the resume button text.
    /// </summary>
    [Parameter] public string? ResumeButtonText { get; set; }

    /// <summary>
    /// Gets or sets the status badge text shown while listening.
    /// </summary>
    [Parameter] public string? ListeningStatusText { get; set; }

    /// <summary>
    /// Gets or sets the status badge text shown while paused.
    /// </summary>
    [Parameter] public string? PausedStatusText { get; set; }

    /// <summary>
    /// Gets or sets the label used for expanding an event row.
    /// </summary>
    [Parameter] public string? ExpandEntryDetailsText { get; set; }

    /// <summary>
    /// Gets or sets the label used for collapsing an event row.
    /// </summary>
    [Parameter] public string? CollapseEntryDetailsText { get; set; }

    /// <summary>
    /// Gets or sets optional component asset keys resolved through <see cref="RizzyUIConfig"/>.
    /// </summary>
    [Parameter] public string[] ComponentAssetKeys { get; set; } = [];

    /// <summary>
    /// Gets a comma-delimited event list for debugging and style hooks.
    /// </summary>
    protected string ResolvedEventNamesAttribute => string.Join(',', ResolveEventNames());

    /// <summary>The <see cref="ViewerTitle"/> parameter, or its localized default.</summary>
    protected string EffectiveViewerTitle => ViewerTitle ?? Localizer["RzEventViewer.DefaultViewerTitle"];

    /// <summary>The <see cref="ClearButtonText"/> parameter, or its localized default.</summary>
    protected string EffectiveClearButtonText => ClearButtonText ?? Localizer["RzEventViewer.ClearButtonText"];

    /// <summary>The <see cref="CopyButtonText"/> parameter, or its localized default.</summary>
    protected string EffectiveCopyButtonText => CopyButtonText ?? Localizer["RzEventViewer.CopyButtonText"];

    /// <summary>The <see cref="PauseButtonText"/> parameter, or its localized default.</summary>
    protected string EffectivePauseButtonText => PauseButtonText ?? Localizer["RzEventViewer.PauseButtonText"];

    /// <summary>The <see cref="ResumeButtonText"/> parameter, or its localized default.</summary>
    protected string EffectiveResumeButtonText => ResumeButtonText ?? Localizer["RzEventViewer.ResumeButtonText"];

    /// <summary>The <see cref="ListeningStatusText"/> parameter, or its localized default.</summary>
    protected string EffectiveListeningStatusText => ListeningStatusText ?? Localizer["RzEventViewer.ListeningStatusText"];

    /// <summary>The <see cref="PausedStatusText"/> parameter, or its localized default.</summary>
    protected string EffectivePausedStatusText => PausedStatusText ?? Localizer["RzEventViewer.PausedStatusText"];

    /// <summary>The <see cref="ExpandEntryDetailsText"/> parameter, or its localized default.</summary>
    protected string EffectiveExpandEntryDetailsText => ExpandEntryDetailsText ?? Localizer["RzEventViewer.ExpandEntryDetailsText"];

    /// <summary>The <see cref="CollapseEntryDetailsText"/> parameter, or its localized default.</summary>
    protected string EffectiveCollapseEntryDetailsText => CollapseEntryDetailsText ?? Localizer["RzEventViewer.CollapseEntryDetailsText"];

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        SetDefaults();
        UpdateAssets();
    }

    /// <inheritdoc />
    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        SetDefaults();
        UpdateAssets();
    }

    private void SetDefaults()
    {
    }

    private IReadOnlyList<string> ResolveEventNames()
    {
        var names = new List<string>();

        if (!string.IsNullOrWhiteSpace(EventName))
            names.Add(EventName.Trim());

        if (!string.IsNullOrWhiteSpace(EventNames))
        {
            var source = EventNames.Trim();
            if (source.StartsWith('['))
            {
                try
                {
                    var parsed = JsonSerializer.Deserialize<List<string>>(source) ?? [];
                    names.AddRange(parsed.Where(name => !string.IsNullOrWhiteSpace(name)).Select(name => name.Trim()));
                }
                catch
                {
                    names.AddRange(source.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(name => name.Trim()));
                }
            }
            else
            {
                names.AddRange(source.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(name => name.Trim()));
            }
        }

        return names.Distinct().ToList();
    }

    private void UpdateAssets()
    {
        _assets = SerializeAssetUrls(ComponentAssetKeys);
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzEventViewer;

    /// <summary>
    /// Defines the slots available for styling in the RzEventViewer component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>The root slot.</summary>
        [Slot("event-viewer")] public string? Base { get; set; }
        /// <summary>The alpine container slot.</summary>
        [Slot("event-viewer-container")] public string? Container { get; set; }
        /// <summary>The header slot.</summary>
        [Slot("header")] public string? Header { get; set; }
        /// <summary>The title slot.</summary>
        [Slot("title")] public string? Title { get; set; }
        /// <summary>The controls container slot.</summary>
        [Slot("controls")] public string? Controls { get; set; }
        /// <summary>The icon button slot.</summary>
        [Slot("icon-button")] public string? IconButton { get; set; }
        /// <summary>The action icon slot.</summary>
        [Slot("action-icon")] public string? ActionIcon { get; set; }
        /// <summary>The status badge slot.</summary>
        [Slot("status-badge")] public string? StatusBadge { get; set; }
        /// <summary>The entry count slot.</summary>
        [Slot("entry-count")] public string? EntryCount { get; set; }
        /// <summary>The error message slot.</summary>
        [Slot("error")] public string? Error { get; set; }
        /// <summary>The scrollable console slot.</summary>
        [Slot("console")] public string? Console { get; set; }
        /// <summary>The entry wrapper slot.</summary>
        [Slot("entry")] public string? Entry { get; set; }
        /// <summary>The collapsed row header slot.</summary>
        [Slot("row-header")] public string? RowHeader { get; set; }
        /// <summary>The row metadata slot.</summary>
        [Slot("row-meta")] public string? RowMeta { get; set; }
        /// <summary>The row preview slot.</summary>
        [Slot("row-preview")] public string? RowPreview { get; set; }
        /// <summary>The row toggle slot.</summary>
        [Slot("row-toggle")] public string? RowToggle { get; set; }
        /// <summary>The expanded panel slot.</summary>
        [Slot("row-expanded")] public string? RowExpanded { get; set; }
        /// <summary>The full payload preformatted text slot.</summary>
        [Slot("payload-pre")] public string? PayloadPre { get; set; }
        /// <summary>The timestamp slot.</summary>
        [Slot("timestamp")] public string? Timestamp { get; set; }
        /// <summary>The event name slot.</summary>
        [Slot("event-name")] public string? EventName { get; set; }
        /// <summary>The legacy entry body slot.</summary>
        [Slot("entry-body")] public string? EntryBody { get; set; }
    }
}
