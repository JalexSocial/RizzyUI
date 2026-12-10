using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Options;
using RizzyUI.Charts;
using System.Text.Json;
using System.Text.Json.Serialization;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A data visualization component that integrates with Chart.js through Alpine.js.
/// </summary>
public partial class RzChart : RzComponent<RzChart.Slots>
{
    private string _assets = "[]";
    private string _serializedConfig = "{}";

    /// <summary>
    /// Gets the unique ID for the configuration script tag.
    /// </summary>
    protected string ConfigScriptId => $"{Id}-config";

    /// <summary>
    /// Gets or sets the configuration action that builds the Chart.js configuration graph.
    /// </summary>
    [Parameter, EditorRequired]
    public Action<ChartBuilder> Configure { get; set; } = default!;

    /// <summary>
    /// Gets or sets the logical keys used to resolve optional assets from <see cref="RizzyUIConfig"/>.
    /// </summary>
    [Parameter]
    public string[] ComponentAssetKeys { get; set; } = ["ChartJs"];

    /// <summary>
    /// Gets or sets the accessible name for the rendered chart canvas.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>The <see cref="AriaLabel"/> parameter, or its localized default.</summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzChart.DefaultAriaLabel"];

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        UpdateConfiguration();
        UpdateAssets();
    }

    /// <inheritdoc/>
    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        UpdateConfiguration();
        UpdateAssets();
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzChart;

    private void UpdateConfiguration()
    {
        var builder = new ChartBuilder();
        Configure(builder);
        // SF-059: Chart.js takes a chart type's defaults from the config's type, not the datasets'.
        builder.Chart.Type ??= builder.Chart.Data?.Datasets.FirstOrDefault(d => d.Type is not null)?.Type;

        _serializedConfig = JsonSerializer.Serialize(builder.Chart, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
            Converters = { new ChartJsObjectValueConverter() }
        });
    }

    private void UpdateAssets()
    {
        _assets = SerializeAssetUrls(ComponentAssetKeys);
    }

    /// <summary>
    /// Defines the slots available for styling in the RzChart component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets classes for the root element.
        /// </summary>
        [Slot("chart")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets classes for the Alpine root container.
        /// </summary>
        [Slot("chart-container")]
        public string? Container { get; set; }

        /// <summary>
        /// Gets or sets classes for the chart canvas element.
        /// </summary>
        [Slot("chart-canvas")]
        public string? Canvas { get; set; }

        /// <summary>
        /// Gets or sets classes for the tooltip shown over a hovered point, which replaces Chart.js's canvas tooltip.
        /// </summary>
        [Slot("chart-tooltip")]
        public string? Tooltip { get; set; }

        /// <summary>
        /// Gets or sets classes for the tooltip's heading, such as the hovered category.
        /// </summary>
        [Slot("chart-tooltip-label")]
        public string? TooltipLabel { get; set; }

        /// <summary>
        /// Gets or sets classes for a row of the tooltip, one per hovered series.
        /// </summary>
        [Slot("chart-tooltip-item")]
        public string? TooltipItem { get; set; }

        /// <summary>
        /// Gets or sets classes for a row's swatch in the series' color.
        /// </summary>
        [Slot("chart-tooltip-indicator")]
        public string? TooltipIndicator { get; set; }

        /// <summary>
        /// Gets or sets classes for a row's series name.
        /// </summary>
        [Slot("chart-tooltip-item-label")]
        public string? TooltipItemLabel { get; set; }

        /// <summary>
        /// Gets or sets classes for a row's value.
        /// </summary>
        [Slot("chart-tooltip-item-value")]
        public string? TooltipItemValue { get; set; }
    }
}
