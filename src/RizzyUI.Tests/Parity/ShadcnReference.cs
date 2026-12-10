using System.Text.Json;
using TailwindMerge;

namespace RizzyUI.Tests.Parity;

/// <summary>
/// shadcn/ui's classes for each element in each style, from shadcn-reference.json (tools/shadcn-reference).
/// </summary>
internal static class ShadcnReference
{
    private sealed record Data(Dictionary<string, string> Literals, Dictionary<string, Dictionary<string, string>> Styles);

    private static readonly Lazy<Data> Reference = new(() =>
    {
        var path = Path.Combine(AppContext.BaseDirectory, "Parity", "shadcn-reference.json");
        using var document = JsonDocument.Parse(File.ReadAllText(path));
        var root = document.RootElement;
        var literals = root.GetProperty("literals").EnumerateObject().ToDictionary(p => p.Name, p => p.Value.GetString()!);
        var styles = root.GetProperty("styles").EnumerateObject().ToDictionary(
            s => s.Name,
            s => s.Value.EnumerateObject().ToDictionary(p => p.Name, p => p.Value.GetString()!));
        return new Data(literals, styles);
    });

    private static readonly TwMerge Merge = new();

    /// <summary>The style names, with the default (vega) first.</summary>
    public static IReadOnlyList<string> Styles { get; } =
        ["vega", .. Reference.Value.Styles.Keys.Where(s => s != "vega").Order()];

    /// <summary>
    /// The classes shadcn/ui gives an element in <paramref name="style"/>: its class strings in order, each hook
    /// replaced by the style's classes, merged with Tailwind Merge as shadcn's <c>cn()</c> does.
    /// </summary>
    /// <param name="style">The style, such as <c>vega</c> or <c>lyra</c>.</param>
    /// <param name="keys">The element's class strings, by their first hook (<c>cn-button</c>), in order.</param>
    public static string Classes(string style, params string[] keys) => Classes(style, keys, "");

    /// <summary>
    /// The classes shadcn/ui gives an element in <paramref name="style"/>, followed by RizzyUI's
    /// <paramref name="extra"/> classes, merged with Tailwind Merge.
    /// </summary>
    public static string Classes(string style, IEnumerable<string> keys, string extra)
    {
        var data = Reference.Value;
        var styleClasses = data.Styles[style];
        var tokens = new List<string>();

        foreach (var key in keys)
        {
            // "hook:cn-x" is the hook alone, not the class string of the element it starts.
            if (key.StartsWith("hook:", StringComparison.Ordinal))
            {
                var hook = key["hook:".Length..];
                if (styleClasses.TryGetValue(hook, out var hookClasses))
                    tokens.Add(hookClasses);
                continue;
            }

            if (!data.Literals.TryGetValue(key, out var literal))
            {
                // A hook that no element starts with, such as cn-font-heading, stands for itself.
                literal = key.StartsWith("cn-", StringComparison.Ordinal)
                    ? key
                    : throw new ArgumentException($"shadcn-reference.json has no class string for {key}.", nameof(keys));
            }

            foreach (var token in literal.Split(' ', StringSplitOptions.RemoveEmptyEntries))
            {
                // Hooks for shadcn's opt-in options (the translucent menu), which its registry drops by default.
                if (token is "cn-menu-target" or "cn-menu-translucent")
                    continue;

                // Headings: RizzyUI's font-heading utility (the theme's heading font, or its sans font).
                if (token == "cn-font-heading")
                {
                    tokens.Add("font-heading");
                    continue;
                }

                if (!token.StartsWith("cn-", StringComparison.Ordinal))
                {
                    tokens.Add(token);
                }
                else if (styleClasses.TryGetValue(token, out var classes))
                {
                    tokens.Add(classes);
                }
            }
        }

        tokens.Add(extra);
        return Merge.Merge(string.Join(' ', tokens)) ?? string.Empty;
    }

    /// <summary>Returns the theme for a style: the default theme for vega, otherwise with RzStyles.&lt;Name&gt; applied.</summary>
    public static RzTheme Theme(string style)
    {
        var theme = new ArcticTheme();
        if (style == "vega")
        {
            return theme;
        }

        var name = char.ToUpperInvariant(style[0]) + style[1..];
        var apply = typeof(RzStyles).GetMethod(name)
                    ?? throw new InvalidOperationException($"RzStyles.{name} does not exist.");
        return theme.With(t => apply.Invoke(null, [t]));
    }

    /// <summary>
    /// Describes how <paramref name="actual"/> differs from <paramref name="expected"/>, or returns null when they
    /// have the same classes. Classes in <paramref name="allowedExtra"/> may appear in <paramref name="actual"/> only.
    /// </summary>
    public static string? Difference(string expected, string? actual, params string[] allowedExtra)
    {
        var want = expected.Split(' ', StringSplitOptions.RemoveEmptyEntries).ToHashSet(StringComparer.Ordinal);
        var have = (actual ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).ToHashSet(StringComparer.Ordinal);
        var missing = want.Except(have).Order().ToList();
        var extra = have.Except(want).Except(allowedExtra).Order().ToList();

        return missing.Count == 0 && extra.Count == 0
            ? null
            : $"missing: [{string.Join(' ', missing)}]\n  extra: [{string.Join(' ', extra)}]";
    }
}
