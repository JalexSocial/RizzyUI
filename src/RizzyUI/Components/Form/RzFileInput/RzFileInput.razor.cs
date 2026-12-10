using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.Extensions.Options;
using System.Linq.Expressions;
using System.Text.Json;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Provides an SSR-friendly file input with Alpine-enhanced drag-and-drop and preview behavior.
/// </summary>
public partial class RzFileInput : RzComponent<RzFileInput.Slots>, IHasFormInputStylingProperties
{
    private string _assets = "[]";

    [CascadingParameter]
    private EditContext? EditContext { get; set; }

    /// <summary>
    /// Gets or sets custom trigger content.
    /// </summary>
    [Parameter] public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the posted field name for multipart form submissions.
    /// </summary>
    [Parameter] public string? Name { get; set; }

    /// <summary>
    /// Gets or sets whether the input accepts multiple files.
    /// </summary>
    [Parameter] public bool Multiple { get; set; }

    /// <summary>
    /// Gets or sets accepted MIME types or file extensions.
    /// </summary>
    [Parameter] public string? Accept { get; set; }

    /// <summary>
    /// Gets or sets whether the input is disabled.
    /// </summary>
    [Parameter] public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets the visual variant for the component.
    /// </summary>
    [Parameter] public FileInputVariant Variant { get; set; } = FileInputVariant.Default;

    /// <summary>
    /// Gets or sets the accessible name for trigger and input elements.
    /// </summary>
    [Parameter] public string? AriaLabel { get; set; }

    /// <summary>
    /// The native input's name: <see cref="AriaLabel"/>, or a localized default. The visible trigger
    /// (button or dropzone) gets <see cref="AriaLabel"/> only when the caller set it; otherwise its own
    /// text names it, so the name matches what it shows (Summit SF-037, WCAG 2.5.3).
    /// </summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localize("RzFileInput.DefaultAriaLabel", "File input");

    /// <summary>
    /// Gets or sets the model expression used for optional validation tracking.
    /// </summary>
    [Parameter] public Expression<Func<object?>>? For { get; set; }

    /// <summary>
    /// Gets or sets logical keys used to resolve optional assets from <see cref="RizzyUIConfig"/>.
    /// </summary>
    [Parameter] public string[] ComponentAssetKeys { get; set; } = [];

    /// <summary>
    /// Gets the generated identifier for the hidden native input.
    /// </summary>
    public string InputId => $"{Id}-input";

    /// <summary>
    /// Gets the generated identifier for the rendered file list.
    /// </summary>
    public string ListId => $"{Id}-list";

    /// <summary>
    /// Gets the generated identifier for the persistent screen-reader instructions.
    /// </summary>
    public string DescriptionId => $"{Id}-description";

    /// <summary>
    /// Gets the generated identifier for polite selection status announcements.
    /// </summary>
    public string StatusId => $"{Id}-status";

    /// <summary>
    /// Gets the name value rendered onto the native input.
    /// </summary>
    public string NameAttributeValue => Name ?? FieldName ?? Id;

    /// <summary>
    /// Gets a value indicating whether the associated field currently has validation errors.
    /// </summary>
    public bool IsInvalid { get; private set; }

    // D-28: the model path (Model.Attachments), as Blazor's inputs post; Name keeps a bare name.
    private string? FieldName => For is null ? null : RzFieldNames.For(For);

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();

        UpdateValidationState();
        UpdateAssets();
    }

    /// <inheritdoc/>
    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        UpdateValidationState();
        UpdateAssets();
    }

    private string Localize(string key, string fallback)
    {
        var value = Localizer[key];
        return string.Equals(value, key, StringComparison.Ordinal) ? fallback : value;
    }

    private void UpdateValidationState()
    {
        if (For is null || EditContext is null)
        {
            IsInvalid = false;
            return;
        }

        var fieldIdentifier = FieldIdentifier.Create(For);
        IsInvalid = EditContext.GetValidationMessages(fieldIdentifier).Any();
    }

    private void UpdateAssets()
    {
        _assets = SerializeAssetUrls(ComponentAssetKeys);
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzFileInput;

    /// <summary>
    /// Defines the slots available for styling in the <see cref="RzFileInput"/> component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets classes for the root element.
        /// </summary>
        [Slot("file-input")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets classes for the Alpine container.
        /// </summary>
        [Slot("container")]
        public string? Container { get; set; }

        /// <summary>
        /// Gets or sets classes for the native file input.
        /// </summary>
        [Slot("native-input")]
        public string? NativeInput { get; set; }

        /// <summary>
        /// Gets or sets classes for persistent screen-reader instructions.
        /// </summary>
        [Slot("description")]
        public string? Description { get; set; }

        /// <summary>
        /// Gets or sets classes for the visible trigger.
        /// </summary>
        [Slot("trigger")]
        public string? Trigger { get; set; }

        /// <summary>
        /// Gets or sets classes for trigger text content.
        /// </summary>
        [Slot("trigger-content")]
        public string? TriggerContent { get; set; }

        /// <summary>
        /// Gets or sets classes for the selected-files list.
        /// </summary>
        [Slot("list")]
        public string? List { get; set; }

        /// <summary>
        /// Gets or sets classes for each file row.
        /// </summary>
        [Slot("item")]
        public string? Item { get; set; }

        /// <summary>
        /// Gets or sets classes for image previews.
        /// </summary>
        [Slot("preview-image")]
        public string? PreviewImage { get; set; }

        /// <summary>
        /// Gets or sets classes for file metadata container.
        /// </summary>
        [Slot("info")]
        public string? Info { get; set; }

        /// <summary>
        /// Gets or sets classes for file names.
        /// </summary>
        [Slot("file-name")]
        public string? FileName { get; set; }

        /// <summary>
        /// Gets or sets classes for formatted file sizes.
        /// </summary>
        [Slot("file-size")]
        public string? FileSize { get; set; }

        /// <summary>
        /// Gets or sets classes for file remove buttons.
        /// </summary>
        [Slot("remove-button")]
        public string? RemoveButton { get; set; }

        /// <summary>
        /// Gets or sets classes for the polite live-region status text.
        /// </summary>
        [Slot("status")]
        public string? Status { get; set; }
    }
}
