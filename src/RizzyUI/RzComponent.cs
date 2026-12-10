using System.Text.Json;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Localization; // Required for IStringLocalizer
using Microsoft.Extensions.Options;
using Rizzy.Htmx;
using Rizzy.Utility;
using TailwindMerge;

namespace RizzyUI;

/// <summary>
/// Base class for all RizzyUI components, providing common functionality
/// such as theme access, attribute merging, nonce handling, and localization support.
/// </summary>
public abstract partial class RzComponent : ComponentBase
{
    private RzTheme? _theme;
    private string? _id;
    private string? _nonce;

    /// <summary>
    /// Gets the currently active theme instance via Cascading Parameter.
    /// This allows components to access theme settings defined by <see cref="RzThemeProvider"/>.
    /// </summary>
    [CascadingParameter]
    protected RzTheme? CascadedTheme { get; set; }

    /// <summary>
    /// The current request, cascaded by ASP.NET Core during static server rendering. Null when a
    /// component renders outside a request (for example in some tests).
    /// </summary>
    [CascadingParameter]
    private HttpContext? RequestHttpContext { get; set; }

    /// <summary>
    /// The enclosing <see cref="RzIdScope"/>, if any. Components inside one get deterministic ids.
    /// </summary>
    [CascadingParameter]
    private RzIdScope? IdScope { get; set; }

    /// <summary>
    /// Gets the request's path base (for example <c>/app</c> under <c>UsePathBase("/app")</c>), or an
    /// empty path. Components use it to build URLs for their own static assets.
    /// </summary>
    protected PathString RequestPathBase => RequestHttpContext?.Request.PathBase ?? PathString.Empty;

    /// <summary>
    /// Gets the current request, or <c>null</c> when the component renders outside one. Derived
    /// components use this instead of declaring their own cascading <see cref="HttpContext"/>
    /// parameter: Blazor rejects two parameters with the same name in one class hierarchy.
    /// </summary>
    protected HttpContext? CurrentHttpContext => RequestHttpContext;

    /// <summary>
    /// Injected configuration options for RizzyUI. Used primarily to access the default theme
    /// if no theme is provided via the cascading parameter.
    /// </summary>
    [Inject]
    private IOptions<RizzyUIConfig>? Config { get; set; }

    /// <summary>
    /// Gets the Tailwind Merge service instance, used for intelligently merging
    /// Tailwind CSS classes, resolving conflicts, and removing redundancies.
    /// </summary>
    [Inject]
    protected TwMerge TwMerge { get; set; } = default!;

    /// <summary>
    /// Gets the nonce provider service, which supplies per-request nonce values
    /// required for Content Security Policy (CSP) compliance when components
    /// generate or load dynamic scripts or styles.
    /// </summary>
    [Inject]
    protected IRizzyNonceProvider RizzyNonceProvider { get; set; } = default!;

    /// <summary>
    /// Gets the string localizer instance configured for RizzyUI.
    /// </summary>
    /// <remarks>
    /// <para>
    /// This localizer uses <see cref="RizzyLocalization"/> as its marker type. If the consuming
    /// application has configured localization overrides via <see cref="RizzyUIConfig"/> (by setting
    /// <see cref="RizzyUIConfig.LocalizationResourceType"/> or <see cref="RizzyUIConfig.LocalizationResourceLocation"/>),
    /// this instance will prioritize the application's resources before falling back to
    /// RizzyUI's embedded defaults.
    /// </para>
    /// <para>
    /// Use this property within derived components to access localized default strings, e.g.,
    /// <c>Localizer["RzButton.AssistiveLabelDefault"]</c>. The keys should follow the
    /// convention `ComponentName.ResourceKey`.
    /// </para>
    /// <para>
    /// For localizing text provided *by* the consuming application (e.g., via `Label` or
    /// `Title` parameters), the application should use its own <see cref="IStringLocalizer{T}"/> instance
    /// before passing the localized string to the component parameter.
    /// </para>
    /// </remarks>
    [Inject]
    protected IStringLocalizer<RizzyLocalization> Localizer { get; set; } = default!;

    /// <summary>
    /// Gets or sets the HTML element tag name to be rendered as the root of this component.
    /// Defaults to "div". Derived components can override this in their `OnInitialized` method if needed.
    /// </summary>
    [Parameter]
    public string Element { get; set; } = string.Empty;

    /// <summary>
    /// Unique identifier for the component instance. When not set, one is generated on first use:
    /// inside an <see cref="RzIdScope"/> it is the scope's prefix and a counter (the same markup
    /// renders the same ids), otherwise a process-unique id (RZUI-061).
    /// </summary>
    [Parameter]
    [SuppressMessage("Usage", "BL0007:Component parameters should be auto properties", Justification = "The setter only stores the value; the getter generates the id once, on first use, so a caller's Id never allocates one (RZUI-061).")]
    public string Id
    {
        get => _id ??= IdScope?.NextId() ?? IdGenerator.UniqueId("rz");
        set
        {
            _id = string.IsNullOrEmpty(value) ? null : value;
            _idIsExplicit = _id is not null;
        }
    }

    private bool _idIsExplicit;

    /// <summary>Whether the caller set <see cref="Id"/> (rather than it being generated).</summary>
    protected bool HasExplicitId => _idIsExplicit;

    /// <summary>
    /// An optional loading strategy for `async-alpine`, corresponding to the `x-load` attribute (e.g., "visible", "idle").
    /// </summary>
    [Parameter]
    public string LoadStrategy { get; set; } = "eager";

    /// <summary>
    /// Captures unmatched HTML attributes passed to the component. These attributes are typically
    /// applied to the root element rendered by the component. Use the `class` attribute here
    /// for additional CSS classes; they will be merged with the component's base classes.
    /// </summary>
    /// <remarks>
    /// Alpine directives follow decisions D-24 and D-27 (<see cref="RzDirectiveRules"/>): <c>x-data</c>,
    /// <c>x-init</c> and <c>x-load</c> are reserved and throw; <c>x-on:*</c> runs alongside the
    /// component's own handlers; <c>x-model</c>, visibility directives, reserved <c>x-ref</c> names and
    /// bindings of computed attributes have per-component rules.
    /// </remarks>
    [SuppressMessage("Usage", "CA2227:Collection properties should be read only", Justification = "Required by Blazor for parameter capture.")]
    [Parameter(CaptureUnmatchedValues = true)]
#pragma warning disable BL0007 // The setter applies the directive rules once, as the renderer sets the parameter.
    public Dictionary<string, object>? AdditionalAttributes
    {
        get => _additionalAttributes;
        set => _additionalAttributes = RzDirectiveRules.Apply(this, value, DirectiveServices);
    }
#pragma warning restore BL0007

    private Dictionary<string, object>? _additionalAttributes;

    /// <summary>Services for the directive rules' Development warnings.</summary>
    [Inject]
    private protected IServiceProvider? DirectiveServices { get; set; }

    /// <summary>
    /// Whether callers may put <c>x-model</c> on this component (decision D-27): true for components
    /// that hold a value, such as form inputs.
    /// </summary>
    protected internal virtual bool AcceptsXModel => false;

    /// <summary>
    /// Gets the effective theme instance being used by this component. It prioritizes the
    /// theme cascaded from <see cref="RzThemeProvider"/>, falling back to the configured
    /// default theme (<see cref="RizzyUIConfig.DefaultTheme"/>), and finally to the library's
    /// hardcoded default (<see cref="RzTheme.Default"/>).
    /// </summary>
    /// <remarks>
    /// Resolved when the component initializes (or on first use, if a derived component reads it
    /// earlier). There is no field initializer: one used to build a full theme for every component
    /// instance, only for <see cref="OnInitialized"/> to replace it (RZUI-035).
    /// </remarks>
    protected RzTheme Theme => _theme ??= ResolveTheme();

    /// <summary>
    /// Gets the Content Security Policy (CSP) nonce value for the current HTTP request.
    /// This value is retrieved once per component instance from the <see cref="RizzyNonceProvider"/>
    /// and should be applied to inline `&lt;script>` or `&lt;style>` tags generated by the component, if any,
    /// to comply with strict CSP directives.
    /// </summary>
    protected string Nonce => _nonce ??= RizzyNonceProvider.GetNonce();

    /// <summary>
    /// The URLs for <paramref name="keys"/>, resolved from <see cref="RizzyUIConfig.AssetUrls"/> with the
    /// request's path base and any integrity hashes, as the JSON array components pass to the browser
    /// runtime (<c>Rizzy.require</c>). Unknown keys are skipped.
    /// </summary>
    protected string SerializeAssetUrls(IEnumerable<string> keys)
        => JsonSerializer.Serialize(Config?.Value.ResolveAssets(keys, RequestPathBase) ?? []);

    /// <summary>
    /// Copies <see cref="AdditionalAttributes"/> into a new case-insensitive dictionary. When two keys
    /// differ only by case (possible when a dictionary is passed as <c>AdditionalAttributes</c>
    /// directly), the last one wins, as Blazor does for markup attributes (RZUI-053).
    /// </summary>
    protected Dictionary<string, object?> CopyAdditionalAttributes()
    {
        var copy = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase);
        if (AdditionalAttributes is not null)
        {
            foreach (var (key, value) in AdditionalAttributes)
            {
                copy[key] = value;
            }
        }

        return copy;
    }

    /// <summary>
    /// The root element tag used when <see cref="Element"/> is not set. Components override this
    /// instead of assigning <see cref="Element"/>, which is a parameter (RZUI-053).
    /// </summary>
    protected virtual string DefaultElement => "div";

    /// <summary>
    /// Actual HTML element tag name to be rendered as the root of this component.
    /// </summary>
    protected string EffectiveElement => string.IsNullOrEmpty(Element) ? DefaultElement : Element;

    /// <summary>
    /// Gets the effective async-alpine load strategy, or <see langword="null"/> to omit the `x-load` attribute.
    /// </summary>
    protected string? LoadStrategyOrNull => string.IsNullOrWhiteSpace(LoadStrategy) ? null : LoadStrategy;

    /// <summary>
    /// Initializes the component and resolves the effective theme.
    /// </summary>
    protected override void OnInitialized()
    {
        base.OnInitialized();

        // Resolve the theme instance based on cascade or config/default.
        _theme = ResolveTheme();
    }

    private RzTheme ResolveTheme() => CascadedTheme ?? Config?.Value.DefaultTheme ?? RzTheme.Default;

    /// <summary>
    /// Applies the theme's parameter defaults (<see cref="RzTheme.Defaults"/>) for this component, then sets the
    /// parameters from the markup, which overwrite them. The theme comes from the cascade or the configured default;
    /// the library's fallback theme has no defaults, so it is not built here.
    /// </summary>
    /// <param name="parameters">The parameters supplied by the parent component, including cascading values.</param>
    /// <returns>A task that completes when the parameters are set and the component has rendered.</returns>
    public override Task SetParametersAsync(ParameterView parameters)
    {
        var theme = parameters.TryGetValue<RzTheme>(nameof(CascadedTheme), out var cascaded) && cascaded is not null
            ? cascaded
            : Config?.Value.DefaultTheme;

        theme?.Defaults.Apply(this);

        return base.SetParametersAsync(parameters);
    }
}