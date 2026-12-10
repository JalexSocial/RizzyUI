namespace RizzyUI.Variants.Tests;

/// <summary>
/// Pins down the order in which <see cref="TwVariants.Invoke{TOwner, TSlots}"/> adds classes, because
/// Tailwind Merge lets the later class win a conflict. The documented order is: base and slots, variants,
/// compound variants, the owner's <c>Classes</c>, then the owner's <c>Class</c>. Within each step,
/// inherited classes come first (farthest ancestor first) and the descriptor's own come last, so a child
/// wins a conflict with its parent, as in tailwind-variants.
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

    private static Variant<string, GhostButtonSlots> MediumSize(string classes) => new() { ["medium"] = classes };

    private string? BaseOf<TOwner, TSlots>(TOwner owner, TvDescriptor<TOwner, TSlots> descriptor)
        where TSlots : ISlots, new()
        where TOwner : ISlottable<TSlots>
        => Tv.Invoke(owner, descriptor)[s => s.Base];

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
    public void AChildVariant_BeatsAParentVariantForTheSameState()
    {
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: Parent,
            variants: new() { [b => b.Size] = MediumSize("px-8") });

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-8");
    }

    [Fact]
    public void AChildCompoundVariant_BeatsAParentCompoundVariant()
    {
        var parent = new TvDescriptor<ButtonComponent, ButtonSlots>(
            @base: "rounded-md",
            compoundVariants: [new(b => b.Size == "medium") { Class = "px-3" }]);
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: parent,
            compoundVariants: [new(b => b.Size == "medium") { Class = "px-8" }]);

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-8");
    }

    [Fact]
    public void AParentCompoundVariant_BeatsAChildVariant()
    {
        var parent = new TvDescriptor<ButtonComponent, ButtonSlots>(
            @base: "rounded-md",
            compoundVariants: [new(b => b.Size == "medium") { Class = "px-3" }]);
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: parent,
            variants: new() { [b => b.Size] = MediumSize("px-8") });

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-3");
    }

    [Fact]
    public void InAChain_EachLevelBeatsTheOnesItExtends()
    {
        var middle = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: Parent,
            @base: "px-4",
            variants: new() { [b => b.Size] = MediumSize("px-5") });
        var leaf = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: middle,
            @base: "px-6",
            variants: new() { [b => b.Size] = MediumSize("px-7") });

        Assert.Equal("rounded-md px-6", BaseOf(new GhostButtonComponent(), leaf));
        Assert.Equal("rounded-md px-7", BaseOf(new GhostButtonComponent { Size = "medium" }, leaf));
        Assert.Equal("rounded-md px-5", BaseOf(new GhostButtonComponent { Size = "medium" }, middle));
    }

    [Fact]
    public void InAChain_EachAncestorIsIncludedOnce()
    {
        var middle = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: Parent,
            @base: "border",
            variants: new() { [b => b.Size] = MediumSize("h-9") },
            compoundVariants: [new(b => b.Size == "medium") { Class = "gap-2" }]);
        var leaf = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: middle,
            @base: "shadow",
            variants: new() { [b => b.Size] = MediumSize("text-sm") },
            compoundVariants: [new(b => b.Size == "medium") { Class = "gap-3" }]);

        var combined = (ITvDescriptor)leaf;

        Assert.Equal("rounded-md px-2 border shadow", combined.Slots["base"]);
        Assert.Equal(3, combined.Variants!.Count);
        Assert.Equal(2, combined.CompoundVariants!.Count);
    }

    [Fact]
    public void ACompoundVariantCollection_CanBeSharedBetweenDescriptors()
    {
        CompoundVariantCollection<ButtonComponent, ButtonSlots> shared = [new(b => b.Size == "medium") { Class = "px-3" }];

        var first = new TvDescriptor<ButtonComponent, ButtonSlots>(@base: "rounded-md", compoundVariants: shared);
        var second = new TvDescriptor<ButtonComponent, ButtonSlots>(@base: "rounded-md", compoundVariants: shared);

        Assert.Empty(shared.Single());
        Assert.Equal("rounded-md px-3", BaseOf(new ButtonComponent { Size = "medium" }, first));
        Assert.Equal("rounded-md px-3", BaseOf(new ButtonComponent { Size = "medium" }, second));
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

    [Fact]
    public void AnOverride_BeatsAVariant()
    {
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: Parent,
            @base: "px-1",
            overrides: new() { [s => s.Base] = "px-4" });

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-4");
    }

    [Fact]
    public void AChildOverride_BeatsAParentOverride_AndTheirOtherClassesStay()
    {
        var parent = new TvDescriptor<ButtonComponent, ButtonSlots>(
            extends: Parent,
            overrides: new() { [s => s.Base] = "px-4 shadow-none" });
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: parent,
            overrides: new() { [s => s.Base] = "px-5" });

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md shadow-none px-5");
    }

    [Fact]
    public void TheComponentsClass_BeatsAnOverride()
    {
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(
            extends: Parent,
            overrides: new() { [s => s.Base] = "px-4" });

        var result = Tv.Invoke(new GhostButtonComponent { Size = "medium", Class = "px-6" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-6");
    }

    [Fact]
    public void Overrides_AreEmptyByDefault_AndInherited()
    {
        var withOverride = new TvDescriptor<ButtonComponent, ButtonSlots>(overrides: new() { [s => s.Base] = "px-4" });
        var child = new TvDescriptor<GhostButtonComponent, GhostButtonSlots>(extends: withOverride);

        Assert.Empty(((ITvDescriptor)Parent).Overrides);
        Assert.Equal("px-4", ((ITvDescriptor)child).Overrides["base"]);
    }

    [Fact]
    public void AParentsBaseClasses_GoToAChildsDifferentlyNamedBaseSlot()
    {
        var parent = new TvDescriptor<ButtonComponent, ButtonSlots>(
            @base: "rounded-md px-2",
            slots: new() { [s => s.Icon] = "size-4" },
            variants: new()
            {
                [b => b.Size] = new Variant<string, ButtonSlots> { ["medium"] = "h-9" }
            },
            compoundVariants: [new(b => b.Size == "medium") { Class = "gap-2" }],
            overrides: new() { [s => s.Base] = "shadow-none" });
        var child = new TvDescriptor<SearchButtonComponent, SearchButtonSlots>(extends: parent, @base: "px-4");

        var result = Tv.Invoke(new SearchButtonComponent { Size = "medium" }, child);

        result.ShouldEqual(s => s.Base, "rounded-md px-4 h-9 gap-2 shadow-none");
        result.ShouldEqual(s => s.Icon, "size-4");
        Assert.DoesNotContain("base", ((ITvDescriptor)child).Slots.Keys);
        Assert.Equal("search-button", ((ITvDescriptor)child).BaseSlot);
    }
}
