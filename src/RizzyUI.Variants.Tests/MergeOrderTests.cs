namespace RizzyUI.Variants.Tests;

/// <summary>
/// Pins down the order in which <see cref="TwVariants.Invoke{TOwner, TSlots}"/> adds classes, because
/// Tailwind Merge lets the later class win a conflict. The documented order is: base and slots (ancestors
/// first), variants (own, then inherited), compound variants (own, then inherited), the owner's
/// <c>Classes</c>, then the owner's <c>Class</c>.
/// </summary>
public class MergeOrderTests : BunitContext
{
    public MergeOrderTests() => Services.AddRizzyUIVariants();

    private TwVariants Tv => Services.GetRequiredService<TwVariants>();

    private static readonly TvDescriptor<ButtonComponent, ButtonSlots> Parent = new(
        @base: "rounded-md px-2",
        variants: new()
        {
            [b => b.Size] = new Variant<string, ButtonSlots>
            {
                ["medium"] = "px-3"
            }
        });

    [Fact]
    public void AVariant_BeatsTheBase()
    {
        var result = Tv.Invoke(new ButtonComponent { Size = "medium" }, Parent);

        result.ShouldEqual(s => s.Base, "rounded-md px-3");
    }

    [Fact]
    public void AChildBase_BeatsTheParentBase()
    {
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(extends: Parent, @base: "rounded-none");

        var result = Tv.Invoke(new GhostButtonComponent(), child);

        result.ShouldEqual(s => s.Base, "px-2 rounded-none");
    }

    [Fact]
    public void AParentVariant_BeatsAChildVariantForTheSameState()
    {
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: Parent,
            variants: new()
            {
                [b => b.Size] = new Variant<string, GhostButtonSlots>
                {
                    ["medium"] = "px-8"
                }
            });

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-3");
    }

    [Fact]
    public void AChildCompoundVariant_BeatsAParentVariant()
    {
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: Parent,
            compoundVariants:
            [
                new(b => b.Size == "medium") { Class = "px-8" }
            ]);

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-8");
    }

    [Fact]
    public void ClassesAndThenClass_BeatEverythingElse()
    {
        var slotsOverride = Tv.Invoke(
            new ButtonComponent { Size = "medium", Classes = new ButtonSlots { Base = "px-5" } }, Parent);
        var classOverride = Tv.Invoke(
            new ButtonComponent { Size = "medium", Classes = new ButtonSlots { Base = "px-5" }, Class = "px-6" }, Parent);

        slotsOverride.ShouldEqual(s => s.Base, "rounded-md px-5");
        classOverride.ShouldEqual(s => s.Base, "rounded-md px-6");
    }
}
