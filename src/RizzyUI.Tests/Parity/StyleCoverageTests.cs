using System.Text.Json;

namespace RizzyUI.Tests.Parity;

/// <summary>
/// Which shadcn/ui style hooks RizzyUI maps. style-coverage.json, written by tools/shadcn-reference/generate-styles.mjs,
/// lists each Radix component's hooks as mapped or unmapped; unported-hooks.txt is the hand-kept list of the unmapped
/// ones, so mapping a hook, or a new hook in the reference, has to update it.
/// </summary>
public class StyleCoverageTests
{
    private static readonly string ParityDirectory = Path.Combine(AppContext.BaseDirectory, "Parity");

    [Fact]
    public void UnportedHooks_MatchTheHooksNoMappingUses()
    {
        var unmapped = ReadCoverage().SelectMany(c => c.Value.Unmapped).ToHashSet(StringComparer.Ordinal);
        var listed = ReadUnportedList();

        var mappedButListed = listed.Except(unmapped).Order(StringComparer.Ordinal).ToList();
        var unmappedNotListed = unmapped.Except(listed).Order(StringComparer.Ordinal).ToList();

        Assert.True(mappedButListed.Count == 0,
            $"Mapped now, remove from unported-hooks.txt: {string.Join(", ", mappedButListed)}");
        Assert.True(unmappedNotListed.Count == 0,
            $"Not mapped, add to unported-hooks.txt or map them: {string.Join(", ", unmappedNotListed)}");
    }

    [Fact]
    public void Coverage_ListsEveryRadixHookInTheReference()
    {
        using var reference = JsonDocument.Parse(File.ReadAllText(Path.Combine(ParityDirectory, "shadcn-reference.json")));
        var radixHooks = reference.RootElement.GetProperty("literals").EnumerateObject()
            .SelectMany(literal => literal.Value.GetString()!.Split(' ', StringSplitOptions.RemoveEmptyEntries))
            .Where(token => token.StartsWith("cn-", StringComparison.Ordinal))
            .Where(token => token is not ("cn-menu-target" or "cn-menu-translucent"))
            .ToHashSet(StringComparer.Ordinal);
        var styled = reference.RootElement.GetProperty("styles").EnumerateObject()
            .SelectMany(style => style.Value.EnumerateObject().Select(hook => hook.Name))
            .ToHashSet(StringComparer.Ordinal);
        radixHooks.IntersectWith(styled);

        var covered = ReadCoverage().SelectMany(c => c.Value.Mapped.Concat(c.Value.Unmapped)).ToHashSet(StringComparer.Ordinal);

        Assert.True(radixHooks.SetEquals(covered), "style-coverage.json is out of date: run tools/shadcn-reference/generate-styles.mjs.");
    }

    private static Dictionary<string, ComponentCoverage> ReadCoverage() =>
        JsonSerializer.Deserialize<Dictionary<string, ComponentCoverage>>(
            File.ReadAllText(Path.Combine(ParityDirectory, "style-coverage.json")),
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;

    private static HashSet<string> ReadUnportedList() =>
        File.ReadAllLines(Path.Combine(ParityDirectory, "unported-hooks.txt"))
            .Select(line => line.Trim())
            .Where(line => line.Length > 0 && !line.StartsWith('#') && !line.StartsWith('['))
            .ToHashSet(StringComparer.Ordinal);

    private sealed record ComponentCoverage(int Hooks, string[] Mapped, string[] Unmapped);
}
