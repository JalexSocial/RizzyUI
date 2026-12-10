using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI.Variants.Tests.DocsSamples;

// The component built on the "Your First Styled Component" docs page (/docs/styling-engine/first-component).
// Keep the two in step: this copy is what proves the sample compiles and renders.
public partial class Callout : RzComponent<Callout.Slots>
{
    public enum Tones { Info, Warning }

    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex flex-col gap-1 rounded-lg border p-4 text-sm",
        slots: new()
        {
            [s => s.Title] = "font-semibold",
            [s => s.Body] = "text-muted-foreground"
        },
        variants: new()
        {
            [c => ((Callout)c).Tone] = new Variant<Tones, Slots>
            {
                [Tones.Info] = "border-info/30 bg-info/10",
                [Tones.Warning] = new()
                {
                    [s => s.Base] = "border-warning/30 bg-warning/10",
                    [s => s.Title] = "text-warning"
                }
            },
            [c => ((Callout)c).Compact] = new Variant<bool, Slots>
            {
                [true] = "p-2 text-xs"
            }
        },
        compoundVariants:
        [
            new(c => ((Callout)c).Compact && ((Callout)c).Tone == Tones.Warning)
            {
                [s => s.Title] = "uppercase"
            }
        ]);

    [Parameter] public Tones Tone { get; set; } = Tones.Info;

    [Parameter] public bool Compact { get; set; }

    [Parameter] public string? Title { get; set; }

    [Parameter] public RenderFragment? ChildContent { get; set; }

    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => DefaultDescriptor;

    public sealed partial class Slots : ISlots
    {
        [Slot("callout")]
        public string? Base { get; set; }

        [Slot("callout-title")]
        public string? Title { get; set; }

        [Slot("callout-body")]
        public string? Body { get; set; }
    }
}
