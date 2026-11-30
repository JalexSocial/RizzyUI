using Bunit;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace RizzyUI.Tests.Components;

/// <summary>
/// A trigger that renders its own &lt;button&gt; around an interactive child (an RzButton without AsChild)
/// is invalid HTML that browsers split into an empty trigger and an inert child. RizzyUI reports it as
/// a Development warning naming the fix (component architecture consistency follow-up, 2026-11-30).
/// </summary>
public class NestedInteractiveChildTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    private sealed class Environment(string name) : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = name;
        public string ApplicationName { get; set; } = "Tests";
        public string ContentRootPath { get; set; } = "";
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }

    private sealed class CaptureFactory : ILoggerFactory, ILogger
    {
        public List<string> Warnings { get; } = [];
        public ILogger CreateLogger(string categoryName) => this;
        public void AddProvider(ILoggerProvider provider) { }
        public void Dispose() { }
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel logLevel) => true;
        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
        {
            if (logLevel == LogLevel.Warning) Warnings.Add(formatter(state, exception));
        }
    }

    private readonly CaptureFactory _logs = new();

    public NestedInteractiveChildTests(WebAppFixture fixture) : base(fixture)
    {
    }

    private void UseEnvironment(string name)
    {
        Services.AddSingleton<IHostEnvironment>(new Environment(name));
        Services.AddSingleton<ILoggerFactory>(_logs);
    }

    [Fact]
    public void A_button_trigger_around_an_RzButton_warns_in_development()
    {
        UseEnvironment(Environments.Development);
        Render<RzPopover>(p => p
            .AddChildContent<PopoverTrigger>(t => t.AddChildContent<RzButton>(b => b.AddChildContent("Open")))
            .AddChildContent<PopoverContent>(c => c.AddChildContent("Content")));

        var warning = Assert.Single(_logs.Warnings);
        Assert.Contains("PopoverTrigger renders a <button> and its child is RzButton", warning);
        Assert.Contains("Set AsChild on PopoverTrigger", warning);
    }

    [Theory]
    [InlineData("\n    <button>Open</button>\n")]
    [InlineData("<a href=\"/x\">Open</a>")]
    public void A_markup_button_or_link_child_warns(string child)
    {
        UseEnvironment(Environments.Development);
        Render<RzPopover>(p => p
            .AddChildContent<PopoverTrigger>(t => t.AddChildContent(child))
            .AddChildContent<PopoverContent>(c => c.AddChildContent("Content")));

        Assert.Single(_logs.Warnings);
    }

    [Fact]
    public void AsChild_text_and_non_interactive_children_do_not_warn()
    {
        UseEnvironment(Environments.Development);
        Render<RzPopover>(p => p
            .AddChildContent<PopoverTrigger>(t => t.Add(x => x.AsChild, true).AddChildContent<RzButton>(b => b.AddChildContent("Open")))
            .AddChildContent<PopoverContent>(c => c.AddChildContent("Content")));
        Render<RzPopover>(p => p
            .AddChildContent<PopoverTrigger>(t => t.AddChildContent("Open"))
            .AddChildContent<PopoverContent>(c => c.AddChildContent("Content")));
        Render<RzPopover>(p => p
            .AddChildContent<PopoverTrigger>(t => t.AddChildContent("<span>Open</span>"))
            .AddChildContent<PopoverContent>(c => c.AddChildContent("Content")));

        Assert.Empty(_logs.Warnings);
    }

    [Fact]
    public void Production_stays_quiet()
    {
        UseEnvironment(Environments.Production);
        Render<RzPopover>(p => p
            .AddChildContent<PopoverTrigger>(t => t.AddChildContent<RzButton>(b => b.AddChildContent("Open")))
            .AddChildContent<PopoverContent>(c => c.AddChildContent("Content")));

        Assert.Empty(_logs.Warnings);
    }
}
