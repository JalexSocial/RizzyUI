using System.ComponentModel;
using System.Reflection;
using System.Text.Json;
using Microsoft.Extensions.Logging.Abstractions;
using RizzyUI.Variants;
using TailwindMerge;

namespace RizzyUI.Tests.Parity;

/// <summary>
/// Every descriptor generated from shadcn/ui (tools/shadcn-reference/mapping) gives each slot shadcn's classes, in
/// every style, for the default parameters and for each variant value. parity-manifest.json, written by the
/// generator, says which shadcn class strings each slot and variant value should match.
/// </summary>
public class DescriptorParityTests
{
    private sealed record Expectation(string[] Keys, string Extra);

    private sealed record VariantValue(Dictionary<string, string>? Set, Dictionary<string, Expectation?> Slots);

    private sealed record VariantEntry(string Property, Dictionary<string, VariantValue> Values);

    private sealed record Entry(
        string Property,
        string Type,
        string[] TypeArguments,
        string SlotsType,
        Dictionary<string, string> Setup,
        Dictionary<string, Expectation?> Slots,
        VariantEntry[] Variants);

    private static readonly Lazy<Dictionary<string, Entry>> Manifest = new(() =>
    {
        var path = Path.Combine(AppContext.BaseDirectory, "Parity", "parity-manifest.json");
        var entries = JsonSerializer.Deserialize<Entry[]>(File.ReadAllText(path), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
        return entries.ToDictionary(e => e.Property);
    });

    private static readonly TwVariants Tv = new(NullLoggerFactory.Instance, new TwMerge());

    public static TheoryData<string, string, string> Cases()
    {
        var data = new TheoryData<string, string, string>();
        foreach (var entry in Manifest.Value.Values)
        {
            var cases = new List<string> { "" };
            foreach (var variant in entry.Variants)
                cases.AddRange(variant.Values.Where(v => v.Value.Set is not null).Select(v => $"{variant.Property}={v.Key}"));

            foreach (var style in ShadcnReference.Styles)
                foreach (var name in cases)
                    data.Add(entry.Property, style, name);
        }
        return data;
    }

    [Theory]
    [MemberData(nameof(Cases))]
    public void Descriptor_MatchesShadcn(string property, string style, string variantCase)
    {
        var entry = Manifest.Value[property];
        var componentType = FindType(entry.Type);
        if (entry.TypeArguments.Length > 0)
            componentType = componentType.MakeGenericType([.. entry.TypeArguments.Select(name => Type.GetType(name, throwOnError: true)!)]);
        var slotsType = FindType(entry.SlotsType);
        var component = Activator.CreateInstance(componentType)!;

        Set(component, entry.Setup);
        if (variantCase.Length > 0)
        {
            var (variantProperty, key) = (variantCase[..variantCase.IndexOf('=')], variantCase[(variantCase.IndexOf('=') + 1)..]);
            Set(component, entry.Variants.Single(v => v.Property == variantProperty).Values[key].Set!);
        }

        var theme = ShadcnReference.Theme(style);
        var descriptor = typeof(RzTheme).GetProperty(property)!.GetValue(theme)!;
        var map = Invoke(component, descriptor, slotsType);

        var failures = new List<string>();
        foreach (var (slot, expectation) in entry.Slots)
        {
            var keys = new List<string>();
            var extra = new List<string>();
            var comparable = Add(expectation, keys, extra);

            // Each variant adds the classes of its current value.
            foreach (var variant in entry.Variants)
            {
                var current = Format(componentType.GetProperty(variant.Property, BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance)!.GetValue(component));
                var value = variant.Values.FirstOrDefault(v => string.Equals(v.Key, current, StringComparison.OrdinalIgnoreCase)).Value;
                if (value is not null && value.Slots.TryGetValue(slot, out var slotExpectation))
                    comparable &= Add(slotExpectation, keys, extra);
            }

            if (!comparable)
                continue;

            var expected = ShadcnReference.Classes(style, keys, string.Join(' ', extra));
            var actual = map(SlotName(slotsType, slot));
            var difference = ShadcnReference.Difference(expected, actual);
            if (difference is not null)
                failures.Add($"{slot}:\n  {difference}");
        }

        Assert.True(failures.Count == 0, $"{property} in {style} ({(variantCase.Length > 0 ? variantCase : "defaults")}):\n{string.Join('\n', failures)}");
    }

    private static bool Add(Expectation? expectation, List<string> keys, List<string> extra)
    {
        if (expectation is null)
            return false;
        keys.AddRange(expectation.Keys);
        extra.Add(expectation.Extra);
        return true;
    }

    private static string? Format(object? value) => value switch
    {
        null => null,
        bool b => b ? "true" : "false",
        _ => value.ToString()
    };

    private static void Set(object component, Dictionary<string, string> values)
    {
        foreach (var (name, text) in values)
        {
            var propertyInfo = component.GetType().GetProperty(name, BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance)
                               ?? throw new InvalidOperationException($"{component.GetType().Name} has no property {name}.");
            var type = Nullable.GetUnderlyingType(propertyInfo.PropertyType) ?? propertyInfo.PropertyType;
            var value = type.IsEnum ? Enum.Parse(type, text) : TypeDescriptor.GetConverter(type).ConvertFromInvariantString(text);
            propertyInfo.SetValue(component, value);
        }
    }

    private static Func<string, string?> Invoke(object component, object descriptor, Type slotsType)
    {
        var descriptorType = descriptor.GetType();
        var ownerType = descriptorType.GetGenericArguments()[0];
        var method = typeof(TwVariants).GetMethod(nameof(TwVariants.Invoke))!.MakeGenericMethod(ownerType, slotsType);
        var map = method.Invoke(Tv, [component, descriptor])!;
        var indexer = map.GetType().GetProperty("Item", [typeof(string)])!;
        return slot => (string?)indexer.GetValue(map, [slot]);
    }

    private static string SlotName(Type slotsType, string property) =>
        (slotsType.GetProperty(property) ?? throw new InvalidOperationException($"{slotsType.Name} has no slot {property}."))
        .GetCustomAttribute<SlotAttribute>()?.Name ?? property;

    private static Type FindType(string name) =>
        typeof(RzComponent).Assembly.GetType(name) ?? throw new InvalidOperationException($"Type {name} not found.");
}
