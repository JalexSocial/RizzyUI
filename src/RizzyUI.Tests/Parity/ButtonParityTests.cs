using Bunit;

namespace RizzyUI.Tests.Parity;

/// <summary>
/// RzButton renders shadcn/ui's button classes in every style.
/// </summary>
public class ButtonParityTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public ButtonParityTests(WebAppFixture fixture) : base(fixture)
    {
    }

    private static readonly (ThemeVariant Variant, string Hook)[] Variants =
    [
        (ThemeVariant.Primary, "cn-button-variant-default"),
        (ThemeVariant.Default, "cn-button-variant-outline"),
        (ThemeVariant.Secondary, "cn-button-variant-secondary"),
        (ThemeVariant.Ghost, "cn-button-variant-ghost"),
        (ThemeVariant.Destructive, "cn-button-variant-destructive"),
    ];

    private static readonly (Size Size, bool IconOnly, string Hook)[] Sizes =
    [
        (Size.ExtraSmall, false, "cn-button-size-xs"),
        (Size.Small, false, "cn-button-size-sm"),
        (Size.Medium, false, "cn-button-size-default"),
        (Size.Large, false, "cn-button-size-lg"),
        (Size.ExtraSmall, true, "cn-button-size-icon-xs"),
        (Size.Small, true, "cn-button-size-icon-sm"),
        (Size.Medium, true, "cn-button-size-icon"),
        (Size.Large, true, "cn-button-size-icon-lg"),
    ];

    private const string DestructiveText = "text-[color:color-mix(in_oklab,var(--destructive)_85%,black)]";

    public static TheoryData<string, int, int> Cases()
    {
        var data = new TheoryData<string, int, int>();
        foreach (var style in ShadcnReference.Styles)
            for (var v = 0; v < Variants.Length; v++)
                for (var s = 0; s < Sizes.Length; s++)
                    data.Add(style, v, s);
        return data;
    }

    [Theory]
    [MemberData(nameof(Cases))]
    public void Button_MatchesShadcn(string style, int variantIndex, int sizeIndex)
    {
        var (variant, variantHook) = Variants[variantIndex];
        var (size, iconOnly, sizeHook) = Sizes[sizeIndex];

        var cut = Render<RzThemeProvider>(p => p
            .Add(x => x.Theme, ShadcnReference.Theme(style))
            .AddChildContent<RzButton>(b => b
                .Add(x => x.Variant, variant)
                .Add(x => x.Size, size)
                .Add(x => x.IconOnly, iconOnly)
                .AddChildContent("Go")));

        var expected = ShadcnReference.Classes(style, "cn-button", variantHook, sizeHook);
        var actual = cut.Find("button").GetAttribute("class");
        string[] allowedExtra = ["cursor-pointer"];
        if (variant == ThemeVariant.Destructive)
        {
            // RizzyUI darkens the light-mode text for 4.5:1 contrast on the tint (mapping/button.mjs).
            expected = string.Join(' ', expected.Split(' ').Select(c => c == "text-destructive" ? DestructiveText : c));
            allowedExtra = [.. allowedExtra, "dark:text-destructive"];
        }

        if (variant == ThemeVariant.Primary)
        {
            // RizzyUI hovers at /90 for 4.5:1 on mid-tone primaries (mapping/button.mjs).
            expected = expected.Replace("hover:bg-primary/80", "hover:bg-primary/90");
        }

        var difference = ShadcnReference.Difference(expected, actual, allowedExtra);
        Assert.True(difference is null, $"{style} {variant} {size}{(iconOnly ? " icon" : "")}:\n  {difference}");
    }
}
