namespace RizzyUI.Variants.Tests;

public class ComponentWithThrowingAccessor : ISlottable<TestSlots>
{
    public string? Class { get; set; }
    public TestSlots Classes { get; set; } = null!;
    public string? Size => throw new InvalidOperationException("test-throw");
}
