
using RizzyUI.Utility;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Options;
using Rizzy.Utility;
using RizzyUI.Extensions;
using System.Text.Json;
using System.Web;
using RizzyUI.Variants;

namespace RizzyUI;

/// <xmldoc>
///     Displays code snippets with syntax highlighting (using Highlight.js), copy-to-clipboard functionality,
///     and an expand/collapse feature. Styling is determined by the active &lt;see cref="RzTheme" /&gt;.
/// </xmldoc>
public partial class RzCodeViewer : RzComponent<RzCodeViewer.Slots>
{
    private string _assets = string.Empty;
    private string CodeId => $"{Id}-code";
    private string CodeContent { get; set; } = string.Empty;

    [Inject]
    private IOptions<RizzyUIConfig> RizzyUIConfig { get; set; } = default!;

    /// <summary>
    ///     Optional array of asset keys (from <see cref="RizzyUIConfig.AssetUrls"/>) to load, primarily for Highlight.js and themes.
    ///     Defaults to keys for Highlight.js core and the Razor plugin.
    /// </summary>
    [Parameter] public string[] ComponentAssetKeys { get; set; } = ["HighlightJsCore", "HighlightJsRazor"];

    /// <summary>
    ///     The language alias for Highlight.js syntax highlighting (e.g., "csharp", "html", "css"). See
    ///     <see cref="CodeLanguage" /> constants. Defaults to "html".
    /// </summary>
    [Parameter] public string Language { get; set; } = CodeLanguage.Html;

    /// <summary> The code content provided as a RenderFragment. Used if <see cref="Source" /> is null or empty. </summary>
    [Parameter] public RenderFragment? ChildContent { get; set; }

    /// <summary> The code content provided as a string. Takes precedence over <see cref="ChildContent" />. </summary>
    [Parameter] public string? Source { get; set; }

    /// <summary> The title displayed in the header of the code viewer card. Defaults to localized "Source". </summary>
    [Parameter] public string? ViewerTitle { get; set; }

    /// <summary> Gets the title text for the copy button before copying. </summary>
    protected string CopyButtonTitle => Localizer["RzCodeViewer.CopyButtonTitleCopy"];

    /// <summary> Gets the title text for the copy button after copying. </summary>
    protected string CopiedButtonTitle => Localizer["RzCodeViewer.CopyButtonTitleCopied"];

    /// <summary> Gets the full language class name for Highlight.js. </summary>
    protected string LanguageClass => CodeLanguage.GetLanguageClass(Language);

    /// <summary>The <see cref="ViewerTitle"/> parameter, or its localized default.</summary>
    protected string EffectiveViewerTitle => ViewerTitle ?? Localizer["RzCodeViewer.DefaultViewerTitle"];

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        UpdateAssets();
    }

    /// <inheritdoc />
    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        SetCodeContent();
        UpdateAssets();
    }

    private void UpdateAssets()
    {
        _assets = SerializeAssetUrls(ComponentAssetKeys);
    }

    private void SetCodeContent()
    {
        string rawContent;
        if (!string.IsNullOrEmpty(Source))
        {
            rawContent = Source;
        }
        else if (ChildContent != null)
        {
            rawContent = ChildContent.GetSourceText();
            rawContent = HttpUtility.HtmlDecode(rawContent);
        }
        else
        {
            rawContent = string.Empty;
        }

        CodeContent = rawContent.TrimEmptyLines().Outdent();
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzCodeViewer;

    /// <summary>
    /// Defines the slots available for styling in the RzCodeViewer component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the header section.
        /// </summary>
        public string? Header { get; set; }
        /// <summary>
        /// The slot for the title in the header.
        /// </summary>
        public string? HeaderTitle { get; set; }
        /// <summary>
        /// The slot for the container of the code block.
        /// </summary>
        public string? CodeContainer { get; set; }
        /// <summary>
        /// The slot for the container of the copy button.
        /// </summary>
        public string? CopyButtonContainer { get; set; }
        /// <summary>
        /// The slot for the copy button.
        /// </summary>
        public string? CopyButton { get; set; }
        /// <summary>
        /// The slot for the default copy icon.
        /// </summary>
        public string? CopyIconDefault { get; set; }
        /// <summary>
        /// The slot for the "copied" state icon.
        /// </summary>
        public string? CopyIconCopied { get; set; }
        /// <summary>
        /// The slot for the wrapper around the `pre` element.
        /// </summary>
        public string? PreWrapper { get; set; }
        /// <summary>
        /// The slot for the `pre` element itself.
        /// </summary>
        public string? PreElement { get; set; }
        /// <summary>
        /// The slot for the expand/collapse button.
        /// </summary>
        public string? ExpandButton { get; set; }
        /// <summary>
        /// The slot for the icon inside the expand/collapse button.
        /// </summary>
        public string? ExpandIcon { get; set; }
    }
}