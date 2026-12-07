using Bunit;

namespace RizzyUI.Tests.Components.Display;

public class RzCodeBlockTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzCodeBlockTests(WebAppFixture fixture) : base(fixture) { }

    [Fact]
    public void Content_IsAFocusablePreWithEncodedCode()
    {
        var cut = Render<RzCodeBlock>(p => p
            .AddChildContent<CodeBlockContent>(c => c.Add(x => x.Code, "var html = \"<b>\";")));

        var pre = cut.Find("pre[data-slot='code-block-content']");
        Assert.Equal("0", pre.GetAttribute("tabindex"));
        Assert.Equal("ltr", pre.GetAttribute("dir"));
        Assert.Equal("var html = \"<b>\";", cut.Find("[data-slot='code-block-code']").TextContent);
        Assert.Empty(cut.FindAll("b"));
    }

    [Fact]
    public void LineNumbers_StartAtStartLineAndAreNotPartOfTheText()
    {
        var cut = Render<RzCodeBlock>(p => p
            .AddChildContent<CodeBlockContent>(c => c
                .Add(x => x.LineNumbers, true)
                .Add(x => x.StartLine, 12)
                .Add(x => x.Code, "a\nb")));

        var lines = cut.FindAll("[data-slot='code-block-line']");
        Assert.Equal(2, lines.Count);
        Assert.Equal("12", lines[0].GetAttribute("data-line"));
        Assert.Equal("13", lines[1].GetAttribute("data-line"));
        Assert.DoesNotContain("12", cut.Find("[data-slot='code-block-code']").TextContent);
    }

    [Theory]
    [InlineData(CodeBlockLineVariant.Added, "added")]
    [InlineData(CodeBlockLineVariant.Removed, "removed")]
    [InlineData(CodeBlockLineVariant.Highlighted, "highlighted")]
    public void Line_RendersItsVariant(CodeBlockLineVariant variant, string expected)
    {
        var cut = Render<RzCodeBlock>(p => p
            .AddChildContent<CodeBlockContent>(c => c
                .AddChildContent<CodeBlockLine>(l => l.Add(x => x.Variant, variant).Add(x => x.LineNumber, 3).AddChildContent("x"))));

        var line = cut.Find("[data-slot='code-block-line']");
        Assert.Equal(expected, line.GetAttribute("data-variant"));
        Assert.Equal("3", line.GetAttribute("data-line"));
    }

    [Fact]
    public void CopyButton_HasALocalizedNameAndAPoliteStatusRegion()
    {
        var cut = Render<RzCodeBlock>(p => p
            .AddChildContent<CodeBlockHeader>(h => h
                .AddChildContent<CodeBlockActions>(a => a
                    .AddChildContent<CodeBlockCopyButton>(b => b.Add(x => x.Value, "npm i")))));

        var button = cut.Find("[data-slot='code-block-copy-button']");
        Assert.Equal("button", button.GetAttribute("type"));
        Assert.Equal("rzCodeBlockCopyButton", button.GetAttribute("x-data"));
        Assert.Equal("Copy", button.GetAttribute("aria-label"));
        Assert.Equal("Copied", button.GetAttribute("data-copied-label"));
        Assert.Equal("npm i", button.GetAttribute("data-copy-value"));

        var status = cut.Find("[data-code-block-copy-status]");
        Assert.Equal("polite", status.GetAttribute("aria-live"));
        Assert.Equal(string.Empty, status.TextContent);
    }
}
