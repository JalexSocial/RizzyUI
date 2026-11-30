using System.Reflection;

namespace RizzyUI.Tests.Components;

/// <summary>
/// CAC-015: every public event-name constant must name an event the runtime raises or listens for.
/// A constant with no producer compiles and subscribes without error, then never fires. Constants
/// that are knowingly not raised are marked <see cref="ObsoleteAttribute"/> and skipped here.
/// The live browser check (actual delivery and before-open veto) is in
/// RizzyUI.Docs/tests/integration/overlay-events.ts.
/// </summary>
public class PublicEventConstantsTests
{
    public static TheoryData<string, string> EventConstants()
    {
        var data = new TheoryData<string, string>();
        foreach (var type in new[] { typeof(Constants.Events), typeof(Constants.CalendarEvents) })
        {
            foreach (var field in type.GetFields(BindingFlags.Public | BindingFlags.Static))
            {
                if (!field.IsLiteral || field.FieldType != typeof(string)) continue;
                if (field.GetCustomAttribute<ObsoleteAttribute>() is not null) continue;
                data.Add($"{type.Name}.{field.Name}", (string)field.GetRawConstantValue()!);
            }
        }
        return data;
    }

    private static readonly Lazy<string> RuntimeSource = new(() =>
    {
        var root = FindRepositoryDirectory("packages/rizzyui/src/js");
        return string.Join("\n", Directory.EnumerateFiles(root, "*.js", SearchOption.AllDirectories)
            .Where(path => !path.Contains("__tests__", StringComparison.Ordinal))
            .Select(File.ReadAllText));
    });

    [Theory]
    [MemberData(nameof(EventConstants))]
    public void Public_event_constant_has_a_runtime_producer_or_listener(string constant, string value)
    {
        var source = RuntimeSource.Value;
        var literal = source.Contains($"'{value}'", StringComparison.Ordinal)
            || source.Contains($"\"{value}\"", StringComparison.Ordinal)
            || source.Contains($"`{value}`", StringComparison.Ordinal);

        // rzCalendar raises `rz:calendar:${name}` with the suffix as a literal argument.
        const string calendarPrefix = "rz:calendar:";
        var calendar = value.StartsWith(calendarPrefix, StringComparison.Ordinal)
            && source.Contains($"dispatchCalendarEvent('{value[calendarPrefix.Length..]}'", StringComparison.Ordinal);

        Assert.True(literal || calendar, $"{constant} = \"{value}\" is not raised or handled anywhere in packages/rizzyui/src/js.");
    }

    [Fact]
    public void Dialog_lifecycle_constants_match_the_modal_wire_names()
    {
        Assert.Equal("rz:modal-initialized", Constants.Events.DialogInitialized);
        Assert.Equal("rz:modal-before-open", Constants.Events.DialogBeforeOpen);
        Assert.Equal("rz:modal-after-open", Constants.Events.DialogAfterOpen);
        Assert.Equal("rz:modal-before-close", Constants.Events.DialogBeforeClose);
        Assert.Equal("rz:modal-after-close", Constants.Events.DialogAfterClose);
    }

    private static string FindRepositoryDirectory(string relativePath)
    {
        var current = new DirectoryInfo(AppContext.BaseDirectory);
        while (current is not null)
        {
            var candidate = Path.Combine(current.FullName, relativePath);
            if (Directory.Exists(candidate)) return candidate;
            current = current.Parent;
        }
        throw new DirectoryNotFoundException($"Could not find {relativePath} from {AppContext.BaseDirectory}.");
    }
}
